import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSocial } from '../social/SocialContext.jsx'
import { adminListUsers, adminSetRole, adminStats, adminPlayStats, adminRecentPlays, adminSetGameBeta, adminSetGamePromoted, adminRetention, adminListFeedback, adminSetFeedbackStatus } from '../lib/social.js'
import AdminAds from './AdminAds.jsx'
import AdminMarketing from './AdminMarketing.jsx'
import { adminReferrals, adminSetRewardStatus, adminReferrerDetail, REF_RULES } from '../lib/referral.js'
import { FEEDBACK_KINDS } from '../components/Feedback.jsx'
import { GAMES, gameByKey, defaultBeta } from '../data/games.js'
import Avatar from '../components/Avatar.jsx'
import GameIcon from '../components/GameIcon.jsx'

const PAGE = 25
const ROLE_LABEL = { admin: 'Admin', tester: 'Tester', jogador: 'Jogador' }
const FILTERS = [
  { key: null, label: 'Todos' },
  { key: 'tester', label: 'Testers' },
  { key: 'admin', label: 'Admins' },
  { key: 'jogador', label: 'Jogadores' },
]
const PROVIDER = { email: 'Email', google: 'Google', discord: 'Discord' }

const fmtDate = (d) => new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })

function Stat({ label, value, hint }) {
  return (
    <div className="bo-stat">
      <span>{label}</span>
      <b>{value ?? '–'}</b>
      {hint && <small>{hint}</small>}
    </div>
  )
}

