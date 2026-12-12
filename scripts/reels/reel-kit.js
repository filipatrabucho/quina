// Ajudas comuns dos Reels. Tudo é função do tempo t (segundos), para o vídeo
// sair sempre igual quando o render-reel.cjs o grava frame a frame.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3)
const back = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2) }
const bump = (x, len = 0.3) => Math.sin(clamp(x / len) * Math.PI) // 0 -> 1 -> 0
const lerp = (a, b, x) => a + (b - a) * clamp(x)
const $ = (id) => document.getElementById(id)

function seeded(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647) }

// Confetes com posições fixas. Devolve update(ct), ct = segundos desde o rebentamento.
function makeConfetti(n = 70, origin = [540, 1000], seed = 7) {
  const rnd = seeded(seed)
  const palette = ['#22C55E', '#EAB308', '#FF7A85', '#7AA7FF', '#F28BC8', '#B79CFF']
  const host = document.createElement('div'); document.getElementById('stage').appendChild(host)
  const parts = []
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'confetti'; d.style.background = palette[i % palette.length]
    host.appendChild(d)
    parts.push({ el: d, x: origin[0] + (rnd() - 0.5) * 200, y: origin[1], vx: (rnd() - 0.5) * 1400, vy: -900 - rnd() * 900, rot: rnd() * 360, vr: (rnd() - 0.5) * 900 })
  }
  return (ct) => parts.forEach((p) => {
    if (ct < 0 || ct > 2.4) { p.el.style.display = 'none'; return }
    p.el.style.display = 'block'
    const x = p.x + p.vx * ct, y = p.y + p.vy * ct + 1400 * ct * ct
    p.el.style.transform = `translate(${x}px, ${y}px) rotate(${p.rot + p.vr * ct}deg)`
    p.el.style.opacity = clamp(2.4 - ct)
  })
}

// Entrada: o gancho já está no ecrã no 1.º frame (é o que se vê ao deslizar);
// o logo de cima fica escondido (um logo logo no início parece anúncio e faz
// passar à frente); a marca aparece no fim.
function intro(t) {
  $('logo').style.display = 'none'
  $('hook').style.opacity = 1
  $('hook').style.transform = `scale(${1 + 0.06 * bump(t, 0.35)})`
  $('pill').style.opacity = ease((t - 0.3) / 0.25)
}

// Sai a cena (ids) e entra o cartão final em tEnd.
function outro(t, tEnd, ids) {
  const out = ease((t - tEnd + 0.35) / 0.35)
  if (t > tEnd - 0.35) ids.forEach((id) => { $(id).style.opacity = 1 - out })
  const e = t - tEnd
  $('end').style.display = e < 0 ? 'none' : 'flex'
  $('end').style.opacity = ease(e / 0.35)
  $('end').style.transform = `translateY(${(1 - ease(e / 0.45)) * 60}px)`
  $('cta').style.transform = `scale(${e > 0.6 ? 1 + 0.04 * Math.sin((e - 0.6) * 6) : back(e / 0.6)})`
  return out
}

// Duração de uma fala (o render-reel mete as verdadeiras em window.__voice).
const vdur = (id, est = 1.2) => (window.__voice && window.__voice[id]) || est

// ---------- Memes ----------
// list: [{ type: 'meme' | 'sticker' | 'react', text, from, to, top, left?, size?, rot? }]
// 'meme' = legenda grande estilo meme; 'sticker' = etiqueta branca inclinada;
// 'react' = emoji gigante de reação.
function makeMemes(list) {
  let ov = document.getElementById('overlay')
  if (!ov) { ov = document.createElement('div'); ov.id = 'overlay'; document.body.appendChild(ov) }
  const wrapEmoji = (s) => s.replace(/(\p{Extended_Pictographic}(\u200d\p{Extended_Pictographic}|\ufe0f)*)/gu, '<span class="emoji">$1</span>')
  const els = list.map((m) => {
    const d = document.createElement('div'); d.className = m.type || 'meme'
    d.innerHTML = m.type === 'react' ? `<span class="emoji">${m.text}</span>` : wrapEmoji(m.text)
    d.style.top = (m.top ?? 640) + 'px'
    if (m.left != null) { d.style.left = m.left + 'px'; if (m.type === 'meme') d.style.right = 'auto' }
    if (m.type !== 'react' && m.type !== 'sticker') d.style.fontSize = (m.size || 104) + 'px'
    if (m.type === 'react' && m.size) d.style.fontSize = m.size + 'px'
    if (m.type === 'sticker' && m.left == null) { d.style.left = '50%' }
    ov.appendChild(d)
    return d
  })
  return (t) => list.forEach((m, i) => {
    const el = els[i], k = t - m.from
    if (k < 0 || t > m.to) { el.style.display = 'none'; return }
    el.style.display = 'block'
    const out = ease((t - m.to + 0.15) / 0.15)
    const rot = (m.rot ?? (m.type === 'sticker' ? -6 : 0)) + (m.type === 'react' ? Math.sin(k * 9) * 8 : 0)
    const center = m.type === 'sticker' && m.left == null ? 'translateX(-50%) ' : ''
    el.style.opacity = 1 - out
    el.style.transform = `${center}rotate(${rot}deg) scale(${back(k / 0.22) * (1 - 0.3 * out)})`
  })
}

