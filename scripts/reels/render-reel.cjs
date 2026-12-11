// Renderiza um Reel (vídeo vertical 1080×1920, MP4 H.264 + AAC) a partir de
// uma página HTML que define window.reel = { duration, fps?, render(t), sounds }.
// A página desenha o frame do instante t (sem animações CSS: tudo calculado a
// partir de t), por isso o vídeo sai sempre igual e sem saltos.
//
//   node scripts/reels/render-reel.cjs scripts/reels/palavra-do-dia.html saida.mp4 [--logo logo.png] [--cover capa.jpg]
//   node scripts/reels/render-reel.cjs pagina.html prefixo --stills 1,4.5,9   (só imagens, para rever)
//
// --cover grava a capa (o frame de window.reel.cover, ou o do meio) em JPEG:
// é a imagem que aparece no painel e na grelha do Instagram.
//
// Sons: window.reel.sounds = [{ t, kind, len? }] com kind em type | flip | good |
// near | miss | win | whoosh | pop | tick | buzz | alarm | card | draw | ding.
// São sintetizados aqui (sem músicas de terceiros, sem direitos de autor).
const { chromium } = require('playwright')
const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')
const os = require('os')

const args = process.argv.slice(2)
const [page_, out] = args
const opt = (name) => (args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : null)
const logoArg = opt('--logo')
const coverArg = opt('--cover')
const stills = opt('--stills')
if (!page_ || !out) { console.error('uso: render-reel.cjs <pagina.html> <saida.mp4> [--logo logo.png]'); process.exit(1) }

const RATE = 44100
function synth(sounds, duration) {
  const n = Math.ceil(duration * RATE)
  const buf = new Float32Array(n)
  const tone = (t0, freq, len, vol, { decay = 8, type = 'sine', slide = 0 } = {}) => {
    const s0 = Math.floor(t0 * RATE)
    const L = Math.floor(len * RATE)
    let ph = 0
    for (let i = 0; i < L && s0 + i < n; i++) {
      const tt = i / RATE
      const f = freq + slide * tt
      ph += (2 * Math.PI * f) / RATE
      let v = type === 'tri' ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph)
      const env = Math.min(1, i / (0.004 * RATE)) * Math.exp(-decay * tt)
      buf[s0 + i] += v * env * vol
    }
  }
  const noise = (t0, len, vol) => {
    const s0 = Math.floor(t0 * RATE)
    let last = 0
    for (let i = 0; i < len * RATE && s0 + i < n; i++) {
      const tt = i / RATE
      last = last * 0.6 + (Math.random() * 2 - 1) * 0.4
      buf[s0 + i] += last * vol * Math.sin(Math.PI * (tt / len))
    }
  }
  for (const s of sounds) {
    switch (s.kind) {
      case 'type': tone(s.t, 1400, 0.05, 0.12, { decay: 60 }); noise(s.t, 0.03, 0.08); break
      case 'pop': tone(s.t, 660, 0.12, 0.18, { decay: 25, slide: 900 }); break
      case 'good': tone(s.t, 880, 0.25, 0.16, { decay: 14, type: 'tri' }); tone(s.t, 1320, 0.2, 0.06, { decay: 18 }); break
      case 'near': tone(s.t, 660, 0.22, 0.14, { decay: 14, type: 'tri' }); break
      case 'miss': tone(s.t, 330, 0.18, 0.12, { decay: 18, type: 'tri' }); break
      case 'flip': noise(s.t, 0.06, 0.1); break
      case 'tick': tone(s.t, 1800, 0.06, 0.14, { decay: 50 }); tone(s.t, 900, 0.08, 0.08, { decay: 40 }); break
      case 'buzz': tone(s.t, 140, 0.5, 0.2, { decay: 4, type: 'tri' }); tone(s.t, 147, 0.5, 0.16, { decay: 4, type: 'tri' }); break
      case 'alarm': for (let k = 0; k < 3; k++) { tone(s.t + k * 0.36, 740, 0.18, 0.16, { decay: 3, type: 'tri' }); tone(s.t + k * 0.36 + 0.18, 560, 0.18, 0.16, { decay: 3, type: 'tri' }) } break
      case 'card': noise(s.t, 0.05, 0.3); tone(s.t, 180, 0.08, 0.16, { decay: 40 }); break
      case 'draw': for (let k = 0; k < (s.len || 1) / 0.12; k++) noise(s.t + k * 0.12, 0.1, 0.07); break
      case 'ding': tone(s.t, 1568, 0.5, 0.14, { decay: 7 }); tone(s.t, 2093, 0.4, 0.06, { decay: 9 }); break
      case 'whoosh': noise(s.t, 0.45, 0.22); break
      case 'win':
        ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(s.t + i * 0.09, f, 0.6, 0.15, { decay: 5, type: 'tri' }))
        break
    }
  }
  // Ritmo de fundo discreto (batida a 100 bpm) para o vídeo não ficar mudo.
  for (let t = 0; t < duration - 0.2; t += 0.6) { tone(t, 55, 0.25, 0.22, { decay: 14, slide: -60 }) }
  for (let t = 0.3; t < duration - 0.2; t += 0.6) noise(t, 0.04, 0.05)
  // Volume final e saída em WAV 16 bits mono.
  let peak = 0
  for (const v of buf) peak = Math.max(peak, Math.abs(v))
  const g = peak > 0.9 ? 0.9 / peak : 1
  const fadeOut = Math.floor(0.4 * RATE)
  const data = Buffer.alloc(n * 2)
  for (let i = 0; i < n; i++) {
    const f = i > n - fadeOut ? (n - i) / fadeOut : 1
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * g * f * 32767))), i * 2)
  }
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error('página:', e.message))
  const logo = logoArg ? `data:image/png;base64,${fs.readFileSync(logoArg).toString('base64')}` : null
  await page.goto('file://' + path.resolve(page_), { waitUntil: 'networkidle' })
  if (logo) await page.evaluate((src) => document.querySelectorAll('img[data-logo]').forEach((i) => { i.src = src }), logo)
  await page.evaluate(() => document.fonts.ready)
  const fontsOk = await page.evaluate(() => document.fonts.check("800 40px 'Bricolage Grotesque'") && document.fonts.check('600 20px Inter'))
  if (!fontsOk) console.error('AVISO: as fontes não carregaram')
  const { duration, fps, sounds, cover } = await page.evaluate(() => ({ duration: window.reel.duration, fps: window.reel.fps || 30, sounds: window.reel.sounds || [], cover: window.reel.cover }))
  if (stills) {
    for (const t of stills.split(',').map(Number)) {
      await page.evaluate((x) => window.reel.render(x), t)
      await page.screenshot({ path: `${out}-${t}.jpg`, type: 'jpeg', quality: 85 })
    }
    await browser.close()
    return console.log(`imagens em ${out}-*.jpg (duração ${duration}s)`)
  }
  if (coverArg) {
    await page.evaluate((x) => window.reel.render(x), cover ?? duration / 2)
    await page.screenshot({ path: coverArg, type: 'jpeg', quality: 90 })
  }
  const wav = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), 'audio.wav')
  fs.writeFileSync(wav, synth(sounds, duration))
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-crf', '18', '-preset', 'medium', '-r', String(fps),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] })
  const frames = Math.round(duration * fps)
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.reel.render(t), i / fps)
    const jpg = await page.screenshot({ type: 'jpeg', quality: 92 })
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r))
  }
  ff.stdin.end()
  await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())))
  await browser.close()
  console.log(`${out}: ${frames} frames, ${duration}s`)
})().catch((e) => { console.error(e); process.exit(1) })
