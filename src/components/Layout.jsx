import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getDisplayName, getAvatarUrl, getAvatarSeed } from '../lib/discordProfile.js'
import { GAMES } from '../data/games.js'
import GameRules, { GameTop, GameAbout } from './GameGuide.jsx'
import SignupGate from './SignupGate.jsx'
import { captureRef, claimPendingRef } from '../lib/referral.js'
import { adsConfigured, showPrivacyOptions } from '../lib/ads.js'
import Avatar from './Avatar.jsx'
import Logo from './Logo.jsx'
import Sidebar, { Icon } from './Sidebar.jsx'
import AdSlot from './AdSlot.jsx'
import { SocialProvider } from '../social/SocialContext.jsx'
import ChatDock, { HeaderChatButton } from '../social/ChatDock.jsx'
import { useSocial } from '../social/SocialContext.jsx'
import { useSeo } from '../hooks/useSeo.js'
import CookieBar, { openCookieBar } from './CookieBar.jsx'
import GameEndToast from './GameEndToast.jsx'
import FollowPopup, { SocialLinks } from './FollowUs.jsx'
import FeedbackModal, { openFeedback } from './Feedback.jsx'
import { logOpen, rememberGame } from '../lib/plays.js'

function AccountChip() {
  const { user, loading } = useAuth()
  const social = useSocial()
  if (loading) return <span className="account-chip account-chip--loading" />
  const hasAccount = user && !user.is_anonymous
  if (!hasAccount) {
    return (
      <Link to="/conta" className="btn btn--outline btn--small account-login" aria-label="Entrar ou criar conta">
        Entrar
      </Link>
    )
  }
  // O avatar abre o perfil público; para editar há o botão "Editar perfil".
  const to = social?.me?.username ? `/u/${social.me.username}` : '/conta'
  return (
    <Link to={to} className="account-chip" aria-label="O meu perfil" data-testid="account-chip">
      <Avatar src={getAvatarUrl(user)} seed={getAvatarSeed(user)} name={getDisplayName(user)} size={28} />
      <span className="account-chip__name">{getDisplayName(user)}</span>
    </Link>
  )
}

// Cumprimento no topo da página inicial ("Boa noite, nome").
function HomeGreeting() {
  const { user } = useAuth()
  const [hello, setHello] = useState('')
  useEffect(() => {
    const h = new Date().getHours()
    setHello(h >= 6 && h < 13 ? 'Bom dia' : h >= 13 && h < 20 ? 'Boa tarde' : 'Boa noite')
  }, [])
  const name = user && !user.is_anonymous ? getDisplayName(user) : ''
  return (
    <div className="topbar__hello">
      <p>{hello && name ? `${hello}, ${name}` : 'Mini-jogos grátis para jogar com amigos no Discord'}</p>
      <h1 className="topbar__title">O que jogamos hoje?</h1>
    </div>
  )
}

// Jogo da página atual (os jogos em beta só contam para quem os pode ver).
function useCurrentGame() {
  const { pathname } = useLocation()
  const s = useSocial()
  const game = GAMES.find((g) => g.to === pathname.replace(/\/+$/, ''))
  if (!game || (game.beta && !s?.canSeeBeta)) return null
  return game
}

// Página de um jogo: o jogo ao centro, o top 3 por baixo e a janela "Como jogar".
function PageContent() {
  const game = useCurrentGame()
  if (!game) return <Outlet />
  return (
    <div className="game-layout">
      <div className="game-layout__main">
        <Outlet />
      </div>
      <GameTop game={game} />
      <GameAbout game={game} />
      <GameRules game={game} />
      <SignupGate game={game} />
    </div>
  )
}

// Ao mudar de página (ex.: abrir outro jogo no menu) volta ao topo.
// Não mexe quando só muda o ?query da mesma página (ex.: entrar numa sala)
// nem no botão "voltar" do browser, que repõe a posição anterior.
function useScrollToTopOnNavigate() {
  const { pathname, hash } = useLocation()
  const navType = useNavigationType()
  useEffect(() => {
    if (hash || navType === 'POP') return
    window.scrollTo(0, 0)
  }, [pathname, hash, navType])
}

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

// Telemóvel: barra de navegação em baixo (não aparece nas páginas dos jogos).
function MobileTabs({ onMenu }) {
  const { pathname } = useLocation()
  const tabs = [
    { to: '/', icon: 'home', label: 'Início', on: pathname === '/' },
    { to: '/jogos-para-discord', icon: 'discord', label: 'Discord', on: pathname === '/jogos-para-discord' },
    { to: '/ranking', icon: 'trophy', label: 'Ranking', on: pathname === '/ranking' },
    { to: '/guias', icon: 'book', label: 'Guias', on: pathname.startsWith('/guias') },
  ]
  return (
    <nav className="mtabs" aria-label="Navegação rápida" data-testid="mobile-tabs">
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} className={`mtabs__item${t.on ? ' mtabs__item--on' : ''}`} aria-current={t.on ? 'page' : undefined}>
          <Icon name={t.icon} />
          <span>{t.label}</span>
        </Link>
      ))}
      <button type="button" className="mtabs__item" onClick={onMenu} aria-label="Abrir menu">
        <MenuIcon />
        <span>Menu</span>
      </button>
    </nav>
  )
}

