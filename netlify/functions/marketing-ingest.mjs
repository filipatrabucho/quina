// Porta de entrada da sessão mensal do Claude (docs/marketing-sessao-mensal.md).
// O Claude desenha os posts no Claude Design e manda-os para aqui; ficam em
// rascunho no painel Marketing AI até o admin aprovar.
//
// Protegida por MARKETING_INGEST_TOKEN (variável do Netlify): o pedido traz
// "Authorization: Bearer <token>". Esta chave só serve para isto: ler o
// contexto do plano e criar rascunhos e imagens. Não aprova nem publica.
//
//   { action: 'contexto', month: 'YYYY-MM' }  -> vagas, datas, posts recentes, rejeições, ranking
//   { action: 'proposta', month, notes, posts: [...] } -> cria os rascunhos (a imagem pode vir já ou depois, com 'imagem')
// O Netlify aceita pedidos até 6 MB: com muitas imagens, manda-as uma a uma.
//   { action: 'campeoes' }                     -> posts de Campeões dos próximos dias, com os nomes
//   { action: 'imagem', id, image_base64, design_url } -> troca a imagem de um post pelo design
//   { action: 'reel', id, video_base64 }       -> põe o vídeo (MP4 até 4 MB) e o post passa a Reel;
//                                                 a capa vai com 'imagem' (pedidos separados, pelo limite de 6 MB)
//   { action: 'posts' }                        -> os próximos posts, com has_design / has_video
//   { action: 'rascunho', posts: [...] }       -> posts soltos em rascunho (fora da proposta do mês)
//   { action: 'texto', id, caption?, hashtags?, headline?, subtitle?, pill?, alt_text?, template_key?, objective? }
//                                                 -> revê o post; um post aprovado volta a rascunho
//   { action: 'estatisticas', days? }          -> números dos posts publicados (Meta) e do site (game_plays)
//                                                 (o admin aprova outra vez no painel)
import { timingSafeEqual } from 'node:crypto'
import { db, supabaseEnv } from '../lib/marketing-db.mjs'
import { buildSlots, specialDates, nextMonth, monthKey, MONTHS } from '../lib/marketing-plan.mjs'
import { validatePost, toLisbonInput, fromLisbonInput } from '../../src/lib/marketingRules.js'
import { MARKETING_TEMPLATES, TEMPLATE_KEYS, OBJECTIVES, CANVAS_URL } from '../../src/data/marketingTemplates.js'
import { imageHash } from '../../src/lib/marketingImageKey.js'
import { metaEnv, graph, postStats, accountStats } from '../lib/marketing-meta.mjs'

const MAX_IMAGE = 4 * 1024 * 1024
const MAX_VIDEO = 4.2 * 1024 * 1024
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export function authorized(req, token = process.env.MARKETING_INGEST_TOKEN) {
  if (!token || token.length < 24) return false
  const got = Buffer.from((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''))
  const want = Buffer.from(token)
  return got.length === want.length && timingSafeEqual(got, want)
}

function parseMonth(m) {
  if (!m) return nextMonth()
  const r = /^(\d{4})-(\d{2})$/.exec(m)
  if (!r || +r[2] < 1 || +r[2] > 12) throw Object.assign(new Error('Mês inválido (usa YYYY-MM).'), { status: 400 })
  return { year: +r[1], month: +r[2] }
}

const monthRange = (year, month) => ({
  from: fromLisbonInput(`${monthKey(year, month)}-01T00:00`),
  to: fromLisbonInput(`${month === 12 ? monthKey(year + 1, 1) : monthKey(year, month + 1)}-01T00:00`),
})

// Imagem em base64 (JPEG ou PNG) -> bytes, com verificação do formato.
export function decodeImage(b64) {
  const bytes = Buffer.from(String(b64 || '').replace(/^data:image\/\w+;base64,/, ''), 'base64')
  if (!bytes.length) throw Object.assign(new Error('Falta a imagem.'), { status: 400 })
  if (bytes.length > MAX_IMAGE) throw Object.assign(new Error('Imagem com mais de 4 MB.'), { status: 400 })
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return { bytes, ext: 'jpg', type: 'image/jpeg' }
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return { bytes, ext: 'png', type: 'image/png' }
  throw Object.assign(new Error('A imagem tem de ser JPEG ou PNG.'), { status: 400 })
}

