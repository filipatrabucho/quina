// Templates de imagem dos posts (Marketing AI). O Claude e o painel só podem
// escolher chaves que existam aqui; a mesma lista está no `check` de
// supabase/schema-marketing.sql. Cada template tem os campos de texto, com o
// máximo de caracteres, e as variantes desenhadas no canvas (artboards).
export const CANVAS_URL = 'https://claude.ai/code/artifact/fa22b45b-00aa-460c-ae6a-f434325eb5c3'
export const canvasLink = (variant) => `${CANVAS_URL}#artboard-${variant}`

const FIELDS = {
  headline: { label: 'Título', max: 60 },
  subtitle: { label: 'Subtítulo', max: 120 },
  pill: { label: 'Etiqueta', max: 28 },
}

export const MARKETING_TEMPLATES = {
  discord: { name: 'Joga no Discord', bg: '#0B0D12', accent: '#A5ADFF', variants: ['FB-Discord', 'FB-Admins'] },
  'palavra-do-dia': { name: 'Palavra do dia', bg: '#17122A', accent: '#C9B6FF', variants: ['FB-Palavras', 'FB-Palavras-2', 'FB-Palavras-3', 'FB-Dueto'] },
  impostor: { name: 'O Impostor', bg: '#0B0D12', accent: '#FF9AA2', variants: ['FB-Impostor', 'FB-Impostor-2027', 'FB-RegraOuro'] },
  classicos: { name: 'Clássicos portugueses', bg: '#0D1F18', accent: '#B9CEC4', variants: ['FB-Classicos', 'FB-Domino', 'FB-Torneio'] },
  'emoji-do-dia': { name: 'Emoji do Dia', bg: '#1E1708', accent: '#F5C76B', variants: ['FB-Emoji', 'FB-Emoji-2', 'FB-Emoji-3'] },
  campeoes: { name: 'Campeões do mês', bg: '#0B0D12', accent: '#F5C76B', variants: ['FB-Ranking', 'FB-Ranking-Jan', 'FB-Ranking-Fev'], realNames: true },
  convida: { name: 'Convida amigos', bg: '#151833', accent: '#B8BEFF', variants: ['FB-Convida', 'FB-Convida-2', 'FB-Imbativel', 'FB-Aureola'] },
  pergunta: { name: 'Pergunta à comunidade', bg: '#0B0D12', accent: '#FF9AA2', variants: ['FB-QuemEnsinou', 'FB-BiscaSueca'] },
  'epoca-festiva': { name: 'Época festiva', bg: '#102A20', accent: '#FF9AA2', variants: ['FB-Festas', 'FB-Consoada', 'FB-AnoNovo', 'FB-Carnaval'] },
  jogo: { name: 'Jogo em destaque', bg: '#2A1A10', accent: '#FFB27A', variants: ['FB-Desenha'] },
}
for (const t of Object.values(MARKETING_TEMPLATES)) t.fields = FIELDS

export const TEMPLATE_KEYS = Object.keys(MARKETING_TEMPLATES)

export const OBJECTIVES = {
  apresentar: 'Apresentar o site',
  interacao: 'Interação',
  jogo_destaque: 'Jogo em destaque',
  convites: 'Convites',
  epoca_festiva: 'Época festiva',
  ranking: 'Ranking',
  publico_classico: 'Público mais velho',
  comunidade: 'Comunidade e servidores',
}

export const CHANNELS = { facebook: 'Facebook', instagram: 'Instagram' }
