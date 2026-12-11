import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runPublisher } from '../netlify/functions/marketing-publicar.mjs'
import { handle as acao } from '../netlify/functions/marketing-acao.mjs'
import { metaEnv, graph, fullCaption, publishInstagram, DEFAULT_PAGE_ID, DEFAULT_IG_USER_ID } from '../netlify/lib/marketing-meta.mjs'
import { pngToJpeg, renderPostImage } from '../netlify/lib/marketing-image.mjs'
import { imageHash } from '../src/lib/marketingImageKey.js'

const ENV = { token: 'TOKEN', pageId: 'PAGE', igId: 'IG', version: 'v24.0' }

const POST = {
  id: 7, status: 'publishing', caption: 'Joga connosco 👉 tugagames.pt', hashtags: ['#tugagames', '#discord', '#jogos'],
  template_key: 'discord', template_fields: { headline: 'Mini-jogos' }, image_path: 'posts/7-design-a.jpg', image_source: 'design', scheduled_at: '2026-12-08T19:30:00Z',
}
POST.image_hash = imageHash(POST)

// Graph API de mentira: regista os pedidos e responde por caminho.
function fakeMeta(routes) {
  const calls = []
  const fetchFn = async (url, init = {}) => {
    const u = new URL(url)
    const params = init.body ? Object.fromEntries(init.body) : Object.fromEntries(u.searchParams)
    const key = `${init.method || 'GET'} ${u.pathname.replace('/v24.0/', '')}`
    calls.push({ key, params, url, headers: init.headers || {} })
    let r = routes[key]
    if (typeof r === 'function') r = r(params)
    if (r === undefined) r = { status: 200, body: {} }
    if (!('status' in r)) r = { status: 200, body: r }
    return new Response(JSON.stringify(r.body), { status: r.status })
  }
  return { calls, fetchFn }
}

function fakeDb({ claimed = [], posts = [POST] } = {}) {
  const calls = []
  return {
    url: 'https://x.supabase.co',
    calls,
    get: async (path) => { calls.push(['get', path]); return posts },
    patch: async (table, filter, body) => { calls.push(['patch', table, filter, body]); return [] },
    rpc: async (name, args) => {
      calls.push(['rpc', name, args])
      if (name === 'marketing_claim_due') return claimed
      if (name === 'marketing_finish_target') return args.p_ok ? 'published' : 'failed'
      return 0
    },
    upload: async (path) => { calls.push(['upload', path]) },
    insert: async () => [],
  }
}

const OK_ROUTES = {
  'GET PAGE': { access_token: 'PAGE_TOKEN', name: 'Tuga Games PT' },
  'POST PAGE/photos': { id: 'photo1', post_id: 'PAGE_123' },
  'GET PAGE_123': { permalink_url: 'https://www.facebook.com/tugagamespt/posts/123' },
  'POST IG/media': { id: 'C1' },
  'GET C1': { status_code: 'FINISHED' },
  'POST IG/media_publish': { id: 'M1' },
  'GET M1': { permalink: 'https://www.instagram.com/p/abc/' },
}

test('variáveis: precisa do token; os IDs da Página e do Instagram já vêm por omissão', () => {
  assert.throws(() => metaEnv({}), /META_ACCESS_TOKEN/)
  const e = metaEnv({ META_ACCESS_TOKEN: ' t ' })
  assert.deepEqual([e.token, e.pageId, e.igId], ['t', DEFAULT_PAGE_ID, DEFAULT_IG_USER_ID])
  assert.equal(metaEnv({ META_ACCESS_TOKEN: 't', META_PAGE_ID: '9' }).pageId, '9')
})

test('texto publicado: legenda + hashtags', () => {
  assert.equal(fullCaption(POST), 'Joga connosco 👉 tugagames.pt\n\n#tugagames #discord #jogos')
})

