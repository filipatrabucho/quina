// Publicação na Página de Facebook e no Instagram (Graph API da Meta).
// Variáveis no Netlify:
//   META_ACCESS_TOKEN  token do utilizador do sistema "tugagames-publicador"
//                      (segredo: só no Netlify, nunca no código nem no browser)
//   META_PAGE_ID       Página "Tuga Games PT" (por omissão, a de baixo)
//   META_IG_USER_ID    conta de Instagram profissional "tugagamespt"
//   META_GRAPH_VERSION versão da Graph API (por omissão, a de baixo)
export const DEFAULT_PAGE_ID = '1478619288669839'
export const DEFAULT_IG_USER_ID = '17841480787152606'
export const DEFAULT_GRAPH_VERSION = 'v25.0'
const GRAPH = 'https://graph.facebook.com'

export function metaEnv(env = process.env) {
  const token = (env.META_ACCESS_TOKEN || '').trim()
  if (!token) throw new MetaError('Falta META_ACCESS_TOKEN no Netlify (token do utilizador do sistema da Meta).', { transient: false })
  return {
    token,
    pageId: (env.META_PAGE_ID || DEFAULT_PAGE_ID).trim(),
    igId: (env.META_IG_USER_ID || DEFAULT_IG_USER_ID).trim(),
    version: (env.META_GRAPH_VERSION || DEFAULT_GRAPH_VERSION).trim(),
  }
}

export class MetaError extends Error {
  constructor(message, { code = null, status = null, transient = false, pending = false } = {}) {
    super(message)
    this.code = code
    this.status = status
    this.transient = transient
    // pending: a Meta ainda está a processar o vídeo; não é uma falha.
    this.pending = pending
  }
}

// Códigos da Meta que passam sozinhos (limites, falhas momentâneas).
const TRANSIENT_CODES = new Set([1, 2, 4, 17, 32, 341, 613, 9007])

function explain(err, status) {
  const code = err?.code ?? null
  const msg = err?.error_user_msg || err?.message || `erro ${status}`
  let hint = ''
  if (code === 190) hint = 'O token da Meta é inválido ou expirou: gera outro no utilizador do sistema e atualiza META_ACCESS_TOKEN no Netlify. '
  else if (code === 10 || (code >= 200 && code < 300)) hint = 'Falta uma permissão à app ou um ativo ao utilizador do sistema (Página/Instagram com controlo total). '
  else if (code === 100 && /does not exist|cannot be loaded|Unsupported/i.test(msg)) hint = 'O ID da Página ou do Instagram não bate certo, ou o utilizador do sistema não tem acesso. '
  else if (code === 9004 || code === 36003) hint = 'O Instagram não conseguiu ler a imagem (tem de ser JPEG público). '
  const transient = err?.is_transient === true || TRANSIENT_CODES.has(code) || status >= 500 || status === 0
  return new MetaError(`${hint}Meta: ${msg}${code != null ? ` (código ${code})` : ''}`, { code, status, transient })
}

export function graph(env, fetchFn = fetch) {
  return async function call(method, path, params = {}) {
    const url = new URL(`${GRAPH}/${env.version}/${path}`)
    const all = { access_token: env.token, ...params }
    const init = { method }
    if (method === 'GET') for (const [k, v] of Object.entries(all)) url.searchParams.set(k, String(v))
    else init.body = new URLSearchParams(Object.entries(all).map(([k, v]) => [k, String(v)]))
    let res
    try {
      res = await fetchFn(url.toString(), init)
    } catch (e) {
      throw new MetaError(`Sem ligação à Meta: ${e.message}`, { status: 0, transient: true })
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.error) throw explain(data.error, res.status)
    return data
  }
}

// No Facebook o "tugagames.pt" do texto vira link: passa a tugagames.pt/fb/post,
// que leva ao site com UTM (netlify.toml), para as visitas contarem como
// vindas dos posts. No Instagram os links do texto não abrem, fica igual.
// Só o último (o "👉 tugagames.pt" do fim): um "No tugagames.pt há…" a meio
// da frase fica como está.
export function trackedLinks(text, channel) {
  if (channel !== 'facebook') return text
  const re = /(?<![\w@./-])(?:https?:\/\/)?tugagames\.pt\/?(?![\w/.-])/gi
  const all = [...text.matchAll(re)]
  const last = all[all.length - 1]
  return last ? text.slice(0, last.index) + 'tugagames.pt/fb/post' + text.slice(last.index + last[0].length) : text
}

