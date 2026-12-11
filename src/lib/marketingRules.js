// Regras do módulo Marketing AI que o painel e os testes usam. A fonte de
// verdade são as funções SQL de supabase/schema-marketing.sql (só elas
// escrevem); isto é o espelho em JS para mostrar avisos e ativar botões.
import { MARKETING_TEMPLATES, CHANNELS } from '../data/marketingTemplates.js'

export const STATUS = {
  draft: 'Rascunho',
  approved: 'Aprovado',
  scheduled: 'Agendado',
  publishing: 'A publicar',
  published: 'Publicado',
  partially_published: 'Publicado em parte',
  failed: 'Falhou',
  rejected: 'Rejeitado',
  cancelled: 'Cancelado',
}

// De → para, e quem o pode fazer (ver "Estados do post" em docs/marketing-ai.md).
export const TRANSITIONS = {
  draft: { draft: 'manage', approved: 'approve', rejected: 'approve' },
  approved: { draft: 'manage', scheduled: 'system', cancelled: 'approve' },
  scheduled: { draft: 'manage', cancelled: 'approve', publishing: 'system' },
  publishing: { published: 'system', partially_published: 'system', failed: 'system' },
  failed: { scheduled: 'approve' },
  partially_published: { scheduled: 'approve' },
  published: {},
  rejected: {},
  cancelled: {},
}

export function canTransition(from, to, actor = 'approve') {
  const need = TRANSITIONS[from]?.[to]
  if (!need) return false
  if (need === 'system') return actor === 'system'
  if (need === 'manage') return actor === 'manage' || actor === 'approve'
  return actor === 'approve'
}

export const isEditable = (status) => ['draft', 'approved', 'scheduled'].includes(status)

// Campos cuja mudança obriga a aprovar de novo (a data não obriga).
export const CONTENT_FIELDS = ['caption', 'hashtags', 'template_key', 'template_fields']

export function contentChanged(before, after) {
  return CONTENT_FIELDS.some((k) => JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null))
}

// Estado depois de gravar uma edição.
export function statusAfterEdit(post, next) {
  if (post.status === 'draft') return 'draft'
  return contentChanged(post, next) ? 'draft' : post.status
}

// Rascunho com a hora já passada: não é publicado.
export const isExpired = (post, now = Date.now()) => post.status === 'draft' && new Date(post.scheduled_at).getTime() <= now

const HASHTAG = /^#[a-z0-9à-öø-ÿ_]+$/

export function parseHashtags(text) {
  return String(text || '')
    .split(/[\s,]+/)
    .map((h) => h.trim())
    .filter(Boolean)
    .map((h) => (h.startsWith('#') ? h : `#${h}`))
}

// Frases que só se podem usar num certo contexto (guia da marca).
export const PLACEHOLDER = /\[(JOGADOR|VIT[ÓO]RIAS)\s*\d\]/i

export const RULED_PHRASES = [
  { phrase: 'sem conta', unless: /bots?/i, why: '“sem conta” só se pode dizer para jogar sozinho contra bots' },
]

// Devolve a lista de problemas (vazia = pode ser aprovado).
export function validatePost(post, { now = Date.now(), forApproval = false } = {}) {
  const errors = []
  const t = MARKETING_TEMPLATES[post.template_key]
  const caption = String(post.caption || '').trim()
  if (!caption) errors.push('Falta o texto do post.')
  if (caption.length > 2200) errors.push(`O texto tem ${caption.length} caracteres; o Instagram aceita até 2200.`)
  if (!t) errors.push('Escolhe um template.')
  else {
    for (const [key, f] of Object.entries(t.fields)) {
      const v = String(post.template_fields?.[key] || '')
      if (v.length > f.max) errors.push(`${f.label}: ${v.length} caracteres, o máximo é ${f.max}.`)
    }
    if (!String(post.template_fields?.headline || '').trim()) errors.push('Falta o título da imagem.')
  }
  const tags = post.hashtags || []
  if (tags.length < 3 || tags.length > 6) errors.push(`Usa de 3 a 6 hashtags (tens ${tags.length}).`)
  const bad = tags.filter((h) => !HASHTAG.test(h))
  if (bad.length) errors.push(`Hashtags só em minúsculas, sem espaços: ${bad.join(' ')}`)
  const full = `${caption} ${Object.values(post.template_fields || {}).filter((v) => typeof v === 'string').join(' ')}`
  // [JOGADOR 1], [VITÓRIAS 1]: nos Campeões o sistema troca-os pelos nomes do
  // ranking antes de publicar; nos outros posts não há quem os troque.
  if (PLACEHOLDER.test(full) && !t?.realNames) errors.push('Há marcadores [JOGADOR]/[VITÓRIAS] por trocar; só os posts de Campeões os preenchem sozinhos.')
  for (const r of RULED_PHRASES) {
    if (full.toLowerCase().includes(r.phrase) && !r.unless.test(full)) errors.push(r.why)
  }
  if (!post.scheduled_at || Number.isNaN(new Date(post.scheduled_at).getTime())) errors.push('Falta a data.')
  else if (forApproval && new Date(post.scheduled_at).getTime() <= now) errors.push('A data já passou: escolhe outra.')
  if (forApproval) {
    const ch = (post.channels || []).filter((c) => CHANNELS[c])
    if (!ch.length) errors.push('Escolhe pelo menos um canal.')
    if (post.format === 'reel' && !post.video_path) errors.push('Falta o vídeo do Reel.')
  }
  return errors
}

// Hora de Lisboa <-> ISO (UTC), para os campos de data do painel.
export function toLisbonInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(d)
      .map((x) => [x.type, x.value])
  )
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}

export function fromLisbonInput(value) {
  if (!value) return null
  const [date, time] = value.split('T')
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  // Tenta com a diferença de Lisboa nesse dia (0 no inverno, +1 no verão).
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  for (const off of [0, 60]) {
    const iso = new Date(guess - off * 60000).toISOString()
    if (toLisbonInput(iso) === value) return iso
  }
  return new Date(guess).toISOString()
}

export function fmtLisbon(iso) {
  return new Date(iso).toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