// MP4 (o "ftyp" logo no início), até 4,2 MB para o pedido caber nos 6 MB do Netlify.
export function decodeVideo(b64) {
  const bytes = Buffer.from(String(b64 || '').replace(/^data:video\/\w+;base64,/, ''), 'base64')
  if (!bytes.length) throw Object.assign(new Error('Falta o vídeo.'), { status: 400 })
  if (bytes.length > MAX_VIDEO) throw Object.assign(new Error('Vídeo com mais de 4,2 MB: grava com menos qualidade (crf mais alto).'), { status: 400 })
  if (bytes.subarray(4, 8).toString('latin1') !== 'ftyp') throw Object.assign(new Error('O vídeo tem de ser MP4.'), { status: 400 })
  return bytes
}

// Um post da sessão -> linha de marketing_posts (rascunho) + avisos de validação.
function postRow(p, i, at, now) {
  if (!TEMPLATE_KEYS.includes(p.template_key)) throw Object.assign(new Error(`Post ${i + 1}: template desconhecido (${p.template_key}).`), { status: 400 })
  if (!OBJECTIVES[p.objective]) throw Object.assign(new Error(`Post ${i + 1}: objetivo desconhecido (${p.objective}).`), { status: 400 })
  if (p.image_base64) decodeImage(p.image_base64)
  const t = MARKETING_TEMPLATES[p.template_key]
  const fields = {
    headline: String(p.headline || '').trim(),
    subtitle: String(p.subtitle || '').trim(),
    pill: String(p.pill || '').trim(),
    variant: t.variants.includes(p.variant) ? p.variant : t.variants[0],
    alt_text: String(p.alt_text || '').trim(),
    ...(p.design_url ? { design_url: String(p.design_url) } : {}),
    ...(p.template_key === 'campeoes' && p.period ? { period: p.period === 'week' ? 'week' : 'month' } : {}),
  }
  const hashtags = [...new Set((p.hashtags || []).map((h) => `#${String(h).replace(/^#+/, '').trim().toLowerCase()}`))]
  const row = {
    status: 'draft', objective: p.objective, caption: String(p.caption || '').trim(), hashtags,
    template_key: p.template_key, template_fields: fields, scheduled_at: at.toISOString(),
    ai_generated: true, rationale: String(p.rationale || '').trim().slice(0, 1000) || null,
    ...(p.format === 'reel' ? { format: 'reel' } : {}),
  }
  row.ai_original = { caption: row.caption, hashtags, template_key: row.template_key, template_fields: fields, objective: row.objective }
  return { row, errs: validatePost(row, { now }) }
}

async function storeDesign(d, post, image, designUrl) {
  const { bytes, ext, type } = decodeImage(image)
  const hash = imageHash(post)
  const path = `posts/${post.id}-design-${Date.now().toString(36)}.${ext}`
  await d.upload(path, bytes, type)
  const fields = designUrl ? { ...post.template_fields, design_url: designUrl } : post.template_fields
  await d.patch('marketing_posts', `id=eq.${post.id}`, { image_path: path, image_source: 'design', image_hash: hash, image_updated_at: new Date().toISOString(), template_fields: fields })
  return path
}

async function socialStats(d, since, fetchFn = fetch) {
  const targets = await d.get(`marketing_post_targets?select=id,channel,external_id,permalink,published_at,post:marketing_posts(id,template_key,format,objective,caption,template_fields)&status=eq.published&published_at=gte.${since}&order=published_at.desc&limit=60`)
  let env
  try { env = metaEnv() } catch (e) { return { erro: e.message, posts: targets.map((t) => statRow(t, null)) } }
  const call = graph(env, fetchFn)
  const conta = await accountStats(call, env)
  const pageToken = conta.pageToken
  delete conta.pageToken
  const posts = await Promise.all(targets.map(async (t) => statRow(t, t.external_id ? await postStats(call, env, { ...t, format: t.post?.format || 'image' }, { pageToken }) : null)))
  return { conta, posts }
}

