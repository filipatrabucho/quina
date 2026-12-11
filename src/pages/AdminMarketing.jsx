import { useEffect, useMemo, useState } from 'react'
import { MARKETING_TEMPLATES, TEMPLATE_KEYS, OBJECTIVES, CHANNELS, canvasLink } from '../data/marketingTemplates.js'
import { STATUS, validatePost, isExpired, isEditable, contentChanged, parseHashtags, toLisbonInput, fromLisbonInput, fmtLisbon, PLACEHOLDER } from '../lib/marketingRules.js'
import { listPosts, getRevisions, createPost, updatePost, approvePost, rejectPost, cancelPost, deletePost, retryPost, fillChampions, serverAction, imageUrl, listBatches, ConflictError } from '../lib/marketing.js'
import { imageIsStale, designOutdated } from '../lib/marketingImageKey.js'

const VIEWS = [
  { key: 'pending', label: 'Pendentes', statuses: ['draft'] },
  { key: 'approved', label: 'Aprovados', statuses: ['approved', 'scheduled'] },
  { key: 'sent', label: 'Enviados', statuses: ['publishing', 'published', 'partially_published', 'failed'] },
  { key: 'archive', label: 'Arquivo', statuses: ['rejected', 'cancelled'] },
]
const ALL_CHANNELS = Object.keys(CHANNELS)

// Imagem do post: o JPEG final quando já foi gerado e ainda bate certo com o
// texto; senão, uma miniatura aproximada feita em CSS.
export function PostPreview({ post }) {
  const t = MARKETING_TEMPLATES[post.template_key] || MARKETING_TEMPLATES.discord
  const f = post.template_fields || {}
  if (post.format === 'reel' && post.video_path) {
    return (
      <video className="mkt-preview mkt-preview--video" src={imageUrl(post.video_path)} poster={post.image_path ? imageUrl(post.image_path) : undefined}
        controls playsInline preload="none" aria-label={`Reel: ${f.headline || ''}`} data-testid="mkt-video" />
    )
  }
  if (post.image_path && !imageIsStale(post)) {
    return <img className="mkt-preview mkt-preview--img" src={imageUrl(post.image_path)} alt={f.alt_text || `Imagem: ${f.headline || ''}`} loading="lazy" data-testid="mkt-image" />
  }
  return (
    <div className="mkt-preview" style={{ '--mkt-bg': t.bg, '--mkt-accent': t.accent }} aria-label={`Imagem: ${f.headline || 'sem título'}`}>
      <span className="mkt-preview__logo">tugagames.pt</span>
      {f.period_label && <span className="mkt-preview__sub">{f.period_label}</span>}
      {f.pill && <span className="mkt-preview__pill">{f.pill}</span>}
      <b className="mkt-preview__title">{f.headline || 'Título da imagem'}</b>
      {f.subtitle && <span className="mkt-preview__sub">{f.subtitle}</span>}
      {f.players && <span className="mkt-preview__sub">{f.players.map((p, i) => `${i + 1}. ${p.name}`).join('  ')}</span>}
      <span className="mkt-preview__cta">Joga em tugagames.pt</span>
    </div>
  )
}

// Estado dos nomes de um post de Campeões.
function championsNote(post) {
  const f = post.template_fields || {}
  if (post.template_key !== 'campeoes') return null
  if (!f.filled_at) return 'Os nomes entram sozinhos a partir do ranking quando o período acabar (o trabalho corre de hora a hora).'
  const short = f.real_players != null && f.real_players < 3 ? ` Só ${f.real_players} ${f.real_players === 1 ? 'jogador teve' : 'jogadores tiveram'} vitórias.` : ''
  return f.provisional
    ? `Nomes provisórios de ${f.period_label} (o período ainda não acabou; são atualizados no fim).${short}`
    : `Nomes finais de ${f.period_label}, tirados do ranking.${short}`
}

function Problems({ list }) {
  if (!list.length) return null
  return (
    <ul className="mkt-problems" data-testid="mkt-problems">
      {list.map((p) => <li key={p}>{p}</li>)}
    </ul>
  )
}

