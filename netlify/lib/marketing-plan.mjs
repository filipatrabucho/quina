// O calendário do plano mensal: vagas (ter 19:30, qui 09:00, sex 19:00 e os
// Campeões no dia 1 às 15:00) e as datas especiais de Portugal. Usado pela
// função marketing-ingest, que dá isto à sessão mensal do Claude.
import { toLisbonInput, fromLisbonInput } from '../../src/lib/marketingRules.js'

export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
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

