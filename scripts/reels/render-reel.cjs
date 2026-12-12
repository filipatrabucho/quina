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
// Som (reel-audio.cjs): window.reel.music = { theme: 'saltitante' | 'sorrateira' },
// window.reel.sounds = [{ t, kind }] (efeitos, incluindo os de meme: boom,
// trombone, scratch, airhorn, bonk, slide, riser) e window.reel.voice = falas
// em pt-PT com window.reel.cast (reel-voice.cjs; --tts google | espeak | nenhum).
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

const { mix } = require('./reel-audio.cjs')
const { synthLines } = require('./reel-voice.cjs')
const tts = opt('--tts') || 'google' // google | piper | espeak | nenhum
const voiceModel = opt('--modelo-voz')

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error('página:', e.message))
  const logo = logoArg ? `data:image/png;base64,${fs.readFileSync(logoArg).toString('base64')}` : null
  const open = async () => {
    await page.goto('file://' + path.resolve(page_), { waitUntil: 'networkidle' })
    if (logo) await page.evaluate((src) => document.querySelectorAll('img[data-logo]').forEach((i) => { i.src = src }), logo)
    await page.evaluate(() => document.fonts.ready)
  }
  await open()
  // Vozes: primeiro sintetiza as falas, depois volta a abrir a página já com a
  // duração de cada uma (window.__voice), para a animação acertar com elas.
  let voiced = {}
  const lines0 = await page.evaluate(() => window.reel.voice || [])
  if (lines0.length && tts !== 'nenhum') {
    const cast = await page.evaluate(() => window.reel.cast || {})
    voiced = synthLines(lines0, cast, { cacheDir: path.join(os.tmpdir(), 'reel-vozes'), engine: tts, model: voiceModel && path.resolve(voiceModel) })
    const durs = Object.fromEntries(Object.entries(voiced).map(([k, v]) => [k, v.dur]))
    await page.addInitScript((d) => { window.__voice = d }, durs)
    await open()
    for (const [id, v] of Object.entries(voiced)) console.log(`voz ${id}: ${v.voice} ${v.dur.toFixed(2)}s (velocidade ${v.rate.toFixed(2)})`)
  }
  const fontsOk = await page.evaluate(() => document.fonts.check("800 40px 'Bricolage Grotesque'") && document.fonts.check('600 20px Inter'))
  if (!fontsOk) console.error('AVISO: as fontes não carregaram')
  const { duration, fps, sounds, cover, music, lines } = await page.evaluate(() => ({ duration: window.reel.duration, fps: window.reel.fps || 30, sounds: window.reel.sounds || [], cover: window.reel.cover, music: window.reel.music || null, lines: window.reel.voice || [] }))
  const voices = lines.filter((l) => voiced[l.id]).map((l) => ({ t: l.at, wav: voiced[l.id].wav }))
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
  fs.writeFileSync(wav, mix({ duration, sounds, music, voices }))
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
