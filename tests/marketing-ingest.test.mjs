import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSlots, specialDates, nextMonth, lisbonDay } from '../netlify/lib/marketing-plan.mjs'
import { handle, authorized, decodeImage } from '../netlify/functions/marketing-ingest.mjs'
import { runHourly } from '../netlify/functions/marketing-diario.mjs'
import { handle as acao } from '../netlify/functions/marketing-acao.mjs'
import { renderPostImage, imageText } from '../netlify/lib/marketing-image.mjs'
import { imageHash, imageIsStale, designOutdated } from '../src/lib/marketingImageKey.js'
import { validatePost } from '../src/lib/marketingRules.js'

const NOW = Date.parse('2027-02-15T10:00:00Z')
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString('base64')
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]).toString('base64')

test('vagas de março de 2027: ter/qui/sex, Campeões no dia 1 e hora de Lisboa', () => {
  const slots = buildSlots(2027, 3)
  assert.equal(slots[0].slot_id, '2027-03-01-campeoes')
  assert.equal(slots[0].scheduled_at, '2027-03-01T15:00:00.000Z')
  assert.equal(slots.length, 1 + 5 + 4 + 4)
  // Muda a hora a 28 de março: terça 30 às 19:30 de Lisboa = 18:30 UTC.
  assert.equal(slots.find((s) => s.date === '2027-03-30').scheduled_at, '2027-03-30T18:30:00.000Z')
  assert.equal(buildSlots(2027, 3, { busyDays: new Set(['2027-03-01', '2027-03-02']) }).length, slots.length - 2)
})

test('datas especiais e mês seguinte em Lisboa', () => {
  assert.deepEqual(specialDates(2027, 2).map((d) => d.name), ['Carnaval', 'Dia dos Namorados'])
  assert.ok(specialDates(2027, 3).some((d) => d.date === '2027-03-28' && d.name === 'Páscoa'))
  assert.deepEqual(nextMonth(Date.parse('2027-06-30T23:30:00Z')), { year: 2027, month: 8 }, 'já é 1 de julho em Lisboa')
  assert.equal(lisbonDay(Date.parse('2027-07-14T23:30:00Z')), 15)
})

test('chave da sessão mensal: tem de bater certo e ser comprida', () => {
  const req = (h) => new Request('http://x/', { method: 'POST', headers: h ? { authorization: h } : {} })
  const token = 'a'.repeat(32)
  assert.ok(authorized(req(`Bearer ${token}`), token))
  assert.ok(!authorized(req(`Bearer ${'b'.repeat(32)}`), token))
  assert.ok(!authorized(req(), token))
  assert.ok(!authorized(req('Bearer curta'), 'curta'), 'chaves curtas não contam')
  assert.ok(!authorized(req(`Bearer ${token}`), undefined), 'sem variável no Netlify, ninguém entra')
})

test('imagens: só JPEG ou PNG, até 4 MB', () => {
  assert.equal(decodeImage(JPEG).ext, 'jpg')
  assert.equal(decodeImage(`data:image/png;base64,${PNG}`).ext, 'png')
  assert.throws(() => decodeImage(Buffer.from('GIF89a').toString('base64')), /JPEG ou PNG/)
  assert.throws(() => decodeImage(''), /Falta a imagem/)
})

function fakeDb(tables = {}) {
  const calls = []
  let nextId = 100
  const pick = (path) => tables[path.split('?')[0]] || []
  return {
    url: 'https://x.supabase.co',
    calls,
    get: async (path) => { calls.push(['get', path]); const v = pick(path); return typeof v === 'function' ? v(path) : v },
    insert: async (table, rows) => { calls.push(['insert', table, rows]); return (Array.isArray(rows) ? rows : [rows]).map((r) => ({ id: nextId++, ...r })) },
    patch: async (table, filter, body) => { calls.push(['patch', table, filter, body]); return [] },
    rpc: async (name, args) => { calls.push(['rpc', name, args]); return name === 'marketing_champions' ? [{ rank: 1, name: 'ana', wins: 4 }] : 0 },
    upload: async (path, bytes, type) => { calls.push(['upload', path, type]) },
    audit: async (...a) => { calls.push(['audit', ...a]) },
  }
}