export const fullCaption = (post, channel = null) => {
  const tags = (post.hashtags || []).join(' ').trim()
  const text = trackedLinks(post.caption.trim(), channel)
  return tags ? `${text}\n\n${tags}` : text
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Facebook: foto na Página, com o token da própria Página (pedido com o do
// utilizador do sistema).
export async function publishFacebook(call, env, { imageUrl, caption }) {
  const page = await call('GET', env.pageId, { fields: 'access_token' })
  if (!page.access_token) throw new MetaError('O utilizador do sistema não tem acesso à Página: dá-lhe controlo total da Página "Tuga Games PT".')
  const r = await call('POST', `${env.pageId}/photos`, { url: imageUrl, caption, published: 'true', access_token: page.access_token })
  const id = r.post_id || r.id
  let permalink = `https://www.facebook.com/${id}`
  try {
    const p = await call('GET', id, { fields: 'permalink_url', access_token: page.access_token })
    if (p.permalink_url) permalink = p.permalink_url
  } catch { /* o post já saiu; fica o link genérico */ }
  return { external_id: id, permalink }
}

// Instagram: cria o contentor, espera que a Meta processe a imagem e publica.
// Se a imagem ainda estiver a processar, a próxima volta reaproveita o
// contentor (onContainer guarda-o).
export async function publishInstagram(call, env, { imageUrl, caption, containerId = null, onContainer = async () => {}, wait = 1500, tries = 6 }) {
  if (!containerId) {
    const c = await call('POST', `${env.igId}/media`, { image_url: imageUrl, caption })
    containerId = c.id
    await onContainer(containerId)
  }
  for (let i = 0; ; i++) {
    const s = await call('GET', containerId, { fields: 'status_code,status' })
    if (s.status_code === 'FINISHED' || s.status_code === 'PUBLISHED') break
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') {
      await onContainer(null)
      throw new MetaError(`O Instagram recusou a imagem (${s.status || s.status_code}).`)
    }
    if (i >= tries - 1) throw new MetaError('O Instagram ainda está a processar a imagem; tenta na próxima volta.', { transient: true })
    await sleep(wait)
  }
  const m = await call('POST', `${env.igId}/media_publish`, { creation_id: containerId })
  let permalink = null
  try {
    const p = await call('GET', m.id, { fields: 'permalink' })
    permalink = p.permalink || null
  } catch { /* já saiu */ }
  return { external_id: m.id, permalink }
}

// Instagram Reel: o mesmo caminho da imagem, mas o vídeo demora mais a ser
// processado. Se ainda não estiver pronto, o contentor fica guardado e a
// próxima volta (5 minutos depois) continua de onde parou.
export async function publishInstagramReel(call, env, { videoUrl, coverUrl = null, caption, containerId = null, onContainer = async () => {}, wait = 2500, tries = 4 }) {
  if (!containerId) {
    const c = await call('POST', `${env.igId}/media`, { media_type: 'REELS', video_url: videoUrl, caption, share_to_feed: 'true', ...(coverUrl ? { cover_url: coverUrl } : {}) })
    containerId = c.id
    await onContainer(containerId)
  }
  for (let i = 0; ; i++) {
    const s = await call('GET', containerId, { fields: 'status_code,status' })
    if (s.status_code === 'FINISHED' || s.status_code === 'PUBLISHED') break
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') {
      await onContainer(null)
      throw new MetaError(`O Instagram recusou o vídeo (${s.status || s.status_code}).`)
    }
    if (i >= tries - 1) throw new MetaError('O Instagram ainda está a processar o vídeo; continua na próxima volta.', { pending: true })
    await sleep(wait)
  }
  const m = await call('POST', `${env.igId}/media_publish`, { creation_id: containerId })
  let permalink = null
  try {
    const p = await call('GET', m.id, { fields: 'permalink' })
    permalink = p.permalink || null
  } catch { /* já saiu */ }
  return { external_id: m.id, permalink }
}

