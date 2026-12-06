import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSlots, specialDates, responseSchema, postsFromResponse, buildRequest, nextMonth, lisbonDay, submitProposal, collectProposals } from '../netlify/lib/marketing-ai.mjs'
import { runHourly } from '../netlify/functions/marketing-diario.mjs'
import { handle } from '../netlify/functions/marketing-acao.mjs'
import { renderPostImage, imageText } from '../netlify/lib/marketing-image.mjs'
import { imageHash, imageIsStale } from '../src/lib/marketingImageKey.js'
import { validatePost } from '../src/lib/marketingRules.js'

const NOW = Date.parse('2027-02-16T10:00:00Z')

test('vagas de março de 2027: ter/qui/sex, Campeões no dia 1 e hora de Lisboa', () => {
  const slots = buildSlots(2027, 3)
  assert.equal(slots[0].slot_id, '2027-03-01-campeoes')
  assert.equal(slots[0].fixed, 'campeoes')
  assert.equal(slots[0].scheduled_at, '2027-03-01T15:00:00.000Z')
  assert.equal(slots.length, 1 + 5 + 4 + 4)
  // Muda a hora a 28 de março: terça 30 às 19:30 de Lisboa = 18:30 UTC.
  assert.equal(slots.find((s) => s.date === '2027-03-30').scheduled_at, '2027-03-30T18:30:00.000Z')
  const busy = buildSlots(2027, 3, { busyDays: new Set(['2027-03-01', '2027-03-02']) })
  assert.equal(busy.length, slots.length - 2)
})

test('datas especiais: Carnaval e Páscoa mudam com o ano', () => {
  assert.deepEqual(specialDates(2027, 2).map((d) => d.name), ['Carnaval', 'Dia dos Namorados'])
  assert.ok(specialDates(2027, 3).some((d) => d.date === '2027-03-28' && d.name === 'Páscoa'))
  assert.ok(specialDates(2027, 12).some((d) => d.name === 'Natal'))
})

test('mês seguinte e dia em Lisboa', () => {
  assert.deepEqual(nextMonth(Date.parse('2027-06-30T23:30:00Z')), { year: 2027, month: 8 }, 'já é 1 de julho em Lisboa')
  assert.deepEqual(nextMonth(Date.parse('2026-12-31T12:00:00Z')), { year: 2027, month: 1 })
  assert.equal(lisbonDay(Date.parse('2027-07-14T23:30:00Z')), 15)
})

test('schema da resposta: só vagas e templates que existem, sem campos a mais', () => {
  const slots = buildSlots(2027, 3)
  const s = responseSchema(slots)
  const item = s.properties.posts.items
  assert.equal(s.additionalProperties, false)
  assert.equal(item.additionalProperties, false)
  assert.deepEqual(item.required.sort(), Object.keys(item.properties).sort())
  assert.equal(item.properties.slot_id.enum.length, slots.length)
  assert.ok(item.properties.template_key.enum.includes('campeoes'))
  const req = buildRequest({ year: 2027, month: 3, slots })
  assert.equal(req.output_config.format.type, 'json_schema')
  assert.deepEqual(req.thinking, { type: 'adaptive' })
  assert.match(req.messages[0].content, /2027-03-01-campeoes.*OBRIGATÓRIO/)
  assert.match(req.messages[0].content, /Páscoa/)
})

const slots = buildSlots(2027, 3).slice(0, 3)
const reply = {
  notes: 'Março com Páscoa.',
  posts: [
    { slot_id: slots[0].slot_id, objective: 'interacao', template_key: 'discord', headline: 'ignorado', subtitle: 'x', pill: 'x', caption: 'Campeões de fevereiro: [JOGADOR 1], [JOGADOR 2] e [JOGADOR 3]! tugagames.pt', hashtags: ['#tugagames', 'Ranking', '#campeoes'], alt_text: 'Pódio', rationale: 'Dia 1.' },
    { slot_id: slots[1].slot_id, objective: 'jogo_destaque', template_key: 'impostor', headline: 'Um de vocês mente.', subtitle: 'Vota antes que seja tarde.', pill: 'Jogo da semana', caption: 'Joga já, sem conta! tugagames.pt', hashtags: ['#tugagames', '#impostor', '#discord'], alt_text: 'Nave', rationale: 'Terça à noite.' },
    { slot_id: slots[1].slot_id, objective: 'interacao', template_key: 'pergunta', headline: 'Duplicado', subtitle: '', pill: '', caption: 'x', hashtags: [], alt_text: '', rationale: '' },
    { slot_id: 'nao-existe', objective: 'interacao', template_key: 'pergunta', headline: 'x', subtitle: '', pill: '', caption: 'x', hashtags: [], alt_text: '', rationale: '' },
  ],
}