const statRow = (t, st) => ({
  post_id: t.post?.id, canal: t.channel, publicado: t.published_at, template: t.post?.template_key, formato: t.post?.format || 'image',
  objetivo: t.post?.objective, titulo: t.post?.template_fields?.headline || '', texto: (t.post?.caption || '').slice(0, 140), link: t.permalink,
  ...(st ? { numeros: st.numeros, ...(st.erros.length ? { erros: st.erros } : {}) } : {}),
})

// Aberturas e partidas por dia e por jogo, com visitantes únicos (o id
// anónimo do browser). Lê às páginas de 1000 linhas, até 30 000.
async function siteStats(d, since, now) {
  const rows = []
  const PAGE = 1000
  for (let off = 0; off < 30000; off += PAGE * 5) {
    const pages = await Promise.all([0, 1, 2, 3, 4].map((k) => d.get(`game_plays?select=kind,game,mode,visitor,created_at&created_at=gte.${since}&order=id&limit=${PAGE}&offset=${off + k * PAGE}`)))
    for (const p of pages) rows.push(...p)
    if (pages.some((p) => p.length < PAGE)) break
  }
  const lisbon = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date(iso))
  const byDay = new Map(), byGame = new Map(), all = new Set()
  for (const r of rows) {
    all.add(r.visitor)
    const day = lisbon(r.created_at)
    const dd = byDay.get(day) || { dia: day, visitantes: new Set(), aberturas: 0, partidas: 0 }
    dd.visitantes.add(r.visitor); r.kind === 'abriu' ? dd.aberturas++ : dd.partidas++
    byDay.set(day, dd)
    const g = byGame.get(r.game) || { jogo: r.game, visitantes: new Set(), aberturas: 0, partidas: 0, online: 0 }
    g.visitantes.add(r.visitor); r.kind === 'abriu' ? g.aberturas++ : g.partidas++
    if (r.kind === 'partida' && r.mode === 'online') g.online++
    byGame.set(r.game, g)
  }
  // Quem volta: visitantes vistos em 2 ou mais dias diferentes.
  const daysOf = new Map()
  for (const r of rows) { const s = daysOf.get(r.visitor) || new Set(); s.add(lisbon(r.created_at)); daysOf.set(r.visitor, s) }
  const voltam = [...daysOf.values()].filter((s) => s.size >= 2).length
  return {
    linhas: rows.length, truncado: rows.length >= 30000, visitantes: all.size, voltam,
    por_dia: [...byDay.values()].sort((a, b) => a.dia.localeCompare(b.dia)).map((x) => ({ ...x, visitantes: x.visitantes.size })),
    por_jogo: [...byGame.values()].map((x) => ({ ...x, visitantes: x.visitantes.size })).sort((a, b) => b.visitantes - a.visitantes),
  }
}