test('contexto: vagas livres do mês, ranking provisório e o que já está planeado', async () => {
  const d = fakeDb({ marketing_posts: (p) => (p.includes('scheduled_at=lt.') ? [{ scheduled_at: '2027-03-02T19:30:00Z', template_key: 'impostor', template_fields: { headline: 'X' } }] : []) })
  const r = await handle(d, { action: 'contexto', month: '2027-03' }, { now: NOW })
  assert.equal(r.month_name, 'março de 2027')
  assert.equal(r.slots.length, 13, 'o dia 2 já tinha post')
  assert.deepEqual(r.already_planned, [{ day: '2027-03-02', template_key: 'impostor', headline: 'X' }])
  assert.equal(r.ranking_so_far.period, 'fevereiro de 2027')
  assert.equal(r.ranking_so_far.provisional, true)
  assert.match(r.canvas_url, /claude\.ai/)
  await assert.rejects(handle(d, { action: 'contexto', month: '2027-13' }), /Mês inválido/)
})

const post = (patch = {}) => ({
  scheduled_at: '2027-03-02T19:30:00Z', objective: 'jogo_destaque', template_key: 'impostor', variant: 'FB-Impostor-2027',
  headline: 'Um de vocês mente.', subtitle: 'Vota antes que seja tarde.', pill: 'Jogo da semana',
  caption: 'Terça à noite na chamada? 🔪 tugagames.pt', hashtags: ['#tugagames', 'Impostor', '#discord'], alt_text: 'Nave', rationale: 'Terça à noite.',
  design_url: 'https://claude.ai/code/artifact/x#artboard-FB-2027-03-02', ...patch,
})

test('proposta: cria o lote e os rascunhos, guarda as imagens do Claude Design', async () => {
  const d = fakeDb({ marketing_batches: [] })
  const r = await handle(d, {
    action: 'proposta', month: '2027-03', notes: 'Março com Páscoa.',
    posts: [
      post({ image_base64: JPEG }),
      post({ scheduled_at: '2027-03-01T15:00:00Z', template_key: 'campeoes', objective: 'ranking', variant: 'xpto', caption: 'Campeões de fevereiro: [JOGADOR 1]! tugagames.pt', headline: 'Os campeões do mês.', subtitle: '', pill: 'Ranking do mês' }),
    ],
  }, { now: NOW })
  assert.deepEqual(r.problems, [])
  assert.equal(r.posts.length, 2)
  const batch = d.calls.find((c) => c[0] === 'insert' && c[1] === 'marketing_batches')[2]
  assert.equal(batch.status, 'ready')
  assert.equal(batch.period_month, '2027-03-01')
  const rows = d.calls.find((c) => c[0] === 'insert' && c[1] === 'marketing_posts')[2]
  assert.equal(rows[0].status, 'draft')
  assert.equal(rows[0].ai_generated, true)
  assert.deepEqual(rows[0].hashtags, ['#tugagames', '#impostor', '#discord'])
  assert.equal(rows[1].template_fields.variant, 'FB-Ranking', 'variante desconhecida passa à primeira')
  // Só o primeiro trazia imagem: um upload e o post marcado como design.
  const uploads = d.calls.filter((c) => c[0] === 'upload')
  assert.equal(uploads.length, 1)
  assert.match(uploads[0][1], /^posts\/\d+-design-.+\.jpg$/)
  const patch = d.calls.find((c) => c[0] === 'patch' && c[1] === 'marketing_posts')[3]
  assert.equal(patch.image_source, 'design')
  assert.equal(patch.template_fields.design_url, post().design_url)
})

test('proposta: recusa datas fora do mês, templates inventados e um segundo lote', async () => {
  const d = fakeDb({ marketing_batches: [] })
  assert.equal((await handle(d, { action: 'proposta', month: '2027-03', posts: [post({ scheduled_at: '2027-04-01T10:00:00Z' })] })).status, 400)
  assert.match((await handle(d, { action: 'proposta', month: '2027-03', posts: [post({ template_key: 'xpto' })] })).error, /template desconhecido/)
  assert.equal((await handle(d, { action: 'proposta', month: '2027-03', posts: [] })).status, 400)
  assert.ok(!d.calls.some((c) => c[0] === 'insert'), 'nada escrito quando a proposta é inválida')
  const busy = fakeDb({ marketing_batches: [{ id: 1 }] })
  assert.equal((await handle(busy, { action: 'proposta', month: '2027-03', posts: [post()] })).status, 409)
})