// Facebook Reel da Página: começa o carregamento, a Meta vai buscar o vídeo ao
// URL público (rupload), e termina com o texto. O Facebook processa e publica
// sozinho a seguir.
export async function publishFacebookReel(call, env, { videoUrl, caption, fetchFn = fetch }) {
  const page = await call('GET', env.pageId, { fields: 'access_token' })
  if (!page.access_token) throw new MetaError('O utilizador do sistema não tem acesso à Página: dá-lhe controlo total da Página "Tuga Games PT".')
  const token = page.access_token
  const start = await call('POST', `${env.pageId}/video_reels`, { upload_phase: 'start', access_token: token })
  const videoId = start.video_id
  if (!videoId) throw new MetaError('O Facebook não abriu o carregamento do Reel.', { transient: true })
  let up
  try {
    up = await fetchFn(start.upload_url || `https://rupload.facebook.com/video-upload/${env.version}/${videoId}`, {
      method: 'POST', headers: { Authorization: `OAuth ${token}`, file_url: videoUrl },
    })
  } catch (e) {
    throw new MetaError(`Sem ligação à Meta: ${e.message}`, { status: 0, transient: true })
  }
  const upData = await up.json().catch(() => ({}))
  if (!up.ok || upData.success === false) {
    const err = upData.debug_info ? { message: upData.debug_info.message, code: upData.debug_info.type } : upData.error
    throw new MetaError(`O Facebook não conseguiu ir buscar o vídeo: ${err?.message || `erro ${up.status}`}`, { status: up.status, transient: up.status >= 500 })
  }
  await call('POST', `${env.pageId}/video_reels`, { upload_phase: 'finish', video_id: videoId, video_state: 'PUBLISHED', description: caption, access_token: token })
  let permalink = `https://www.facebook.com/reel/${videoId}`
  try {
    const p = await call('GET', videoId, { fields: 'permalink_url', access_token: token })
    if (p.permalink_url) permalink = p.permalink_url.startsWith('http') ? p.permalink_url : `https://www.facebook.com${p.permalink_url}`
  } catch { /* ainda a processar; fica o link do Reel */ }
  return { external_id: videoId, permalink }
}

// Para o botão "Testar ligação" do painel: confirma token, Página e Instagram
// sem publicar nada.
// Permissões que o token tem de ter para publicar.
export const REQUIRED_PERMISSIONS = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish']

export async function checkConnection(call, env) {
  const out = { page: null, instagram: null, permissions: null, problems: [] }
  try {
    const r = await call('GET', 'me/permissions')
    const granted = (r.data || []).filter((x) => x.status === 'granted').map((x) => x.permission)
    const missing = REQUIRED_PERMISSIONS.filter((x) => !granted.includes(x))
    out.permissions = { granted, missing }
    if (missing.length) out.problems.push(`O token não tem: ${missing.join(', ')}. Gera um token novo no utilizador do sistema com estas permissões marcadas (se não aparecerem, junta-as primeiro à app) e atualiza META_ACCESS_TOKEN no Netlify.`)
  } catch (e) { out.problems.push(`Permissões do token: ${e.message}`) }
  try {
    const r = await call('GET', 'me/accounts', { fields: 'id,tasks' })
    const page = (r.data || []).find((x) => String(x.id) === String(env.pageId))
    if (page && Array.isArray(page.tasks) && !page.tasks.includes('CREATE_CONTENT')) {
      out.problems.push('O utilizador do sistema não pode criar conteúdo na Página: em Utilizadores do sistema → Atribuir ativos, dá-lhe controlo total da Página.')
    }
  } catch { /* não é essencial */ }
  try {
    const p = await call('GET', env.pageId, { fields: 'name,access_token' })
    out.page = { id: env.pageId, name: p.name, can_post: !!p.access_token }
    if (!p.access_token) out.problems.push('O utilizador do sistema não tem controlo total da Página.')
  } catch (e) { out.problems.push(`Página: ${e.message}`) }
  try {
    const ig = await call('GET', env.igId, { fields: 'username,name' })
    out.instagram = { id: env.igId, username: ig.username }
  } catch (e) { out.problems.push(`Instagram: ${e.message}`) }
  try {
    const lim = await call('GET', `${env.igId}/content_publishing_limit`, { fields: 'quota_usage,config' })
    if (out.instagram) out.instagram.quota = lim.data?.[0] || null
  } catch (e) { if (out.instagram) out.problems.push(`Instagram (publicar): ${e.message}`) }
  return out
}