function SiteShell() {
  const { pathname } = useLocation()
  useSeo(useSocial()?.catalogVersion)
  const game = useCurrentGame()
  const [drawer, setDrawer] = useState(false)
  const isHome = pathname === '/'
  const { user } = useAuth()
  // Convites: guarda o código do link e, quando houver conta, liga-a a quem convidou.
  useEffect(() => captureRef(), [])
  useEffect(() => {
    if (user && !user.is_anonymous) claimPendingRef(user)
  }, [user?.id, pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  // Anúncios só em páginas com conteúdo: nada no backoffice, na conta, nos
  // convites nem nos perfis (regras do AdSense para páginas sem conteúdo próprio).
  const ads = !/^\/(admin|conta|convidar|u\/)/.test(pathname)

  // Conta quem abre cada jogo (uma vez por sessão), com ou sem conta.
  useEffect(() => {
    if (game) {
      logOpen(game.key)
      rememberGame(game.key)
    }
  }, [game?.key]) // eslint-disable-line react-hooks/exhaustive-deps

  // Fecha o menu do telemóvel ao mudar de página e com a tecla Esc.
  useEffect(() => setDrawer(false), [pathname])
  useEffect(() => {
    if (!drawer) return
    const onKey = (e) => e.key === 'Escape' && setDrawer(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawer])

  return (
    <div className={`site${game ? ' site--game' : ' site--tabs'}${drawer ? ' site--drawer' : ''}`}>
      <aside className="site-side" aria-label="Menu principal">
        <Sidebar onNavigate={() => setDrawer(false)} />
      </aside>
      <button type="button" className="site-backdrop" aria-label="Fechar menu" tabIndex={-1} onClick={() => setDrawer(false)} />

      <div className="site-col">
        <header className="topbar">
          <button type="button" className="topbar__menu" onClick={() => setDrawer(true)} aria-label="Abrir menu" aria-expanded={drawer}>
            <MenuIcon />
          </button>
          <Link to="/" className="topbar__logo" aria-label="Página inicial do Tuga Games">
            <Logo size={28} />
          </Link>
          {isHome && <HomeGreeting />}
          <div className="topbar__actions">
            <Link to="/jogos-para-discord" className="topbar__room" data-testid="topbar-room">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              <span>Criar sala</span>
            </Link>
            <HeaderChatButton />
            <AccountChip />
          </div>
        </header>

        <div className="site-body">
          <div className="site-main">
            <PageContent />
            {ads && (
              <div className="page-foot-spot">
                <AdSlot variant="banner" />
              </div>
            )}
          </div>
          {ads && !isHome && (
            <aside className="side-col side-col--right">
              <AdSlot variant="rail" />
            </aside>
          )}
        </div>

        <footer className="site-footer">
          <div className="site-footer__inner">
            <Logo size={24} />
            <nav className="site-footer__links">
              <Link to="/guias">Guias</Link>
              <Link to="/sobre">Sobre</Link>
              <Link to="/contacto">Contacto</Link>
              <button type="button" className="site-footer__link-btn" onClick={openFeedback} data-testid="footer-feedback">
                Dar feedback
              </button>
              <Link to="/conta">Conta</Link>
              <a href="/privacidade.html">Privacidade</a>
              <a href="/termos.html">Termos</a>
              <button type="button" className="site-footer__link-btn" onClick={() => { openCookieBar(); if (adsConfigured) showPrivacyOptions() }}>
                Cookies
              </button>
              {import.meta.env.VITE_TIP_URL && (
                <a href={import.meta.env.VITE_TIP_URL} target="_blank" rel="noopener noreferrer">
                  Apoiar o projeto
                </a>
              )}
            </nav>
            <SocialLinks className="site-footer__social" />
            <span className="site-footer__copy">© {new Date().getFullYear()} Tuga Games PT</span>
          </div>
        </footer>
      </div>

      {!game && <MobileTabs onMenu={() => setDrawer(true)} />}
      <CookieBar />
      <GameEndToast />
      <FollowPopup />
      <FeedbackModal />
      <ChatDock />
    </div>
  )
}

export default function Layout() {
  useScrollToTopOnNavigate()
  return (
    <SocialProvider>
      <SiteShell />
    </SocialProvider>
  )
}