export async function handle(d, body, { now = Date.now(), fetchFn = fetch } = {}) {
  switch (body.action) {
    case 'contexto': {
      const { year, month } = parseMonth(body.month)
      const { from, to } = monthRange(year, month)
      const taken = await d.get(`marketing_posts?select=scheduled_at,template_key,template_fields&deleted_at=is.null&status=not.in.(rejected,cancelled)&scheduled_at=gte.${from}&scheduled_at=lt.${to}`)
      const busyDays = new Set(taken.map((p) => toLisbonInput(p.scheduled_at).slice(0, 10)))
      const prev = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 }
      const pr = monthRange(prev.year, prev.month)
      return {
        month: monthKey(year, month),
        month_name: `${MONTHS[month - 1]} de ${year}`,
        canvas_url: CANVAS_URL,
        slots: buildSlots(year, month, { busyDays }),
        already_planned: taken.map((p) => ({ day: toLisbonInput(p.scheduled_at).slice(0, 10), template_key: p.template_key, headline: p.template_fields?.headline || '' })),
        special_dates: specialDates(year, month),
        templates: TEMPLATE_KEYS.map((k) => ({ key: k, name: MARKETING_TEMPLATES[k].name, variants: MARKETING_TEMPLATES[k].variants, real_names: !!MARKETING_TEMPLATES[k].realNames })),
        limits: Object.fromEntries(Object.entries(MARKETING_TEMPLATES.discord.fields).map(([k, f]) => [k, f.max])),
        objectives: OBJECTIVES,
        recent_posts: await d.get('marketing_posts?select=scheduled_at,template_key,objective,status,caption,template_fields&deleted_at=is.null&order=scheduled_at.desc&limit=40'),
        rejections: await d.get('marketing_posts?select=template_fields,caption,reject_reason&status=eq.rejected&reject_reason=not.is.null&order=updated_at.desc&limit=15'),
        ranking_so_far: { period: `${MONTHS[prev.month - 1]} de ${prev.year}`, provisional: Date.parse(pr.to) > now, top: await d.rpc('marketing_champions', { p_from: pr.from, p_to: pr.to, p_limit: 5 }) },
      }
    }

    case 'proposta': {
      const { year, month } = parseMonth(body.month)
      const { from, to } = monthRange(year, month)
      const posts = Array.isArray(body.posts) ? body.posts : []
      if (!posts.length) return { error: 'A proposta não tem posts.', status: 400 }
      if (posts.length > 40) return { error: 'Demasiados posts (máximo 40).', status: 400 }
      const period = `${monthKey(year, month)}-01`
      const existing = await d.get(`marketing_batches?select=id&period_month=eq.${period}&status=in.(generating,ready)`)
      if (existing.length) return { error: `Já há uma proposta para ${MONTHS[month - 1]}. Rejeita ou apaga esses posts no painel e marca o lote como falhado antes de mandar outra.`, status: 409 }

      // Primeiro valida tudo; só depois escreve.
      const rows = []
      const problems = []
      for (const [i, p] of posts.entries()) {
        const at = new Date(p.scheduled_at)
        if (Number.isNaN(at.getTime()) || at.toISOString() < from || at.toISOString() >= to) return { error: `Post ${i + 1}: a data tem de ser em ${MONTHS[month - 1]} de ${year}.`, status: 400 }
        let built
        try { built = postRow(p, i, at, now) } catch (e) { return { error: e.message, status: e.status || 400 } }
        const { row, errs } = built
        if (errs.length) problems.push({ post: i + 1, errors: errs })
        rows.push(row)
      }

      const [batch] = await d.insert('marketing_batches', {
        week_start: period, period_month: period, status: 'ready', model: 'Claude Design (sessão mensal)',
        prompt_version: String(body.playbook_version || 'sessao-v3'), notes: { claude_notes: String(body.notes || '').slice(0, 2000), problems, posts: rows.length },
      })
      const inserted = await d.insert('marketing_posts', rows.map((r) => ({ ...r, batch_id: batch.id })))
      await d.insert('marketing_revisions', inserted.map((p) => ({ post_id: p.id, changes: { criado: 'proposta do Claude (Claude Design)', lote: batch.id } })))
      const failed = []
      for (const [i, p] of inserted.entries()) {
        if (!posts[i].image_base64) continue
        try { await storeDesign(d, p, posts[i].image_base64, posts[i].design_url) } catch (e) { failed.push({ id: p.id, error: e.message }) }
      }
      await d.audit('ai_batch_ready', batch.id, { posts: inserted.length, problems: problems.length, image_failures: failed.length }, 'ai')
      return { batch: batch.id, posts: inserted.map((p) => p.id), problems, image_failures: failed }
    }

    case 'campeoes': {
      // Os posts de Campeões dos próximos 3 dias, com os nomes já preenchidos.
      await d.rpc('marketing_fill_due_champions')
      const until = new Date(now + 3 * 86400000).toISOString()
      const posts = await d.get(`marketing_posts?select=id,status,caption,template_fields,scheduled_at,image_source&template_key=eq.campeoes&deleted_at=is.null&status=in.(draft,approved,scheduled)&scheduled_at=gte.${new Date(now).toISOString()}&scheduled_at=lte.${until}&order=scheduled_at`)
      return { posts: posts.map((p) => ({ id: p.id, status: p.status, scheduled_at: p.scheduled_at, caption: p.caption, headline: p.template_fields?.headline, pill: p.template_fields?.pill, period_label: p.template_fields?.period_label, players: p.template_fields?.players || null, provisional: !!p.template_fields?.provisional, has_design: p.image_source === 'design', format: p.format || 'image', has_video: !!p.video_path })) }
    }

    case 'posts': {
      // Os posts que ainda vão sair, para a sessão saber o id de cada um e se
      // já tem o design do Claude Design.
      const rows = await d.get(`marketing_posts?select=id,status,scheduled_at,template_key,template_fields,image_source,format,video_path,caption,hashtags&deleted_at=is.null&status=in.(draft,approved,scheduled)&scheduled_at=gte.${new Date(now).toISOString()}&order=scheduled_at&limit=120`)
      return { posts: rows.map((p) => ({ id: p.id, status: p.status, scheduled_at: p.scheduled_at, template_key: p.template_key, variant: p.template_fields?.variant || null, headline: p.template_fields?.headline || '', design_url: p.template_fields?.design_url || null, has_design: p.image_source === 'design', format: p.format || 'image', has_video: !!p.video_path, caption: p.caption ?? '', hashtags: p.hashtags || [] })) }
    }

    case 'imagem': {
      const rows = await d.get(`marketing_posts?select=id,status,template_key,template_fields&id=eq.${Number(body.id)}&deleted_at=is.null`)
      const post = rows[0]
      if (!post) return { error: 'Post não encontrado.', status: 404 }
      // Também os que falharam (num canal ou nos dois): o "Tentar outra vez"
      // do painel publica com a imagem nova.
      if (!['draft', 'approved', 'scheduled', 'failed', 'partially_published'].includes(post.status)) return { error: `Este post já não pode ser alterado (${post.status}).`, status: 400 }
      const path = await storeDesign(d, post, body.image_base64, body.design_url)
      await d.audit('design_image', post.id, { path }, 'ai')
      return { image_path: path }
    }

    case 'rascunho': {
      // Posts soltos (fora da proposta do mês), por exemplo Reels: entram em
      // rascunho, sem lote. A data tem de ser no futuro (até 120 dias).
      const posts = Array.isArray(body.posts) ? body.posts : []
      if (!posts.length || posts.length > 10) return { error: 'Manda de 1 a 10 posts.', status: 400 }
      const rows = []
      const problems = []
      for (const [i, p] of posts.entries()) {
        const at = new Date(p.scheduled_at)
        if (Number.isNaN(at.getTime()) || at.getTime() <= now || at.getTime() > now + 120 * 86400000) return { error: `Post ${i + 1}: a data tem de ser no futuro (até 120 dias).`, status: 400 }
        let built
        try { built = postRow(p, i, at, now) } catch (e) { return { error: e.message, status: e.status || 400 } }
        const { row, errs } = built
        if (errs.length) problems.push({ post: i + 1, errors: errs })
        rows.push(row)
      }
      const inserted = await d.insert('marketing_posts', rows)
      await d.insert('marketing_revisions', inserted.map((p) => ({ post_id: p.id, changes: { criado: 'post solto do Claude' } })))
      await d.audit('ai_drafts', inserted[0].id, { posts: inserted.map((p) => p.id), problems: problems.length }, 'ai')
      return { posts: inserted.map((p) => p.id), problems }
    }

    case 'texto': {
      // Rever a legenda e as hashtags de um post que ainda não saiu. Como no
      // painel (marketing_post_update): se já estava aprovado, volta a rascunho
      // e os destinos por publicar são cancelados. Nada sai sem nova aprovação.
      const rows = await d.get(`marketing_posts?select=*&id=eq.${Number(body.id)}&deleted_at=is.null`)
      const post = rows[0]
      if (!post) return { error: 'Post não encontrado.', status: 404 }
      if (!['draft', 'approved', 'scheduled'].includes(post.status)) return { error: `Este post já não pode ser editado (${post.status}).`, status: 400 }
      const next = {}
      if (body.caption != null) next.caption = String(body.caption).trim()
      if (body.hashtags != null) next.hashtags = [...new Set((Array.isArray(body.hashtags) ? body.hashtags : []).map((h) => `#${String(h).replace(/^#+/, '').trim().toLowerCase()}`))]
      // Também o título, subtítulo, etiqueta e descrição da imagem (alt), o
      // template e o objetivo: para trocar o conteúdo de um post sem o apagar.
      if (body.template_key != null) {
        if (!TEMPLATE_KEYS.includes(body.template_key)) return { error: `Template desconhecido (${body.template_key}).`, status: 400 }
        next.template_key = body.template_key
      }
      if (body.objective != null) {
        if (!OBJECTIVES[body.objective]) return { error: `Objetivo desconhecido (${body.objective}).`, status: 400 }
        next.objective = body.objective
      }
      const fieldKeys = ['headline', 'subtitle', 'pill', 'alt_text'].filter((k) => body[k] != null)
      if (fieldKeys.length || next.template_key) {
        const t = MARKETING_TEMPLATES[next.template_key || post.template_key]
        const fields = { ...(post.template_fields || {}) }
        for (const k of fieldKeys) fields[k] = String(body[k]).trim()
        if (!t.variants.includes(fields.variant)) fields.variant = t.variants[0]
        next.template_fields = fields
      }
      const diff = {}
      for (const k of Object.keys(next)) if (JSON.stringify(next[k]) !== JSON.stringify(post[k])) diff[k] = { antes: post[k], depois: next[k] }
      if (!Object.keys(diff).length) return { id: post.id, post_status: post.status, changed: false }
      const errs = validatePost({ ...post, ...next }, { now })
      if (errs.length) return { error: errs.join(' '), status: 400 }
      const patch = { ...next, lock_version: post.lock_version + 1, updated_at: new Date(now).toISOString() }
      if (post.status !== 'draft') {
        Object.assign(patch, { status: 'draft', approved_by: null, approved_at: null })
        diff.status = { antes: post.status, depois: 'draft' }
      }
      // lock_version no filtro: se alguém mexeu no post entretanto, não escreve por cima.
      const done = await d.patch('marketing_posts', `id=eq.${post.id}&lock_version=eq.${post.lock_version}`, patch)
      if (!done.length) return { error: 'O post mudou entretanto; tenta outra vez.', status: 409 }
      if (post.status !== 'draft') await d.patch('marketing_post_targets', `post_id=eq.${post.id}&status=in.(pending,scheduled)`, { status: 'cancelled' })
      await d.insert('marketing_revisions', [{ post_id: post.id, changes: diff }])
      await d.audit('ai_text', post.id, { fields: Object.keys(diff) }, 'ai')
      return { id: post.id, post_status: patch.status || post.status, changed: true }
    }

    case 'estatisticas': {
      // Só leitura: para a sessão aprender com o que resultou. Os números da
      // Meta são lidos na hora (não ficam guardados); os do site vêm do
      // registo de aberturas e partidas (game_plays).
      const days = Math.min(90, Math.max(1, Number(body.days) || 28))
      const since = new Date(now - days * 86400000).toISOString()
      const [social, site] = await Promise.all([socialStats(d, since, fetchFn), siteStats(d, since, now)])
      return { days, since, social, site }
    }

    case 'reel': {
      const rows = await d.get(`marketing_posts?select=id,status&id=eq.${Number(body.id)}&deleted_at=is.null`)
      const post = rows[0]
      if (!post) return { error: 'Post não encontrado.', status: 404 }
      if (!['draft', 'approved', 'scheduled', 'failed', 'partially_published'].includes(post.status)) return { error: `Este post já não pode ser alterado (${post.status}).`, status: 400 }
      const bytes = decodeVideo(body.video_base64)
      const path = `posts/${post.id}-reel-${Date.now().toString(36)}.mp4`
      await d.upload(path, bytes, 'video/mp4')
      await d.patch('marketing_posts', `id=eq.${post.id}`, { format: 'reel', video_path: path })
      await d.audit('reel_video', post.id, { path, bytes: bytes.length }, 'ai')
      return { video_path: path }
    }

    default:
      return { error: 'Ação desconhecida.', status: 400 }
  }
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Usa POST.' }, 405)
  if (!authorized(req)) return json({ error: 'Chave inválida ou MARKETING_INGEST_TOKEN por configurar no Netlify.' }, 401)
  let d
  try { d = db(supabaseEnv()) } catch (e) { return json({ error: e.message }, 500) }
  let body
  try { body = await req.json() } catch { return json({ error: 'Pedido inválido.' }, 400) }
  try {
    const r = await handle(d, body)
    return json(r, r.status || 200)
  } catch (e) {
    return json({ error: e.message }, e.status || 400)
  }
}