// Câmara: zoom "momento dramático" com tremor. hits: [{ at, len, z, x, y, shake? }]
// (x, y = ponto onde faz zoom, em píxeis do ecrã).
// Montagem: a cada fala nova, um corte seco com aproximação (alterna 100 % e
// 107 %), como nos vídeos dos criadores. jumps = tempos de início das falas.
function jumpZoom(t, jumps) {
  let k = -1
  for (let i = 0; i < jumps.length; i++) if (t >= jumps[i]) k = i
  return k < 0 ? 1 : (k % 2 === 0 ? 1.07 : 1)
}
function camera(t, hits, jumps = window.__jumps || []) {
  let z = 1, dx = 0, dy = 0, ox = 540, oy = 960
  for (const h of hits) {
    const k = t - h.at
    if (k < 0 || k > h.len) continue
    const a = ease(k / 0.1) * (1 - ease((k - h.len + 0.3) / 0.3))
    if (1 + (h.z - 1) * a > z) { z = 1 + (h.z - 1) * a; ox = h.x ?? 540; oy = h.y ?? 960 }
    const sh = (h.shake ?? 14) * a * Math.max(0, 1 - k / 0.6)
    dx += Math.sin(k * 71) * sh; dy += Math.cos(k * 53) * sh
  }
  // Por baixo de tudo, a cena encolhe para 86 % à volta de (540, 760): fica
  // dentro da zona segura dos Reels (longe do texto e dos botões do Instagram).
  const st = document.getElementById('stage')
  const zz = z * (dx || dy ? 1.03 : 1) * jumpZoom(t, jumps)
  window.__zoom = z  // a barra de progresso esconde-se nos zooms fortes
  st.style.transformOrigin = '0 0'
  st.style.transform = `translate(540px, 760px) scale(${SAFE}) translate(-540px, -760px) translate(${dx}px, ${dy}px) translate(${ox}px, ${oy}px) scale(${zz}) translate(${-ox}px, ${-oy}px)`
  if (!document.body.dataset.bg) {
    document.body.dataset.bg = '1'
    document.body.style.background = getComputedStyle(st).getPropertyValue('--bg').trim() || '#17132B'
  }
}
const SAFE = 0.86

