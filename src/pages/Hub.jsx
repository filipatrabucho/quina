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
import { RANK_CATEGORIES, RankList } from './Ranking.jsx'

const MODE_LABEL = { online: 'Multiplayer', bot: 'Contra bots', solo: 'Solo', diario: 'Diário' }
// Quantos jogos antes do anúncio a meio da grelha.
const BEFORE_AD = 12

const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function playersLabel(players) {
  const p = players.replace(' a ', '–')
  return p === '1' ? '1 jogador' : `${p} jogadores`
}
const metaLine = (g) => [playersLabel(g.players), ...g.tags.map((t) => MODE_LABEL[t])].join(' · ')


// Os clássicos portugueses têm uma etiqueta na grelha.
const CLASSICS = ['sueca', 'bisca', 'domino']

// Ilustração do destaque: cartas, dominó e letras (desenho em SVG, sem imagens).
function HeroArt() {
  const card = (x, y, r, rank, suit, red) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect width="70" height="100" rx="9" fill="#fff" />
      <text x="10" y="30" className="hero-art__rank" fill={red ? '#DC2626' : '#111'}>{rank}</text>
      <text x={red ? 20 : 22} y="74" fontSize="38" fill={red ? '#DC2626' : '#111'}>{suit}</text>
    </g>
  )
  const domino = (x, y, r, pips) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect width="40" height="80" rx="7" fill="#FFFDF6" />
      <line x1="4" x2="36" y1="40" y2="40" stroke="#0003" strokeWidth="2" />
      {pips.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill="#111" />)}
    </g>
  )
  return (
    <svg className="hero-art" viewBox="0 0 400 262" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hero-pt" x1="0" x2="1">
          <stop offset=".4" stopColor="#046A38" />
          <stop offset=".4" stopColor="#DA291C" />
        </linearGradient>
      </defs>
      <circle cx="250" cy="130" r="150" fill="url(#hero-pt)" opacity=".22" />
      {card(60, 70, -16, 'A', '♠')}
      {card(116, 56, 0, '7', '♥', true)}
      {domino(240, 50, 0, [[12, 14], [28, 28], [20, 58]])}
      {domino(292, 64, 18, [[12, 12], [28, 28], [12, 52], [28, 68]])}
      {'JOGA'.split('').map((c, i) => (
        <g key={c + i} transform={`translate(${190 + i * 44} ${176 + (i % 2) * 8}) rotate(${[-8, 5, -4, 9][i]})`}>
          <rect width="40" height="44" rx="9" fill="#FFC531" />
          <text x="10" y="32" className="hero-art__rank" fill="#3A2600">{c}</text>
        </g>
      ))}
    </svg>
  )
}

// Destaque da página inicial: jogar com amigos ou sozinho.
function HomeHero() {
  // Ano que começa (a 31 de dezembro já é o do ano seguinte). Calculado no
  // browser; a etiqueta só aparece com a classe "newyear" (ver index.html).
  const [year, setYear] = useState(null)
  useEffect(() => {
    const d = new Date()
    setYear(d.getFullYear() + (d.getMonth() === 11 ? 1 : 0))
  }, [])
  return (
    <section className="home-hero2" aria-label="Começar a jogar" data-testid="home-hero">
      <div className="home-hero2__confetti" aria-hidden="true" />
      <div className="home-hero2__art"><HeroArt /></div>
      <div className="home-hero2__body">
        {year && <span className="home-hero2__pill">🎉 Bom {year}!<span className="home-hero2__pill-more">Começa o ano a jogar</span></span>}
        <h2>Os jogos de cá,<br />agora online.</h2>
        <p>Sueca, Bisca, Dominó e jogos de festa em português de Portugal. Grátis, sem instalar nada.</p>
        <div className="home-hero2__cta">
          <Link to="/jogos-para-discord" className="hero-btn hero-btn--primary" data-testid="quick-discord">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></svg>
            Jogar com amigos
          </Link>
          <Link to="/sueca?modo=bot&jogar=1" className="hero-btn" data-testid="quick-play">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
            Jogar sozinho
          </Link>
        </div>
      </div>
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
        <h2>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
          Desafios de hoje
        </h2>
        <span>Novos à meia-noite</span>
      </div>
      <Link to="/emoji-do-dia" className={`daily-row${done ? ' daily-row--done' : ''}`} data-testid="quick-daily">
        <GameIcon game="emojidia" size={40} />
        <span className="daily-row__text">
          <b>Emoji do Dia{n ? ` #${n}` : ''}</b>
          <small>{done ? `Feito: ${squares(done)} ${solvedCount(done)}/${PER_DAY}` : players > 0 ? `${players} ${players === 1 ? 'pessoa já jogou' : 'pessoas já jogaram'} hoje` : `${PER_DAY} enigmas`}</small>
        </span>
        <span className="daily-row__cta daily-row__cta--primary" aria-label={done ? 'Ver' : 'Jogar'}>{done ? 'Ver' : <PlayIcon />}</span>
      </Link>
      {others.map((g) => (
        <Link key={g.key} to={g.to} className="daily-row">
          <GameIcon game={g.key} size={40} />
          <span className="daily-row__text">
            <b>{g.title}</b>
            <small>{g.key === 'palavras' ? '6 tentativas' : 'Desafio do dia'}</small>
          </span>
          <span className="daily-row__cta" aria-label="Jogar"><PlayIcon /></span>
        </Link>
      ))}
    </section>
  )
}

