// Impressão digital do que aparece na imagem de um post. O servidor guarda-a
// em image_hash quando gera o JPEG; se o texto da imagem mudar, deixa de bater
// certo e a imagem é refeita (pelo trabalho de hora a hora ou pelo botão).
// Usado no browser e nas funções do Netlify: tem de dar o mesmo nos dois.
export const IMAGE_VERSION = 1

export function imageFields(post) {
  const f = post.template_fields || {}
  return {
    v: IMAGE_VERSION,
    k: post.template_key,
    h: f.headline || '',
    s: f.subtitle || '',
    p: f.pill || '',
    pl: (f.players || []).map((x) => [x.name, x.wins]),
    per: f.period_label || '',
  }
}

export function imageHash(post) {
  const s = JSON.stringify(imageFields(post))
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

// Uma imagem do Claude Design nunca é refeita pelo servidor: se o texto da
// imagem mudar depois, o painel avisa (designOutdated) e o Claude refaz o design.
export const imageIsStale = (post) => !post.image_path || (post.image_source !== 'design' && post.image_hash !== imageHash(post))
export const designOutdated = (post) => post.image_source === 'design' && !!post.image_path && post.image_hash !== imageHash(post)
