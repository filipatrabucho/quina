// Som dos Reels: música original, efeitos (incluindo os de meme) e vozes,
// tudo misturado num WAV. A música e os efeitos são sintetizados aqui (sem
// músicas de terceiros, sem direitos de autor). As vozes vêm do Google Cloud
// Text-to-Speech, em português de Portugal (ver reel-voice.cjs).
const fs = require('fs')

const RATE = 44100
const NOTE = (n) => {
  // "C4", "F#3", "Bb2" -> Hz
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n)
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
  return 440 * Math.pow(2, (base + (Number(m[3]) - 4) * 12) / 12)
}

function mixer(duration) {
  const n = Math.ceil(duration * RATE)
  const music = new Float32Array(n)
  const fx = new Float32Array(n)
  const voice = new Float32Array(n)
  const osc = (type, ph) => {
    switch (type) {
      case 'tri': return (2 / Math.PI) * Math.asin(Math.sin(ph))
      case 'square': return Math.sin(ph) + Math.sin(3 * ph) / 3 + Math.sin(5 * ph) / 5
      case 'saw': { let v = 0; for (let k = 1; k <= 7; k++) v += Math.sin(k * ph) / k; return v * 0.6 }
      case 'brass': return Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.45 * Math.sin(3 * ph) + 0.3 * Math.sin(4 * ph) + 0.2 * Math.sin(5 * ph)
      default: return Math.sin(ph)
    }
  }
  const tone = (buf, t0, freq, len, vol, { decay = 8, type = 'sine', slide = 0, attack = 0.004, vibrato = 0, release = 0.02, drive = 0 } = {}) => {
    const s0 = Math.floor(t0 * RATE)
    const L = Math.floor(len * RATE)
    let ph = 0
    for (let i = 0; i < L && s0 + i < n; i++) {
      if (s0 + i < 0) continue
      const tt = i / RATE
      const f = (freq + slide * tt) * (1 + vibrato * Math.sin(2 * Math.PI * 5.5 * tt) * Math.min(1, tt * 3))
      ph += (2 * Math.PI * Math.max(20, f)) / RATE
      let v = osc(type, ph)
      if (drive) v = Math.tanh(v * drive) / Math.tanh(drive)
      const env = Math.min(1, tt / attack) * Math.exp(-decay * tt) * Math.min(1, (len - tt) / release)
      buf[s0 + i] += v * env * vol
    }
  }
  const noise = (buf, t0, len, vol, { color = 0.6, decay = 0 } = {}) => {
    const s0 = Math.floor(t0 * RATE)
    let last = 0
    let seed = Math.floor(t0 * 1000) + 1
    for (let i = 0; i < len * RATE && s0 + i < n; i++) {
      seed = (seed * 16807) % 2147483647
      const tt = i / RATE
      last = last * color + ((seed / 2147483647) * 2 - 1) * (1 - color)
      buf[s0 + i] += last * vol * (decay ? Math.exp(-decay * tt) : Math.sin(Math.PI * (tt / len)))
    }
  }
  return { n, music, fx, voice, tone, noise }
}

