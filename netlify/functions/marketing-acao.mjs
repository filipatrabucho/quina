// Ações do painel Marketing AI que precisam do servidor (service role). Só
// para admins: o browser manda o token da sessão do Supabase.
//   { action: 'imagem', id } -> gera já a imagem de template de um post
import { db, supabaseEnv, renderAndStore, getPost, publicImageUrl } from '../lib/marketing-db.mjs'

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function handle(d, user, body) {
  if (body.action !== 'imagem') return { error: 'Ação desconhecida.', status: 400 }
  const post = await getPost(d, body.id)
  if (!post) return { error: 'Post não encontrado.', status: 404 }
  if (post.image_source === 'design') return { error: 'Este post tem o design do Claude Design; pede ao Claude para o refazer.', status: 400 }
  const path = await renderAndStore(d, post)
  return { image_path: path, url: publicImageUrl(d.url, path) }
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Usa POST.' }, 405)
  let d
  try { d = db(supabaseEnv()) } catch (e) { return json({ error: e.message }, 500) }
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  const user = await d.adminFromToken(token).catch(() => null)
  if (!user) return json({ error: 'Só para admins.' }, 403)
  let body
  try { body = await req.json() } catch { return json({ error: 'Pedido inválido.' }, 400) }
  try {
    const r = await handle(d, user, body)
    return json(r, r.status || 200)
  } catch (e) {
    return json({ error: e.message }, 400)
  }
}
