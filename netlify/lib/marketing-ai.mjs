// Proposta do mês feita pelo Claude (docs/marketing-ai.md, "Integração com o
// Claude"). Vai pela Message Batches API: o pedido entra num segundo (as
// funções agendadas do Netlify só têm 30 s) e o trabalho de hora a hora vai
// buscar o resultado quando estiver pronto. Custa metade de um pedido normal.
//
// Variáveis no Netlify: ANTHROPIC_API_KEY (obrigatória para ligar) e,
// opcional, ANTHROPIC_MODEL (por omissão claude-opus-5-5).
import Anthropic from '@anthropic-ai/sdk'
import { MARKETING_TEMPLATES, TEMPLATE_KEYS, OBJECTIVES } from '../../src/data/marketingTemplates.js'
import { GAMES } from '../../src/data/games.js'
import { validatePost, toLisbonInput, fromLisbonInput } from '../../src/lib/marketingRules.js'
import { PROMPT_VERSION, SYSTEM_PROMPT } from './marketing-prompt.mjs'

export const DEFAULT_MODEL = 'claude-opus-5-5'
export const aiModel = () => process.env.ANTHROPIC_MODEL || DEFAULT_MODEL
export const aiEnabled = () => !!process.env.ANTHROPIC_API_KEY

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

const pad = (n) => String(n).padStart(2, '0')
export const monthKey = (y, m) => `${y}-${pad(m)}`

// O mês seguinte ao de "agora", em Lisboa.
export function nextMonth(now = Date.now()) {
  const [y, m] = toLisbonInput(new Date(now).toISOString()).slice(0, 7).split('-').map(Number)
  return m === 12 ? { year: y + 1, month: 1 } : { year: y, month: m + 1 }
}

export const lisbonDay = (now = Date.now()) => Number(toLisbonInput(new Date(now).toISOString()).slice(8, 10))

// Domingo de Páscoa (algoritmo de Gauss/Meeus).
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(y, month - 1, day))
}

// Datas que contam para posts em Portugal.
export function specialDates(year, month) {
  const e = easter(year)
  const shift = (days) => new Date(e.getTime() + days * 86400000)
  const firstSunday = (m) => { const d = new Date(Date.UTC(year, m - 1, 1)); d.setUTCDate(1 + ((7 - d.getUTCDay()) % 7)); return d }
  const list = [
    [new Date(Date.UTC(year, 0, 1)), 'Ano Novo'],
    [new Date(Date.UTC(year, 0, 6)), 'Dia de Reis'],
    [shift(-47), 'Carnaval'],
    [new Date(Date.UTC(year, 1, 14)), 'Dia dos Namorados'],
    [new Date(Date.UTC(year, 2, 19)), 'Dia do Pai'],
    [shift(-2), 'Sexta-feira Santa'],
    [e, 'Páscoa'],
    [new Date(Date.UTC(year, 3, 25)), '25 de Abril'],
    [new Date(Date.UTC(year, 4, 1)), 'Dia do Trabalhador'],
    [firstSunday(5), 'Dia da Mãe'],
    [new Date(Date.UTC(year, 5, 1)), 'Dia da Criança'],
    [new Date(Date.UTC(year, 5, 10)), 'Dia de Portugal'],
    [new Date(Date.UTC(year, 5, 13)), 'Santo António'],
    [new Date(Date.UTC(year, 5, 24)), 'São João'],
    [new Date(Date.UTC(year, 7, 15)), 'Assunção (feriado)'],
    [new Date(Date.UTC(year, 8, 15)), 'Regresso às aulas (aprox.)'],
    [new Date(Date.UTC(year, 9, 5)), 'Implantação da República'],
    [new Date(Date.UTC(year, 9, 31)), 'Halloween'],
    [new Date(Date.UTC(year, 10, 1)), 'Dia de Todos os Santos'],
    [new Date(Date.UTC(year, 11, 1)), 'Restauração da Independência'],
    [new Date(Date.UTC(year, 11, 8)), 'Imaculada Conceição'],
    [new Date(Date.UTC(year, 11, 24)), 'Consoada'],
    [new Date(Date.UTC(year, 11, 25)), 'Natal'],
    [new Date(Date.UTC(year, 11, 31)), 'Passagem de ano'],
  ]
  return list.filter(([d]) => d.getUTCMonth() === month - 1).map(([d, name]) => ({ date: d.toISOString().slice(0, 10), name }))
}