// ---------- Música ----------
// Duas faixas originais em loop: "saltitante" (alegre, para quase todos) e
// "sorrateira" (pizzicato de suspense cómico, para o Impostor).
const THEMES = {
  saltitante: {
    bpm: 124,
    bars: [
      { root: 'C2', fifth: 'G2', chord: ['C4', 'E4', 'G4'], mel: ['G4', 'C5', 'E5', 'G5', 'E5', 'C5', 'D5', '-'] },
      { root: 'G1', fifth: 'D2', chord: ['B3', 'D4', 'G4'], mel: ['B4', 'D5', 'G5', 'D5', 'B4', 'G4', 'A4', '-'] },
      { root: 'A1', fifth: 'E2', chord: ['C4', 'E4', 'A4'], mel: ['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', '-'] },
      { root: 'F1', fifth: 'C2', chord: ['C4', 'F4', 'A4'], mel: ['F4', 'A4', 'C5', 'F5', 'E5', 'D5', 'C5', 'B4'] },
    ],
    lead: 'square',
  },
  sorrateira: {
    bpm: 108,
    bars: [
      { root: 'E2', fifth: 'B1', chord: ['E3', 'G3', 'B3'], mel: ['E4', '-', 'G4', '-', 'A4', 'Bb4', 'B4', '-'] },
      { root: 'E2', fifth: 'B1', chord: ['E3', 'G3', 'B3'], mel: ['E5', '-', 'B4', '-', 'G4', '-', 'E4', '-'] },
      { root: 'A1', fifth: 'E2', chord: ['A3', 'C4', 'E4'], mel: ['A4', '-', 'C5', '-', 'B4', 'Bb4', 'A4', '-'] },
      { root: 'B1', fifth: 'F#2', chord: ['B3', 'D#4', 'F#4'], mel: ['F#4', 'G4', 'F#4', '-', 'D#4', '-', 'B3', '-'] },
    ],
    lead: 'tri',
  },
}

function playMusic(m, theme, from, to, vol = 1) {
  const th = THEMES[theme]
  if (!th) return
  const beat = 60 / th.bpm
  const barLen = beat * 4
  for (let t0 = from, bar = 0; t0 < to; t0 += barLen, bar++) {
    const b = th.bars[bar % th.bars.length]
    for (let k = 0; k < 4; k++) {
      const t = t0 + k * beat
      if (t >= to) break
      // Bombo e "oom-pah": baixo nos tempos 1 e 3, acorde nos contratempos.
      if (k % 2 === 0) {
        m.tone(m.music, t, 120, 0.25, 0.5 * vol, { slide: -280, decay: 16 })
        m.tone(m.music, t, NOTE(k === 0 ? b.root : b.fifth) * 2, beat * 0.9, 0.32 * vol, { type: 'tri', decay: 5 })
      } else {
        for (const c of b.chord) m.tone(m.music, t, NOTE(c), beat * 0.35, 0.07 * vol, { type: 'tri', decay: 14 })
        m.noise(m.music, t, 0.09, 0.13 * vol, { color: 0.2, decay: 30 })
      }
      m.noise(m.music, t + beat / 2, 0.03, 0.05 * vol, { color: 0.05, decay: 80 })
    }
    b.mel.forEach((note, i) => {
      const t = t0 + i * (beat / 2)
      if (note === '-' || t >= to) return
      m.tone(m.music, t, NOTE(note), beat * 0.42, 0.11 * vol, { type: th.lead, decay: 9, release: 0.03 })
    })
  }
}

