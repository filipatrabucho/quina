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
