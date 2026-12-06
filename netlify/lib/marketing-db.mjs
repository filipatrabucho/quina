// Acesso ao Supabase pelas funções do Netlify, com a service role (nunca sai
// do servidor). Variáveis: SUPABASE_URL (ou VITE_SUPABASE_URL) e
// SUPABASE_SERVICE_ROLE_KEY.
import { imageHash, imageIsStale } from '../../src/lib/marketingImageKey.js'
import { renderPostImage } from './marketing-image.mjs'

export const BUCKET = 'marketing'

export function supabaseEnv() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Faltam SUPABASE_URL/VITE_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no Netlify.')
  return { url, key }
}

export function db({ url, key } = supabaseEnv(), fetchFn = fetch) {
  const headers = { apikey: key, Authorization: `Bearer ${key}` }
  async function call(path, init = {}) {
    const res = await fetchFn(`${url}${path}`, { ...init, headers: { ...headers, 'Content-Type': 'application/json', ...(init.headers || {}) } })
    const text = await res.text()
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${text.slice(0, 300)}`)
    return text ? JSON.parse(text) : null
  }
  return {
    url,
    get: (path) => call(`/rest/v1/${path}`),
    insert: (table, rows) => call(`/rest/v1/${table}`, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(rows) }),
    patch: (table, filter, body) => call(`/rest/v1/${table}?${filter}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) }),
    rpc: (name, args = {}) => call(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) }),
    async upload(path, bytes, contentType = 'image/jpeg') {
      const res = await fetchFn(`${url}/storage/v1/object/${BUCKET}/${path}`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': contentType, 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' },
        body: bytes,
      })
      if (!res.ok) throw new Error(`Storage ${res.status}: ${(await res.text()).slice(0, 300)}`)
    },
    // Quem fez o pedido (token do browser) e se é admin.
    async adminFromToken(token) {
      if (!token) return null
      const res = await fetchFn(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } })
      if (!res.ok) return null
      const user = await res.json()
      const rows = await call(`/rest/v1/staff?select=role&user_id=eq.${encodeURIComponent(user.id)}`)
      return rows?.[0]?.role === 'admin' ? user : null
    },
    audit: (action, subjectId, payload, actorType = 'system', actorId = null) =>
      call('/rest/v1/marketing_audit_log', { method: 'POST', body: JSON.stringify({ actor_type: actorType, actor_id: actorId, action, subject_type: 'post', subject_id: subjectId, payload }) }),
  }
}

export const publicImageUrl = (url, path) => `${url}/storage/v1/object/public/${BUCKET}/${path}`

const POST_COLS = 'id,status,template_key,template_fields,image_path,image_hash,image_source,scheduled_at'

// Gera (ou refaz) a imagem de um post e guarda-a. O nome leva a impressão
// digital, por isso uma imagem nova nunca fica presa em cache.
export async function renderAndStore(d, post) {
  const hash = imageHash(post)
  const path = `posts/${post.id}-${hash}.jpg`
  const bytes = await renderPostImage(post)
  await d.upload(path, bytes)
  await d.patch('marketing_posts', `id=eq.${post.id}`, { image_path: path, image_hash: hash, image_source: 'template', image_updated_at: new Date().toISOString() })
  return path
}

// Imagens em falta ou desatualizadas dos posts que ainda vão sair (só as de
// template: as do Claude Design não se tocam).
export async function renderStaleImages(d, { limit = 8 } = {}) {
  const rows = await d.get(`marketing_posts?select=${POST_COLS}&deleted_at=is.null&status=in.(draft,approved,scheduled)&scheduled_at=gte.${new Date().toISOString()}&order=scheduled_at&limit=200`)
  const stale = rows.filter(imageIsStale).slice(0, limit)
  const done = []
  for (const p of stale) {
    try {
      await renderAndStore(d, p)
      done.push(p.id)
    } catch (e) {
      console.log('marketing: imagem falhou', p.id, e.message)
    }
  }
  return { rendered: done.length, pending: rows.filter(imageIsStale).length - done.length }
}

export async function getPost(d, id) {
  const rows = await d.get(`marketing_posts?select=${POST_COLS}&id=eq.${Number(id)}&deleted_at=is.null`)
  return rows[0] || null
}