test('publica no Facebook (com o token da Página) e no Instagram, e guarda os links', async () => {
  const meta = fakeMeta(OK_ROUTES)
  const d = fakeDb({ claimed: [{ target_id: 1, post_id: 7, channel: 'facebook' }, { target_id: 2, post_id: 7, channel: 'instagram' }] })
  const r = await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  assert.equal(r.results.filter((x) => x.ok).length, 2)
  const photo = meta.calls.find((c) => c.key === 'POST PAGE/photos')
  assert.equal(photo.params.access_token, 'PAGE_TOKEN')
  assert.equal(photo.params.url, 'https://x.supabase.co/storage/v1/object/public/marketing/posts/7-design-a.jpg')
  assert.match(photo.params.caption, /#tugagames #discord #jogos$/)
  assert.equal(meta.calls.find((c) => c.key === 'POST IG/media').params.access_token, 'TOKEN')
  const fin = d.calls.filter((c) => c[1] === 'marketing_finish_target').map((c) => c[2])
  assert.deepEqual(fin.map((f) => [f.p_target, f.p_ok, f.p_permalink]), [
    [1, true, 'https://www.facebook.com/tugagamespt/posts/123'],
    [2, true, 'https://www.instagram.com/p/abc/'],
  ])
  assert.ok(d.calls.some((c) => c[0] === 'patch' && c[1] === 'marketing_post_targets' && c[3].container_id === 'C1'), 'guarda o contentor do Instagram')
  assert.ok(!d.calls.some((c) => c[0] === 'upload'), 'não refaz o design')
})

test('sem nada na hora, não fala com a Meta', async () => {
  const meta = fakeMeta(OK_ROUTES)
  const r = await runPublisher(fakeDb(), { env: ENV, fetchFn: meta.fetchFn })
  assert.equal(r.claimed, 0)
  assert.equal(meta.calls.length, 0)
})

test('erros: token inválido não se repete; limite da Meta volta à fila', async () => {
  const meta = fakeMeta({ ...OK_ROUTES, 'GET PAGE': { status: 400, body: { error: { message: 'Invalid OAuth access token', code: 190 } } }, 'POST IG/media': { status: 400, body: { error: { message: 'rate', code: 4 } } } })
  const d = fakeDb({ claimed: [{ target_id: 1, post_id: 7, channel: 'facebook' }, { target_id: 2, post_id: 7, channel: 'instagram' }] })
  await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  const [fb, ig] = d.calls.filter((c) => c[1] === 'marketing_finish_target').map((c) => c[2])
  assert.equal(fb.p_ok, false)
  assert.equal(fb.p_retry, false)
  assert.match(fb.p_error, /META_ACCESS_TOKEN/)
  assert.equal(ig.p_retry, true)
})

test('sem token no Netlify: os destinos falham com a explicação, sem publicar', async () => {
  const saved = process.env.META_ACCESS_TOKEN
  delete process.env.META_ACCESS_TOKEN
  try {
    const d = fakeDb({ claimed: [{ target_id: 1, post_id: 7, channel: 'facebook' }] })
    const r = await runPublisher(d, { fetchFn: async () => { throw new Error('não devia chamar') } })
    assert.match(r.error, /META_ACCESS_TOKEN/)
    assert.equal(d.calls.find((c) => c[1] === 'marketing_finish_target')[2].p_retry, false)
  } finally { if (saved !== undefined) process.env.META_ACCESS_TOKEN = saved }
})

test('Campeões com [JOGADOR n] por preencher não saem', async () => {
  const post = { ...POST, template_key: 'campeoes', caption: 'Parabéns [JOGADOR 1]!', template_fields: { headline: 'Campeões', caption_source: 'Parabéns [JOGADOR 1]!' } }
  const meta = fakeMeta(OK_ROUTES)
  const d = fakeDb({ claimed: [{ target_id: 1, post_id: 7, channel: 'facebook' }], posts: [post] })
  await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  assert.ok(d.calls.some((c) => c[1] === 'marketing_fill_due_champions'), 'tenta preencher antes')
  assert.match(d.calls.find((c) => c[1] === 'marketing_finish_target')[2].p_error, /Campeões/)
  assert.ok(!meta.calls.some((c) => c.key.startsWith('POST')))
})

test('Instagram: espera a imagem processar; se demorar, volta a tentar com o mesmo contentor', async () => {
  let n = 0
  const meta = fakeMeta({ ...OK_ROUTES, 'GET C1': () => ({ status_code: ++n < 3 ? 'IN_PROGRESS' : 'FINISHED' }) })
  const r = await publishInstagram(graph(ENV, meta.fetchFn), ENV, { imageUrl: 'u', caption: 'c', wait: 1 })
  assert.equal(r.external_id, 'M1')
  const slow = fakeMeta({ ...OK_ROUTES, 'GET C9': { status_code: 'IN_PROGRESS' } })
  await assert.rejects(publishInstagram(graph(ENV, slow.fetchFn), ENV, { imageUrl: 'u', caption: 'c', containerId: 'C9', wait: 1, tries: 2 }), (e) => e.transient)
  assert.ok(!slow.calls.some((c) => c.key === 'POST IG/media'), 'reaproveita o contentor')
})

test('design em PNG: o Instagram recebe uma cópia em JPEG', async () => {
  const jpg = await renderPostImage({ template_key: 'discord', template_fields: { headline: 'x' } })
  const { Resvg } = await import('@resvg/resvg-js')
  const png = new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="red"/></svg>').render().asPng()
  const out = pngToJpeg(png)
  assert.equal(out[0], 0xff)
  assert.equal(out[1], 0xd8)
  assert.ok(jpg.length > 1000)
  const post = { ...POST, image_path: 'posts/7-design-a.png' }
  const meta = fakeMeta(OK_ROUTES)
  const base = meta.fetchFn
  const fetchFn = async (url, init = {}) => {
    if (url.includes('supabase.co')) return init.method === 'HEAD' ? new Response('', { status: 404 }) : new Response(png, { status: 200 })
    return base(url, init)
  }
  const d = fakeDb({ claimed: [{ target_id: 2, post_id: 7, channel: 'instagram' }], posts: [post] })
  await runPublisher(d, { env: ENV, fetchFn })
  assert.ok(d.calls.some((c) => c[0] === 'upload' && c[1] === 'posts/7-design-a-ig.jpg'))
  assert.match(meta.calls.find((c) => c.key === 'POST IG/media').params.image_url, /7-design-a-ig\.jpg$/)
})

test('painel: testar ligação mostra a Página e o Instagram sem publicar', async () => {
  const PERMS = { data: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish'].map((permission) => ({ permission, status: 'granted' })) }
  const meta = fakeMeta({ ...OK_ROUTES, 'GET me/permissions': PERMS, 'GET me/accounts': { data: [{ id: 'PAGE', tasks: ['CREATE_CONTENT', 'MANAGE'] }] }, 'GET IG': { username: 'tugagamespt' }, 'GET IG/content_publishing_limit': { data: [{ quota_usage: 1, config: { quota_total: 50 } }] } })
  const r = await acao(fakeDb(), {}, { action: 'meta-teste' }, { env: ENV, fetchFn: meta.fetchFn })
  assert.equal(r.ok, true)
  assert.equal(r.page.name, 'Tuga Games PT')
  assert.equal(r.instagram.username, 'tugagamespt')
  assert.ok(!meta.calls.some((c) => c.key.startsWith('POST')))
  const bad = await acao(fakeDb(), {}, { action: 'meta-teste' }, { env: ENV, fetchFn: fakeMeta({ 'GET PAGE': { status: 400, body: { error: { message: 'x', code: 200 } } } }).fetchFn })
  assert.equal(bad.ok, false)
  assert.match(bad.problems.join(' '), /Página: .*permissão/)
})

test('Facebook: o tugagames.pt do texto passa a link com UTM; Instagram fica igual', async () => {
  const { trackedLinks } = await import('../netlify/lib/marketing-meta.mjs')
  assert.equal(trackedLinks('Joga já 👉 tugagames.pt', 'facebook'), 'Joga já 👉 tugagames.pt/fb/post')
  assert.equal(trackedLinks('No tugagames.pt há jogos. https://tugagames.pt/', 'facebook'), 'No tugagames.pt há jogos. tugagames.pt/fb/post')
  assert.equal(trackedLinks('vê tugagames.pt/emoji-do-dia ou @tugagames.pt', 'facebook'), 'vê tugagames.pt/emoji-do-dia ou @tugagames.pt')
  assert.equal(trackedLinks('👉 tugagames.pt', 'instagram'), '👉 tugagames.pt')
  const meta = fakeMeta(OK_ROUTES)
  const d = fakeDb({ claimed: [{ target_id: 1, post_id: 7, channel: 'facebook' }, { target_id: 2, post_id: 7, channel: 'instagram' }] })
  await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  assert.match(meta.calls.find((c) => c.key === 'POST PAGE/photos').params.caption, /tugagames\.pt\/fb\/post/)
  assert.doesNotMatch(meta.calls.find((c) => c.key === 'POST IG/media').params.caption, /\/fb/)
})

test('testar ligação: diz que permissões faltam ao token', async () => {
  const meta = fakeMeta({ ...OK_ROUTES, 'GET me/permissions': { data: [{ permission: 'pages_show_list', status: 'granted' }, { permission: 'pages_manage_posts', status: 'declined' }] }, 'GET me/accounts': { data: [{ id: 'PAGE', tasks: ['ANALYZE'] }] }, 'GET IG': { username: 'tugagamespt' } })
  const r = await acao(fakeDb(), {}, { action: 'meta-teste' }, { env: ENV, fetchFn: meta.fetchFn })
  assert.equal(r.ok, false)
  assert.deepEqual(r.permissions.missing, ['pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish'])
  assert.match(r.problems.join(' '), /pages_manage_posts/)
  assert.match(r.problems.join(' '), /criar conteúdo/)
})

const REEL = { ...POST, id: 9, format: 'reel', video_path: 'posts/9-reel-a.mp4', image_path: 'posts/9-design-a.jpg' }
REEL.image_hash = imageHash(REEL)
const REEL_ROUTES = {
  ...OK_ROUTES,
  'POST PAGE/video_reels': (p) => (p.upload_phase === 'start' ? { video_id: 'V1', upload_url: 'https://rupload.test/up/V1' } : { success: true }),
  'POST /up/V1': { success: true },
  'GET V1': { permalink_url: '/reel/V1' },
}

test('Reel: sai como Reel no Instagram (vídeo + capa) e no Facebook (carregamento pelo URL)', async () => {
  const meta = fakeMeta(REEL_ROUTES)
  const d = fakeDb({ posts: [REEL], claimed: [{ target_id: 1, post_id: 9, channel: 'facebook' }, { target_id: 2, post_id: 9, channel: 'instagram' }] })
  const r = await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  assert.equal(r.results.filter((x) => x.ok).length, 2)
  const base = 'https://x.supabase.co/storage/v1/object/public/marketing/'
  const ig = meta.calls.find((c) => c.key === 'POST IG/media').params
  assert.deepEqual([ig.media_type, ig.video_url, ig.cover_url, ig.share_to_feed], ['REELS', base + 'posts/9-reel-a.mp4', base + 'posts/9-design-a.jpg', 'true'])
  const up = meta.calls.find((c) => c.key === 'POST /up/V1')
  assert.equal(up.headers.Authorization, 'OAuth PAGE_TOKEN')
  assert.equal(up.headers.file_url, base + 'posts/9-reel-a.mp4')
  const fin = meta.calls.filter((c) => c.key === 'POST PAGE/video_reels').map((c) => c.params)
  assert.deepEqual(fin.map((x) => x.upload_phase), ['start', 'finish'])
  assert.equal(fin[1].video_state, 'PUBLISHED')
  assert.match(fin[1].description, /tugagames\.pt\/fb\/post/)
  assert.ok(!meta.calls.some((c) => c.key === 'POST PAGE/photos'), 'não publica como foto')
  const links = d.calls.filter((c) => c[1] === 'marketing_finish_target').map((c) => c[2].p_permalink)
  assert.deepEqual(links, ['https://www.facebook.com/reel/V1', 'https://www.instagram.com/p/abc/'])
})

test('Reel: vídeo ainda a processar no Instagram volta à fila sem contar como tentativa', async () => {
  const meta = fakeMeta({ ...REEL_ROUTES, 'GET C1': { status_code: 'IN_PROGRESS' } })
  const d = fakeDb({ posts: [REEL], claimed: [{ target_id: 2, post_id: 9, channel: 'instagram' }] })
  const r = await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn, reelWait: 1 })
  assert.equal(r.results[0].pending, true)
  assert.ok(d.calls.some((c) => c[1] === 'marketing_requeue_target' && c[2].p_target === 2))
  assert.ok(!d.calls.some((c) => c[1] === 'marketing_finish_target'))
  assert.ok(d.calls.some((c) => c[0] === 'patch' && c[3].container_id === 'C1'), 'guarda o contentor para continuar')
  // Na volta seguinte reaproveita o contentor.
  const meta2 = fakeMeta(REEL_ROUTES)
  const d2 = fakeDb({ posts: [REEL], claimed: [{ target_id: 2, post_id: 9, channel: 'instagram', container_id: 'C1' }] })
  await runPublisher(d2, { env: ENV, fetchFn: meta2.fetchFn })
  assert.ok(!meta2.calls.some((c) => c.key === 'POST IG/media'))
  assert.ok(meta2.calls.some((c) => c.key === 'POST IG/media_publish'))
})

test('Reel sem vídeo não sai', async () => {
  const meta = fakeMeta(REEL_ROUTES)
  const d = fakeDb({ posts: [{ ...REEL, video_path: null }], claimed: [{ target_id: 2, post_id: 9, channel: 'instagram' }] })
  await runPublisher(d, { env: ENV, fetchFn: meta.fetchFn })
  const f = d.calls.find((c) => c[1] === 'marketing_finish_target')[2]
  assert.equal(f.p_ok, false)
  assert.match(f.p_error, /vídeo/)
  assert.equal(meta.calls.length, 0)
})
