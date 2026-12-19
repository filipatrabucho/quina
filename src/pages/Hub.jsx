import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { visibleGames } from '../data/games.js'
import { useSocial } from '../social/SocialContext.jsx'
import GameIcon from '../components/GameIcon.jsx'
import GamePreview from '../components/GamePreview.jsx'
import AdSlot from '../components/AdSlot.jsx'
import { CATEGORIES, GameSearch } from '../components/Sidebar.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { dayNumber, squares, solvedCount, todayResult, PER_DAY } from '../games/emojidia/emojiDia.js'
import { dailyPlayers, recentGames } from '../lib/plays.js'
import { recentRooms, namesLabel } from '../lib/rooms/recentRooms.js'
import AppPromo from '../components/AppPromo.jsx'
import { getSiteRanking } from '../lib/social.js'
import { articlesForGame, articlePath } from '../data/articles.js'
import { GUIDES } from '../data/gameGuides.js'
import { RANK_CATEGORIES, RankList } from './Ranking.jsx'

const MODE_LABEL = { online: 'Multiplayer', bot: 'Contra bots', solo: 'Solo', diario: 'Diário' }
// Os jogos em destaque: os 3 primeiros desta lista que a pessoa pode ver
// (os jogos em beta só aparecem aos testers).
const FEATURED_PICKS = ['emojidia', 'cartas', 'palavras', 'emojis', 'stop', 'memes', 'sueca']
// O "jogo da semana" quando nenhum está promovido no backoffice.
const HERO_DEFAULT = ['impostor', 'sueca', 'emojis']
// Quantos jogos antes do anúncio a meio da grelha.
const BEFORE_AD = 12

const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function playersLabel(players) {
  const p = players.replace(' a ', '–')
  return p === '1' ? '1 jogador' : `${p} jogadores`
}
const metaLine = (g) => [playersLabel(g.players), ...g.tags.map((t) => MODE_LABEL[t])].join(' · ')

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
)

// Jogo da semana: o primeiro promovido no backoffice (ou um dos clássicos).
function Hero({ game }) {
  const guide = articlesForGame(game.key)[0]
  const intro = GUIDES[game.key]?.intro
  return (
    <section className={`home-hero gtile--${game.key}`} aria-label="Jogo da semana" data-testid="home-hero">
      <div className="home-hero__body">
        <span className="home-hero__badge">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" /></svg>
          {game.promoted ? 'Em destaque' : 'Jogo da semana'}{game.beta ? ' · Beta' : ''}
        </span>
        <h2>{game.title}</h2>
        <p>{game.description || intro}</p>
        <div className="home-hero__tags">
          <span>{playersLabel(game.players)}</span>
          {game.tags.map((t) => <span key={t}>{MODE_LABEL[t]}</span>)}
        </div>
        <div className="home-hero__cta">
          <Link to={game.to} className="hero-btn hero-btn--primary" data-testid="hero-play">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
            Jogar agora
          </Link>
          <Link to={guide ? articlePath(guide) : `${game.to}`} className="hero-btn">Como se joga</Link>
        </div>
      </div>
      <div className="home-hero__art" aria-hidden="true"><GamePreview game={game.key} /></div>
    </section>
  )
}

// Começar já: com amigos no Discord ou sozinho contra bots.
function QuickStart() {
  return (
    <section className="home-quick" aria-label="Começar a jogar">
      <Link to="/jogos-para-discord" className="quick-card quick-card--discord" data-testid="quick-discord">
        <span className="quick-card__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3" /></svg>
        </span>
        <span className="quick-card__text">
          <b>Jogar com amigos no Discord</b>
          <small>Cria uma sala, partilha o link na chamada e joguem todos.</small>
        </span>
        <Chevron />
      </Link>
      <Link to="/sueca?modo=bot&jogar=1" className="quick-card quick-card--play" data-testid="quick-play">
        <span className="quick-card__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 8V4M9 13v1M15 13v1" /><circle cx="12" cy="3.5" r="1" /></svg>
        </span>
        <span className="quick-card__text">
          <b>Jogar já sozinho</b>
          <small>Sueca contra bots, sem conta e sem esperar.</small>
        </span>
        <Chevron />
      </Link>
    </section>
  )
}

