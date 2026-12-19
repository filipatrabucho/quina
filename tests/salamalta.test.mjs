import test from 'node:test'
import assert from 'node:assert/strict'
import { rememberRoom, recentRooms, roomFor, namesLabel } from '../src/lib/rooms/recentRooms.js'

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) } }

test('guarda as salas, a mais recente primeiro, sem repetir', () => {
  const s = mem()
  rememberRoom({ game: 'desenho', code: 'ABCDE', host: true, names: ['Zé'] }, s, 1)
  rememberRoom({ game: 'sueca', code: 'QWERT', host: false, names: ['Ana', 'Rui'] }, s, 2)
  rememberRoom({ game: 'desenho', code: 'ABCDE', host: true, names: ['Zé', 'Rita'] }, s, 3)
  const list = recentRooms(s)
  assert.equal(list.length, 2)
  assert.equal(list[0].code, 'ABCDE')
  assert.deepEqual(list[0].names, ['Zé', 'Rita'])
})

test('sem nomes novos mantém os da última vez', () => {
  const s = mem()
  rememberRoom({ game: 'desenho', code: 'ABCDE', host: true, names: ['Zé'] }, s, 1)
  rememberRoom({ game: 'desenho', code: 'ABCDE', host: true, names: [] }, s, 2)
  assert.deepEqual(recentRooms(s)[0].names, ['Zé'])
})

test('roomFor prefere a sala que criei', () => {
  const s = mem()
  rememberRoom({ game: 'desenho', code: 'MINHA', host: true }, s, 1)
  rememberRoom({ game: 'desenho', code: 'OUTRA', host: false }, s, 2)
  assert.equal(roomFor('desenho', s).code, 'MINHA')
  assert.equal(roomFor('sueca', s), null)
})

test('guarda no máximo 6 salas e lê lixo sem rebentar', () => {
  const s = mem()
  for (let i = 0; i < 9; i++) rememberRoom({ game: 'desenho', code: `C${i}`, host: false }, s, i)
  assert.equal(recentRooms(s).length, 6)
  s.setItem('quina-salas-malta', '{mau')
  assert.deepEqual(recentRooms(s), [])
})

test('namesLabel', () => {
  assert.equal(namesLabel(['Zé']), 'Zé')
  assert.equal(namesLabel(['Zé', 'Ana']), 'Zé e Ana')
  assert.equal(namesLabel(['Zé', 'Ana', 'Rui', 'Rita']), 'Zé, Ana e mais 2')
})
