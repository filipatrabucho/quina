// Chamadas do painel Marketing AI. Tudo passa pelas funções SQL de
// supabase/schema-marketing.sql: o browser nunca vê chaves nem tokens.
import { supabase } from './supabaseClient.js'

export class ConflictError extends Error {}

function fail(error) {
  const msg = error?.message || 'Erro desconhecido.'
  if (/conflito/.test(msg)) throw new ConflictError('Este post foi alterado noutra janela. Recarreguei a versão atual.')
  if (/marketing_|does not exist|schema cache/.test(msg)) throw new Error('Falta correr o supabase/schema-marketing.sql no Supabase.')
  throw new Error(msg)
}

const COLS = 'id, status, objective, caption, hashtags, template_key, template_fields, image_path, image_hash, image_source, format, video_path, scheduled_at, ai_generated, ai_original, rationale, reject_reason, approved_at, lock_version, created_at, updated_at, marketing_post_targets (channel, status, permalink, last_error)'

export async function listPosts() {
  const { data, error } = await supabase.from('marketing_posts').select(COLS).order('scheduled_at')
  if (error) fail(error)
  return data.map((p) => ({ ...p, channels: (p.marketing_post_targets || []).filter((t) => t.status !== 'cancelled').map((t) => t.channel) }))
}

export async function getRevisions(postId) {
  const { data, error } = await supabase.from('marketing_revisions').select('id, changes, created_at').eq('post_id', postId).order('created_at', { ascending: false })
  if (error) fail(error)
  return data
}

const editable = (p) => ({
  objective: p.objective,
  caption: p.caption,
  hashtags: p.hashtags,
  template_key: p.template_key,
  template_fields: p.template_fields,
  scheduled_at: p.scheduled_at,
})

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args)
  if (error) fail(error)
  return data
}

export const createPost = (p) => rpc('marketing_post_create', { p: editable(p) })
export const updatePost = (p) => rpc('marketing_post_update', { p_id: p.id, p_lock: p.lock_version, p: editable(p) })
export const approvePost = (p, channels) => rpc('marketing_post_approve', { p_id: p.id, p_lock: p.lock_version, p_channels: channels, p_scheduled_at: p.scheduled_at })
export const rejectPost = (p, reason) => rpc('marketing_post_reject', { p_id: p.id, p_lock: p.lock_version, p_reason: reason })
export const cancelPost = (p) => rpc('marketing_post_cancel', { p_id: p.id, p_lock: p.lock_version })
export const deletePost = (p) => rpc('marketing_post_delete', { p_id: p.id, p_lock: p.lock_version })
export const retryPost = (p) => rpc('marketing_post_retry', { p_id: p.id })

// Nomes dos campeões a partir do ranking (função SQL; não tira a aprovação).
export const fillChampions = (p) => rpc('marketing_fill_champions', { p_id: p.id, p_lock: p.lock_version })

// URL pública da imagem final (bucket "marketing" do Supabase).
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
export const imageUrl = (path) => (path ? `${SUPABASE_URL}/storage/v1/object/public/marketing/${path}` : null)

// Ações que precisam do servidor (netlify/functions/marketing-acao.mjs):
// gerar a imagem de template de um post feito à mão.
export async function serverAction(action, extra = {}) {
  const { data } = await supabase.auth.getSession()
  let res
  try {
    res = await fetch('/.netlify/functions/marketing-acao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` },
      body: JSON.stringify({ action, ...extra }),
    })
  } catch {
    throw new Error('Sem ligação ao servidor.')
  }
  const body = await res.json().catch(() => null)
  if (!body) throw new Error('As funções do Netlify não respondem aqui (só funcionam no site publicado ou com netlify dev).')
  if (!res.ok || body.error) throw new Error(body.error || `Erro ${res.status}`)
  return body
}

// Propostas mensais do Claude (lotes), mais recentes primeiro.
export async function listBatches() {
  const { data, error } = await supabase.from('marketing_batches').select('id, period_month, status, model, error, notes, created_at').not('period_month', 'is', null).order('created_at', { ascending: false }).limit(6)
  if (error) fail(error)
  return data
}