// Desafios diários (coluna da direita): Emoji do Dia, Palavras e Fiada.
function DailyChallenges({ games }) {
  const [done, setDone] = useState(null)
  const [players, setPlayers] = useState(null)
  const [n, setN] = useState(null)
  // Só no browser (o dia e o resultado dependem de quem visita).
  useEffect(() => {
    setN(dayNumber())
    setDone(todayResult())
    dailyPlayers('emojidia').then(setPlayers)
  }, [])
  const others = ['palavras', 'fiada'].map((k) => games.find((g) => g.key === k)).filter(Boolean)
  return (
    <section className="aside-card" aria-label="Desafios de hoje">
      <div className="aside-card__head">
        <h2>Desafios de hoje</h2>
        <span>Novos à meia-noite</span>
      </div>
      <Link to="/emoji-do-dia" className={`daily-row${done ? ' daily-row--done' : ''}`} data-testid="quick-daily">
        <GameIcon game="emojidia" size={40} />
        <span className="daily-row__text">
          <b>Emoji do Dia{n ? ` #${n}` : ''}</b>
          <small>{done ? `Feito: ${squares(done)} ${solvedCount(done)}/${PER_DAY}` : players > 0 ? `${players} ${players === 1 ? 'pessoa já jogou' : 'pessoas já jogaram'} hoje` : `${PER_DAY} enigmas`}</small>
        </span>
        <span className="daily-row__cta daily-row__cta--primary">{done ? 'Ver' : 'Jogar'}</span>
      </Link>
      {others.map((g) => (
        <Link key={g.key} to={g.to} className="daily-row">
          <GameIcon game={g.key} size={40} />
          <span className="daily-row__text">
            <b>{g.title}</b>
            <small>{g.key === 'palavras' ? '6 tentativas' : 'Desafio do dia'}</small>
          </span>
          <span className="daily-row__cta">Jogar</span>
        </Link>
      ))}
    </section>
  )
}

function InviteCard() {
  return (
    <section className="aside-card aside-card--invite" aria-label="Convida amigos">
      <h2>Joga com a malta</h2>
      <p>Convida amigos para o Tuga Games e ganha medalhas, itens para o teu boneco e prémios.</p>
      <Link to="/convidar" className="hero-btn hero-btn--discord">Convidar amigos</Link>
    </section>
  )
}