test('da resposta aos rascunhos: Campeões forçado, hashtags arrumadas, avisos e vagas em falta', () => {
  const { rows, problems, missing } = postsFromResponse(reply, slots, 7, NOW)
  assert.equal(rows.length, 2)
  const [champ, imp] = rows
  assert.equal(champ.template_key, 'campeoes')
  assert.equal(champ.objective, 'ranking')
  assert.equal(champ.template_fields.headline, 'Os campeões do mês.')
  assert.deepEqual(champ.hashtags, ['#tugagames', '#ranking', '#campeoes'])
  assert.equal(champ.status, 'draft')
  assert.equal(champ.ai_generated, true)
  assert.equal(champ.batch_id, 7)
  assert.deepEqual(validatePost(champ, { now: NOW }), [], 'os marcadores são permitidos nos Campeões')
  assert.equal(imp.template_fields.variant, 'FB-Impostor-2027')
  assert.equal(problems.length, 1)
  assert.match(problems[0].errors.join(), /sem conta/)
  assert.deepEqual(missing, [slots[2].slot_id])
})

test('marcadores [JOGADOR] fora dos Campeões não passam', () => {
  const p = { caption: 'Parabéns [JOGADOR 1]!', hashtags: ['#a', '#b', '#c'], template_key: 'discord', template_fields: { headline: 'x' }, scheduled_at: '2027-03-02T10:00:00Z' }
  assert.match(validatePost(p, { now: NOW }).join(), /marcadores/)
})

test('impressão digital da imagem: muda com o texto da imagem, não com a legenda', () => {
  const p = { template_key: 'discord', template_fields: { headline: 'A', subtitle: 'B', pill: 'C' }, caption: 'x' }
  assert.equal(imageHash(p), imageHash({ ...p, caption: 'outro' }))
  assert.notEqual(imageHash(p), imageHash({ ...p, template_fields: { ...p.template_fields, headline: 'Z' } }))
  assert.ok(imageIsStale({ ...p, image_path: null }))
  assert.ok(!imageIsStale({ ...p, image_path: 'x.jpg', image_hash: imageHash(p) }))
})

test('imagem final: JPEG 1080×1080, sem emojis no texto', async () => {
  assert.equal(imageText('Bom dia ☕ malta 🇵🇹!'), 'Bom dia malta !')
  const jpg = await renderPostImage({ template_key: 'campeoes', template_fields: { headline: 'Os campeões do mês.', period_label: 'Fevereiro 2027', players: [{ name: 'ana', wins: 9 }, { name: 'rui', wins: 4 }, { name: 'zé', wins: 1 }] } })
  assert.equal(jpg[0], 0xff)
  assert.equal(jpg[1], 0xd8)
  // Tamanho no marcador SOF0: altura e largura.
  const i = jpg.indexOf(Buffer.from([0xff, 0xc0]))
  assert.equal(jpg.readUInt16BE(i + 5), 1080)
  assert.equal(jpg.readUInt16BE(i + 7), 1080)
})

// Base de dados falsa (só o que as funções usam).
function fakeDb(tables) {
  const calls = []
  const pick = (path) => tables[path.split('?')[0]] || []
  return {
    url: 'https://x.supabase.co',
    calls,
    get: async (path) => { calls.push(['get', path]); return typeof pick(path) === 'function' ? pick(path)(path) : pick(path) },
    insert: async (table, rows) => { calls.push(['insert', table, rows]); return (Array.isArray(rows) ? rows : [rows]).map((r, i) => ({ id: 100 + i, ...r })) },
    patch: async (table, filter, body) => { calls.push(['patch', table, filter, body]); return [] },
    rpc: async (name) => { calls.push(['rpc', name]); return 0 },
    upload: async (path) => { calls.push(['upload', path]) },
    audit: async (...a) => { calls.push(['audit', ...a]) },
  }
}

function fakeAnthropic(message, status = 'ended') {
  const created = []
  return {
    created,
    messages: {
      batches: {
        create: async (b) => { created.push(b); return { id: 'msgbatch_1' } },
        retrieve: async () => ({ processing_status: status }),
        results: async () => (async function* () { yield { custom_id: 'mkt-2027-03', result: { type: 'succeeded', message } } })(),
      },
    },
  }
}

