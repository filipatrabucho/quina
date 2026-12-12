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

// Entrada do logo, gancho e etiqueta.
function intro(t) {
  $('logo').style.opacity = ease(t / 0.4)
  $('hook').style.opacity = ease((t - 0.1) / 0.35)
  $('hook').style.transform = `scale(${0.85 + 0.15 * back((t - 0.1) / 0.45)})`
  $('pill').style.opacity = ease((t - 0.5) / 0.3)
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
function camera(t, hits) {
  let z = 1, dx = 0, dy = 0, ox = 540, oy = 960
  for (const h of hits) {
    const k = t - h.at
    if (k < 0 || k > h.len) continue
    const a = ease(k / 0.1) * (1 - ease((k - h.len + 0.3) / 0.3))
    if (1 + (h.z - 1) * a > z) { z = 1 + (h.z - 1) * a; ox = h.x ?? 540; oy = h.y ?? 960 }
    const sh = (h.shake ?? 14) * a * Math.max(0, 1 - k / 0.6)
    dx += Math.sin(k * 71) * sh; dy += Math.cos(k * 53) * sh
  }
  const st = document.getElementById('stage')
  st.style.transformOrigin = `${ox}px ${oy}px`
  st.style.transform = `translate(${dx}px, ${dy}px) scale(${z * (dx || dy ? 1.03 : 1)})`
}