// ---------- Efeitos ----------
function playFx(m, s) {
  const f = m.fx
  const T = s.t
  switch (s.kind) {
    case 'type': m.tone(f, T, 1400, 0.05, 0.12, { decay: 60 }); m.noise(f, T, 0.03, 0.08); break
    case 'pop': m.tone(f, T, 660, 0.12, 0.18, { decay: 25, slide: 900 }); break
    case 'good': m.tone(f, T, 880, 0.25, 0.16, { decay: 14, type: 'tri' }); m.tone(f, T, 1320, 0.2, 0.06, { decay: 18 }); break
    case 'near': m.tone(f, T, 660, 0.22, 0.14, { decay: 14, type: 'tri' }); break
    case 'miss': m.tone(f, T, 330, 0.18, 0.12, { decay: 18, type: 'tri' }); break
    case 'flip': m.noise(f, T, 0.06, 0.1); break
    case 'whoosh': m.noise(f, T, 0.45, 0.22); break
    case 'tick': m.tone(f, T, 1800, 0.06, 0.14, { decay: 50 }); m.tone(f, T, 900, 0.08, 0.08, { decay: 40 }); break
    case 'buzz': m.tone(f, T, 140, 0.5, 0.2, { decay: 4, type: 'tri' }); m.tone(f, T, 147, 0.5, 0.16, { decay: 4, type: 'tri' }); break
    case 'alarm': for (let k = 0; k < 3; k++) { m.tone(f, T + k * 0.36, 740, 0.18, 0.16, { decay: 3, type: 'tri' }); m.tone(f, T + k * 0.36 + 0.18, 560, 0.18, 0.16, { decay: 3, type: 'tri' }) } break
    case 'card': m.noise(f, T, 0.05, 0.3); m.tone(f, T, 180, 0.08, 0.16, { decay: 40 }); break
    case 'draw': for (let k = 0; k < (s.len || 1) / 0.12; k++) m.noise(f, T + k * 0.12, 0.1, 0.07); break
    case 'ding': m.tone(f, T, 1568, 0.5, 0.14, { decay: 7 }); m.tone(f, T, 2093, 0.4, 0.06, { decay: 9 }); break
    case 'win': [523.25, 659.25, 783.99, 1046.5].forEach((fr, i) => m.tone(f, T + i * 0.09, fr, 0.6, 0.15, { decay: 5, type: 'tri' })); break
    // Efeitos de meme (todos feitos aqui, à imagem dos clássicos).
    case 'boom': // "boom" grave e saturado do momento dramático
      m.tone(f, T, 62, 1.6, 0.55, { slide: -18, decay: 2.2, drive: 3 })
      m.tone(f, T, 124, 0.5, 0.2, { slide: -40, decay: 6, drive: 2 })
      m.noise(f, T, 0.04, 0.35, { color: 0.3, decay: 60 })
      break
    case 'trombone': // "uá uá uá uáááá" triste
      ;['Bb3', 'A3', 'Ab3'].forEach((nt, i) => m.tone(f, T + i * 0.42, NOTE(nt), 0.4, 0.17, { type: 'brass', attack: 0.04, decay: 1.5, release: 0.06 }))
      m.tone(f, T + 1.26, NOTE('G3'), 1.3, 0.17, { type: 'brass', attack: 0.04, decay: 0.8, vibrato: 0.025, release: 0.25 })
      break
    case 'scratch': // risco de disco: para tudo
      m.tone(f, T, 900, 0.12, 0.16, { slide: -5000, type: 'saw', decay: 6 })
      m.tone(f, T + 0.12, 300, 0.14, 0.16, { slide: 4000, type: 'saw', decay: 6 })
      m.noise(f, T, 0.26, 0.2, { color: 0.1 })
      break
    case 'airhorn': // buzina de festa, três toques
      for (let k = 0; k < 3; k++) {
        const len = k === 2 ? 0.7 : 0.16
        for (const fr of [466, 587, 698]) m.tone(f, T + k * 0.2, fr, len, 0.07, { type: 'saw', attack: 0.01, decay: 0.5, drive: 2, release: 0.05 })
      }
      break
    case 'bonk': // pancada de desenho animado
      m.tone(f, T, 520, 0.18, 0.3, { slide: -900, decay: 22, type: 'tri' })
      m.noise(f, T, 0.03, 0.2, { color: 0.1, decay: 90 })
      break
    case 'slide': // apito a subir
      m.tone(f, T, 500, 0.45, 0.14, { slide: 2600, decay: 1, vibrato: 0.01 })
      break
    case 'riser': // sobe a tensão
      m.noise(f, T, s.len || 1.2, 0.18, { color: 0.3 })
      m.tone(f, T, 200, s.len || 1.2, 0.06, { slide: 700 / (s.len || 1.2), type: 'saw', decay: 0 })
      break
  }
}