test('pedir a proposta: um lote por mês, com as vagas livres', async () => {
  const d = fakeDb({
    marketing_batches: (p) => [],
    marketing_posts: (p) => (p.includes('scheduled_at=gte') && p.includes('lt.') ? [{ scheduled_at: '2027-03-02T19:30:00Z' }] : []),
  })
  const a = fakeAnthropic(null)
  const b = await submitProposal(d, { year: 2027, month: 3, anthropic: a, now: NOW })
  assert.equal(b.anthropic_batch_id, 'msgbatch_1')
  assert.equal(b.period_month, '2027-03-01')
  const params = a.created[0].requests[0].params
  assert.ok(!params.messages[0].content.includes('2027-03-02-'), 'o dia 2 já tinha post')
  assert.equal(b.notes.slots.length, 13)

  const busy = fakeDb({ marketing_batches: [{ id: 1, status: 'ready' }] })
  await assert.rejects(submitProposal(busy, { year: 2027, month: 3, anthropic: a, now: NOW }), /Já há uma proposta para março/)
})

test('recolher: cria os rascunhos e fecha o lote; recusa e corte dão erro', async () => {
  const batch = { id: 9, period_month: '2027-03-01', anthropic_batch_id: 'msgbatch_1', notes: { slots }, created_at: '2027-02-16T09:00:00Z' }
  const ok = { stop_reason: 'end_turn', usage: { input_tokens: 1000, output_tokens: 500 }, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(reply) }] }
  const d = fakeDb({ marketing_batches: [batch] })
  const r = await collectProposals(d, { anthropic: fakeAnthropic(ok), now: NOW })
  assert.deepEqual(r, [{ batch: 9, posts: 2, problems: 1 }])
  const ins = d.calls.find((c) => c[0] === 'insert' && c[1] === 'marketing_posts')
  assert.equal(ins[2].length, 2)
  const done = d.calls.find((c) => c[0] === 'patch' && c[1] === 'marketing_batches')
  assert.equal(done[3].status, 'ready')
  assert.equal(done[3].output_tokens, 500)

  const refused = fakeDb({ marketing_batches: [batch] })
  await collectProposals(refused, { anthropic: fakeAnthropic({ ...ok, stop_reason: 'refusal' }), now: NOW })
  assert.equal(refused.calls.find((c) => c[0] === 'patch')[3].status, 'failed')

  const waiting = fakeDb({ marketing_batches: [batch] })
  assert.deepEqual(await collectProposals(waiting, { anthropic: fakeAnthropic(ok, 'in_progress'), now: NOW }), [])
  assert.ok(!waiting.calls.some((c) => c[0] === 'patch'))
})

test('trabalho de hora a hora: sem chave do Claude só faz campeões e imagens', async () => {
  const d = fakeDb({ marketing_posts: [] })
  const r = await runHourly(d, { now: NOW, ai: false })
  assert.deepEqual(Object.keys(r), ['campeoes', 'imagens'])
  assert.ok(d.calls.some((c) => c[0] === 'rpc' && c[1] === 'marketing_fill_due_champions'))
})

test('trabalho de hora a hora: a partir do dia 15 pede o mês seguinte uma vez', async () => {
  const d = fakeDb({ marketing_batches: [], marketing_posts: [] })
  const a = fakeAnthropic(null)
  const r = await runHourly(d, { now: NOW, ai: true, anthropic: a })
  assert.deepEqual(r.pedir, { batch: 100 })
  const early = await runHourly(fakeDb({}), { now: Date.parse('2027-02-10T10:00:00Z'), ai: true, anthropic: fakeAnthropic(null) })
  assert.equal(early.pedir, undefined)
  const again = await runHourly(fakeDb({ marketing_batches: [{ status: 'ready' }] }), { now: NOW, ai: true, anthropic: a })
  assert.equal(again.pedir, 'já pedida')
})

test('ação do painel: gerar sem a chave explica o que falta', async () => {
  const r = await handle(fakeDb({}), { id: 'u' }, { action: 'gerar' }, { ai: false })
  assert.equal(r.status, 400)
  assert.match(r.error, /ANTHROPIC_API_KEY/)
  assert.equal((await handle(fakeDb({}), { id: 'u' }, { action: 'xpto' })).status, 400)
})