test('proposta: avisos de validação ficam registados, o post entra na mesma', async () => {
  const d = fakeDb({ marketing_batches: [] })
  const r = await handle(d, { action: 'proposta', month: '2027-03', posts: [post({ caption: 'Joga já, sem conta! tugagames.pt' })] }, { now: NOW })
  assert.equal(r.posts.length, 1)
  assert.match(r.problems[0].errors.join(), /sem conta/)
})

test('campeões: preenche os nomes e devolve os posts dos próximos dias', async () => {
  const d = fakeDb({ marketing_posts: [{ id: 7, status: 'approved', caption: 'Parabéns ana', scheduled_at: '2027-03-01T15:00:00Z', template_fields: { headline: 'Os campeões do mês.', players: [{ name: 'ana', wins: 4 }], period_label: 'Fevereiro 2027', provisional: false }, image_source: null }] })
  const r = await handle(d, { action: 'campeoes' }, { now: NOW })
  assert.ok(d.calls.some((c) => c[0] === 'rpc' && c[1] === 'marketing_fill_due_champions'))
  assert.equal(r.posts[0].period_label, 'Fevereiro 2027')
  assert.equal(r.posts[0].has_design, false)
})

test('imagem: troca pelo design; não mexe em posts já publicados', async () => {
  const d = fakeDb({ marketing_posts: [{ id: 7, status: 'approved', template_key: 'campeoes', template_fields: { headline: 'A' } }] })
  const r = await handle(d, { action: 'imagem', id: 7, image_base64: PNG })
  assert.match(r.image_path, /\.png$/)
  const gone = fakeDb({ marketing_posts: [{ id: 7, status: 'published', template_key: 'campeoes', template_fields: {} }] })
  assert.equal((await handle(gone, { action: 'imagem', id: 7, image_base64: PNG })).status, 400)
  const half = fakeDb({ marketing_posts: [{ id: 7, status: 'partially_published', template_key: 'discord', template_fields: { headline: 'A' } }] })
  assert.match((await handle(half, { action: 'imagem', id: 7, image_base64: PNG })).image_path, /posts\/7-design/)
})

test('imagens do Claude Design não ficam "desatualizadas" para o servidor, mas o painel avisa', () => {
  const p = { template_key: 'discord', template_fields: { headline: 'A' }, image_path: 'x.jpg', image_source: 'design' }
  p.image_hash = imageHash(p)
  const edited = { ...p, template_fields: { headline: 'B' } }
  assert.ok(!imageIsStale(edited), 'o servidor não a refaz')
  assert.ok(designOutdated(edited))
  assert.ok(!designOutdated(p))
  assert.ok(imageIsStale({ ...edited, image_source: 'template' }))
})

test('marcadores [JOGADOR] fora dos Campeões não passam', () => {
  const p = { caption: 'Parabéns [JOGADOR 1]!', hashtags: ['#a', '#b', '#c'], template_key: 'discord', template_fields: { headline: 'x' }, scheduled_at: '2027-03-02T10:00:00Z' }
  assert.match(validatePost(p, { now: NOW }).join(), /marcadores/)
  assert.deepEqual(validatePost({ ...p, template_key: 'campeoes' }, { now: NOW }), [])
})

test('trabalho de hora a hora: campeões e imagens provisórias, sem tocar nos designs', async () => {
  const design = { id: 1, status: 'draft', template_key: 'discord', template_fields: { headline: 'A' }, image_path: 'd.jpg', image_hash: 'x', image_source: 'design', scheduled_at: '2099-01-01T00:00:00Z' }
  const d = fakeDb({ marketing_posts: [design] })
  const r = await runHourly(d)
  assert.deepEqual(r.imagens, { rendered: 0, pending: 0 })
  assert.ok(!d.calls.some((c) => c[0] === 'upload'))
})

