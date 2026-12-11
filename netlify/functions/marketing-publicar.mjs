// Publica os posts aprovados à hora marcada (função agendada do Netlify, de
// 5 em 5 minutos). Para cada destino (Facebook / Instagram) que já está na
// hora: reserva-o na base de dados (para nunca sair duas vezes), garante a
// imagem, publica pela Graph API da Meta e guarda o link ou o erro.
// Precisa de SUPABASE_SERVICE_ROLE_KEY e META_ACCESS_TOKEN.
import { db, supabaseEnv, renderAndStore, publicImageUrl } from '../lib/marketing-db.mjs'
import { metaEnv, graph, fullCaption, publishFacebook, publishInstagram, publishFacebookReel, publishInstagramReel, MetaError } from '../lib/marketing-meta.mjs'
import { pngToJpeg } from '../lib/marketing-image.mjs'
import { imageIsStale } from '../../src/lib/marketingImageKey.js'
import { PLACEHOLDER } from '../../src/lib/marketingRules.js'

export const config = { schedule: '*/5 * * * *' }

const COLS = 'id,status,caption,hashtags,template_key,template_fields,image_path,image_hash,image_source,scheduled_at,format,video_path'

// O Instagram só aceita JPEG: um design em PNG ganha uma cópia em JPEG.
async function instagramImage(d, post, url, fetchFn) {
  if (!/\.png$/i.test(post.image_path)) return url
  const jpgPath = post.image_path.replace(/\.png$/i, '-ig.jpg')
  const head = await fetchFn(publicImageUrl(d.url, jpgPath), { method: 'HEAD' }).catch(() => null)
  if (!head?.ok) {
    const res = await fetchFn(url)
    if (!res.ok) throw new MetaError(`Não consegui ler a imagem do post (${res.status}).`, { transient: true })
    await d.upload(jpgPath, pngToJpeg(new Uint8Array(await res.arrayBuffer())))
  }
  return publicImageUrl(d.url, jpgPath)
}

async function publishTarget(d, call, env, target, post, fetchFn, reelWait) {
  const fields = Object.entries(post.template_fields || {}).filter(([k, v]) => k !== 'caption_source' && typeof v === 'string').map(([, v]) => v)
  const text = [post.caption, ...fields].join('\n')
  if (PLACEHOLDER.test(text)) throw new MetaError('Os nomes dos Campeões ainda não estão preenchidos ([JOGADOR n]).')
  let path = post.image_path
  if (!path || imageIsStale(post)) {
    path = await renderAndStore(d, post)
    post = { ...post, image_path: path }
  }
  const url = publicImageUrl(d.url, path)
  const caption = fullCaption(post, target.channel)
  const saveContainer = (id) => d.patch('marketing_post_targets', `id=eq.${target.target_id}`, { container_id: id })
  if (post.format === 'reel') {
    if (!post.video_path) throw new MetaError('Falta o vídeo do Reel.')
    const videoUrl = publicImageUrl(d.url, post.video_path)
    if (target.channel === 'facebook') return publishFacebookReel(call, env, { videoUrl, caption, fetchFn })
    return publishInstagramReel(call, env, {
      videoUrl, caption, coverUrl: await instagramImage(d, post, url, fetchFn), containerId: target.container_id, onContainer: saveContainer, ...(reelWait != null ? { wait: reelWait } : {}),
    })
  }
  if (target.channel === 'facebook') return publishFacebook(call, env, { imageUrl: url, caption })
  return publishInstagram(call, env, {
    imageUrl: await instagramImage(d, post, url, fetchFn),
    caption,
    containerId: target.container_id,
    onContainer: saveContainer,
  })
}

export async function runPublisher(d, { env, fetchFn = fetch, limit = 4, reelWait = null } = {}) {
  const claimed = await d.rpc('marketing_claim_due', { p_limit: limit })
  if (!claimed?.length) return { claimed: 0, results: [] }
  if (!env) {
    try { env = metaEnv() } catch (e) {
      for (const t of claimed) await d.rpc('marketing_finish_target', { p_target: t.target_id, p_ok: false, p_error: e.message, p_retry: false })
      return { claimed: claimed.length, error: e.message }
    }
  }
  const call = graph(env, fetchFn)
  const ids = [...new Set(claimed.map((t) => t.post_id))]
  const load = async () => Object.fromEntries((await d.get(`marketing_posts?select=${COLS}&id=in.(${ids.join(',')})`)).map((p) => [p.id, p]))
  let posts = await load()
  // Campeões: os nomes finais entram mesmo antes de publicar.
  if (Object.values(posts).some((p) => p.template_key === 'campeoes')) {
    await d.rpc('marketing_fill_due_champions').catch(() => {})
    posts = await load()
  }
  const results = []
  for (const t of claimed) {
    const post = posts[t.post_id]
    try {
      if (!post) throw new MetaError('O post foi apagado.')
      const r = await publishTarget(d, call, env, t, post, fetchFn, reelWait)
      const status = await d.rpc('marketing_finish_target', { p_target: t.target_id, p_ok: true, p_external_id: r.external_id, p_permalink: r.permalink })
      results.push({ post: t.post_id, channel: t.channel, ok: true, permalink: r.permalink, post_status: status })
    } catch (e) {
      if (e instanceof MetaError && e.pending) {
        const status = await d.rpc('marketing_requeue_target', { p_target: t.target_id, p_note: e.message })
        results.push({ post: t.post_id, channel: t.channel, ok: false, pending: true, post_status: status })
        continue
      }
      const transient = e instanceof MetaError ? e.transient : true
      const status = await d.rpc('marketing_finish_target', { p_target: t.target_id, p_ok: false, p_error: e.message, p_retry: transient })
      results.push({ post: t.post_id, channel: t.channel, ok: false, error: e.message, retry: transient, post_status: status })
    }
  }
  return { claimed: claimed.length, results }
}

export default async () => {
  let d
  try { d = db(supabaseEnv()) } catch (e) {
    console.log('marketing-publicar:', e.message)
    return new Response(e.message, { status: 200 })
  }
  try {
    const r = await runPublisher(d)
    if (r.claimed) console.log('marketing-publicar:', JSON.stringify(r))
    return new Response(JSON.stringify(r), { status: 200, headers: { 'Content-Type': 'application/json' } })
  } catch (e) {
    console.log('marketing-publicar: erro', e.message)
    return new Response(e.message, { status: 200 })
  }
}
