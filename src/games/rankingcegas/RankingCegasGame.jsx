import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import GameIcon from '../../components/GameIcon.jsx'
import { registerShell } from '../../lib/rules.js'
import { recordResultOnce } from '../../lib/social.js'
import { dailyPlayers } from '../../lib/plays.js'
import { whatsappUrl } from '../../lib/share.js'
import { track } from '../../lib/analytics.js'
import { ReminderToggle, InstallButton } from '../../components/AppPromo.jsx'
import { SLOTS, STATE_KEY, DAYS_KEY, load, lisbonDay, dayNumber, puzzleOfDay, shareText, msToNextDay, streakOf } from './rankingCegas.js'

const PLACES = ['1.º', '2.º', '3.º', '4.º', '5.º']
const MEDALS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // sem localStorage joga-se na mesma, só não fica guardado
  }
}

function fmtCountdown(ms) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}min`
}

function useCountdown() {
  const [ms, setMs] = useState(() => msToNextDay())
  useEffect(() => {
    const t = setInterval(() => setMs(msToNextDay()), 30000)
    return () => clearInterval(t)
  }, [])
  return ms
}

function Done({ puzzle, slots, players }) {
  const [copied, setCopied] = useState(false)
  const left = useCountdown()
  // O dia de hoje entra já (o efeito que o guarda corre depois deste render).
  const today = lisbonDay()
  const saved = load(DAYS_KEY, [])
  const streak = streakOf(saved.includes(today) ? saved : [...saved, today], today)
  const msg = shareText(puzzle, slots)
  const share = async () => {
    track('share', { method: 'botao', content_type: 'ranking_as_cegas', item_id: String(puzzle.n) })
    if (navigator.share) {
      try {
        await navigator.share({ title: `Ranking às Cegas #${puzzle.n}`, text: msg.text, url: msg.url })
      } catch {
        // cancelado
      }
      return
    }
    try {
      await navigator.clipboard.writeText(`${msg.text} ${msg.url}`)
      setCopied(true)
    } catch {
      window.prompt('Copia o texto:', `${msg.text} ${msg.url}`)
    }
  }
  return (
    <div className="ed-done rc-done" data-testid="rc-done">
      <h3>O teu ranking</h3>
      <ol className="rc-final">
        {slots.map((i, place) => (
          <li key={place}>
            <span className="rc-medal">{MEDALS[place]}</span>
            <span className="rc-emoji" aria-hidden="true">{puzzle.items[i].emoji}</span>
            <b>{puzzle.items[i].name}</b>
          </li>
        ))}
      </ol>
      <p className="modal-note">Concordam contigo? Manda aos amigos e vê como eles ordenavam.</p>
      <div className="game-actions">
        <button type="button" className="share-btn" onClick={share} data-testid="rc-share">{copied ? 'Copiado ✓' : 'Partilhar ranking'}</button>
        <a
          className="btn btn--outline end-toast__wa"
          href={whatsappUrl(msg)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('share', { method: 'whatsapp', content_type: 'ranking_as_cegas', item_id: String(puzzle.n) })}
          data-testid="rc-whatsapp"
        >
          WhatsApp
        </a>
      </div>
      <div className="ed-stats">
        <span><b>{streak}</b> {streak === 1 ? 'dia seguido' : 'dias seguidos'} 🔥</span>
        {players > 0 && <span><b>{players}</b> {players === 1 ? 'pessoa jogou' : 'pessoas jogaram'} hoje</span>}
      </div>
      <p className="modal-note">Tema novo daqui a <b data-testid="rc-next">{fmtCountdown(left)}</b>.</p>
      <div className="ed-app">
        <ReminderToggle />
        <InstallButton />
      </div>
      <p className="modal-note">Enquanto esperas:</p>
      <div className="ed-more">
        <Link to="/emoji-do-dia" className="ed-more__link"><GameIcon game="emojidia" size={28} /> Emoji do Dia</Link>
        <Link to="/palavras" className="ed-more__link"><GameIcon game="palavras" size={28} /> Palavras do dia</Link>
        <Link to="/impostor" className="ed-more__link"><GameIcon game="impostor" size={28} /> O Impostor</Link>
      </div>
    </div>
  )
}

export default function RankingCegasGame() {
  const day = lisbonDay()
  const puzzle = puzzleOfDay(dayNumber(day))
  // slots[lugar] = índice da coisa que lá está (ou null). A coisa a pôr é a
  // primeira que ainda não está em nenhum lugar: vão aparecendo pela ordem.
  const [slots, setSlots] = useState(() => {
    const st = load(STATE_KEY(day), null)
    return Array.isArray(st?.slots) && st.slots.length === SLOTS ? st.slots : Array(SLOTS).fill(null)
  })
  const [players, setPlayers] = useState(null)
  const [last, setLast] = useState(null)
  const placed = slots.filter((x) => x != null).length
  const done = placed >= SLOTS
  const current = done ? null : puzzle.items[placed]

  useEffect(() => registerShell(null), [])
  useEffect(() => save(STATE_KEY(day), { slots }), [slots, day])
  useEffect(() => {
    dailyPlayers('cegas').then(setPlayers)
  }, [done])
  useEffect(() => {
    if (!done) return
    const days = load(DAYS_KEY, [])
    if (!days.includes(day)) save(DAYS_KEY, [...days, day].slice(-400))
    recordResultOnce(`cegas-${day}`, 'cegas', true, puzzle.theme.title)
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const place = (k) => {
    if (done || slots[k] != null) return
    setSlots((s) => s.map((x, i) => (i === k ? placed : x)))
    setLast(k)
    if (placed === 0) track('game_start', { game_name: 'cegas' })
  }

  return (
    <div className="game rc-game">
      <div className="rc-head">
        <p className="rc-kicker">Ranking às Cegas #{puzzle.n}</p>
        <h2 className="rc-theme"><span aria-hidden="true">{puzzle.theme.emoji}</span> {puzzle.theme.title}</h2>
        {!done && <p className="rc-help">Põe cada um num lugar, do melhor (1.º) ao pior (5.º). Não sabes o que vem a seguir e não dá para trocar!</p>}
      </div>

      {current && (
        <div className="rc-current" key={placed} data-testid="rc-current">
          <span className="rc-current__emoji" aria-hidden="true">{current.emoji}</span>
          <b>{current.name}</b>
          <small>{placed + 1} de {SLOTS} · {SLOTS - placed - 1 > 0 ? `faltam ${SLOTS - placed - 1} por aparecer` : 'é o último!'}</small>
        </div>
      )}

      {!done && (
        <ol className="rc-slots" aria-label="Lugares">
          {slots.map((i, k) => (
            <li key={k}>
              {i == null ? (
                <button type="button" className="rc-slot rc-slot--free" onClick={() => place(k)} data-testid={`rc-slot-${k}`}>
                  <span className="rc-medal">{MEDALS[k]}</span> Pôr em {PLACES[k]}
                </button>
              ) : (
                <div className={`rc-slot rc-slot--full${last === k ? ' rc-slot--new' : ''}`}>
                  <span className="rc-medal">{MEDALS[k]}</span>
                  <span className="rc-emoji" aria-hidden="true">{puzzle.items[i].emoji}</span>
                  <b>{puzzle.items[i].name}</b>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      {done && <Done puzzle={puzzle} slots={slots} players={players} />}
    </div>
  )
}
