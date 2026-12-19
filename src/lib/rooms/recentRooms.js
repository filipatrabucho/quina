// "Sala da malta": as últimas salas online onde esta pessoa jogou (só neste
// browser). Quem criou a sala pode reabri-la com o mesmo código, e o link que
// já está no grupo do WhatsApp volta a funcionar.
const KEY = 'quina-salas-malta'
const KEEP = 6

const store = () => (typeof localStorage === 'undefined' ? null : localStorage)

export function recentRooms(storage = store()) {
  try {
    const list = JSON.parse(storage?.getItem(KEY) || '[]')
    return Array.isArray(list) ? list.filter((r) => r && r.game && r.code) : []
  } catch {
    return []
  }
}

// Guarda (ou atualiza) uma sala. names = os outros jogadores.
export function rememberRoom({ game, code, host, names = [] }, storage = store(), now = Date.now()) {
  if (!game || !code || !storage) return
  const old = recentRooms(storage).find((r) => r.game === game && r.code === code)
  const keep = names.length ? names : old?.names || []
  const entry = { game, code, host: !!host, names: [...new Set(keep)].slice(0, 6), at: now }
  const list = [entry, ...recentRooms(storage).filter((r) => !(r.game === game && r.code === code))].slice(0, KEEP)
  try {
    storage.setItem(KEY, JSON.stringify(list))
  } catch {
    // sem armazenamento: não faz mal
  }
}

// A sala mais recente deste jogo (a que criei primeiro, se houver).
export function roomFor(game, storage = store()) {
  const list = recentRooms(storage).filter((r) => r.game === game)
  return list.find((r) => r.host) || list[0] || null
}

export const roomLink = (path, code, origin = 'https://tugagames.pt') => `${origin}${path}?modo=online&sala=${code}`

export function namesLabel(names) {
  if (!names?.length) return ''
  if (names.length <= 2) return names.join(' e ')
  return `${names.slice(0, 2).join(', ')} e mais ${names.length - 2}`
}
