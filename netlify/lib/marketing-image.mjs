// Gera a imagem final de um post (JPEG 1080×1080) a partir do template, no
// estilo dos artboards do canvas (fundo escuro, etiqueta, título em Bricolage
// Grotesque, botão vermelho "Joga em tugagames.pt"). satori desenha o SVG,
// resvg passa-o a píxeis e jpeg-js comprime.
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import jpeg from 'jpeg-js'
import { MARKETING_TEMPLATES } from '../../src/data/marketingTemplates.js'

const SIZE = 1080

// No Netlify os ficheiros vêm por included_files (netlify.toml) e ficam com o
// mesmo caminho relativo à raiz; localmente estão ao lado deste ficheiro.
function assetPath(name) {
  const roots = [
    join(dirname(fileURLToPath(import.meta.url)), '..', 'assets'),
    join(process.cwd(), 'netlify', 'assets'),
    process.env.LAMBDA_TASK_ROOT && join(process.env.LAMBDA_TASK_ROOT, 'netlify', 'assets'),
  ].filter(Boolean)
  for (const r of roots) if (existsSync(join(r, name))) return join(r, name)
  throw new Error(`Falta o ficheiro ${name} (netlify/assets)`)
}

let cache
function assets() {
  if (cache) return cache
  const font = (file, name, weight) => ({ name, weight, style: 'normal', data: readFileSync(assetPath(file)) })
  cache = {
    fonts: [
      font('inter-latin-400-normal.woff', 'Inter', 400),
      font('inter-latin-600-normal.woff', 'Inter', 600),
      font('bricolage-grotesque-latin-700-normal.woff', 'Bricolage', 700),
      font('bricolage-grotesque-latin-800-normal.woff', 'Bricolage', 800),
    ],
    logo: `data:image/png;base64,${readFileSync(assetPath('logo-mark.png')).toString('base64')}`,
  }
  return cache
}

// Elementos no formato que o satori aceita (o mesmo que o React cria).
const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined) } })
const img = (src, style) => ({ type: 'img', props: { src, style } })

// As fontes não têm emojis: tira-os do texto da imagem (no texto do post ficam).
export const imageText = (s) => String(s || '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]/gu, '').replace(/\s{2,}/g, ' ').trim()

function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}

// Frase pequena ao lado do botão, por template.
const TAGLINE = {
  discord: 'Ou sozinho, contra bots.',
  'palavra-do-dia': 'Uma palavra nova todos os dias.',
  impostor: 'De 4 a 10 jogadores.',
  classicos: 'Sueca, Bisca, Dominó e mais.',
  'emoji-do-dia': 'Cinco enigmas novos por dia.',
  campeoes: 'O ranking recomeça já. Vais ser tu?',
  convida: 'Traz a malta.',
  pergunta: 'Responde nos comentários.',
  'epoca-festiva': 'Para jogar em família.',
  jogo: 'Grátis, no browser.',
}

