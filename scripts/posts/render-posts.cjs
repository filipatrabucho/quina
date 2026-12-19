// Exporta os artboards (<section class="ab" id="pNN">) de uma página de posts
// para JPEG 1080×1080, um por post do Marketing AI.
//   node scripts/posts/render-posts.cjs scripts/posts/janeiro-2027.html <saída> [--logo public/logo-tugagames.png]
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
const [page_, out] = process.argv.slice(2)
const li = process.argv.indexOf('--logo')
const logo = fs.readFileSync(li > 0 ? process.argv[li + 1] : 'public/logo-tugagames.png').toString('base64')
;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 })
  await p.goto('file://' + path.resolve(page_))
  await p.evaluate((src) => document.querySelectorAll('img[data-logo]').forEach((i) => { i.src = src }), `data:image/png;base64,${logo}`)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(500)
  for (const el of await p.$$('section.ab')) {
    const id = await el.getAttribute('id')
    await el.screenshot({ path: path.join(out, `${id}.jpg`), type: 'jpeg', quality: 92 })
    console.log(id)
  }
  await b.close()
})()
