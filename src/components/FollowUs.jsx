import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { SOCIAL_LINKS } from '../data/socialLinks.js'
import { GAMES } from '../data/games.js'
import SocialIcon from './SocialIcon.jsx'
import { track } from '../lib/analytics.js'

// Links para seguir o Tuga Games (rodapé e menu).
export function SocialLinks({ className = '', labels = false, where = 'rodape' }) {
  return (
    <div className={`social-links ${className}`}>
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.key}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          className="social-links__item"
          aria-label={`Seguir o Tuga Games no ${s.label}`}
          title={`${s.label} · ${s.handle}`}
          onClick={() => track('follow_click', { network: s.key, where })}
        >
          <SocialIcon network={s.key} size={labels ? 26 : 30} />
          {labels && <span>{s.label}</span>}
        </a>
      ))}
    </div>
  )
}

const KEY = 'tg-seguir'
const DELAY = 45000 // tempo no site, nesta visita, antes de aparecer
const SNOOZE_DAYS = 7 // "Agora não": volta daqui a uma semana
const FOLLOWED_DAYS = 180 // carregou para seguir: não volta a pedir tão cedo

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return { blocked: true } }
}
function save(days, extra = {}) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...extra, next: Date.now() + days * 86400000 })) } catch {}
}
const cookieChosen = () => { try { return !!localStorage.getItem('tg-cookies') } catch { return false } }
const isGamePage = (path) => GAMES.some((g) => g.to === path.replace(/\/+$/, ''))
const quietPage = (path) => /^\/(admin|conta|convidar)/.test(path) || isGamePage(path)

// Convite pequeno para seguir no Instagram e no Facebook. Aparece no máximo
// uma vez por semana, nunca durante um jogo, nem antes de 45 s no site, nem
// com a barra de cookies aberta.
export default function FollowPopup() {
  const { pathname } = useLocation()
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), DELAY)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!ready || open) return
    const st = read()
    if (st.blocked || (st.next && Date.now() < st.next) || quietPage(pathname) || !cookieChosen()) return
    setOpen(true)
    save(SNOOZE_DAYS) // conta como visto, mesmo que feche a página
    track('follow_prompt', { where: pathname })
  }, [ready, pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  // Entrou num jogo: sai do caminho.
  useEffect(() => { if (open && quietPage(pathname)) setOpen(false) }, [pathname, open])

  if (!open) return null
  const follow = (s) => {
    track('follow_click', { network: s.key, where: 'popup' })
    save(FOLLOWED_DAYS, { followed: s.key })
    setTimeout(() => setOpen(false), 300)
  }
  return (
    <div className="follow-pop" role="dialog" aria-labelledby="follow-pop-title" data-testid="follow-popup">
      <button type="button" className="follow-pop__close" aria-label="Fechar" onClick={() => setOpen(false)}>×</button>
      <p className="follow-pop__title" id="follow-pop-title">Segue o Tuga Games 🇵🇹</p>
      <p className="follow-pop__text">Jogos novos, a palavra do dia e os campeões do mês. Um seguir ajuda muito a malta a descobrir o site!</p>
      <div className="follow-pop__actions">
        {SOCIAL_LINKS.map((s) => (
          <a key={s.key} href={s.url} target="_blank" rel="noopener noreferrer" className={`follow-pop__btn follow-pop__btn--${s.key}`} onClick={() => follow(s)} data-testid={`follow-${s.key}`}>
            <SocialIcon network={s.key} size={22} />
            <span>Seguir no {s.label}</span>
          </a>
        ))}
      </div>
      <button type="button" className="link-btn follow-pop__later" onClick={() => setOpen(false)}>Agora não</button>
    </div>
  )
}
