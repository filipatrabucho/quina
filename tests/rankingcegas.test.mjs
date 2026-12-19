import test from 'node:test'
import assert from 'node:assert/strict'
import { THEMES, SLOTS, dayNumber, puzzleOfDay, shareText, streakOf } from '../src/games/rankingcegas/rankingCegas.js'

test('ranking às cegas: temas com pelo menos 8 coisas, sem repetidas no mesmo tema', () => {
  assert.ok(THEMES.length >= 30)
  for (const t of THEMES) {
    assert.ok(t.items.length >= 8, t.title)
    assert.equal(new Set(t.items.map((i) => i.name)).size, t.items.length, t.title)
  }
})

test('ranking às cegas: #1 a 19/12/2026; cada dia tem 5 coisas do mesmo tema, sempre iguais', () => {
  assert.equal(dayNumber('2026-12-19'), 1)
  assert.equal(dayNumber('2027-01-01'), 14)
  const a = puzzleOfDay(5), b = puzzleOfDay(5)
  assert.deepEqual(a, b)
  assert.equal(a.items.length, SLOTS)
  assert.ok(a.items.every((i) => a.theme.items.includes(i)))
  // Dias seguidos têm temas diferentes (até dar a volta à lista).
  const titles = Array.from({ length: THEMES.length }, (_, k) => puzzleOfDay(k + 1).theme.title)
  assert.equal(new Set(titles).size, THEMES.length)
})

test('ranking às cegas: texto de partilha com as medalhas e o link com UTM', () => {
  const p = puzzleOfDay(1)
  const { text, url } = shareText(p, [4, 3, 2, 1, 0])
  assert.match(text, /^Ranking às Cegas #1 /)
  assert.ok(text.includes(`🥇 ${p.items[4].name}`))
  assert.ok(text.includes(`5️⃣ ${p.items[0].name}`))
  assert.match(url, /\/ranking-as-cegas\?utm_source=partilha/)
})

test('ranking às cegas: dias seguidos', () => {
  assert.equal(streakOf(['2026-12-19', '2026-12-20', '2026-12-21'], '2026-12-21'), 3)
  assert.equal(streakOf(['2026-12-19', '2026-12-20'], '2026-12-21'), 2, 'ainda não jogou hoje: conta até ontem')
  assert.equal(streakOf(['2026-12-19'], '2026-12-21'), 0)
})