function Counter({ value, max }) {
  const n = String(value || '').length
  return <small className={`mkt-count${n > max ? ' mkt-count--over' : ''}`}>{n}/{max}</small>
}

const EMPTY = () => ({
  id: null,
  status: 'draft',
  objective: 'apresentar',
  caption: '',
  hashtags: ['#tugagames'],
  template_key: 'discord',
  template_fields: { headline: '', subtitle: '', pill: '', variant: 'FB-Discord' },
  scheduled_at: fromLisbonInput(toLisbonInput(new Date(Date.now() + 2 * 86400000).toISOString()).slice(0, 11) + '19:30'),
  channels: [...ALL_CHANNELS],
  lock_version: 1,
})

function Editor({ initial, onClose, onSaved }) {
  const [post, setPost] = useState(() => ({ ...initial, channels: initial.channels?.length ? initial.channels : [...ALL_CHANNELS] }))
  const [tags, setTags] = useState((initial.hashtags || []).join(' '))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [revisions, setRevisions] = useState(null)
  const t = MARKETING_TEMPLATES[post.template_key]
  const set = (patch) => setPost((p) => ({ ...p, ...patch }))
  const setField = (k, v) => setPost((p) => ({ ...p, template_fields: { ...p.template_fields, [k]: v } }))
  const current = { ...post, hashtags: parseHashtags(tags) }
  const problems = validatePost(current, { forApproval: true })
  const backToDraft = initial.id && initial.status !== 'draft' && contentChanged(initial, current)

  useEffect(() => {
    if (initial.id) getRevisions(initial.id).then(setRevisions, () => setRevisions([]))
  }, [initial.id])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Nos Campeões, o texto com marcadores é o modelo para voltar a preencher.
  const withSource = (p) => {
    if (p.template_key !== 'campeoes' || p.caption === initial.caption) return p
    const { caption_source, ...rest } = p.template_fields || {}
    return { ...p, template_fields: PLACEHOLDER.test(p.caption) ? { ...rest, caption_source: p.caption } : rest }
  }
  const dirty = contentChanged(initial, current) || current.scheduled_at !== initial.scheduled_at || current.objective !== initial.objective

  const server = async (fn) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      onSaved(true)
    } catch (e) {
      setError(e.message)
      if (e instanceof ConflictError) onSaved(true)
    } finally {
      setBusy(false)
    }
  }

  const save = async (approve) => {
    setBusy(true)
    setError('')
    try {
      let p = withSource(current)
      if (!p.id) {
        const id = await createPost(p)
        p = { ...p, id, lock_version: 1 }
      } else {
        p = { ...p, lock_version: await updatePost(p) }
      }
      if (approve) await approvePost(p, post.channels)
      onSaved()
    } catch (e) {
      setError(e.message)
      if (e instanceof ConflictError) onSaved(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mkt-drawer" role="dialog" aria-modal="true" aria-label={initial.id ? 'Editar post' : 'Novo post'} data-testid="mkt-editor">
      <button type="button" className="mkt-drawer__backdrop" aria-label="Fechar" onClick={onClose} />
      <div className="mkt-drawer__panel">
        <div className="mkt-drawer__head">
          <h3 className="bo-sub">{initial.id ? 'Editar post' : 'Novo post'} {initial.id && <span className={`mkt-status mkt-status--${initial.status}`}>{STATUS[initial.status]}</span>}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">✕</button>
        </div>
        <div className="mkt-editor">
          <div className="mkt-editor__form">
            <div className="ads-form__row">
              <label className="ads-field">Template
                <select value={post.template_key} onChange={(e) => set({ template_key: e.target.value, template_fields: { ...post.template_fields, variant: MARKETING_TEMPLATES[e.target.value].variants[0] } })} data-testid="mkt-template">
                  {TEMPLATE_KEYS.map((k) => <option key={k} value={k}>{MARKETING_TEMPLATES[k].name}</option>)}
                </select>
              </label>
              <label className="ads-field">Variante do design
                <select value={post.template_fields?.variant || ''} onChange={(e) => setField('variant', e.target.value)}>
                  {t.variants.map((v) => <option key={v} value={v}>{v.replace('FB-', '')}</option>)}
                </select>
              </label>
            </div>
            {Object.entries(t.fields).map(([k, f]) => (
              <label key={k} className="ads-field">
                <span className="mkt-label">{f.label} <Counter value={post.template_fields?.[k]} max={f.max} /></span>
                <input value={post.template_fields?.[k] || ''} onChange={(e) => setField(k, e.target.value)} data-testid={`mkt-field-${k}`} />
              </label>
            ))}
            <label className="ads-field">
              <span className="mkt-label">Texto do post <Counter value={post.caption} max={2200} /></span>
              <textarea rows={5} value={post.caption} onChange={(e) => set({ caption: e.target.value })} data-testid="mkt-caption" />
            </label>
            {initial.ai_generated && initial.ai_original?.caption && initial.ai_original.caption !== post.caption && (
              <p className="admin-note mkt-original"><b>Original do Claude:</b> {initial.ai_original.caption}</p>
            )}
            <label className="ads-field">
              <span className="mkt-label">Hashtags <small className="mkt-count">{parseHashtags(tags).length} (3 a 6)</small></span>
              <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="#tugagames #discord" data-testid="mkt-hashtags" />
            </label>
            <div className="ads-form__row">
              <label className="ads-field">Dia e hora (Lisboa)
                <input type="datetime-local" value={toLisbonInput(post.scheduled_at)} onChange={(e) => set({ scheduled_at: fromLisbonInput(e.target.value) })} data-testid="mkt-date" />
              </label>
              <label className="ads-field">Objetivo
                <select value={post.objective} onChange={(e) => set({ objective: e.target.value })}>
                  {Object.entries(OBJECTIVES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            </div>
            <fieldset className="mkt-channels">
              <legend>Canais (ao aprovar)</legend>
              {ALL_CHANNELS.map((c) => (
                <label key={c} className="ads-check">
                  <input type="checkbox" checked={post.channels.includes(c)} onChange={(e) => set({ channels: e.target.checked ? [...post.channels, c] : post.channels.filter((x) => x !== c) })} /> {CHANNELS[c]}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="mkt-editor__side">
            <PostPreview post={current} />
            {post.template_fields?.variant && (
              <a className="link-btn" href={canvasLink(post.template_fields.variant)} target="_blank" rel="noopener noreferrer">Ver o design no canvas ↗</a>
            )}
            <div className="mkt-feed">
              <b>tugagames.pt</b>
              <p>{post.caption || 'O texto do post aparece aqui.'}</p>
              <p className="mkt-feed__tags">{parseHashtags(tags).join(' ')}</p>
            </div>
            {initial.id && (
              <div className="mkt-side-actions">
                {t.realNames && post.template_key === initial.template_key && (
                  <button type="button" className="btn btn--small btn--outline" disabled={busy || dirty} title={dirty ? 'Grava primeiro' : ''} onClick={() => server(() => fillChampions(initial))} data-testid="mkt-fill">Preencher campeões agora</button>
                )}
                {initial.image_source !== 'design' && (
                  <button type="button" className="btn btn--small btn--outline" disabled={busy || dirty} title={dirty ? 'Grava primeiro' : ''} onClick={() => server(() => serverAction('imagem', { id: initial.id }))} data-testid="mkt-render">
                    {initial.image_path ? 'Refazer imagem provisória' : 'Gerar imagem provisória'}
                  </button>
                )}
              </div>
            )}
            {t.realNames && <p className="admin-note">{championsNote(initial.template_key === 'campeoes' ? initial : post) || ''} Usa [JOGADOR 1], [JOGADOR 2], [JOGADOR 3] e [VITÓRIAS 1] no texto.</p>}
            {initial.image_source === 'design'
              ? <p className="admin-note">Imagem feita no Claude Design.{designOutdated(current) ? ' Mudaste o texto da imagem depois do design: o design não muda sozinho; rejeita com o motivo ou pede-me para o refazer.' : ''}</p>
              : initial.id && <p className="admin-note">Sem design do Claude Design: a imagem é provisória (template).</p>}
          </div>
        </div>
        <Problems list={problems} />
        {backToDraft && <p className="admin-note">Mudaste o texto ou a imagem de um post aprovado: ao gravar, volta a rascunho e tem de ser aprovado outra vez.</p>}
        {error && <p className="duel-error">{error}</p>}
        <div className="ads-form__actions">
          <button type="button" className="btn btn--outline" disabled={busy} onClick={() => save(false)} data-testid="mkt-save">{busy ? 'A guardar…' : 'Gravar'}</button>
          {(post.status === 'draft' || backToDraft) && (
            <button type="button" className="share-btn mkt-approve" disabled={busy || problems.length > 0} onClick={() => save(true)} data-testid="mkt-save-approve">Gravar e aprovar</button>
          )}
          <button type="button" className="link-btn" onClick={onClose}>Fechar</button>
        </div>
        {revisions && revisions.length > 0 && (
          <details className="mkt-revisions">
            <summary>Histórico ({revisions.length})</summary>
            <ul>
              {revisions.map((r) => (
                <li key={r.id}><time>{fmtLisbon(r.created_at)}</time> {Object.keys(r.changes).join(', ')}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  )
}

function PostCard({ post, selected, onSelect, onEdit, onReload, setError, channels }) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const expired = isExpired(post)
  const problems = post.status === 'draft' ? validatePost({ ...post, channels }, { forApproval: true }) : []
  const run = async (fn) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      onReload()
    } catch (e) {
      setError(e.message)
      if (e instanceof ConflictError) onReload()
    } finally {
      setBusy(false)
    }
  }
  return (
    <article className={`mkt-card${expired ? ' mkt-card--expired' : ''}`} data-testid={`mkt-post-${post.id}`}>
      <PostPreview post={post} />
      <div className="mkt-card__body">
        <div className="mkt-card__meta">
          {post.status === 'draft' && onSelect && (
            <input type="checkbox" checked={selected} onChange={onSelect} disabled={problems.length > 0} aria-label="Selecionar para aprovar" />
          )}
          <time>{fmtLisbon(post.scheduled_at)}</time>
          <span className={`mkt-status mkt-status--${post.status}`}>{expired ? 'Expirou' : STATUS[post.status]}</span>
          <span className="admin-role">{OBJECTIVES[post.objective] || post.objective}</span>
          {post.format === 'reel' && <span className="mkt-reel">Reel</span>}
          {post.ai_generated && <span className="admin-role">Claude</span>}
          {(post.channels || []).map((c) => <span key={c} className="mkt-chan">{CHANNELS[c]}</span>)}
        </div>
        <p className="mkt-card__caption">{post.caption}</p>
        <p className="mkt-card__tags">{(post.hashtags || []).join(' ')}</p>
        {post.rationale && <p className="admin-note mkt-why"><b>Porquê:</b> {post.rationale}</p>}
        {post.reject_reason && <p className="admin-note"><b>Motivo:</b> {post.reject_reason}</p>}
        {championsNote(post) && <p className="admin-note">{championsNote(post)}</p>}
        {designOutdated(post) && <p className="admin-note">O texto da imagem mudou depois do design do Claude Design.</p>}
        {post.format === 'reel' && !post.video_path && ['draft', 'approved', 'scheduled'].includes(post.status) && (
          <p className="admin-note mkt-nodesign">Ainda sem o vídeo do Reel: só dá para aprovar quando o vídeo chegar.</p>
        )}
        {post.format !== 'reel' && ['draft', 'approved', 'scheduled'].includes(post.status) && post.image_source !== 'design' && (
          <p className="admin-note mkt-nodesign" data-testid={`mkt-nodesign-${post.id}`}>Ainda sem o design do Claude Design: se sair assim, sai a imagem provisória.</p>
        )}
        {expired && <p className="admin-note">A hora já passou sem aprovação: não vai ser publicado. Muda a data para uma vaga livre.</p>}
        <Targets post={post} />
        <Problems list={problems} />
        {rejecting ? (
          <form className="mkt-reject" onSubmit={(e) => { e.preventDefault(); run(() => rejectPost(post, reason)) }}>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Porque rejeitas? (fica para melhorar os próximos)" required autoFocus data-testid="mkt-reject-reason" />
            <button type="submit" className="btn btn--small btn--outline" disabled={busy || !reason.trim()}>Rejeitar</button>
            <button type="button" className="link-btn" onClick={() => setRejecting(false)}>Cancelar</button>
          </form>
        ) : (
          <div className="mkt-card__actions">
            {post.status === 'draft' && (
              <button type="button" className="share-btn mkt-approve" disabled={busy || problems.length > 0} onClick={() => run(() => approvePost(post, channels))} data-testid={`mkt-approve-${post.id}`}>Aprovar</button>
            )}
            {isEditable(post.status) && <button type="button" className="btn btn--small btn--outline" onClick={onEdit} data-testid={`mkt-edit-${post.id}`}>Editar</button>}
            {post.status === 'draft' && <button type="button" className="link-btn" onClick={() => setRejecting(true)} data-testid={`mkt-reject-${post.id}`}>Rejeitar</button>}
            {['approved', 'scheduled'].includes(post.status) && (
              <button type="button" className="link-btn" disabled={busy} onClick={() => window.confirm('Tirar este post da fila?') && run(() => cancelPost(post))}>Cancelar publicação</button>
            )}
            {['failed', 'partially_published'].includes(post.status) && (
              <button type="button" className="btn btn--small btn--outline" disabled={busy} onClick={() => window.confirm('Voltar a tentar publicar o que falhou? (o que já saiu não se repete)') && run(() => retryPost(post))} data-testid={`mkt-retry-${post.id}`}>Tentar outra vez</button>
            )}
            {['rejected', 'cancelled'].includes(post.status) && (
              <button type="button" className="link-btn" disabled={busy} onClick={() => window.confirm('Apagar este post?') && run(() => deletePost(post))}>Apagar</button>
            )}
            {post.template_fields?.variant && (
              <a className="link-btn" href={canvasLink(post.template_fields.variant)} target="_blank" rel="noopener noreferrer">Design ↗</a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

const TARGET_STATUS = { pending: 'Na fila', scheduled: 'Na fila', publishing: 'A publicar', published: 'Publicado', failed: 'Falhou', cancelled: 'Cancelado' }

// Onde o post saiu (ou porque falhou), por canal.
function Targets({ post }) {
  if (!['publishing', 'published', 'partially_published', 'failed'].includes(post.status)) return null
  const targets = (post.marketing_post_targets || []).filter((t) => t.status !== 'cancelled')
  if (!targets.length) return null
  return (
    <ul className="mkt-targets" data-testid={`mkt-targets-${post.id}`}>
      {targets.map((t) => (
        <li key={t.channel}>
          <b>{CHANNELS[t.channel] || t.channel}</b>
          <span className={`mkt-status mkt-status--${t.status === 'published' ? 'published' : t.status === 'failed' ? 'failed' : 'publishing'}`}>{TARGET_STATUS[t.status] || t.status}</span>
          {t.permalink && <a className="link-btn" href={t.permalink} target="_blank" rel="noopener noreferrer">Ver post ↗</a>}
          {t.status === 'failed' && t.last_error && <span className="mkt-ai__err">{t.last_error}</span>}
        </li>
      ))}
    </ul>
  )
}

// Ligação à Meta: confirma o token, a Página e o Instagram sem publicar nada.
function MetaPanel() {
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const test = async () => {
    setBusy(true)
    try { setState(await serverAction('meta-teste')) } catch (e) { setState({ ok: false, problems: [e.message] }) } finally { setBusy(false) }
  }
  return (
    <div className="mkt-ai" data-testid="mkt-meta">
      <div className="mkt-ai__head">
        <b>Publicação automática</b>
        <span className="admin-role">Os posts aprovados saem sozinhos à hora marcada (verificação de 5 em 5 minutos)</span>
        <button type="button" className="btn btn--small btn--outline" onClick={test} disabled={busy} data-testid="mkt-meta-test">{busy ? 'A testar…' : 'Testar ligação'}</button>
      </div>
      {state && (
        <ul className="mkt-ai__list">
          {state.page && <li><span>Facebook</span><span className={`mkt-status mkt-status--${state.page.can_post ? 'published' : 'failed'}`}>{state.page.can_post ? 'Ligado' : 'Sem acesso'}</span><span>{state.page.name}</span></li>}
          {state.instagram && <li><span>Instagram</span><span className="mkt-status mkt-status--published">Ligado</span><span>@{state.instagram.username}{state.instagram.quota ? ` · ${state.instagram.quota.quota_usage ?? 0} de ${state.instagram.quota.config?.quota_total ?? 50} posts nas últimas 24 h` : ''}</span></li>}
          {(state.problems || []).map((p) => <li key={p}><span className="mkt-ai__err">{p}</span></li>)}
          {state.ok && <li><span>Está tudo pronto para publicar.</span></li>}
        </ul>
      )}
    </div>
  )
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const monthName = (iso) => { const [y, m] = String(iso).split('-').map(Number); return `${MONTHS[m - 1]} ${y}` }
const BATCH_STATUS = { generating: 'A ser feita', ready: 'Pronta', failed: 'Falhou' }

// Propostas do mês: a sessão mensal do Claude (dia 15) desenha os posts no
// Claude Design e manda-os para aqui pela função marketing-ingest.
function ProposalPanel({ batches }) {
  if (!batches) return null
  return (
    <div className="mkt-ai" data-testid="mkt-ai">
      <div className="mkt-ai__head">
        <b>Proposta do Claude</b>
        <span className="admin-role">Todos os meses, no dia 15, com os designs do Claude Design</span>
      </div>
      {batches.length === 0
        ? <p className="admin-note" style={{ margin: 0 }}>Ainda não chegou nenhuma proposta. A primeira chega no próximo dia 15.</p>
        : (
          <ul className="mkt-ai__list">
            {batches.map((b) => (
              <li key={b.id}>
                <span>{monthName(b.period_month)}</span>
                <span className={`mkt-status mkt-status--${b.status === 'ready' ? 'approved' : b.status === 'failed' ? 'failed' : 'draft'}`}>{BATCH_STATUS[b.status] || b.status}</span>
                {b.status === 'ready' && b.notes?.posts != null && <span>{b.notes.posts} posts{b.notes.problems?.length ? `, ${b.notes.problems.length} com avisos` : ''}</span>}
                {b.error && <span className="mkt-ai__err">{b.error}</span>}
                {b.notes?.claude_notes && <span className="mkt-ai__notes">{b.notes.claude_notes}</span>}
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}

export default function AdminMarketing() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('pending')
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState([])
  const [channels, setChannels] = useState([...ALL_CHANNELS])
  const [bulkBusy, setBulkBusy] = useState(false)

  const [batches, setBatches] = useState(null)

  const load = () => listPosts().then((p) => { setPosts(p); setSelected((s) => s.filter((id) => p.some((x) => x.id === id && x.status === 'draft'))) }, (e) => setError(e.message))
  useEffect(() => {
    load()
    listBatches().then(setBatches, () => setBatches(null))
  }, [])

  const counts = useMemo(() => Object.fromEntries(VIEWS.map((v) => [v.key, (posts || []).filter((p) => v.statuses.includes(p.status)).length])), [posts])
  const list = (posts || []).filter((p) => VIEWS.find((v) => v.key === view).statuses.includes(p.status))
  const next = (posts || []).find((p) => p.status === 'draft' && !isExpired(p))

  const approveSelected = async () => {
    setBulkBusy(true)
    setError('')
    const failed = []
    for (const id of selected) {
      const p = posts.find((x) => x.id === id)
      try {
        await approvePost(p, channels)
      } catch (e) {
        failed.push(`${fmtLisbon(p.scheduled_at)}: ${e.message}`)
      }
    }
    setBulkBusy(false)
    if (failed.length) setError(`Não aprovei ${failed.length}: ${failed.join(' · ')}`)
    load()
  }

  return (
    <section className="bo-card mkt" data-testid="bo-marketing">
      <div className="bo-card__head">
        <p className="admin-note" style={{ margin: 0 }}>
          Posts do Facebook e do Instagram. Nada sai sem aprovação: aprovar põe o post na fila e mudar o texto ou a imagem depois volta a pedir aprovação.
          Todos os meses, no dia 15, o Claude prepara a proposta do mês seguinte com os designs feitos no Claude Design; no dia 1 desenha os Campeões com os nomes do ranking.
        </p>
        <button type="button" className="share-btn ads-new" onClick={() => setEditing(EMPTY())} data-testid="mkt-new">+ Novo post</button>
      </div>

      <ProposalPanel batches={batches} />
      <MetaPanel />

      <div className="bo-filters" role="tablist" aria-label="Estado dos posts">
        {VIEWS.map((v) => (
          <button key={v.key} type="button" role="tab" aria-selected={view === v.key} className={`home-cat${view === v.key ? ' home-cat--active' : ''}`} onClick={() => setView(v.key)} data-testid={`mkt-view-${v.key}`}>
            {v.label} <small>{counts[v.key] ?? 0}</small>
          </button>
        ))}
      </div>

      {error && <p className="duel-error">{error}</p>}
      {!posts && !error && <p className="bo-empty">A carregar…</p>}

      {posts && view === 'pending' && list.length > 0 && (
        <div className="mkt-bulk">
          <span>Canais ao aprovar:</span>
          {ALL_CHANNELS.map((c) => (
            <label key={c} className="ads-check">
              <input type="checkbox" checked={channels.includes(c)} onChange={(e) => setChannels(e.target.checked ? [...channels, c] : channels.filter((x) => x !== c))} /> {CHANNELS[c]}
            </label>
          ))}
          <button type="button" className="btn btn--small btn--outline" onClick={() => setSelected(list.filter((p) => !validatePost({ ...p, channels }, { forApproval: true }).length).map((p) => p.id))}>Selecionar os válidos</button>
          {selected.length > 0 && (
            <button type="button" className="share-btn mkt-approve" disabled={bulkBusy || !channels.length} onClick={approveSelected} data-testid="mkt-approve-selected">
              {bulkBusy ? 'A aprovar…' : `Aprovar ${selected.length}`}
            </button>
          )}
        </div>
      )}

      {posts && !list.length && (
        <p className="bo-empty">
          {view === 'pending' && 'Não há posts por aprovar. A proposta do Claude para o mês seguinte chega a partir do dia 15; até lá podes criar posts à mão.'}
          {view === 'approved' && 'Nenhum post aprovado.'}
          {view === 'sent' && 'Ainda não saiu nenhum post. Os aprovados aparecem aqui quando saírem, com o link para o Facebook e o Instagram.'}
          {view === 'archive' && 'Nada no arquivo.'}
        </p>
      )}
      {view === 'pending' && next && <p className="admin-note" style={{ margin: 0 }}>Próximo por aprovar: {fmtLisbon(next.scheduled_at)}.</p>}

      <div className="mkt-list">
        {list.map((p) => (
          <PostCard
            key={p.id}
            post={p}
            channels={channels}
            selected={selected.includes(p.id)}
            onSelect={() => setSelected((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]))}
            onEdit={() => setEditing(p)}
            onReload={load}
            setError={setError}
          />
        ))}
      </div>

      {editing && (
        <Editor
          key={editing.id ? `${editing.id}-${editing.lock_version}-${editing.image_hash || ""}` : "novo"}
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={(conflict) => {
            load()
            if (!conflict) setEditing(null)
            else listPosts().then((all) => { const fresh = all.find((x) => x.id === editing.id); if (fresh) setEditing(fresh) })
          }}
        />
      )}
    </section>
  )
}