test('painel: não refaz por template um post com design', async () => {
  const d = fakeDb({ marketing_posts: [{ id: 1, status: 'draft', template_key: 'discord', template_fields: {}, image_source: 'design' }] })
  assert.match((await acao(d, { id: 'u' }, { action: 'imagem', id: 1 })).error, /Claude Design/)
})

test('imagem provisória: JPEG 1080×1080, sem emojis no texto', async () => {
  assert.equal(imageText('Bom dia ☕ malta 🇵🇹!'), 'Bom dia malta !')
  const jpg = await renderPostImage({ template_key: 'campeoes', template_fields: { headline: 'Os campeões do mês.', players: [{ name: 'ana', wins: 9 }] } })
  const i = jpg.indexOf(Buffer.from([0xff, 0xc0]))
  assert.equal(jpg.readUInt16BE(i + 5), 1080)
  assert.equal(jpg.readUInt16BE(i + 7), 1080)
})

test('posts: lista os próximos posts com o id e se já têm design', async () => {
  const d = fakeDb({ marketing_posts: [{ id: 3, status: 'approved', scheduled_at: '2027-02-16T18:30:00Z', template_key: 'discord', template_fields: { variant: 'FB-Discord', headline: 'x' }, image_source: 'template' }] })
  const r = await handle(d, { action: 'posts' }, { now: NOW })
  assert.deepEqual(r.posts[0], { id: 3, status: 'approved', scheduled_at: '2027-02-16T18:30:00Z', template_key: 'discord', variant: 'FB-Discord', headline: 'x', design_url: null, has_design: false, format: 'image', has_video: false, caption: '', hashtags: [] })
  assert.match(d.calls[0][1], /status=in\.\(draft,approved,scheduled\)/)
})

const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 0x20]), Buffer.from('ftypisom'), Buffer.alloc(8)]).toString('base64')

test('reel: guarda o MP4 e o post passa a Reel; recusa o que não é MP4 e posts já publicados', async () => {
  const d = fakeDb({ marketing_posts: [{ id: 7, status: 'draft' }] })
  const r = await handle(d, { action: 'reel', id: 7, video_base64: MP4 })
  assert.match(r.video_path, /^posts\/7-reel-\w+\.mp4$/)
  assert.deepEqual(d.calls.find((c) => c[0] === 'upload').slice(2), ['video/mp4'])
  assert.deepEqual(d.calls.find((c) => c[0] === 'patch')[3], { format: 'reel', video_path: r.video_path })
  await assert.rejects(handle(d, { action: 'reel', id: 7, video_base64: JPEG }), /MP4/)
  const gone = fakeDb({ marketing_posts: [{ id: 7, status: 'published' }] })
  assert.equal((await handle(gone, { action: 'reel', id: 7, video_base64: MP4 })).status, 400)
})

test('reel: não se aprova sem o vídeo', () => {
  const post = { caption: 'Olá 👉 tugagames.pt', hashtags: ['#a', '#b', '#c'], template_key: 'impostor', template_fields: { headline: 'Quem é?' }, scheduled_at: '2027-03-02T19:30:00Z', channels: ['instagram'], format: 'reel' }
  assert.ok(validatePost(post, { now: NOW, forApproval: true }).includes('Falta o vídeo do Reel.'))
  assert.ok(!validatePost({ ...post, video_path: 'posts/1-reel.mp4' }, { now: NOW, forApproval: true }).includes('Falta o vídeo do Reel.'))
})

test('rascunho: posts soltos entram em rascunho, sem lote; data tem de ser no futuro', async () => {
  const d = fakeDb()
  const post = { scheduled_at: '2027-02-17T19:30:00Z', template_key: 'impostor', objective: 'apresentar', format: 'reel', caption: 'Quem é? 👉 tugagames.pt', hashtags: ['tugagames', '#Jogos', 'impostor'], headline: 'Quem é o impostor?' }
  const r = await handle(d, { action: 'rascunho', posts: [post] }, { now: NOW })
  assert.deepEqual(r.posts, [100])
  const row = d.calls.find((c) => c[0] === 'insert' && c[1] === 'marketing_posts')[2][0]
  assert.equal(row.status, 'draft')
  assert.equal(row.format, 'reel')
  assert.equal(row.batch_id, undefined)
  assert.deepEqual(row.hashtags, ['#tugagames', '#jogos', '#impostor'])
  assert.equal((await handle(d, { action: 'rascunho', posts: [{ ...post, scheduled_at: '2027-02-01T10:00:00Z' }] }, { now: NOW })).status, 400)
  assert.equal((await handle(d, { action: 'rascunho', posts: [{ ...post, template_key: 'x' }] }, { now: NOW })).status, 400)
})