// As vagas do mês: terça 19:30, quinta 09:00 e sexta 19:00 (o ritmo do plano
// da folha) e os Campeões no dia 1 às 15:00. Os dias que já têm um post ficam
// de fora.
export function buildSlots(year, month, { busyDays = new Set() } = {}) {
  const slots = []
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const rhythm = { 2: '19:30', 4: '09:00', 5: '19:00' }
  for (let d = 1; d <= days; d++) {
    const date = `${year}-${pad(month)}-${pad(d)}`
    const wd = new Date(Date.UTC(year, month - 1, d)).getUTCDay()
    if (busyDays.has(date)) continue
    if (d === 1) slots.push({ slot_id: `${date}-campeoes`, date, time: '15:00', weekday: WEEKDAYS[wd], fixed: 'campeoes' })
    else if (rhythm[wd]) slots.push({ slot_id: `${date}-${WEEKDAYS[wd]}`, date, time: rhythm[wd], weekday: WEEKDAYS[wd] })
  }
  return slots.map((s) => ({ ...s, scheduled_at: fromLisbonInput(`${s.date}T${s.time}`) }))
}

export function responseSchema(slots) {
  return {
    type: 'object',
    additionalProperties: false,
    required: ['posts', 'notes'],
    properties: {
      notes: { type: 'string' },
      posts: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['slot_id', 'objective', 'template_key', 'headline', 'subtitle', 'pill', 'caption', 'hashtags', 'alt_text', 'rationale'],
          properties: {
            slot_id: { type: 'string', enum: slots.map((s) => s.slot_id) },
            objective: { type: 'string', enum: Object.keys(OBJECTIVES) },
            template_key: { type: 'string', enum: TEMPLATE_KEYS },
            headline: { type: 'string' },
            subtitle: { type: 'string' },
            pill: { type: 'string' },
            caption: { type: 'string' },
            hashtags: { type: 'array', items: { type: 'string' } },
            alt_text: { type: 'string' },
            rationale: { type: 'string' },
          },
        },
      },
    },
  }
}

// O pedido do utilizador: tudo o que muda de mês para mês, em blocos.
export function buildUserMessage({ year, month, slots, recent = [], rejected = [] }) {
  const templates = TEMPLATE_KEYS.map((k) => {
    const t = MARKETING_TEMPLATES[k]
    return `- ${k}: ${t.name}${t.realNames ? ' (os nomes vêm do ranking: usa [JOGADOR 1], [JOGADOR 2], [JOGADOR 3] e, se quiseres, [VITÓRIAS 1]…)' : ''}`
  }).join('\n')
  const limits = Object.values(MARKETING_TEMPLATES)[0].fields
  const games = GAMES.filter((g) => !g.beta).map((g) => `- ${g.title} (${g.players || '?'} jogadores; ${(g.tags || []).join(', ')}): ${g.description}`).join('\n')
  const special = specialDates(year, month)
  const slotLines = slots.map((s) => `- ${s.slot_id}: ${s.weekday} ${s.date} às ${s.time}${s.fixed === 'campeoes' ? ' — OBRIGATÓRIO template campeoes, objetivo ranking (campeões do mês anterior)' : ''}`).join('\n')
  const recentLines = recent.map((p) => `- ${p.scheduled_at.slice(0, 10)} [${p.template_key}/${p.objective}/${p.status}] ${p.template_fields?.headline || ''} — ${p.caption.replace(/\s+/g, ' ').slice(0, 160)}`).join('\n')
  const rejectedLines = rejected.map((p) => `- "${p.template_fields?.headline || ''}": ${p.reject_reason}`).join('\n')
  return [
    `<mes>${MONTHS[month - 1]} de ${year}</mes>`,
    `<vagas>\nEscreve exatamente um post para cada vaga:\n${slotLines}\n</vagas>`,
    `<datas_especiais>\n${special.length ? special.map((d) => `- ${d.date}: ${d.name}`).join('\n') : 'Nenhuma.'}\n</datas_especiais>`,
    `<templates>\nLimites: headline até ${limits.headline.max} caracteres, subtitle até ${limits.subtitle.max}, pill até ${limits.pill.max}.\n${templates}\n</templates>`,
    `<objetivos>\n${Object.entries(OBJECTIVES).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n</objetivos>`,
    `<jogos>\n${games}\n</jogos>`,
    `<posts_recentes>\nNão repitas títulos, ideias nem aberturas destes:\n${recentLines || 'Ainda não há.'}\n</posts_recentes>`,
    `<rejeicoes>\nO admin rejeitou estes posts. Aprende com os motivos:\n${rejectedLines || 'Nenhuma.'}\n</rejeicoes>`,
  ].join('\n\n')
}