function Users({ myId, onChanged }) {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [filter, setFilter] = useState(null)
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ users: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(null)
  const [msg, setMsg] = useState({ error: '', info: '' })

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300)
    return () => clearTimeout(t)
  }, [query])
  useEffect(() => setPage(0), [debounced, filter])

  const load = useCallback(() => {
    setLoading(true)
    return adminListUsers({ query: debounced, role: filter, limit: PAGE, offset: page * PAGE })
      .then(setData)
      .catch((e) => setMsg({ error: e.message, info: '' }))
      .finally(() => setLoading(false))
  }, [debounced, filter, page])
  useEffect(() => {
    load()
  }, [load])

  const change = async (u, role) => {
    setBusy(u.user_id)
    setMsg({ error: '', info: '' })
    try {
      await adminSetRole(u.user_id, role)
      await load()
      onChanged()
      setMsg({ error: '', info: role === 'jogador' ? `${u.username} já não é ${ROLE_LABEL[u.role]?.toLowerCase()}.` : `${u.username} é agora ${ROLE_LABEL[role].toLowerCase()}. Vê os jogos em beta dentro de segundos.` })
    } catch (e) {
      setMsg({ error: e.message, info: '' })
    } finally {
      setBusy(null)
    }
  }

  const pages = Math.max(1, Math.ceil(data.total / PAGE))
  return (
    <section className="bo-card">
      <div className="bo-toolbar">
        <label className="side-search bo-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Procurar por username ou email" aria-label="Procurar utilizadores" data-testid="bo-search" />
        </label>
        <div className="bo-filters" role="tablist" aria-label="Filtrar por papel">
          {FILTERS.map((f) => (
            <button key={f.label} type="button" role="tab" aria-selected={filter === f.key} className={`home-cat${filter === f.key ? ' home-cat--active' : ''}`} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {msg.error && <p className="duel-error">{msg.error}</p>}
      {msg.info && <p className="account-info" data-testid="bo-info">{msg.info}</p>}

      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-users">
          <thead>
            <tr>
              <th>Utilizador</th>
              <th className="bo-hide-sm">Email</th>
              <th className="bo-hide-sm">Entrou</th>
              <th className="bo-num">Partidas</th>
              <th>Papel</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => {
              const role = u.role || 'jogador'
              return (
                <tr key={u.user_id} data-testid={`bo-user-${u.username}`}>
                  <td>
                    <Link to={`/u/${u.username}`} className="bo-user">
                      <Avatar src={u.avatar_url} seed={u.user_id} name={u.username} size={30} />
                      <span>
                        <b>{u.username}</b>
                        <small>{PROVIDER[u.provider] || u.provider}</small>
                      </span>
                    </Link>
                  </td>
                  <td className="bo-hide-sm bo-email">{u.email}</td>
                  <td className="bo-hide-sm">{fmtDate(u.created_at)}</td>
                  <td className="bo-num">{u.plays}<small> · {u.wins} V</small></td>
                  <td>
                    <select
                      className={`bo-role bo-role--${role}`}
                      value={role}
                      disabled={busy === u.user_id || (u.user_id === myId)}
                      onChange={(e) => change(u, e.target.value)}
                      aria-label={`Papel de ${u.username}`}
                      data-testid={`bo-role-${u.username}`}
                    >
                      <option value="jogador">Jogador</option>
                      <option value="tester">Tester</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              )
            })}
            {!loading && !data.users.length && (
              <tr><td colSpan={5} className="bo-empty">Nenhum utilizador encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="bo-pager">
        <span>{data.total} {data.total === 1 ? 'utilizador' : 'utilizadores'}{loading ? ' · a carregar…' : ''}</span>
        <button type="button" className="mode-btn" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>← Anterior</button>
        <span>Página {page + 1} de {pages}</span>
        <button type="button" className="mode-btn" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>Seguinte →</button>
      </div>
    </section>
  )
}

function Games({ stats, social }) {
  const [busy, setBusy] = useState(null)
  const [msg, setMsg] = useState({ error: '', info: '' })
  const byGame = Object.fromEntries((stats?.games || []).map((g) => [g.game, g]))
  const list = [...GAMES].sort((a, b) => (b.promoted ? 1 : 0) - (a.promoted ? 1 : 0) || (b.beta ? 1 : 0) - (a.beta ? 1 : 0) || (byGame[b.key]?.plays || 0) - (byGame[a.key]?.plays || 0))

  const toggle = async (g) => {
    const toBeta = !g.beta
    const ok = window.confirm(
      toBeta
        ? `Pôr ${g.title} em beta?\n\nDeixa de aparecer no menu e na página inicial e só o admin e os testers o podem abrir.`
        : `Pôr ${g.title} em produção?\n\nPassa a aparecer a toda a gente no menu e na página inicial.`,
    )
    if (!ok) return
    setBusy(g.key)
    setMsg({ error: '', info: '' })
    try {
      await adminSetGameBeta(g.key, toBeta)
      await social.refreshCatalog()
      setMsg({ error: '', info: toBeta ? `${g.title} está agora em beta.` : `${g.title} está agora em produção: já aparece a toda a gente.` })
    } catch (e) {
      setMsg({ error: e.message, info: '' })
    } finally {
      setBusy(null)
    }
  }

  const promote = async (g) => {
    const on = !g.promoted
    const ok = window.confirm(
      on
        ? `Promover ${g.title}?\n\nPassa a aparecer em destaque no topo da página inicial.${g.beta ? '\n\nAtenção: está em beta, por isso o destaque só aparece aos admins e testers até o pores em produção.' : ''}`
        : `Tirar ${g.title} do destaque da página inicial?`,
    )
    if (!ok) return
    setBusy(`p-${g.key}`)
    setMsg({ error: '', info: '' })
    try {
      await adminSetGamePromoted(g.key, on)
      await social.refreshCatalog()
      setMsg({ error: '', info: on ? `${g.title} está agora em destaque na página inicial.` : `${g.title} saiu do destaque.` })
    } catch (e) {
      setMsg({ error: /admin_set_game_promoted|schema cache/.test(e.message) ? 'Falta correr o supabase/schema-social.sql novo no Supabase.' : e.message, info: '' })
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="bo-card">
      <p className="admin-note">
        <strong>Promover</strong> põe o jogo em destaque no topo da página inicial (podes promover mais do que um).{' '}
        Os jogos em <strong>beta</strong> só aparecem aos admins e testers: não estão no menu nem na página inicial para os outros, e não vão para o Google.
        A mudança vale logo no site (até 1 minuto para quem já o tem aberto). O Google e o sitemap só a veem na próxima publicação do site.
      </p>
      {msg.error && <p className="duel-error">{msg.error}</p>}
      {msg.info && <p className="account-info" data-testid="bo-game-msg">{msg.info}</p>}
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-games">
          <thead>
            <tr><th>Jogo</th><th>Estado</th><th className="bo-num">Jogadores</th><th className="bo-num">Partidas</th><th className="bo-num">Mudar</th><th className="bo-num">Destaque</th></tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.key} data-game={g.key}>
                <td><Link to={g.to} className="bo-user"><GameIcon game={g.key} size={30} /><b>{g.title}</b></Link></td>
                <td>
                  {g.beta ? <span className="admin-role">Beta</span> : <span className="bo-live">Produção</span>}
                  {g.beta !== defaultBeta(g.key) && <small className="bo-changed"> mudado no backoffice</small>}
                </td>
                <td className="bo-num">{byGame[g.key]?.players ?? 0}</td>
                <td className="bo-num">{byGame[g.key]?.plays ?? 0}</td>
                <td className="bo-num">
                  <button
                    type="button"
                    className={`btn btn--small ${g.beta ? 'btn--primary' : 'btn--outline'}`}
                    disabled={busy === g.key}
                    onClick={() => toggle(g)}
                    data-testid={`bo-toggle-${g.key}`}
                  >
                    {busy === g.key ? 'A guardar…' : g.beta ? 'Pôr em produção' : 'Pôr em beta'}
                  </button>
                </td>
                <td className="bo-num">
                  <button
                    type="button"
                    className={`btn btn--small ${g.promoted ? 'btn--primary' : 'btn--outline'}`}
                    disabled={busy === `p-${g.key}`}
                    onClick={() => promote(g)}
                    aria-pressed={!!g.promoted}
                    data-testid={`bo-promote-${g.key}`}
                  >
                    {busy === `p-${g.key}` ? 'A guardar…' : g.promoted ? '⭐ Promovido' : 'Promover'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const PERIODS = [7, 30, 90]
const dayLabel = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })

// Pessoas por dia (uma série: barras finas, valor ao passar o rato).
function DayBars({ days, period }) {
  const byDay = Object.fromEntries(days.map((d) => [d.day, d]))
  const list = []
  for (let i = period - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Lisbon' })
    list.push({ day: key, players: byDay[key]?.players || 0, plays: byDay[key]?.plays || 0 })
  }
  const max = Math.max(1, ...list.map((d) => d.players))
  return (
    <figure className="bo-chart">
      <figcaption>Pessoas que jogaram, por dia</figcaption>
      <div className="bo-bars" data-testid="bo-day-bars">
        <span className="bo-bars__max">{max}</span>
        {list.map((d) => (
          <div key={d.day} className="bo-bar" tabIndex={0} aria-label={`${dayLabel(d.day)}: ${d.players} pessoas, ${d.plays} partidas`}>
            <i style={{ height: `${(d.players / max) * 100}%` }} />
            <span className="bo-bar__tip">{dayLabel(d.day)}<br /><b>{d.players}</b> pessoas · {d.plays} partidas</span>
          </div>
        ))}
      </div>
      <div className="bo-bars__axis"><span>{dayLabel(list[0].day)}</span><span>Hoje</span></div>
    </figure>
  )
}

const pct = (n, base) => (base ? `${Math.round((100 * n) / base)}%` : '–')

// Quem volta: por browser, com ou sem os browsers dos admins e testers.
function Retention({ period }) {
  const [noStaff, setNoStaff] = useState(true)
  const [r, setR] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    setError('')
    adminRetention(period, noStaff).then(setR, (e) => setError(e.message))
  }, [period, noStaff])
  return (
    <section className="bo-card" data-testid="bo-retention">
      <div className="bo-card__head">
        <h2 className="bo-card__title">Quem volta</h2>
        <label className="bo-check">
          <input type="checkbox" checked={noStaff} onChange={(e) => setNoStaff(e.target.checked)} data-testid="bo-no-staff" />
          Sem admins e testers{r ? ` (${r.staff_browsers} browsers)` : ''}
        </label>
      </div>
      {error && <p className="duel-error">{error}</p>}
      <div className="bo-stats">
        <Stat label="Pessoas" value={r?.people} hint="browsers diferentes" />
        <Stat label="Novas" value={r?.new} hint="primeira visita no período" />
        <Stat label="Voltaram" value={r?.returning} hint={r ? `vieram em 2 ou mais dias · ${r.reminders} com lembrete diário` : 'vieram em 2 ou mais dias'} />
        <Stat label="No dia seguinte" value={r ? pct(r.d1, r.d1_base) : null} hint={r ? `${r.d1} de ${r.d1_base} novas · na 1.ª semana: ${pct(r.d7, r.d7_base)} (${r.d7}/${r.d7_base})` : null} />
      </div>
      {r?.cohorts?.length > 0 && (
        <div className="bo-table-wrap">
          <table className="bo-table" data-testid="bo-cohorts">
            <thead>
              <tr><th>Primeira visita</th><th className="bo-num">Novas</th><th className="bo-num">Voltaram no dia seguinte</th><th className="bo-num">Voltaram (qualquer dia)</th></tr>
            </thead>
            <tbody>
              {r.cohorts.slice(0, 14).map((c) => (
                <tr key={c.day}>
                  <td>{dayLabel(c.day)}</td>
                  <td className="bo-num">{c.new}</td>
                  <td className="bo-num">{c.d1} <small>{pct(c.d1, c.new)}</small></td>
                  <td className="bo-num">{c.again} <small>{pct(c.again, c.new)}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="admin-note" style={{ margin: 0 }}>
        Conta-se por browser (o mesmo telemóvel ou computador). Quem joga em dois aparelhos conta duas vezes. "Na 1.ª semana" só conta quem chegou há pelo menos 7 dias.
      </p>
    </section>
  )
}

function Plays() {
  const [period, setPeriod] = useState(30)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    setError('')
    adminPlayStats(period).then(setData, (e) => setError(e.message))
  }, [period])
  const t = data?.totals
  const byGame = Object.fromEntries((data?.games || []).map((g) => [g.game, g]))
  const list = [...GAMES].sort((a, b) => (byGame[b.key]?.players || 0) - (byGame[a.key]?.players || 0) || (byGame[b.key]?.opened || 0) - (byGame[a.key]?.opened || 0))
  return (
    <section className="bo-card" data-testid="bo-plays">
      <div className="bo-toolbar">
        <p className="admin-note" style={{ margin: 0, flex: '1 1 260px' }}>
          Conta toda a gente, com e sem conta. <b>Abriram</b> = abriram a página do jogo; <b>Jogaram</b> = acabaram pelo menos uma partida.
        </p>
        <div className="bo-filters">
          {PERIODS.map((p) => (
            <button key={p} type="button" className={`home-cat${period === p ? ' home-cat--active' : ''}`} onClick={() => setPeriod(p)} data-testid={`bo-period-${p}`}>
              {p} dias
            </button>
          ))}
        </div>
      </div>
      {error && <p className="duel-error">{error}</p>}
      <div className="bo-stats">
        <Stat label="Abriram um jogo" value={t?.visitors} hint="pessoas diferentes" />
        <Stat label="Jogaram" value={t?.players} hint="acabaram uma partida" />
        <Stat label="Partidas" value={t?.plays} hint={t ? `${(t.plays / Math.max(1, t.players)).toFixed(1)} por pessoa` : null} />
        <Stat label="Sem conta / com conta" value={t ? `${t.guest_players} / ${t.account_players}` : null} hint="pessoas que jogaram" />
      </div>
      {data && <DayBars days={data.days} period={period} />}
      <Retention period={period} />
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-plays-table">
          <thead>
            <tr><th>Jogo</th><th className="bo-num">Abriram</th><th className="bo-num">Jogaram</th><th className="bo-num">Partidas</th><th className="bo-num">Sozinho/bots</th><th className="bo-num">Online</th></tr>
          </thead>
          <tbody>
            {list.map((g) => {
              const r = byGame[g.key]
              return (
                <tr key={g.key}>
                  <td><Link to={g.to} className="bo-user"><GameIcon game={g.key} size={30} /><b>{g.title}</b></Link></td>
                  <td className="bo-num">{r?.opened ?? 0}</td>
                  <td className="bo-num"><b>{r?.players ?? 0}</b></td>
                  <td className="bo-num">{r?.plays ?? 0}</td>
                  <td className="bo-num">{r?.solo ?? 0}</td>
                  <td className="bo-num">{r?.online ?? 0}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// Ranking dos jogos mais jogados, com a tendência face ao período anterior.
const RANK_METRICS = [
  { key: 'plays', label: 'Partidas', hint: 'partidas acabadas' },
  { key: 'players', label: 'Pessoas', hint: 'pessoas diferentes que jogaram' },
  { key: 'opened', label: 'Abriram', hint: 'pessoas que abriram o jogo' },
]
const RANK_PERIODS = [7, 30, 90, 365]
function Ranking() {
  const [period, setPeriod] = useState(30)
  const [metric, setMetric] = useState('plays')
  const [now, setNow] = useState(null)
  const [prev, setPrev] = useState(null) // partidas por jogo no período anterior
  const [error, setError] = useState('')
  useEffect(() => {
    setError('')
    setNow(null)
    setPrev(null)
    adminPlayStats(period).then((d) => {
      setNow(d)
      // Partidas somam-se: anterior = (últimos 2N dias) - (últimos N dias). Só até 1 ano.
      if (period * 2 <= 365) {
        adminPlayStats(period * 2).then((d2) => {
          const cur = Object.fromEntries(d.games.map((g) => [g.game, g.plays]))
          setPrev(Object.fromEntries(d2.games.map((g) => [g.game, g.plays - (cur[g.game] || 0)])))
        }, () => {})
      }
    }, (e) => setError(e.message))
  }, [period])
  const byGame = Object.fromEntries((now?.games || []).map((g) => [g.game, g]))
  const val = (k) => Number(byGame[k]?.[metric] || 0)
  const rows = [...GAMES].map((g) => ({ g, v: val(g.key) })).sort((a, b) => b.v - a.v || a.g.title.localeCompare(b.g.title))
  const total = rows.reduce((s, r) => s + r.v, 0)
  const max = Math.max(1, rows[0]?.v || 0)
  const m = RANK_METRICS.find((x) => x.key === metric)
  const trend = (k) => {
    if (!prev || metric !== 'plays') return null
    const before = prev[k] || 0
    const after = val(k)
    if (!before && !after) return null
    if (!before) return <span className="rank-trend rank-trend--up" title="Sem partidas no período anterior">novo</span>
    const pct = Math.round(((after - before) / before) * 100)
    if (pct === 0) return <span className="rank-trend" title={`${before} no período anterior`}>=</span>
    return <span className={`rank-trend rank-trend--${pct > 0 ? 'up' : 'down'}`} title={`${before} no período anterior`}>{pct > 0 ? '▲' : '▼'} {Math.abs(pct)}%</span>
  }
  let pos = 0
  return (
    <section className="bo-card" data-testid="bo-ranking">
      <div className="bo-toolbar">
        <div className="bo-filters" role="group" aria-label="Ordenar por">
          {RANK_METRICS.map((x) => (
            <button key={x.key} type="button" className={`home-cat${metric === x.key ? ' home-cat--active' : ''}`} onClick={() => setMetric(x.key)} data-testid={`rank-metric-${x.key}`}>{x.label}</button>
          ))}
        </div>
        <div className="bo-filters" role="group" aria-label="Período" style={{ marginLeft: 'auto' }}>
          {RANK_PERIODS.map((p) => (
            <button key={p} type="button" className={`home-cat${period === p ? ' home-cat--active' : ''}`} onClick={() => setPeriod(p)} data-testid={`rank-period-${p}`}>
              {p === 365 ? '1 ano' : `${p} dias`}
            </button>
          ))}
        </div>
      </div>
      <p className="admin-note" style={{ margin: 0 }}>
        Ordenado por <b>{m.hint}</b> nos últimos {period === 365 ? '12 meses' : `${period} dias`} (com e sem conta).
        {metric === 'plays' && period * 2 <= 365 && ' A seta compara com os ' + period + ' dias anteriores.'}
      </p>
      {error && <p className="duel-error">{error}</p>}
      {!now && !error && <p className="bo-empty">A carregar…</p>}
      {now && (
        <ol className="rank-list" data-testid="rank-list">
          {rows.map(({ g, v }, i) => {
            if (v > 0) pos = i + 1
            return (
              <li key={g.key} className={`rank-row${v ? '' : ' rank-row--zero'}`} data-game={g.key}>
                <span className={`rank-pos${v && pos <= 3 ? ` rank-pos--${pos}` : ''}`}>{v ? pos : '–'}</span>
                <Link to={g.to} className="bo-user rank-game">
                  <GameIcon game={g.key} size={30} />
                  <span><b>{g.title}</b>{g.beta && <small>beta</small>}</span>
                </Link>
                <span className="rank-bar" aria-hidden="true"><i style={{ width: `${(v / max) * 100}%` }} /></span>
                <span className="rank-val"><b>{v}</b><small>{total ? `${Math.round((v / total) * 100)}%` : ''}</small></span>
                <span className="rank-trend-cell">{trend(g.key)}</span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

// "há 5 min", "há 3 h", "ontem 21:04", "12 out 18:30"
function ago(d) {
  const t = new Date(d)
  const s = Math.max(0, (Date.now() - t.getTime()) / 1000)
  if (s < 60) return 'agora mesmo'
  if (s < 3600) return `há ${Math.floor(s / 60)} min`
  if (s < 6 * 3600) return `há ${Math.floor(s / 3600)} h`
  const hm = t.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
  const day = new Date(t).setHours(0, 0, 0, 0)
  const today = new Date().setHours(0, 0, 0, 0)
  if (day === today) return `hoje ${hm}`
  if (today - day === 86400000) return `ontem ${hm}`
  return `${t.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })} ${hm}`
}

// Atividade: novas contas e últimas partidas (atualiza sozinha).
function Activity() {
  const [users, setUsers] = useState(null)
  const [plays, setPlays] = useState(null)
  const [onlyFinished, setOnlyFinished] = useState(false)
  const [error, setError] = useState('')
  const shown = (plays || []).filter((r) => !onlyFinished || r.kind === 'partida').slice(0, 40)
  const load = useCallback(() => {
    adminListUsers({ limit: 15 }).then((d) => setUsers(d.users), (e) => setError(e.message))
    adminRecentPlays(60).then(setPlays, (e) => setError(e.message))
  }, [])
  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [load])
  return (
    <div className="bo-activity">
      {error && <p className="duel-error">{error}</p>}
      <section className="bo-card" data-testid="bo-new-users">
        <h2 className="bo-card__title">Novos utilizadores</h2>
        {!users ? (
          <p className="bo-empty">A carregar…</p>
        ) : !users.length ? (
          <p className="bo-empty">Ainda não há contas.</p>
        ) : (
          <ul className="bo-feed">
            {users.map((u) => (
              <li key={u.user_id}>
                <Link to={`/u/${u.username}`} className="bo-user">
                  <Avatar src={u.avatar_url} seed={u.user_id} name={u.username} size={30} />
                  <span>
                    <b>{u.username}</b>
                    <small>{PROVIDER[u.provider] || u.provider} · {u.plays} {Number(u.plays) === 1 ? 'partida' : 'partidas'}</small>
                  </span>
                </Link>
                <time dateTime={u.created_at}>{ago(u.created_at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="bo-card" data-testid="bo-recent-plays">
        <div className="bo-card__head">
          <h2 className="bo-card__title">Últimos jogos jogados</h2>
          <label className="bo-check">
            <input type="checkbox" checked={onlyFinished} onChange={(e) => setOnlyFinished(e.target.checked)} data-testid="bo-only-finished" />
            Só partidas acabadas
          </label>
        </div>
        {!plays ? (
          <p className="bo-empty">A carregar…</p>
        ) : !shown.length ? (
          <p className="bo-empty">{onlyFinished ? 'Ainda ninguém acabou uma partida.' : 'Ainda não há atividade.'}</p>
        ) : (
          <ul className="bo-feed">
            {shown.map((r) => {
              const g = gameByKey(r.game)
              return (
                <li key={r.id}>
                  <span className="bo-user">
                    <GameIcon game={r.game} size={30} />
                    <span>
                      <b>{g?.title || r.game}</b>
                      <small>
                        {r.username ? <Link to={`/u/${r.username}`}>{r.username}</Link> : `Convidado ${r.visitor.slice(-4)}`}
                        {r.kind !== 'abriu' && <>{' · '}{r.mode === 'online' ? 'online' : 'sozinho/bots'}</>}
                      </small>
                    </span>
                  </span>
                  <span className="bo-feed__end">
                    {r.kind === 'abriu' ? (
                      <span className="bo-result bo-result--open" title="Abriu o jogo (ainda não acabou nenhuma partida)">Abriu</span>
                    ) : (
                      <span className={`bo-result${r.won ? ' bo-result--win' : ''}`}>{r.won ? 'Ganhou' : 'Perdeu'}</span>
                    )}
                    <time dateTime={r.created_at}>{ago(r.created_at)}</time>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

const FEEDBACK_STATUS = [
  { key: null, label: 'Todos' },
  { key: 'novo', label: 'Novos' },
  { key: 'lido', label: 'Lidos' },
  { key: 'feito', label: 'Feitos' },
]
const KIND_LABEL = Object.fromEntries(FEEDBACK_KINDS.map((k) => [k.key, k.label]))

// Feedback dos utilizadores (opiniões, sugestões, erros, ideias de jogos).
// Convida amigos: números, quem mais convida e vales por enviar.
const REWARD_LABEL = { pendente: 'Por enviar', enviado: 'Enviado', recusado: 'Recusado' }
const REF_LABEL = { pendente: 'A confirmar', valido: 'Válido', recusado: 'Recusado' }
// Uma pessoa que convida: ao tocar, mostra quem convidou e o progresso de cada um.
function ReferrerRow({ x }) {
  const [open, setOpen] = useState(false)
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const toggle = () => {
    setOpen((o) => !o)
    if (!list) adminReferrerDetail(x.id).then(setList, (e) => setError(e.message))
  }
  const statusOf = (r) =>
    r.status === 'valido' ? 'Válido ✓' : r.status === 'recusado' ? `Recusado${r.note ? ` (${r.note})` : ''}` : r.expired ? 'Expirou' : `A confirmar: ${Math.min(r.plays, REF_RULES.plays)}/${REF_RULES.plays} partidas, ${Math.min(r.days, REF_RULES.days)}/${REF_RULES.days} dias`
  return (
    <>
      <tr className="bo-ref-row" onClick={toggle} aria-expanded={open} data-testid={`bo-ref-${x.username}`}>
        <td><span className="bo-user"><span className="bo-ref-caret" aria-hidden="true">{open ? '▾' : '▸'}</span><Avatar src={x.avatar_url} seed={x.id} name={x.username} size={26} /><b>{x.username}</b></span></td>
        <td className="bo-num">{x.visits}</td>
        <td className="bo-num">{x.all_n}</td>
        <td className="bo-num">{x.pending}</td>
        <td className="bo-num"><b>{x.valid}</b></td>
        <td className="bo-num">{x.rejected}</td>
        <td className="bo-num">{x.last_at ? ago(x.last_at) : '–'}</td>
      </tr>
      {open && (
        <tr className="bo-ref-detail">
          <td colSpan={7}>
            {error && <p className="duel-error">{error}</p>}
            {!list && !error && <p className="bo-empty">A carregar…</p>}
            {list && !list.length && <p className="bo-empty">Ainda ninguém criou conta com o link de {x.username} ({x.visits} {x.visits === 1 ? 'pessoa abriu' : 'pessoas abriram'} o link).</p>}
            {list && list.length > 0 && (
              <ul className="bo-ref-list" data-testid={`bo-ref-list-${x.username}`}>
                {list.map((r) => (
                  <li key={r.username}>
                    <Link to={`/u/${r.username}`}>{r.username}</Link>
                    <small>conta criada {ago(r.created_at)}</small>
                    <span className={`invite-st invite-st--${r.status === 'valido' ? 'ok' : r.status === 'recusado' || r.expired ? 'no' : 'wait'}`}>{statusOf(r)}</span>
                  </li>
                ))}
              </ul>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

function Referrals() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const load = () => adminReferrals().then(setData, (e) => setError(/admin_referrals|schema cache/.test(e.message) ? 'Falta correr o supabase/schema-social.sql novo no Supabase.' : e.message))
  useEffect(() => {
    load()
  }, [])
  const setStatus = async (w, status) => {
    const note = status === 'enviado'
      ? window.prompt(`Vale de ${w.amount_eur} € para ${w.username}. Nota (ex.: código do vale ou "Instant Gaming, enviado por email"):`, w.note || '')
      : window.prompt(`Recusar o vale de ${w.username}? Motivo:`, w.note || '')
    if (note === null) return
    setBusy(w.id)
    try {
      await adminSetRewardStatus(w.id, status, note)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }
  const t = data?.totals
  const pendingRewards = (data?.rewards || []).filter((w) => w.status === 'pendente')
  return (
    <section className="bo-card" data-testid="bo-referrals">
      <p className="admin-note" style={{ margin: 0 }}>
        Um convite fica <b>válido</b> quando a conta nova joga 5 partidas em 2 dias diferentes, nos primeiros 14 dias. A cada 25 válidos, quem convidou ganha um vale de 5 €:
        aparece aqui <b>por enviar</b> até o enviares (por email, para o endereço da conta) e marcares como enviado.
      </p>
      {error && <p className="duel-error">{error}</p>}
      <div className="bo-stats">
        <Stat label="Abriram links de convite" value={data?.visits} hint="browsers diferentes" />
        <Stat label="Convites (contas criadas)" value={t?.all} hint={t ? `${t.last30} nos últimos 30 dias` : null} />
        <Stat label="Válidos" value={t?.valid} hint={t ? `${t.valid30} nos últimos 30 dias` : null} />
        <Stat label="A confirmar / expirados" value={t ? `${t.pending} / ${t.expired}` : null} hint={t ? `${t.rejected} recusados` : null} />
        <Stat label="Gasto em vales" value={data ? `${data.spent} €` : null} hint={t?.valid ? `${(data.spent / t.valid).toFixed(2)} € por convite válido` : 'ainda nada'} />
      </div>
      <h3 className="bo-sub">Vales por enviar ({pendingRewards.length})</h3>
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-rewards">
          <thead><tr><th>Quem</th><th className="bo-num">Convites</th><th className="bo-num">Valor</th><th>Estado</th><th>Nota</th><th className="bo-num">Ações</th></tr></thead>
          <tbody>
            {(data?.rewards || []).map((w) => (
              <tr key={w.id}>
                <td><Link to={`/u/${w.username}`}>{w.username}</Link></td>
                <td className="bo-num">{w.milestone}</td>
                <td className="bo-num">{w.amount_eur} €</td>
                <td>{REWARD_LABEL[w.status]}{w.sent_at ? ` (${ago(w.sent_at)})` : ''}</td>
                <td className="bo-email">{w.note || '–'}</td>
                <td className="bo-num">
                  {w.status !== 'enviado' && <button type="button" className="btn btn--small btn--primary" disabled={busy === w.id} onClick={() => setStatus(w, 'enviado')} data-testid={`bo-reward-sent-${w.id}`}>Marcar como enviado</button>}{' '}
                  {w.status === 'pendente' && <button type="button" className="btn btn--small btn--outline" disabled={busy === w.id} onClick={() => setStatus(w, 'recusado')}>Recusar</button>}
                </td>
              </tr>
            ))}
            {data && !data.rewards.length && <tr><td colSpan={6} className="bo-empty">Ainda não há vales. Aparecem quando alguém chega aos 25 convites válidos.</td></tr>}
          </tbody>
        </table>
      </div>
      <h3 className="bo-sub">Quem está a convidar pessoas novas (link de convite)</h3>
      <p className="admin-note" style={{ margin: 0 }}>Toca numa pessoa para ver quem ela convidou. <b>Abriram o link</b> conta cada browser uma vez, mesmo sem criar conta.</p>
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-ref-top">
          <thead>
            <tr><th>Quem</th><th className="bo-num">Abriram o link</th><th className="bo-num">Contas criadas</th><th className="bo-num">A confirmar</th><th className="bo-num">Válidos</th><th className="bo-num">Recusados</th><th className="bo-num">Último</th></tr>
          </thead>
          <tbody>
            {(data?.top || []).map((x) => (
              <ReferrerRow key={x.id} x={x} />
            ))}
            {data && !data.top.length && <tr><td colSpan={7} className="bo-empty">Ainda ninguém partilhou o link de convite.</td></tr>}
          </tbody>
        </table>
      </div>
      <h3 className="bo-sub">Quem convida amigos para jogar (salas, últimos 30 dias)</h3>
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-room-invites">
          <thead><tr><th>Quem</th><th className="bo-num">Convites enviados</th><th className="bo-num">Amigos diferentes</th><th className="bo-num">Último</th></tr></thead>
          <tbody>
            {(data?.rooms || []).map((x) => (
              <tr key={x.id}>
                <td><Link to={`/u/${x.username}`} className="bo-user"><Avatar src={x.avatar_url} seed={x.id} name={x.username} size={26} /><b>{x.username}</b></Link></td>
                <td className="bo-num"><b>{x.sent}</b></td>
                <td className="bo-num">{x.friends}</td>
                <td className="bo-num">{ago(x.last_at)}</td>
              </tr>
            ))}
            {data && !(data.rooms || []).length && <tr><td colSpan={4} className="bo-empty">Ninguém convidou amigos para salas nos últimos 30 dias.</td></tr>}
          </tbody>
        </table>
      </div>
      <h3 className="bo-sub">Últimos convites</h3>
      <div className="bo-table-wrap">
        <table className="bo-table" data-testid="bo-ref-recent">
          <thead><tr><th>Quando</th><th>Quem convidou</th><th>Conta nova</th><th>Estado</th><th>Nota</th></tr></thead>
          <tbody>
            {(data?.recent || []).map((r, i) => (
              <tr key={i}><td>{ago(r.created_at)}</td><td>{r.referrer}</td><td>{r.referred}</td><td>{REF_LABEL[r.status]}</td><td className="bo-email">{r.note || '–'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function FeedbackList() {
  const [filter, setFilter] = useState('novo')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => adminListFeedback(filter).then(setList, (e) => setError(e.message)), [filter])
  useEffect(() => {
    setList(null)
    load()
  }, [load])
  const mark = async (id, status) => {
    try {
      await adminSetFeedbackStatus(id, status)
      load()
    } catch (e) {
      setError(e.message)
    }
  }
  return (
    <section className="bo-card" data-testid="bo-feedback">
      <div className="bo-filters">
        {FEEDBACK_STATUS.map((f) => (
          <button key={f.label} type="button" className={`home-cat${filter === f.key ? ' home-cat--active' : ''}`} onClick={() => setFilter(f.key)}>{f.label}</button>
        ))}
      </div>
      {error && <p className="duel-error">{error}</p>}
      {!list ? (
        <p className="bo-empty">A carregar…</p>
      ) : !list.length ? (
        <p className="bo-empty">Sem feedback {filter === 'novo' ? 'novo' : 'aqui'}.</p>
      ) : (
        <ul className="bo-feedback">
          {list.map((f) => (
            <li key={f.id} className={`bo-fb bo-fb--${f.status}`}>
              <div className="bo-fb__head">
                {f.username ? (
                  <Link to={`/u/${f.username}`} className="bo-user">
                    <Avatar src={f.avatar_url} seed={f.user_id} name={f.username} size={28} />
                    <span><b>{f.username}</b><small>{f.email}</small></span>
                  </Link>
                ) : (
                  <span className="bo-user"><b>Conta apagada</b></span>
                )}
                <span className="admin-role">{KIND_LABEL[f.kind] || f.kind}</span>
                <time dateTime={f.created_at}>{ago(f.created_at)}</time>
              </div>
              <p className="bo-fb__msg">{f.message}</p>
              <div className="bo-fb__foot">
                {f.page && <small>Página: {f.page}</small>}
                <span className="bo-fb__btns">
                  {f.status !== 'lido' && <button type="button" className="mode-btn mode-btn--small" onClick={() => mark(f.id, 'lido')}>Marcar como lido</button>}
                  {f.status !== 'feito' && <button type="button" className="mode-btn mode-btn--small" onClick={() => mark(f.id, 'feito')}>Feito</button>}
                  {f.status !== 'novo' && <button type="button" className="link-btn" onClick={() => mark(f.id, 'novo')}>Voltar a novo</button>}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// Backoffice: utilizadores, testers e jogos (só para o admin).
export default function Admin() {
  const s = useSocial()
  const [tab, setTab] = useState('plays')
  const [stats, setStats] = useState(null)
  const isAdmin = s?.role === 'admin'
  const loadStats = useCallback(() => adminStats().then(setStats).catch(() => {}), [])
  useEffect(() => {
    if (isAdmin) loadStats()
  }, [isAdmin, loadStats])

  if (!s?.roleLoaded) return <p className="page-loading">A carregar…</p>
  if (!isAdmin) {
    return (
      <main className="account-page">
        <h2 className="game-title">Backoffice</h2>
        <p>Esta página é só para o administrador.</p>
        <Link to="/" className="btn btn--primary btn--small">Voltar ao início</Link>
      </main>
    )
  }

  const betaGames = GAMES.filter((g) => g.beta)
  return (
    <main className="bo" data-testid="backoffice">
      <div className="bo-head">
        <h1>Backoffice</h1>
        <p>{betaGames.length ? `Gere quem pode testar os jogos em beta (${betaGames.map((g) => gameByKey(g.key).title).join(', ')}).` : 'Gere o site: jogadores, jogos, convites, publicidade e testers.'}</p>
      </div>
      <div className="bo-stats">
        <Stat label="Utilizadores" value={stats?.users} hint={stats ? `+${stats.users_7d} nos últimos 7 dias` : null} />
        <Stat label="Testers" value={stats?.testers} hint={stats ? `${stats.admins} admin${stats.admins === 1 ? '' : 's'}` : null} />
        <Stat label="Partidas jogadas" value={stats?.plays} hint="com conta" />
        <Stat label="Jogos em beta" value={betaGames.length} hint={`de ${GAMES.length} jogos`} />
      </div>
      <div className="bo-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'plays'} className={`bo-tab${tab === 'plays' ? ' bo-tab--on' : ''}`} onClick={() => setTab('plays')} data-testid="bo-tab-plays">Quem jogou</button>
        <button type="button" role="tab" aria-selected={tab === 'ranking'} className={`bo-tab${tab === 'ranking' ? ' bo-tab--on' : ''}`} onClick={() => setTab('ranking')} data-testid="bo-tab-ranking">Ranking</button>
        <button type="button" role="tab" aria-selected={tab === 'activity'} className={`bo-tab${tab === 'activity' ? ' bo-tab--on' : ''}`} onClick={() => setTab('activity')} data-testid="bo-tab-activity">Atividade</button>
        <button type="button" role="tab" aria-selected={tab === 'convites'} className={`bo-tab${tab === 'convites' ? ' bo-tab--on' : ''}`} onClick={() => setTab('convites')} data-testid="bo-tab-convites">Convites</button>
        <button type="button" role="tab" aria-selected={tab === 'ads'} className={`bo-tab${tab === 'ads' ? ' bo-tab--on' : ''}`} onClick={() => setTab('ads')} data-testid="bo-tab-ads">Publicidade</button>
        <button type="button" role="tab" aria-selected={tab === 'marketing'} className={`bo-tab${tab === 'marketing' ? ' bo-tab--on' : ''}`} onClick={() => setTab('marketing')} data-testid="bo-tab-marketing">Marketing AI</button>
        <button type="button" role="tab" aria-selected={tab === 'feedback'} className={`bo-tab${tab === 'feedback' ? ' bo-tab--on' : ''}`} onClick={() => setTab('feedback')} data-testid="bo-tab-feedback">Feedback</button>
        <button type="button" role="tab" aria-selected={tab === 'users'} className={`bo-tab${tab === 'users' ? ' bo-tab--on' : ''}`} onClick={() => setTab('users')}>Utilizadores e testers</button>
        <button type="button" role="tab" aria-selected={tab === 'games'} className={`bo-tab${tab === 'games' ? ' bo-tab--on' : ''}`} onClick={() => setTab('games')}>Jogos</button>
      </div>
      {tab === 'plays' && <Plays />}
      {tab === 'ranking' && <Ranking />}
      {tab === 'activity' && <Activity />}
      {tab === 'feedback' && <FeedbackList />}
      {tab === 'convites' && <Referrals />}
      {tab === 'ads' && <AdminAds />}
      {tab === 'marketing' && <AdminMarketing />}
      {tab === 'users' && <Users myId={s.myId} onChanged={loadStats} />}
      {tab === 'games' && <Games stats={stats} social={s} />}
    </main>
  )
}