// Os mesmos ícones do artboard FB-Discord do canvas.
const ICON_PATHS = {
  impostor: (c) => `<g fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="5"/><path d="M9 7.5h6M4 22a8 8 0 0 1 16 0"/></g>`,
  desenha: (c) => `<g fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4L8 20H4v-4z"/><path d="M14 6l4 4"/></g>`,
  sueca: (c) => `<g fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M17 10l1.5 2-1.5 2-1.5-2z" fill="${c}"/></g>`,
}
const iconSrc = (name, color) => `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">${ICON_PATHS[name](color)}</svg>`).toString('base64')}`

const DISCORD_TILES = [
  ['O Impostor', '#2A1519', '#FF7A85', 'impostor'],
  ['Desenha e Adivinha', '#3A2213', '#FF9B5C', 'desenha'],
  ['Sueca', '#3A1830', '#F28BC8', 'sueca'],
  ['Palavras', '#2A1E45', '#B79CFF', null],
]

function brand() {
  const { logo } = assets()
  return h('div', { display: 'flex', alignItems: 'center', gap: 16 },
    img(logo, { width: 93, height: 48 }),
    h('div', { display: 'flex', fontFamily: 'Bricolage', fontWeight: 800, fontSize: 40, color: '#FFFFFF', letterSpacing: -1 },
      'tugagames', h('span', { color: '#FF4D5E' }, '.pt')),
  )
}

function pill(text, t) {
  if (!text) return null
  return h('div', { display: 'flex', alignSelf: 'flex-start', alignItems: 'center', height: 48, padding: '0 22px', borderRadius: 999, background: alpha(t.accent, 0.16), color: t.accent, fontSize: 22, fontWeight: 600 }, text)
}

function footer(t, key) {
  return h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    h('div', { display: 'flex', fontSize: 26, color: '#9AA3B2' }, TAGLINE[key] || ''),
    h('div', { display: 'flex', alignItems: 'center', height: 72, padding: '0 32px', borderRadius: 18, background: '#D92D3F', color: '#FFFFFF', fontSize: 28, fontWeight: 700 }, 'Joga em tugagames.pt'),
  )
}

const titleSize = (s) => (s.length <= 22 ? 112 : s.length <= 38 ? 100 : s.length <= 48 ? 88 : 78)

function decor() {
  return [
    h('div', { position: 'absolute', right: -160, top: -160, width: 560, height: 560, borderRadius: 999, border: '2px solid rgba(255,255,255,0.06)' }),
    h('div', { position: 'absolute', right: -60, top: -60, width: 360, height: 360, borderRadius: 999, border: '2px solid rgba(255,255,255,0.06)' }),
  ]
}

function middle(key) {
  if (key === 'discord') {
    return h('div', { display: 'flex', gap: 16 },
      DISCORD_TILES.map(([name, bg, fg, icon]) => h('div', { display: 'flex', flex: 1, height: 150, borderRadius: 24, background: bg, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 },
        icon
          ? img(iconSrc(icon, fg), { width: 48, height: 48 })
          : h('div', { display: 'flex', height: 48, alignItems: 'center', fontFamily: 'Bricolage', fontWeight: 800, fontSize: 44, color: fg }, 'ABC'),
        h('div', { display: 'flex', fontSize: 20, fontWeight: 600, color: '#EDEFF3' }, name))))
  }
  if (key === 'palavra-do-dia') {
    const colors = ['#2F8F5B', '#3A3F4B', '#C9A227', '#3A3F4B', '#2F8F5B']
    return h('div', { display: 'flex', gap: 14 },
      'JOGAR'.split('').map((c, i) => h('div', { display: 'flex', width: 120, height: 120, borderRadius: 18, background: colors[i], alignItems: 'center', justifyContent: 'center', fontFamily: 'Bricolage', fontWeight: 800, fontSize: 64, color: '#FFFFFF' }, c)))
  }
  return null
}

function generic(post, t) {
  const f = post.template_fields || {}
  const title = imageText(f.headline) || 'tugagames.pt'
  return h('div', { width: SIZE, height: SIZE, boxSizing: 'border-box', padding: 80, display: 'flex', flexDirection: 'column', gap: 44, position: 'relative', overflow: 'hidden', background: t.bg, color: '#EDEFF3', fontFamily: 'Inter' },
    decor(),
    brand(),
    h('div', { display: 'flex', flexDirection: 'column', gap: 28 },
      pill(imageText(f.pill), t),
      h('div', { display: 'flex', fontFamily: 'Bricolage', fontWeight: 800, fontSize: titleSize(title), lineHeight: 0.98, letterSpacing: -3.5, color: '#FFFFFF' }, title),
      f.subtitle ? h('div', { display: 'flex', maxWidth: 820, fontSize: 32, lineHeight: 1.4, color: '#B4BCCA' }, imageText(f.subtitle)) : null,
    ),
    h('div', { display: 'flex', flexDirection: 'column', gap: 44, marginTop: 'auto' },
      middle(post.template_key),
      footer(t, post.template_key),
    ),
  )
}

function champions(post, t) {
  const f = post.template_fields || {}
  const players = [0, 1, 2].map((i) => f.players?.[i] || { name: `[JOGADOR ${i + 1}]`, wins: null })
  const step = (rank, height, bg, numColor, numSize, nameSize, sub) => {
    const p = players[rank - 1]
    const wins = p.wins == null ? '[N] vitórias' : `${p.wins} ${p.wins === 1 ? 'vitória' : 'vitórias'}`
    return h('div', { display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', gap: 16, minWidth: 0 },
      h('div', { display: 'flex', maxWidth: '100%', fontSize: nameSize(p.name), fontWeight: 600, color: '#FFFFFF', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }, imageText(p.name) || '—'),
      h('div', { display: 'flex', width: '100%', height, borderRadius: '24px 24px 0 0', background: bg, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 },
        h('div', { display: 'flex', fontFamily: 'Bricolage', fontWeight: 800, fontSize: numSize, lineHeight: 1, color: numColor }, String(rank)),
        h('div', { display: 'flex', fontSize: 23, fontWeight: 600, color: sub }, wins)))
  }
  const size = (base) => (name) => (String(name).length > 14 ? base - 8 : String(name).length > 10 ? base - 4 : base)
  return h('div', { width: SIZE, height: SIZE, boxSizing: 'border-box', padding: 80, display: 'flex', flexDirection: 'column', gap: 36, background: t.bg, color: '#EDEFF3', fontFamily: 'Inter' },
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, brand(), pill(imageText(f.pill) || 'Ranking do mês', t)),
    h('div', { display: 'flex', flexDirection: 'column', gap: 14 },
      f.period_label ? h('div', { display: 'flex', fontSize: 30, fontWeight: 600, color: t.accent }, imageText(f.period_label)) : null,
      h('div', { display: 'flex', fontFamily: 'Bricolage', fontWeight: 800, fontSize: 92, lineHeight: 0.98, letterSpacing: -3.5, color: '#FFFFFF' }, imageText(f.headline) || 'Os campeões do mês.')),
    h('div', { display: 'flex', marginTop: 'auto', gap: 20, alignItems: 'flex-end' },
      step(2, 230, '#1A1E28', '#C9CED8', 80, size(30), '#9AA3B2'),
      step(1, 330, '#F5B84B', '#1E1708', 110, size(34), '#1E1708'),
      step(3, 170, '#2A2016', '#D9A06B', 72, size(30), '#9AA3B2')),
    footer(t, 'campeoes'),
  )
}

export function postElement(post) {
  const t = MARKETING_TEMPLATES[post.template_key] || MARKETING_TEMPLATES.discord
  return post.template_key === 'campeoes' ? champions(post, t) : generic(post, t)
}

export async function renderPostSvg(post) {
  return satori(postElement(post), { width: SIZE, height: SIZE, fonts: assets().fonts })
}

export async function renderPostImage(post, { quality = 88 } = {}) {
  const svg = await renderPostSvg(post)
  const r = new Resvg(svg, { fitTo: { mode: 'width', value: SIZE }, font: { loadSystemFonts: false } }).render()
  return jpeg.encode({ data: r.pixels, width: r.width, height: r.height }, quality).data
}

// O Instagram só aceita JPEG: passa um PNG (design exportado do Claude Design)
// a JPEG, com fundo escuro por baixo de qualquer transparência.
export function pngToJpeg(png, { quality = 90 } = {}) {
  const buf = Buffer.from(png)
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('A imagem não é PNG.')
  const w = buf.readUInt32BE(16)
  const h = buf.readUInt32BE(20)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#0f1115"/><image width="${w}" height="${h}" href="data:image/png;base64,${buf.toString('base64')}"/></svg>`
  const r = new Resvg(svg, { font: { loadSystemFonts: false } }).render()
  return jpeg.encode({ data: r.pixels, width: r.width, height: r.height }, quality).data
}