test('texto: revê a legenda; um post aprovado volta a rascunho e os destinos são cancelados', async () => {
  const base = { id: 9, status: 'approved', lock_version: 3, caption: 'Antes. tugagames.pt', hashtags: ['#tugagames', '#impostor', '#jogos'], template_key: 'impostor', template_fields: { headline: 'Quem é?' }, scheduled_at: '2027-02-17T19:30:00Z' }
  const d = fakeDb({ marketing_posts: [base] })
  d.patch = async (table, filter, body) => { d.calls.push(['patch', table, filter, body]); return [{ id: 9 }] }
  const r = await handle(d, { action: 'texto', id: 9, caption: 'Depois. tugagames.pt' }, { now: NOW })
  assert.deepEqual(r, { id: 9, post_status: 'draft', changed: true })
  const [post, targets] = d.calls.filter((c) => c[0] === 'patch')
  assert.equal(post[2], 'id=eq.9&lock_version=eq.3')
  assert.equal(post[3].caption, 'Depois. tugagames.pt')
  assert.equal(post[3].status, 'draft')
  assert.equal(post[3].approved_by, null)
  assert.equal(post[3].lock_version, 4)
  assert.equal(targets[1], 'marketing_post_targets')
  assert.deepEqual(targets[3], { status: 'cancelled' })
  const rev = d.calls.find((c) => c[0] === 'insert' && c[1] === 'marketing_revisions')[2][0]
  assert.deepEqual(Object.keys(rev.changes).sort(), ['caption', 'status'])
})

test('texto: sem mudanças não escreve; valida; recusa publicados e conflitos', async () => {
  const base = { id: 9, status: 'draft', lock_version: 1, caption: 'Igual. tugagames.pt', hashtags: ['#a', '#b', '#c'], template_key: 'impostor', template_fields: { headline: 'X' }, scheduled_at: '2027-02-17T19:30:00Z' }
  const d = fakeDb({ marketing_posts: [base] })
  assert.deepEqual(await handle(d, { action: 'texto', id: 9, caption: 'Igual. tugagames.pt' }, { now: NOW }), { id: 9, post_status: 'draft', changed: false })
  assert.match((await handle(d, { action: 'texto', id: 9, hashtags: ['a'] }, { now: NOW })).error, /hashtags/)
  assert.equal((await handle(d, { action: 'texto', id: 9, caption: 'Novo. tugagames.pt' }, { now: NOW })).status, 409, 'patch sem linhas = alguém mexeu')
  assert.ok(!d.calls.some((c) => c[0] === 'insert'))
  const pub = fakeDb({ marketing_posts: [{ ...base, status: 'published' }] })
  assert.equal((await handle(pub, { action: 'texto', id: 9, caption: 'x' }, { now: NOW })).status, 400)
})

test('texto: troca também título, alt, template e objetivo (e valida-os)', async () => {
  const base = { id: 9, status: 'draft', lock_version: 1, caption: 'C. tugagames.pt', hashtags: ['#a', '#b', '#c'], objective: 'interacao', template_key: 'impostor', template_fields: { headline: 'X', variant: 'FB-Impostor', subtitle: 'S' }, scheduled_at: '2027-02-17T19:30:00Z' }
  const d = fakeDb({ marketing_posts: [base] })
  d.patch = async (table, filter, body) => { d.calls.push(['patch', table, filter, body]); return [{ id: 9 }] }
  const r = await handle(d, { action: 'texto', id: 9, headline: 'Regras da Sueca', alt_text: 'Resumo das regras', template_key: 'classicos', objective: 'publico_classico' }, { now: NOW })
  assert.equal(r.changed, true)
  const patch = d.calls.find((c) => c[0] === 'patch')[3]
  assert.equal(patch.template_key, 'classicos')
  assert.equal(patch.objective, 'publico_classico')
  assert.deepEqual(patch.template_fields, { headline: 'Regras da Sueca', variant: 'FB-Classicos', subtitle: 'S', alt_text: 'Resumo das regras' })
  assert.equal((await handle(d, { action: 'texto', id: 9, template_key: 'nada' }, { now: NOW })).status, 400)
  assert.equal((await handle(d, { action: 'texto', id: 9, objective: 'nada' }, { now: NOW })).status, 400)
})