// ---------- WAV ----------
function readWav(path) {
  const b = fs.readFileSync(path)
  let off = 12
  let fmt = null
  while (off < b.length) {
    const id = b.toString('latin1', off, off + 4)
    const size = b.readUInt32LE(off + 4)
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(off + 10), rate: b.readUInt32LE(off + 12), bits: b.readUInt16LE(off + 22) }
    if (id === 'data') {
      if (!fmt || fmt.bits !== 16 || fmt.rate !== RATE) throw new Error(`WAV inesperado em ${path}`)
      const out = new Float32Array(size / 2 / fmt.ch)
      for (let i = 0; i < out.length; i++) out[i] = b.readInt16LE(off + 8 + i * 2 * fmt.ch) / 32768
      return out
    }
    off += 8 + size + (size % 2)
  }
  throw new Error(`WAV sem dados: ${path}`)
}

function writeWav(samples) {
  const data = Buffer.alloc(samples.length * 2)
  for (let i = 0; i < samples.length; i++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(samples[i] * 32767))), i * 2)
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}

// Mistura: música (baixa quando alguém fala), efeitos e vozes.
//   sounds: [{ t, kind, len? }]
//   music:  { theme, from?, to?, quiet?: [[de, até], …] } ou null (só o ritmo antigo);
//           em quiet a música quase some (o silêncio antes da revelação)
//   voices: [{ t, wav }] (wav = ficheiro 44,1 kHz mono 16 bits)
function mix({ duration, sounds = [], music = null, voices = [] }) {
  const m = mixer(duration)
  if (music) playMusic(m, music.theme, music.from ?? 0, music.to ?? duration - 0.2, music.vol ?? 1)
  else {
    for (let t = 0; t < duration - 0.2; t += 0.6) m.tone(m.music, t, 55, 0.25, 0.22, { decay: 14, slide: -60 })
    for (let t = 0.3; t < duration - 0.2; t += 0.6) m.noise(m.music, t, 0.04, 0.05)
  }
  for (const s of sounds) playFx(m, s)
  const duck = new Float32Array(m.n).fill(1)
  for (const [a, b] of music?.quiet || []) {
    for (let i = Math.max(0, Math.floor(a * RATE)); i < Math.min(m.n, b * RATE); i++) {
      const k = Math.min(1, (i - a * RATE) / (0.08 * RATE), (b * RATE - i) / (0.05 * RATE))
      duck[i] = Math.min(duck[i], 1 - 0.9 * Math.max(0, k))
    }
  }
  for (const v of voices) {
    const pcm = readWav(v.wav)
    const s0 = Math.floor(v.t * RATE)
    for (let i = 0; i < pcm.length && s0 + i < m.n; i++) m.voice[s0 + i] += pcm[i] * (v.gain ?? 1)
    // A música baixa para 30 % enquanto se fala (com rampas de 0,15 s).
    const a = s0 - 0.15 * RATE, b = s0 + pcm.length + 0.25 * RATE
    for (let i = Math.max(0, Math.floor(a)); i < Math.min(m.n, b); i++) {
      const k = Math.min(1, (i - a) / (0.15 * RATE), (b - i) / (0.25 * RATE))
      duck[i] = Math.min(duck[i], 1 - 0.7 * Math.max(0, k))
    }
  }
  // Música um pouco abaixo dos efeitos; efeitos baixam um pouco por baixo das vozes.
  const out = new Float32Array(m.n)
  for (let i = 0; i < m.n; i++) out[i] = m.music[i] * 0.8 * duck[i] + m.fx[i] * (0.55 + 0.45 * duck[i]) + m.voice[i] * 1.15
  let peak = 0
  for (const v of out) peak = Math.max(peak, Math.abs(v))
  const g = peak > 0.95 ? 0.95 / peak : 1
  const fadeOut = Math.floor(0.6 * RATE)
  for (let i = 0; i < m.n; i++) out[i] *= g * (i > m.n - fadeOut ? (m.n - i) / fadeOut : 1)
  return writeWav(out)
}

module.exports = { mix, RATE, readWav, THEMES }
