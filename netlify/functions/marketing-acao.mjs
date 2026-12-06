// Ações do painel Marketing AI que precisam do servidor (service role e chave
// do Claude). Só para admins: o browser manda o token da sessão do Supabase.
//   { action: 'estado' }               -> se o Claude está ligado e os últimos lotes
//   { action: 'imagem', id }           -> gera já a imagem de um post
//   { action: 'gerar', month?: 'YYYY-MM' } -> pede a proposta do mês (o seguinte, por omissão)
//   { action: 'recolher' }             -> vai já buscar propostas prontas
import { db, supabaseEnv, renderAndStore, renderStaleImages, getPost, publicImageUrl } from '../lib/marketing-db.mjs'
import { aiEnabled, aiModel, collectProposals, submitProposal, nextMonth } from '../lib/marketing-ai.mjs'

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function handle(d, user, body, { ai = aiEnabled(), anthropic } = {}) {
  switch (body.action) {
    case 'estado': {
      const batches = await d.get('marketing_batches?select=id,period_month,status,model,error,notes,input_tokens,output_tokens,created_at&period_month=not.is.null&order=created_at.desc&limit=6')
      return { ai, model: aiModel(), next: nextMonth(), batches: batches.map(({ notes, ...b }) => ({ ...b, posts: notes?.posts ?? null, problems: notes?.problems?.length ?? 0, claude_notes: notes?.claude_notes || null })) }
    }
    case 'imagem': {
      const post = await getPost(d, body.id)
      if (!post) return { error: 'Post não encontrado.', status: 404 }
      const path = await renderAndStore(d, post)
      return { image_path: path, url: publicImageUrl(d.url, path) }
    }
    case 'gerar': {
      if (!ai) return { error: 'O Claude ainda não está ligado: falta a variável ANTHROPIC_API_KEY no Netlify.', status: 400 }
      let target = nextMonth()
      if (body.month) {
        const m = /^(\d{4})-(\d{2})$/.exec(body.month)
        if (!m || +m[2] < 1 || +m[2] > 12) return { error: 'Mês inválido.', status: 400 }
        target = { year: +m[1], month: +m[2] }
      }
      const b = await submitProposal(d, { ...target, requestedBy: user.id, anthropic })
      return { batch: b.id }
    }
    case 'recolher': {
      const got = ai ? await collectProposals(d, { anthropic }) : []
      const images = await renderStaleImages(d)
      return { collected: got, images }
    }
    default:
      return { error: 'Ação desconhecida.', status: 400 }
  }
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