test('estatisticas: números da Meta por post publicado e do site por dia e por jogo', async () => {
  const d = fakeDb({
    marketing_post_targets: [
      { id: 1, channel: 'instagram', external_id: 'IG1', permalink: 'https://instagram.com/p/x', published_at: '2027-02-14T20:00:00Z', post: { id: 41, template_key: 'impostor', format: 'reel', objective: 'jogo_destaque', caption: 'Texto', template_fields: { headline: 'Quem?' } } },
      { id: 2, channel: 'facebook', external_id: 'P_2', permalink: null, published_at: '2027-02-14T20:00:00Z', post: { id: 40, template_key: 'discord', format: 'image', objective: 'x', caption: 'T', template_fields: {} } },
    ],
    game_plays: (path) => (path.includes('offset=0') ? [
      { kind: 'abriu', game: 'impostor', mode: null, visitor: 'aaaaaa1', created_at: '2027-02-13T10:00:00Z' },
      { kind: 'partida', game: 'impostor', mode: 'online', visitor: 'aaaaaa1', created_at: '2027-02-14T10:00:00Z' },
      { kind: 'abriu', game: 'sueca', mode: null, visitor: 'bbbbbb2', created_at: '2027-02-14T11:00:00Z' },
    ] : []),
  })
  const urls = []
  const fetchFn = async (u) => {
    urls.push(u)
    const path = new URL(u).pathname
    const body = path.endsWith('/IG1/insights') ? { data: [{ name: 'reach', values: [{ value: 120 }] }, { name: 'shares', values: [{ value: 7 }] }] }
      : path.endsWith('/IG1') ? { like_count: 9, comments_count: 2 }
      : path.endsWith('/P_2/insights') ? { error: { message: '(#10) Sem permissão', code: 10 } }
      : path.endsWith('/P_2') ? { reactions: { summary: { total_count: 4 } }, comments: { summary: { total_count: 1 } }, shares: { count: 3 } }
      : path.endsWith('/1478619288669839') ? { followers_count: 50, fan_count: 48, access_token: 'PT' }
      : { followers_count: 30, media_count: 12 }
    return { ok: !body.error, status: body.error ? 400 : 200, json: async () => body }
  }
  process.env.META_ACCESS_TOKEN = 'tok'
  try {
    const r = await handle(d, { action: 'estatisticas', days: 7 }, { now: NOW, fetchFn })
    assert.deepEqual(r.social.conta.facebook, { seguidores: 50, gostos: 48 })
    assert.equal(r.social.conta.pageToken, undefined, 'o token da Página não sai na resposta')
    const ig = r.social.posts.find((p) => p.canal === 'instagram')
    assert.deepEqual(ig.numeros, { likes: 9, comments: 2, reach: 120, shares: 7 })
    const fb = r.social.posts.find((p) => p.canal === 'facebook')
    assert.equal(fb.numeros.shares, 3)
    assert.match(fb.erros[0], /insights/)
    assert.ok(urls.filter((u) => u.includes('P_2')).every((u) => u.includes('access_token=PT')), 'métricas do Facebook com o token da Página')
    assert.equal(r.site.visitantes, 2)
    assert.equal(r.site.voltam, 1)
    assert.deepEqual(r.site.por_jogo[0], { jogo: 'impostor', visitantes: 1, aberturas: 1, partidas: 1, online: 1 })
    assert.equal(r.site.por_dia.length, 2)
    assert.ok(!JSON.stringify(r).includes('"tok"'), 'o token nunca sai na resposta')
  } finally { delete process.env.META_ACCESS_TOKEN }
})
