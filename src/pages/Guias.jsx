import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ARTICLES, articleBySlug, articlePath, plain, GUIDES_PATH } from '../data/articles.js'
import { GAMES } from '../data/games.js'
import GameIcon from '../components/GameIcon.jsx'

const fmtDate = (d) => new Date(d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })
const minutes = (a) => Math.max(2, Math.round(a.body.reduce((n, b) => n + plain(b.p || b.h || (b.ul || b.ol || []).join(' ')).split(/\s+/).length, 0) / 200))

// Texto com links internos: [[texto|/caminho]]
export function Rich({ text }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/)
  return parts.map((part, i) => {
    const m = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/)
    return m ? <Link key={i} to={m[2]}>{m[1]}</Link> : <Fragment key={i}>{part}</Fragment>
  })
}

function Block({ b }) {
  if (b.h) return <h2>{b.h}</h2>
  if (b.p) return <p><Rich text={b.p} /></p>
  const List = b.ol ? 'ol' : 'ul'
  return <List>{(b.ol || b.ul).map((x) => <li key={x}><Rich text={x} /></li>)}</List>
}

function ArticleCard({ a }) {
  return (
    <li className="guide-card">
      <Link to={articlePath(a)}>
        <span className="guide-card__emoji" aria-hidden="true">{a.emoji}</span>
        <span className="guide-card__body">
          <b>{a.title}</b>
          <span>{a.description}</span>
          <small>{minutes(a)} min de leitura</small>
        </span>
      </Link>
    </li>
  )
}

export function GuidesIndex() {
  return (
    <main className="info-page guides-page" data-testid="guides-index">
      <span className="eyebrow">Tuga Games PT</span>
      <h1>Guias e dicas</h1>
      <p className="info-page__lead">
        Regras completas, estratégias e curiosidades sobre os jogos do Tuga Games. Escritos pela nossa equipa, para quem está a aprender e para quem
        quer ganhar mais vezes.
      </p>
      <ul className="guide-list">
        {[...ARTICLES].sort((a, b) => b.date.localeCompare(a.date)).map((a) => <ArticleCard key={a.slug} a={a} />)}
      </ul>
      <p>
        Também podes ver as regras de cada jogo carregando em <b>Como jogar</b> na página do jogo. Tens uma ideia para um guia?{' '}
        <Link to="/contacto">Escreve-nos</Link>.
      </p>
    </main>
  )
}

export default function Guia() {
  const { slug } = useParams()
  const a = articleBySlug(slug)
  if (!a) {
    return (
      <main className="info-page">
        <h1>Guia não encontrado</h1>
        <p>Este guia não existe ou mudou de endereço. <Link to={GUIDES_PATH}>Ver todos os guias</Link>.</p>
      </main>
    )
  }
  const games = a.games.map((k) => GAMES.find((g) => g.key === k && !g.beta)).filter(Boolean)
  const more = ARTICLES.filter((x) => x.slug !== a.slug && x.games.some((k) => a.games.includes(k))).slice(0, 3)
  return (
    <main className="info-page guide-article" data-testid="guide-article">
      <nav className="guide-crumbs" aria-label="Caminho">
        <Link to="/">Início</Link> › <Link to={GUIDES_PATH}>Guias</Link>
      </nav>
      <article>
        <h1>{a.title}</h1>
        <p className="guide-meta">
          Equipa Tuga Games · <time dateTime={a.date}>{fmtDate(a.date)}</time> · {minutes(a)} min de leitura
        </p>
        {a.body.map((b, i) => <Block key={i} b={b} />)}
      </article>
      {games.length > 0 && (
        <section className="guide-games" aria-label="Jogos deste guia">
          <h2>Jogar agora</h2>
          <div className="profile-games">
            {games.map((g) => (
              <Link key={g.key} to={g.to} className="profile-game">
                <GameIcon game={g.key} size={36} />
                <span className="profile-game__name">{g.title}</span>
                <span className="profile-game__num">{g.description}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <section aria-label="Mais guias">
        <h2>Mais guias</h2>
        <ul className="guide-list">
          {(more.length ? more : ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3)).map((x) => <ArticleCard key={x.slug} a={x} />)}
        </ul>
        <p><Link to={GUIDES_PATH}>Ver todos os guias →</Link></p>
      </section>
    </main>
  )
}
