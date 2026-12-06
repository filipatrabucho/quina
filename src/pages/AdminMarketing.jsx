import { useEffect, useMemo, useState } from 'react'
import { MARKETING_TEMPLATES, TEMPLATE_KEYS, OBJECTIVES, CHANNELS, canvasLink } from '../data/marketingTemplates.js'
import { STATUS, validatePost, isExpired, isEditable, contentChanged, parseHashtags, toLisbonInput, fromLisbonInput, fmtLisbon } from '../lib/marketingRules.js'
import { listPosts, getRevisions, createPost, updatePost, approvePost, rejectPost, cancelPost, deletePost, ConflictError } from '../lib/marketing.js'

const VIEWS = [
  { key: 'pending', label: 'Pendentes', statuses: ['draft'] },
  { key: 'approved', label: 'Aprovados', statuses: ['approved', 'scheduled'] },
  { key: 'sent', label: 'Enviados', statuses: ['publishing', 'published', 'partially_published', 'failed'] },
  { key: 'archive', label: 'Arquivo', statuses: ['rejected', 'cancelled'] },
]
const ALL_CHANNELS = Object.keys(CHANNELS)

// Imagem do post em miniatura (até a Fase 2 renderizar o JPEG verdadeiro).
export function PostPreview({ post }) {
  const t = MARKETING_TEMPLATES[post.template_key] || MARKETING_TEMPLATES.discord
  const f = post.template_fields || {}
  return (
    <div className="mkt-preview" style={{ '--mkt-bg': t.bg, '--mkt-accent': t.accent }} aria-label={`Imagem: ${f.headline || 'sem título'}`}>
      <span className="mkt-preview__logo">tugagames.pt</span>
      {f.pill && <span className="mkt-preview__pill">{f.pill}</span>}
      <b className="mkt-preview__title">{f.headline || 'Título da imagem'}</b>
      {f.subtitle && <span className="mkt-preview__sub">{f.subtitle}</span>}
      <span className="mkt-preview__cta">Joga em tugagames.pt</span>
    </div>
  )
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

  const save = async (approve) => {
    setBusy(true)
    setError('')
    try {
      let p = current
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
            {t.realNames && <p className="admin-note">Os nomes dos campeões vêm do ranking do site antes de publicar (Fase 2). Até lá, troca [JOGADOR] à mão.</p>}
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
          {post.ai_generated && <span className="admin-role">Claude</span>}
          {(post.channels || []).map((c) => <span key={c} className="mkt-chan">{CHANNELS[c]}</span>)}
        </div>
        <p className="mkt-card__caption">{post.caption}</p>
        <p className="mkt-card__tags">{(post.hashtags || []).join(' ')}</p>
        {post.rationale && <p className="admin-note mkt-why"><b>Porquê:</b> {post.rationale}</p>}
        {post.reject_reason && <p className="admin-note"><b>Motivo:</b> {post.reject_reason}</p>}
        {expired && <p className="admin-note">A hora já passou sem aprovação: não vai ser publicado. Muda a data para uma vaga livre.</p>}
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

export default function AdminMarketing() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [view, setView] = useState('pending')
  const [editing, setEditing] = useState(null)
  const [selected, setSelected] = useState([])
  const [channels, setChannels] = useState([...ALL_CHANNELS])
  const [bulkBusy, setBulkBusy] = useState(false)

  const load = () => listPosts().then((p) => { setPosts(p); setSelected((s) => s.filter((id) => p.some((x) => x.id === id && x.status === 'draft'))) }, (e) => setError(e.message))
  useEffect(() => {
    load()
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
          A publicação automática e a geração com o Claude chegam nas próximas fases.
        </p>
        <button type="button" className="share-btn ads-new" onClick={() => setEditing(EMPTY())} data-testid="mkt-new">+ Novo post</button>
      </div>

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
          {view === 'pending' && 'Não há posts por aprovar. O próximo lote do Claude chega à sexta (Fase 5); até lá podes criar posts à mão.'}
          {view === 'approved' && 'Nenhum post aprovado.'}
          {view === 'sent' && 'Ainda não saiu nenhum post: a publicação no Facebook e no Instagram chega na Fase 4.'}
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
          key={editing.id ? `${editing.id}-${editing.lock_version}` : 'novo'}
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
