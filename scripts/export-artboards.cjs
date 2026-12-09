// Exporta artboards do canvas do Claude Design (ficheiros project/*.dc.html)
// para JPEG 1080×1080, para os posts do Marketing AI.
//
//   node scripts/export-artboards.cjs <pasta-do-canvas> <pasta-de-saída> FB-Discord FB-Palavras …
//
// <pasta-do-canvas> tem project/<nome>.dc.html e o logótipo <id>.png (lido do
// canvas com a ação read do Artifact). Usa o Chromium do Playwright, espera
// pelas fontes (Google Fonts) e recusa artboards dinâmicos ({{…}}, <sc-…>).
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const [dir, out, ...names] = process.argv.slice(2)
if (!dir || !out || !names.length) {
  console.error('uso: node scripts/export-artboards.cjs <pasta-do-canvas> <pasta-de-saída> <artboard>…')
  process.exit(1)
}
const blobs = Object.fromEntries(fs.readdirSync(dir).filter((f) => /^[0-9a-f]{32}\.(png|jpe?g|webp|svg)$/.test(f))
  .map((f) => [f.slice(0, 32), `data:image/${f.endsWith('svg') ? 'svg+xml' : f.split('.')[1].replace('jpg', 'jpeg')};base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}`]))

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 })
  let failed = 0
  for (const name of names) {
    const src = fs.readFileSync(path.join(dir, 'project', `${name}.dc.html`), 'utf8')
    const helmet = (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [, ''])[1]
    let body = src.match(/<x-dc>([\s\S]*?)<\/x-dc>/)[1].replace(/<helmet>[\s\S]*?<\/helmet>/, '')
    if (/\{\{|<sc-|<dc-import/.test(body)) { console.log(`${name}: dinâmico, não exportado`); failed++; continue }
    const missing = []
    body = body.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => blobs[id] || (missing.push(id), m))
    if (missing.length) { console.log(`${name}: falta a imagem ${missing.join(', ')}`); failed++; continue }
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${helmet}</head><body style="margin:0">${body}</body></html>`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const fonts = await page.evaluate(() => document.fonts.check("800 40px 'Bricolage Grotesque'") && document.fonts.check('600 20px Inter'))
    const file = path.join(out, `${name}.jpg`)
    await page.locator('body > div').first().screenshot({ path: file, type: 'jpeg', quality: 88 })
    console.log(`${name}: ${file}${fonts ? '' : ' (AVISO: as fontes não carregaram)'}`)
    if (!fonts) failed++
  }
  await browser.close()
  process.exit(failed ? 2 : 0)
})()