// ---- Estatísticas (só leitura) ------------------------------------------
// Números de um post publicado. As métricas da Meta mudam de nome entre
// versões e algumas pedem permissões de insights (read_insights,
// instagram_manage_insights): o que falhar vem em `erros`, o resto vem na mesma.
const IG_METRICS = { reel: 'reach,views,likes,comments,shares,saved,total_interactions,ig_reels_avg_watch_time', image: 'reach,views,likes,comments,shares,saved,total_interactions' }
const insightValues = (r) => Object.fromEntries((r.data || []).map((m) => [m.name, m.values?.[0]?.value ?? m.total_value?.value ?? null]))

export async function postStats(call, env, target, { pageToken = null } = {}) {
  const out = { numeros: {}, erros: [] }
  const tryCall = async (label, fn) => { try { return await fn() } catch (e) { out.erros.push(`${label}: ${e.message}`); return null } }
  if (target.channel === 'instagram') {
    const m = await tryCall('media', () => call('GET', target.external_id, { fields: 'like_count,comments_count,media_product_type' }))
    if (m) Object.assign(out.numeros, { likes: m.like_count ?? null, comments: m.comments_count ?? null })
    const ins = await tryCall('insights', () => call('GET', `${target.external_id}/insights`, { metric: IG_METRICS[target.format === 'reel' ? 'reel' : 'image'] }))
    if (ins) Object.assign(out.numeros, insightValues(ins))
  } else {
    const tok = pageToken ? { access_token: pageToken } : {}
    if (target.format === 'reel') {
      const v = await tryCall('video', () => call('GET', target.external_id, { fields: 'likes.summary(true).limit(0),comments.summary(true).limit(0)', ...tok }))
      if (v) Object.assign(out.numeros, { likes: v.likes?.summary?.total_count ?? null, comments: v.comments?.summary?.total_count ?? null })
      const ins = await tryCall('insights', () => call('GET', `${target.external_id}/video_insights`, { metric: 'blue_reels_play_count,post_impressions_unique,post_video_avg_time_watched', ...tok }))
      if (ins) Object.assign(out.numeros, insightValues(ins))
    } else {
      const p = await tryCall('post', () => call('GET', target.external_id, { fields: 'reactions.summary(true).limit(0),comments.summary(true).limit(0),shares', ...tok }))
      if (p) Object.assign(out.numeros, { reactions: p.reactions?.summary?.total_count ?? null, comments: p.comments?.summary?.total_count ?? null, shares: p.shares?.count ?? 0 })
      const ins = await tryCall('insights', () => call('GET', `${target.external_id}/insights`, { metric: 'post_impressions_unique,post_clicks', ...tok }))
      if (ins) Object.assign(out.numeros, insightValues(ins))
    }
  }
  return out
}

// Seguidores da Página e do Instagram, e o token da Página (para as métricas do Facebook).
export async function accountStats(call, env) {
  const out = { erros: [] }
  try {
    const p = await call('GET', env.pageId, { fields: 'followers_count,fan_count,access_token' })
    out.facebook = { seguidores: p.followers_count ?? null, gostos: p.fan_count ?? null }
    out.pageToken = p.access_token || null
  } catch (e) { out.erros.push(`página: ${e.message}`) }
  try {
    const i = await call('GET', env.igId, { fields: 'followers_count,media_count' })
    out.instagram = { seguidores: i.followers_count ?? null, publicacoes: i.media_count ?? null }
  } catch (e) { out.erros.push(`instagram: ${e.message}`) }
  return out
}