// Legendas das falas (muita gente vê sem som), logo abaixo do gancho, onde o
// olhar já está. Como nas legendas dos criadores: blocos de 2 a 4 palavras que
// vão mudando ao ritmo da fala, letra grossa com contorno preto e as palavras
// de `hl` a amarelo. Enquanto há legenda, a etiqueta (pill) esconde-se.
const WEAK = new Set('a o e é as os um uma de do da dos das em no na nos nas ao à com por que se me eu tu'.split(' '))
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
function subChunks(text) {
  const words = text.split(/\s+/).filter(Boolean)
  const out = []
  let cur = []
  for (const w of words) {
    cur.push(w)
    // Não acaba um bloco numa palavra pequena ("a", "de", "o"…): lê-se mal.
    const weak = WEAK.has(norm(w))
    if ((cur.length >= 3 && !weak) || cur.length >= 5 || /[.!?…]$/.test(w) || (/,$/.test(w) && cur.length >= 2)) { out.push(cur); cur = [] }
  }
  if (cur.length) out.push(cur)
  // Uma palavra sozinha no fim junta-se ao bloco anterior, se ele não acabou a frase.
  const a = out[out.length - 2], b = out[out.length - 1]
  if (a && b.length === 1 && a.length < 4 && !/[.!?…,]$/.test(a[a.length - 1])) { a.push(...b); out.pop() }
  return out
}
const esc = (w) => w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
function makeSubs(lines) {
  let ov = document.getElementById('overlay')
  if (!ov) { ov = document.createElement('div'); ov.id = 'overlay'; document.body.appendChild(ov) }
  const el = document.createElement('div'); el.className = 'sub'; ov.appendChild(el)
  const shown = lines.filter((l) => l.sub !== false).map((l) => {
    const hl = new Set((l.hl || []).map(norm))
    return { ...l, chunks: subChunks(l.text).map((ws) => ({ html: ws.map((w) => hl.has(norm(w)) ? `<b>${esc(w)}</b>` : esc(w)).join(' '), len: ws.join(' ').length })) }
  })
  let last = ''
  return (t) => {
    const l = shown.find((x) => t >= x.at && t < x.at + vdur(x.id, 1.2) + 0.3)
    const pill = document.getElementById('pill')
    if (!l) { el.style.display = 'none'; last = ''; return }
    if (pill) pill.style.opacity = 0
    // Cada bloco fica no ecrã o tempo proporcional ao seu tamanho na fala.
    const total = l.chunks.reduce((a, c) => a + c.len, 0)
    const dur = vdur(l.id, 1.2)
    let acc = 0, idx = l.chunks.length - 1, start = l.at
    for (let i = 0; i < l.chunks.length; i++) {
      const end = l.at + dur * (acc + l.chunks[i].len) / total
      if (t < end) { idx = i; start = l.at + dur * acc / total; break }
      acc += l.chunks[i].len
    }
    if (idx === l.chunks.length - 1) start = l.at + dur * (total - l.chunks[idx].len) / total
    const key = l.id + ':' + idx
    if (key !== last) { el.innerHTML = l.chunks[idx].html; last = key }
    el.style.display = 'block'
    el.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * back((t - start) / 0.14)})`
  }
}

// Barra de progresso fina por cima da zona das legendas do Instagram: mostra
// que o vídeo é curto e segura até ao fim.
// Chamar depois de camera(t), para saber o zoom deste frame.
function makeProgress(tEnd) {
  let ov = document.getElementById('overlay')
  if (!ov) { ov = document.createElement('div'); ov.id = 'overlay'; document.body.appendChild(ov) }
  const bar = document.createElement('div'); bar.className = 'progress'; bar.innerHTML = '<i></i>'; ov.appendChild(bar)
  return (t) => {
    bar.style.display = t < tEnd ? 'block' : 'none'
    // Nos zooms fortes da câmara o título sobe até à barra: ela some por instantes.
    bar.style.opacity = clamp((1.04 - (window.__zoom || 1)) / 0.03)
    bar.firstChild.style.width = `${Math.min(100, (t / tEnd) * 100)}%`
  }
}

// Pausa antes da revelação: a cena congela, aparece "PAUSA" com a pergunta e
// uma contagem 3-2-1 (tic a cada número), a música quase some e volta com um
// whoosh. Puxa comentários ("eu sabia!") e faz ver outra vez.
// pauses = [{ at, text }] em tempo da cena, num momento em que ninguém fala.
const PAUSE_LEN = 2.4
function withPauses(reel, pauses) {
  pauses = [...pauses].sort((a, b) => a.at - b.at)
  const real = (x) => x + pauses.filter((p) => p.at <= x).length * PAUSE_LEN
  const starts = pauses.map((p, i) => p.at + i * PAUSE_LEN)
  const scene = (tr) => {
    let off = 0
    for (const s of starts) {
      if (tr < s) break
      if (tr < s + PAUSE_LEN) return { ts: s - off, k: tr - s }
      off += PAUSE_LEN
    }
    return { ts: tr - off, k: -1 }
  }
  let ov = document.getElementById('overlay')
  if (!ov) { ov = document.createElement('div'); ov.id = 'overlay'; document.body.appendChild(ov) }
  const el = document.createElement('div'); el.className = 'pause'
  el.innerHTML = '<div class="pause-top"><span class="emoji">⏸️</span> PAUSA</div><div class="pause-q"></div><div class="pause-n"></div>'
  ov.appendChild(el)
  const sounds = reel.sounds.map((x) => ({ ...x, t: real(x.t) }))
  starts.forEach((s) => {
    sounds.push({ t: s, kind: 'scratch' })
    for (let i = 0; i < 3; i++) sounds.push({ t: s + 0.35 + i * 0.6, kind: 'tick' })
    sounds.push({ t: s + PAUSE_LEN - 0.25, kind: 'whoosh' })
  })
  const music = reel.music ? { ...reel.music, quiet: starts.map((s) => [s, s + PAUSE_LEN]) } : reel.music
  return {
    ...reel,
    duration: Math.round((reel.duration + pauses.length * PAUSE_LEN) * 10) / 10,
    cover: reel.cover == null ? reel.cover : real(reel.cover),
    sounds,
    music,
    voice: reel.voice.map((v) => ({ ...v, at: real(v.at) })),
    render(tr) {
      const { ts, k } = scene(tr)
      reel.render(ts)
      if (k < 0) { el.style.display = 'none'; return }
      const i = starts.findIndex((s) => tr >= s && tr < s + PAUSE_LEN)
      el.style.display = 'flex'
      el.style.opacity = Math.min(ease(k / 0.15), 1 - ease((k - PAUSE_LEN + 0.2) / 0.2))
      el.querySelector('.pause-q').textContent = pauses[i].text
      const n = 3 - Math.min(2, Math.floor(Math.max(0, k - 0.35) / 0.6))
      const nn = el.querySelector('.pause-n')
      nn.textContent = k < 0.35 ? '' : String(n)
      const kk = (k - 0.35) % 0.6
      nn.style.transform = `scale(${0.6 + 0.4 * back(kk / 0.2)})`
      el.querySelector('.pause-top').style.transform = `scale(${0.7 + 0.3 * back(k / 0.25)}) rotate(-3deg)`
    },
  }
}