// Ranking do mês na página inicial (top 3 de três categorias).
const HOME_RANKS = ['plays', 'wins', 'days']
function HomeRanking() {
  const [data, setData] = useState(null)
  useEffect(() => {
    getSiteRanking(30, 3).then(setData, () => setData(false))
  }, [])
  if (data === false) return null
  return (
    <section className="home-section home-ranking" aria-label="Ranking do mês" data-testid="home-ranking">
      <div className="home-section__head">
        <h2>Ranking do mês</h2>
        <Link to="/ranking">Ver ranking completo</Link>
      </div>
      <div className="home-ranking__cols">
        {RANK_CATEGORIES.filter((c) => HOME_RANKS.includes(c.key)).map((c) => (
          <div key={c.key} className="home-ranking__col">
            <h3>{c.title}</h3>
            {data ? <RankList cat={c} list={data[c.key]} compact /> : <p className="rank-empty">A carregar…</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

// As salas online onde esta pessoa já jogou com amigos: um toque e a sala
// reabre com o mesmo código (o link do grupo volta a funcionar).
function MaltaRooms({ games }) {
  const [rooms, setRooms] = useState([])
  useEffect(() => setRooms(recentRooms()), [])
  const list = rooms
    .map((r) => ({ ...r, g: games.find((g) => g.key === r.game) }))
    .filter((r) => r.g && r.names.length)
    .slice(0, 3)
  if (!list.length) return null
  return (
    <section className="home-section home-malta" aria-label="Jogar outra vez com a malta" data-testid="home-malta">
      <h2>Jogar outra vez com a malta</h2>
      <div className="home-malta__list">
        {list.map((r) => (
          <Link key={`${r.game}-${r.code}`} to={`${r.g.to}?modo=online&sala=${r.code}${r.host ? '&reabrir=1' : ''}`} className="home-malta__item">
            <GameIcon game={r.game} size={40} />
            <span className="home-malta__text">
              <strong>{r.g.title}</strong>
              <span>com {namesLabel(r.names)}</span>
            </span>
            <span className="home-malta__go">{r.host ? 'Reabrir' : 'Entrar'}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

// Os últimos jogos que esta pessoa abriu (só no browser).
function ContinuePlaying({ games }) {
  const [keys, setKeys] = useState([])
  useEffect(() => setKeys(recentGames()), [])
  const list = keys.map((k) => games.find((g) => g.key === k)).filter(Boolean).slice(0, 6)
  if (!list.length) return null
  return (
    <section className="home-section home-continue" aria-label="Continuar a jogar" data-testid="continue-playing">
      <h2>Continuar a jogar</h2>
      <div className="home-continue__list">
        {list.map((g) => (
          <Link key={g.key} to={g.to} className="home-continue__item">
            <GameIcon game={g.key} size={32} />
            <span>{g.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

// Em destaque: cartões grandes com a pré-visualização do jogo.
function Featured({ games }) {
  if (!games.length) return null
  return (
    <section className="home-section" aria-label="Em destaque" data-testid="home-promo">
      <div className="home-section__head">
        <h2>Em destaque</h2>
        <a href="#jogos">Ver todos</a>
      </div>
      <div className="feat-grid">
        {games.map((g) => (
          <Link key={g.key} to={g.to} className={`feat-card gtile--${g.key}`} data-testid={`promo-${g.key}`}>
            <div className="feat-card__art" aria-hidden="true"><GamePreview game={g.key} /></div>
            <div className="feat-card__body">
              <h3>{g.title}{g.beta && <span className="gtile__badge">Beta</span>}</h3>
              <p>{g.description}</p>
              <small>{metaLine(g)}</small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function GameCard({ game }) {
  return (
    <Link to={game.to} className={`game-card gtile--${game.key}`} title={game.description}>
      <GameIcon game={game.key} size={44} />
      <span className="game-card__text">
        <b>{game.title}{game.beta && <span className="gtile__badge">Beta</span>}</b>
        <small>{playersLabel(game.players)} · {MODE_LABEL[game.tags[0]]}</small>
      </span>
    </Link>
  )
}

export default function Hub() {
  const [params, setParams] = useSearchParams()
  const { user } = useAuth()
  const social = useSocial()
  const games = visibleGames(social?.canSeeBeta)
  const hasAccount = user && !user.is_anonymous

  const category = CATEGORIES.some((c) => c.key === params.get('cat')) ? params.get('cat') : null
  const query = (params.get('q') || '').trim()
  const q = normalize(query)
  const list = games.filter(
    (g) => (!category || g.tags.includes(category)) && (!q || normalize(`${g.title} ${g.short} ${g.description}`).includes(q)),
  )
  const browsing = !category && !q
  const promoted = games.filter((g) => g.promoted)
  const hero = promoted[0] || HERO_DEFAULT.map((k) => games.find((g) => g.key === k)).find(Boolean) || games[0]
  const featured = [...promoted.slice(1), ...FEATURED_PICKS.map((k) => games.find((g) => g.key === k))]
    .filter((g, i, a) => g && g !== hero && a.indexOf(g) === i)
    .slice(0, 3)
  const count = (key) => (key ? games.filter((g) => g.tags.includes(key)).length : games.length)

  return (
    <div className="home-layout">
      <main className="home">
        {/* No telemóvel o menu lateral está fechado: pesquisa aqui. */}
        <div className="home-mobile-tools">
          <GameSearch className="side-search home-search" />
        </div>

        {browsing && hero && <Hero game={hero} />}
        {browsing && <QuickStart />}
        {browsing && <AppPromo />}
        {browsing && <MaltaRooms games={games} />}
        {browsing && <ContinuePlaying games={games} />}
        {browsing && <Featured games={featured} />}

        <section className="home-section" id="jogos" aria-label="Todos os jogos">
          <div className="home-section__head home-section__head--wrap">
            <h2>{q ? `Resultados para “${query}”` : 'Todos os jogos'} {!browsing && <span className="home-count">{list.length}</span>}</h2>
            <div className="seg" role="group" aria-label="Filtrar por modo">
              {[{ key: null, label: 'Todos' }, ...CATEGORIES].map((c) => (
                <button
                  key={c.label}
                  type="button"
                  className={`seg__btn${category === c.key && !q ? ' seg__btn--on' : ''}`}
                  aria-pressed={category === c.key && !q}
                  onClick={() => setParams(c.key ? { cat: c.key } : {})}
                >
                  {c.label}
                  <span className="seg__n">{count(c.key)}</span>
                </button>
              ))}
            </div>
          </div>
          {list.length === 0 ? (
            <p className="home-empty">
              Nenhum jogo encontrado.{' '}
              <button type="button" className="link-btn" onClick={() => setParams({})}>Ver todos</button>
            </p>
          ) : (
            <div className="game-grid">
              {list.slice(0, BEFORE_AD).map((g) => <GameCard key={g.key} game={g} />)}
              {browsing && list.length > BEFORE_AD && (
                <div className="game-grid__ad">
                  <AdSlot variant="banner" />
                </div>
              )}
              {list.slice(BEFORE_AD).map((g) => <GameCard key={g.key} game={g} />)}
            </div>
          )}
        </section>

        {browsing && <HomeRanking />}

        <section className="home-about">
          <h2>Sobre o Tuga Games</h2>
          <div className="home-about__cols">
            <div>
              <h3>Feito para chamadas de Discord</h3>
              <p>Estão em chamada? Cria uma sala, cola o link no chat e joguem todos ao mesmo tempo, enquanto falam. <Link to="/jogos-para-discord">Ver os jogos para o Discord</Link>.</p>
            </div>
            <div>
              <h3>Sem instalar nada</h3>
              <p>Todos os jogos abrem no browser, no computador ou no telemóvel. Não há downloads, aplicações nem bots para adicionar ao servidor.</p>
            </div>
            <div>
              <h3>Também sozinho</h3>
              <p>Sem ninguém online? Joga contra bots, faz o Emoji do Dia ou um solitário. Cada vitória conta para as medalhas e para o top. Aprende as regras e estratégias nos nossos <Link to="/guias">guias</Link>.</p>
            </div>
          </div>
          <div className="home-about__links">
            {!hasAccount && <Link to="/conta?modo=criar" className="btn btn--primary btn--small">Criar conta grátis</Link>}
            <Link to="/sobre" className="link-btn">Mais sobre o site</Link>
          </div>
        </section>
      </main>

      <aside className="home-aside" aria-label="Desafios e novidades">
        <DailyChallenges games={games} />
        <InviteCard />
        <div className="home-aside__ad">
          <AdSlot variant="rail" />
        </div>
      </aside>
    </div>
  )
}