function InviteCard() {
  return (
    <section className="aside-card aside-card--invite" aria-label="Convida amigos">
      <span className="aside-card__emoji" aria-hidden="true">🙌</span>
      <h2>Convida a malta</h2>
      <p>Cria uma sala e manda o link. Quem entra não precisa de conta. Com convites ganhas medalhas e itens para o teu boneco.</p>
      <Link to="/convidar" className="hero-btn hero-btn--primary">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
        Partilhar convite
      </Link>
    </section>
  )
}

function RankCard() {
  return (
    <section className="aside-card aside-card--rank" aria-label="Ranking do mês">
      <h2>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 20h8" /></svg>
        Ranking do mês
      </h2>
      <div className="podium" aria-hidden="true">
        <span className="podium__step podium__step--2">2</span>
        <span className="podium__step podium__step--1">1</span>
        <span className="podium__step podium__step--3">3</span>
      </div>
      <Link to="/ranking" className="hero-btn">Ver ranking</Link>
    </section>
  )
}

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
)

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

// Em destaque: os jogos promovidos no backoffice, em cartões grandes.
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
    <Link to={game.to} className={`gcard gtile--${game.key}`} title={game.description}>
      <span className="gcard__art" aria-hidden="true">
        <GamePreview game={game.key} />
      </span>
      {CLASSICS.includes(game.key) && <span className="gcard__badge">🇵🇹 Clássico tuga</span>}
      {game.beta && <span className="gcard__badge gcard__badge--beta">Beta</span>}
      <span className="gcard__text">
        <b>{game.title}</b>
        <small>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></svg>
          {game.players === '1' ? 'Solo' : playersLabel(game.players)}
        </small>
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
  const featured = games.filter((g) => g.promoted).slice(0, 3)
  const count = (key) => (key ? games.filter((g) => g.tags.includes(key)).length : games.length)

  return (
    <div className="home-layout">
      <main className="home">
        <div className="home-hello">
          <h1>O que vamos jogar hoje?</h1>
          <p>{games.length} jogos online grátis em português. Sozinho ou com amigos.</p>
        </div>

        {/* No telemóvel o menu lateral está fechado: pesquisa aqui. */}
        <div className="home-mobile-tools">
          <GameSearch className="side-search home-search" />
        </div>

        {browsing && <HomeHero />}
        {browsing && <AppPromo />}
        {browsing && <MaltaRooms games={games} />}
        {browsing && <ContinuePlaying games={games} />}
        {browsing && <Featured games={featured} />}

        <section className="home-section" id="jogos" aria-label="Todos os jogos">
          <div className="home-section__head home-section__head--wrap">
            <h2>{q ? `Resultados para “${query}”` : 'Explora os jogos'} {!browsing && <span className="home-count">{list.length}</span>}</h2>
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
        <RankCard />
        <div className="home-aside__ad">
          <AdSlot variant="rail" />
        </div>
      </aside>
    </div>
  )
}
