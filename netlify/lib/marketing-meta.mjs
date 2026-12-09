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
  constructor(message, { code = null, status = null, transient = false } = {}) {
    super(message)
    this.code = code
    this.status = status
    this.transient = transient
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