export function buildRequest(ctx, model = aiModel()) {
  return {
    model,
    max_tokens: 32000,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'high', format: { type: 'json_schema', schema: responseSchema(ctx.slots) } },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage(ctx) }],
  }
}

// Da resposta do Claude às linhas a inserir em marketing_posts. O schema
// garante a forma; validatePost vê o conteúdo. Um post com problemas entra na
// mesma, em rascunho, e o painel mostra o aviso.
export function postsFromResponse(json, slots, batchId, now = Date.now()) {
  const bySlot = new Map(slots.map((s) => [s.slot_id, s]))
  const seen = new Set()
  const rows = []
  const problems = []
  let variantTurn = 0
  for (const p of json.posts || []) {
    const slot = bySlot.get(p.slot_id)
    if (!slot || seen.has(p.slot_id)) continue
    seen.add(p.slot_id)
    const key = slot.fixed || p.template_key
    const t = MARKETING_TEMPLATES[key]
    const fields = {
      headline: key === 'campeoes' ? 'Os campeões do mês.' : p.headline.trim(),
      subtitle: key === 'campeoes' ? '' : p.subtitle.trim(),
      pill: key === 'campeoes' ? 'Ranking do mês' : p.pill.trim(),
      variant: t.variants[variantTurn++ % t.variants.length],
      alt_text: p.alt_text.trim(),
    }
    const hashtags = [...new Set(p.hashtags.map((h) => `#${String(h).replace(/^#+/, '').trim().toLowerCase()}`))]
    const row = {
      batch_id: batchId,
      status: 'draft',
      objective: slot.fixed === 'campeoes' ? 'ranking' : p.objective,
      caption: p.caption.trim(),
      hashtags,
      template_key: key,
      template_fields: fields,
      scheduled_at: slot.scheduled_at,
      ai_generated: true,
      rationale: p.rationale.trim().slice(0, 1000),
    }
    row.ai_original = { caption: row.caption, hashtags, template_key: key, template_fields: fields, objective: row.objective }
    const errs = validatePost(row, { now })
    if (errs.length) problems.push({ slot_id: p.slot_id, errors: errs })
    rows.push(row)
  }
  const missing = slots.filter((s) => !seen.has(s.slot_id)).map((s) => s.slot_id)
  return { rows, problems, missing }
}

export const client = () => new Anthropic()

