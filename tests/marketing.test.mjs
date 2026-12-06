import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validatePost, canTransition, statusAfterEdit, isExpired, parseHashtags, toLisbonInput, fromLisbonInput, TRANSITIONS, STATUS } from '../src/lib/marketingRules.js'
import { MARKETING_TEMPLATES, TEMPLATE_KEYS } from '../src/data/marketingTemplates.js'

const NOW = Date.parse('2026-12-06T12:00:00Z')
const good = {
  caption: 'Sexta à noite, chamada no Discord. tugagames.pt',
  hashtags: ['#tugagames', '#discord', '#jogosonline'],
  template_key: 'discord',
  template_fields: { headline: 'Mini-jogos com a malta', subtitle: 'Cria uma sala.', pill: 'Discord' },
  scheduled_at: '2026-12-11T19:00:00Z',
  channels: ['facebook', 'instagram'],
}

test('um post válido não tem problemas', () => {
  assert.deepEqual(validatePost(good, { now: NOW, forApproval: true }), [])
})

test('validação: texto, hashtags, limites, data e canais', () => {
  const v = (patch) => validatePost({ ...good, ...patch }, { now: NOW, forApproval: true })
  assert.match(v({ caption: '  ' }).join(), /Falta o texto/)
  assert.match(v({ hashtags: ['#tugagames', '#a'] }).join(), /de 3 a 6/)
  assert.match(v({ hashtags: ['#tugagames', '#Discord', '#a'] }).join(), /minúsculas/)
  assert.match(v({ template_fields: { headline: 'x'.repeat(61) } }).join(), /máximo é 60/)
  assert.match(v({ template_fields: {} }).join(), /Falta o título/)
  assert.match(v({ template_key: 'nao-existe' }).join(), /template/)
  assert.match(v({ scheduled_at: '2026-12-01T10:00:00Z' }).join(), /já passou/)
  assert.match(v({ channels: [] }).join(), /canal/)
  // Fora da aprovação, data passada e canais não contam.
  assert.deepEqual(validatePost({ ...good, scheduled_at: '2026-12-01T10:00:00Z', channels: [] }, { now: NOW }), [])
})

test('"sem conta" só com bots', () => {
  assert.match(validatePost({ ...good, caption: 'Joga já, sem conta! tugagames.pt' }, { now: NOW }).join(), /sem conta/)
  assert.deepEqual(validatePost({ ...good, caption: 'Joga sozinho contra bots, sem conta.' }, { now: NOW }), [])
})

test('transições: só as do desenho, e cada uma por quem pode', () => {
  assert.ok(canTransition('draft', 'approved', 'approve'))
  assert.ok(!canTransition('draft', 'approved', 'manage'))
  assert.ok(canTransition('approved', 'draft', 'manage'))
  assert.ok(!canTransition('draft', 'scheduled', 'approve'), 'só o sistema agenda, e só depois de aprovado')
  assert.ok(!canTransition('approved', 'scheduled', 'approve'))
  assert.ok(canTransition('approved', 'scheduled', 'system'))
  assert.ok(!canTransition('published', 'draft', 'approve'))
  assert.ok(canTransition('failed', 'scheduled', 'approve'))
  for (const from of Object.keys(TRANSITIONS)) assert.ok(STATUS[from], from)
})

test('editar: o texto obriga a aprovar de novo, a data não', () => {
  const approved = { ...good, status: 'approved' }
  assert.equal(statusAfterEdit(approved, { ...approved, scheduled_at: '2026-12-12T19:00:00Z' }), 'approved')
  assert.equal(statusAfterEdit(approved, { ...approved, caption: 'Outro texto' }), 'draft')
  assert.equal(statusAfterEdit(approved, { ...approved, template_fields: { ...good.template_fields, headline: 'Novo' } }), 'draft')
  assert.equal(statusAfterEdit({ ...good, status: 'draft' }, { ...good, caption: 'x' }), 'draft')
})

test('rascunho com a hora passada fica expirado', () => {
  assert.ok(isExpired({ status: 'draft', scheduled_at: '2026-12-01T10:00:00Z' }, NOW))
  assert.ok(!isExpired({ status: 'approved', scheduled_at: '2026-12-01T10:00:00Z' }, NOW))
  assert.ok(!isExpired({ status: 'draft', scheduled_at: '2026-12-11T10:00:00Z' }, NOW))
})

test('hashtags: aceita com ou sem # e separadas por espaços ou vírgulas', () => {
  assert.deepEqual(parseHashtags('#tugagames discord, #sueca'), ['#tugagames', '#discord', '#sueca'])
})

test('hora de Lisboa, no inverno e no verão', () => {
  assert.equal(fromLisbonInput('2026-12-08T19:30'), '2026-12-08T19:30:00.000Z')
  assert.equal(fromLisbonInput('2027-07-01T19:30'), '2027-07-01T18:30:00.000Z')
  assert.equal(toLisbonInput('2027-07-01T18:30:00.000Z'), '2027-07-01T19:30')
})

test('as chaves dos templates são as mesmas no JS e no SQL', () => {
  const sql = readFileSync(new URL('../supabase/schema-marketing.sql', import.meta.url), 'utf8')
  const m = sql.match(/template_key text not null check \(template_key in \(([^)]+)\)\)/)
  const keys = m[1].split(',').map((s) => s.trim().replace(/'/g, ''))
  assert.deepEqual(keys.sort(), [...TEMPLATE_KEYS].sort())
})

test('o plano importado da folha: 39 posts, todos com template e variante existentes', () => {
  const sql = readFileSync(new URL('../supabase/schema-marketing.sql', import.meta.url), 'utf8')
  const rows = [...sql.matchAll(/^select '([a-z_]+)', '((?:[^']|'')*)', '(\[[^\]]*\])'::jsonb, '([a-z-]+)', '(\{.*\})'::jsonb,$/gm)]
  assert.equal(rows.length, 39)
  for (const [, , caption, tags, key, fields] of rows) {
    const t = MARKETING_TEMPLATES[key]
    assert.ok(t, key)
    const f = JSON.parse(fields.replace(/''/g, "'"))
    assert.ok(t.variants.includes(f.variant), `${f.variant} em ${key}`)
    for (const [k, def] of Object.entries(t.fields)) assert.ok((f[k] || '').length <= def.max, `${f.variant}.${k}`)
    assert.ok(caption.length > 0)
    assert.ok(JSON.parse(tags).every((h) => /^#[a-z0-9à-öø-ÿ_]+$/.test(h)), tags)
  }
})
