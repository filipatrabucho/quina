// Vozes dos Reels em português de Portugal.
//
// Por omissão usa o Google Cloud Text-to-Speech: a chave vai no cabeçalho
// X-Goog-Api-Key, posto pelo proxy da sessão (Network secrets), por isso este
// script não a vê nem a guarda. O pedido sai pelo curl (que passa pelo proxy).
// Sem chave: --tts piper --modelo-voz pt_PT-tugão-medium.onnx (voz pt-PT grátis
// e local, do projeto Piper; cada personagem ganha um tom diferente).
// Para ensaios rápidos: --tts espeak (voz robótica).
//
// Cada fala: { id, who, text, at, max }. O elenco (window.reel.cast) diz, para
// cada personagem, o género, qual das vozes desse género, e o tom.
// Se a fala ficar mais comprida do que "max" segundos, é refeita mais depressa.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { execFileSync } = require('child_process')
const { readWav, RATE } = require('./reel-audio.cjs')

const API = 'https://texttospeech.googleapis.com/v1'

function curlJson(url, body = null) {
  const args = ['-sS', '--fail-with-body', '-H', 'Content-Type: application/json; charset=utf-8', url]
  if (body) args.push('-X', 'POST', '--data-binary', '@-')
  const out = execFileSync('curl', args, { input: body ? JSON.stringify(body) : undefined, maxBuffer: 64 * 1024 * 1024 }).toString()
  return JSON.parse(out)
}

// Escolhe as melhores vozes pt-PT disponíveis (Chirp3-HD > Neural2 > Wavenet > Standard).
let voiceList = null
function googleVoices() {
  if (voiceList) return voiceList
  const r = curlJson(`${API}/voices?languageCode=pt-PT`)
  const rank = (n) => (/Chirp3-HD/.test(n) ? 0 : /Chirp/.test(n) ? 1 : /Neural2/.test(n) ? 2 : /Wavenet/.test(n) ? 3 : 4)
  const ok = (r.voices || []).filter((v) => v.languageCodes.includes('pt-PT'))
  ok.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))
  voiceList = { F: ok.filter((v) => v.ssmlGender === 'FEMALE'), M: ok.filter((v) => v.ssmlGender === 'MALE') }
  if (!voiceList.F.length && !voiceList.M.length) throw new Error('O Google não devolveu vozes pt-PT.')
  return voiceList
}

function pickVoice(role) {
  const list = googleVoices()[role.gender === 'F' ? 'F' : 'M']
  return list[(role.n || 0) % list.length].name
}

// Converte para WAV 44,1 kHz mono 16 bits (o que o misturador lê), corta o
// silêncio do início e do fim e, se for preciso, muda o tom (em semitons).
function toWav(input, out, semitones = 0) {
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
  const af = [semitones ? `rubberband=pitch=${Math.pow(2, semitones / 12).toFixed(4)}` : null, trim].filter(Boolean).join(',')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-af', af, '-ac', '1', '-ar', String(RATE), '-sample_fmt', 's16', out])
}

// Uma só voz (Piper "tugão"): as personagens distinguem-se pelo tom.
function piperSemitones(role) {
  const n = role.n || 0
  const base = role.gender === 'F' ? 4.5 + n * 1.5 : [0, -2.5, 2][n % 3]
  return base + (role.pitch || 0) * 0.5
}

function synthOne(line, role, cacheDir, engine, rate, model) {
  const voice = engine === 'google' ? pickVoice(role) : engine === 'piper' ? `piper${piperSemitones(role) >= 0 ? '+' : ''}${piperSemitones(role)}` : (role.gender === 'F' ? 'pt+f3' : 'pt')
  const pitch = role.pitch || 0
  const key = crypto.createHash('sha1').update(JSON.stringify([engine, voice, line.text, pitch, rate])).digest('hex').slice(0, 16)
  const wav = path.join(cacheDir, `${key}.wav`)
  if (!fs.existsSync(wav)) {
    const raw = path.join(cacheDir, `${key}.raw`)
    if (engine === 'google') {
      // Chirp3-HD não aceita pitch: só se manda quando a voz o suporta.
      const audioConfig = { audioEncoding: 'LINEAR16', sampleRateHertz: RATE, speakingRate: rate }
      if (!/Chirp/.test(voice) && pitch) audioConfig.pitch = pitch
      const r = curlJson(`${API}/text:synthesize`, { input: { text: line.text }, voice: { languageCode: 'pt-PT', name: voice }, audioConfig })
      fs.writeFileSync(raw, Buffer.from(r.audioContent, 'base64'))
    } else if (engine === 'piper') {
      if (!model) throw new Error('Falta --modelo-voz (o ficheiro .onnx da voz Piper).')
      execFileSync('python3', ['-m', 'piper', '-m', model, '-f', raw, '--length-scale', (1 / rate).toFixed(3), '--noise-scale', '0.8', '--noise-w', '0.9'], { input: line.text })
    } else {
      execFileSync('espeak-ng', ['-v', voice, '-s', String(Math.round(165 * rate)), '-p', String(50 + pitch * 4), '-w', raw, line.text])
    }
    toWav(raw, wav, engine === 'piper' ? piperSemitones(role) : 0)
    fs.unlinkSync(raw)
  }
  return { wav, dur: readWav(wav).length / RATE, voice }
}

// Devolve { id: { wav, dur, voice, rate } } para todas as falas.
function synthLines(lines, cast, { cacheDir, engine = 'google', model = null }) {
  fs.mkdirSync(cacheDir, { recursive: true })
  const out = {}
  for (const line of lines) {
    const role = cast[line.who] || { gender: 'M' }
    let rate = role.rate || 1.05
    let r = synthOne(line, role, cacheDir, engine, rate, model)
    if (line.max && r.dur > line.max) {
      rate = Math.min(1.45, (rate * r.dur) / line.max)
      r = synthOne(line, role, cacheDir, engine, rate, model)
    }
    if (line.max && r.dur > line.max + 0.05) console.error(`AVISO: a fala "${line.id}" tem ${r.dur.toFixed(2)} s (máximo ${line.max} s)`)
    out[line.id] = { ...r, rate }
  }
  return out
}

module.exports = { synthLines }