// Pede a proposta de um mês. Devolve o lote criado (ou um erro legível).
export async function submitProposal(d, { year, month, requestedBy = null, anthropic = client(), now = Date.now() }) {
  const period = `${monthKey(year, month)}-01`
  const existing = await d.get(`marketing_batches?select=id,status,created_at&period_month=eq.${period}&status=in.(generating,ready)`)
  if (existing.length) throw new Error(`Já há uma proposta para ${MONTHS[month - 1]} (${existing[0].status === 'ready' ? 'pronta' : 'a ser feita'}).`)
  const recentOne = await d.get(`marketing_batches?select=id&created_at=gte.${new Date(now - 10 * 60000).toISOString()}`)
  if (recentOne.length) throw new Error('Pediste uma proposta há menos de 10 minutos. Espera um pouco.')

  const from = fromLisbonInput(`${period}T00:00`)
  const to = fromLisbonInput(`${month === 12 ? monthKey(year + 1, 1) : monthKey(year, month + 1)}-01T00:00`)
  const taken = await d.get(`marketing_posts?select=scheduled_at&deleted_at=is.null&status=not.in.(rejected,cancelled)&scheduled_at=gte.${from}&scheduled_at=lt.${to}`)
  const busyDays = new Set(taken.map((p) => toLisbonInput(p.scheduled_at).slice(0, 10)))
  const slots = buildSlots(year, month, { busyDays })
  if (!slots.length) throw new Error(`${MONTHS[month - 1]} já está preenchido.`)

  const recent = await d.get('marketing_posts?select=scheduled_at,template_key,objective,status,caption,template_fields&deleted_at=is.null&order=scheduled_at.desc&limit=40')
  const rejected = await d.get('marketing_posts?select=template_fields,reject_reason&status=eq.rejected&reject_reason=not.is.null&order=updated_at.desc&limit=15')
  const model = aiModel()
  const params = buildRequest({ year, month, slots, recent, rejected }, model)
  const batch = await anthropic.messages.batches.create({ requests: [{ custom_id: `mkt-${monthKey(year, month)}`, params }] })
  const [row] = await d.insert('marketing_batches', {
    week_start: period, period_month: period, status: 'generating', model, prompt_version: PROMPT_VERSION,
    anthropic_batch_id: batch.id, requested_by: requestedBy, notes: { slots },
  })
  await d.audit('ai_request', row.id, { month: monthKey(year, month), slots: slots.length, model }, requestedBy ? 'user' : 'system', requestedBy)
  return row
}

// Vai buscar os lotes prontos e cria os rascunhos.
export async function collectProposals(d, { anthropic = client(), now = Date.now() } = {}) {
  const pending = await d.get('marketing_batches?select=id,period_month,anthropic_batch_id,notes,created_at&status=eq.generating&anthropic_batch_id=not.is.null')
  const out = []
  for (const b of pending) {
    const fail = async (error) => {
      await d.patch('marketing_batches', `id=eq.${b.id}`, { status: 'failed', error: String(error).slice(0, 500), updated_at: new Date().toISOString() })
      out.push({ batch: b.id, failed: error })
    }
    try {
      const info = await anthropic.messages.batches.retrieve(b.anthropic_batch_id)
      if (info.processing_status !== 'ended') {
        if (now - Date.parse(b.created_at) > 26 * 3600000) await fail('O Claude não respondeu em 26 horas.')
        continue
      }
      let result
      for await (const r of await anthropic.messages.batches.results(b.anthropic_batch_id)) result = r
      if (!result || result.result.type !== 'succeeded') {
        await fail(result?.result.type === 'errored' ? `Erro da API: ${result.result.error?.error?.message || 'desconhecido'}` : `Pedido ${result?.result.type || 'sem resultado'}.`)
        continue
      }
      const msg = result.result.message
      if (msg.stop_reason === 'refusal') { await fail('O Claude recusou o pedido.'); continue }
      if (msg.stop_reason === 'max_tokens') { await fail('A resposta ficou cortada (limite de tokens).'); continue }
      const text = msg.content.find((c) => c.type === 'text')?.text
      const json = JSON.parse(text)
      const { rows, problems, missing } = postsFromResponse(json, b.notes?.slots || [], b.id, now)
      const inserted = rows.length ? await d.insert('marketing_posts', rows) : []
      if (inserted.length) {
        await d.insert('marketing_revisions', inserted.map((p) => ({ post_id: p.id, changes: { criado: 'proposta do Claude', lote: b.id } })))
      }
      await d.patch('marketing_batches', `id=eq.${b.id}`, {
        status: 'ready', input_tokens: msg.usage?.input_tokens || 0, output_tokens: msg.usage?.output_tokens || 0,
        notes: { ...b.notes, claude_notes: json.notes, problems, missing, posts: inserted.length }, updated_at: new Date().toISOString(),
      })
      await d.audit('ai_batch_ready', b.id, { posts: inserted.length, problems: problems.length, missing }, 'ai')
      out.push({ batch: b.id, posts: inserted.length, problems: problems.length })
    } catch (e) {
      console.log('marketing: lote', b.id, e.message)
      if (e instanceof SyntaxError) await fail('A resposta do Claude não era JSON válido.')
      else out.push({ batch: b.id, error: e.message })
    }
  }
  return out
}
