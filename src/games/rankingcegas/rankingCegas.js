// Ranking às Cegas: o formato "blind ranking" das redes, em desafio diário.
// Todos os dias há um tema e 5 coisas que aparecem uma a uma. Cada uma vai
// para um lugar de 1 a 5 sem saberes o que vem a seguir, e não dá para trocar.
// O tema e as 5 coisas são os mesmos para toda a gente (dia de Lisboa).
import { lisbonDay, msToNextDay } from '../emojidia/emojiDia.js'

export { lisbonDay, msToNextDay }
export const SLOTS = 5
const FIRST_DAY = Date.UTC(2026, 11, 19) // #1 = 19 de dezembro de 2026
const SITE = 'https://tugagames.pt'
export const PATH = '/ranking-as-cegas'

// [tema, emoji, [[coisa, emoji], …]] — pelo menos 8 coisas por tema.
const RAW = [
  ['Petiscos', '🍤', [['Bifana', '🥪'], ['Pastéis de bacalhau', '🐟'], ['Caracóis', '🐌'], ['Moelas', '🍲'], ['Tremoços', '🫘'], ['Pica-pau', '🥩'], ['Amêijoas à Bulhão Pato', '🦪'], ['Chouriço assado', '🌭']]],
  ['Doces portugueses', '🍮', [['Pastel de nata', '🥧'], ['Bola de Berlim', '🍩'], ['Arroz doce', '🍚'], ['Pão de ló', '🍰'], ['Ovos moles', '🥚'], ['Baba de camelo', '🍮'], ['Queijada de Sintra', '🧀'], ['Travesseiro', '🥐']]],
  ['Pratos de Natal', '🎄', [['Bacalhau com todos', '🐟'], ['Peru assado', '🦃'], ['Polvo', '🐙'], ['Bolo-rei', '👑'], ['Rabanadas', '🍞'], ['Filhoses', '🍩'], ['Sonhos', '☁️'], ['Aletria', '🍝']]],
  ['Jogos de cartas', '🃏', [['Sueca', '♠️'], ['Bisca', '♥️'], ['Poker', '♦️'], ['Solitário', '♣️'], ['Burro', '🫏'], ['Copas', '❤️'], ['Blackjack', '🎰'], ['Peixinho', '🐠']]],
  ['Cidades', '🏙️', [['Lisboa', '🚋'], ['Porto', '🍷'], ['Coimbra', '🎓'], ['Braga', '⛪'], ['Faro', '🏖️'], ['Aveiro', '🛶'], ['Évora', '🏛️'], ['Funchal', '🌺']]],
  ['Sopas', '🥣', [['Caldo verde', '🥬'], ['Canja', '🐔'], ['Sopa da pedra', '🪨'], ['Açorda', '🍞'], ['Creme de legumes', '🥕'], ['Sopa de feijão', '🫘'], ['Gaspacho', '🍅'], ['Sopa de peixe', '🐟']]],
  ['Coisas da escola', '🎒', [['Intervalo', '🔔'], ['Visitas de estudo', '🚌'], ['Testes surpresa', '📝'], ['Educação Física', '🏃'], ['Cantina', '🍽️'], ['Trabalhos de grupo', '👥'], ['Férias da Páscoa', '🐣'], ['Fila do bar', '🥐']]],
  ['Desportos', '🏅', [['Futebol', '⚽'], ['Padel', '🎾'], ['Surf', '🏄'], ['Basquetebol', '🏀'], ['Ciclismo', '🚴'], ['Natação', '🏊'], ['Andebol', '🤾'], ['Hóquei em patins', '🛼']]],
  ['Bebidas quentes', '☕', [['Bica', '☕'], ['Galão', '🥛'], ['Chá', '🍵'], ['Chocolate quente', '🍫'], ['Meia de leite', '🥛'], ['Abatanado', '☕'], ['Carioca de limão', '🍋'], ['Cevada', '🌾']]],
  ['Animais de estimação', '🐾', [['Cão', '🐶'], ['Gato', '🐱'], ['Peixe', '🐠'], ['Coelho', '🐰'], ['Hamster', '🐹'], ['Papagaio', '🦜'], ['Tartaruga', '🐢'], ['Periquito', '🐦']]],
  ['Estações e festas', '📅', [['Natal', '🎄'], ['Passagem de ano', '🎆'], ['Santos Populares', '🎉'], ['Carnaval', '🎭'], ['Páscoa', '🐣'], ['Verão', '☀️'], ['Halloween', '🎃'], ['Aniversário', '🎂']]],
  ['Frutas', '🍎', [['Laranja', '🍊'], ['Morango', '🍓'], ['Cereja', '🍒'], ['Banana', '🍌'], ['Melancia', '🍉'], ['Pera rocha', '🍐'], ['Manga', '🥭'], ['Uvas', '🍇']]],
  ['Praias e planos de verão', '🏖️', [['Praia', '🏖️'], ['Piscina', '🏊'], ['Campismo', '⛺'], ['Festival de música', '🎶'], ['Arraial', '🎉'], ['Rio', '🏞️'], ['Esplanada', '🍹'], ['Sesta', '😴']]],
  ['Jogos de tabuleiro', '🎲', [['Xadrez', '♟️'], ['Damas', '⚫'], ['Monopólio', '🏦'], ['Dominó', '🁫'], ['Quatro em linha', '🔴'], ['Batalha naval', '🚢'], ['Jogo do galo', '❌'], ['Ludo', '🎲']]],
  ['Coisas de domingo', '🛋️', [['Almoço de família', '🍗'], ['Sesta no sofá', '😴'], ['Futebol na TV', '📺'], ['Passeio à beira-mar', '🌊'], ['Ficar de pijama', '🛌'], ['Pastelaria', '🥐'], ['Arrumar a casa', '🧹'], ['Séries até tarde', '🎬']]],
  ['Pequenos-almoços', '🍳', [['Torradas', '🍞'], ['Cereais', '🥣'], ['Ovos mexidos', '🍳'], ['Panquecas', '🥞'], ['Iogurte com fruta', '🍓'], ['Pão com manteiga', '🧈'], ['Croissant', '🥐'], ['Só café', '☕']]],
  ['Superpoderes', '🦸', [['Voar', '🕊️'], ['Ficar invisível', '👻'], ['Ler mentes', '🧠'], ['Teletransporte', '🌀'], ['Super força', '💪'], ['Parar o tempo', '⏸️'], ['Falar com animais', '🐾'], ['Respirar debaixo de água', '🫧']]],
  ['Transportes', '🚆', [['Comboio', '🚆'], ['Metro', '🚇'], ['Autocarro', '🚌'], ['Elétrico', '🚋'], ['Trotinete', '🛴'], ['Bicicleta', '🚲'], ['Barco', '⛴️'], ['Avião', '✈️']]],
  ['Profissões de sonho', '💼', [['Astronauta', '🚀'], ['Futebolista', '⚽'], ['Chef', '👨‍🍳'], ['Youtuber', '🎥'], ['Médico', '🩺'], ['Piloto', '✈️'], ['Professor', '🍎'], ['Cantor', '🎤']]],
  ['Coisas que irritam', '😤', [['Internet lenta', '🐢'], ['Despertador', '⏰'], ['Bateria a 1 %', '🪫'], ['Filas', '🧍'], ['Spoilers', '🙊'], ['Mosquitos', '🦟'], ['Trânsito', '🚗'], ['Chamadas de números estranhos', '📞']]],
  ['Queijos', '🧀', [['Serra da Estrela', '🐑'], ['Queijo da ilha', '🏝️'], ['Queijo fresco', '🥛'], ['Requeijão', '🥄'], ['Azeitão', '🧀'], ['Flamengo', '🧀'], ['Queijo de cabra', '🐐'], ['Mozzarella', '🍕']]],
  ['Sobremesas de restaurante', '🍨', [['Mousse de chocolate', '🍫'], ['Leite creme', '🍮'], ['Baba de camelo', '🐪'], ['Salame de chocolate', '🍫'], ['Gelado', '🍨'], ['Fruta da época', '🍑'], ['Pudim flan', '🍮'], ['Tarte de amêndoa', '🥧']]],
  ['Coisas do telemóvel', '📱', [['Mensagens de voz', '🎙️'], ['Stories', '📸'], ['Grupos de família', '👨‍👩‍👧'], ['Notificações', '🔔'], ['Modo avião', '✈️'], ['Selfies', '🤳'], ['Memes', '😂'], ['Chamadas de vídeo', '📹']]],
  ['Flores e plantas', '🌸', [['Rosa', '🌹'], ['Girassol', '🌻'], ['Tulipa', '🌷'], ['Cato', '🌵'], ['Orquídea', '🌸'], ['Manjerico', '🌿'], ['Margarida', '🌼'], ['Lavanda', '💜']]],
  ['Comida de rua', '🌭', [['Cachorro', '🌭'], ['Farturas', '🍩'], ['Castanhas assadas', '🌰'], ['Pipocas', '🍿'], ['Kebab', '🥙'], ['Pizza à fatia', '🍕'], ['Algodão doce', '🍭'], ['Hambúrguer', '🍔']]],
  ['Desculpas para faltar', '🙈', [['Estou doente', '🤒'], ['Perdi o comboio', '🚆'], ['Fiquei sem bateria', '🪫'], ['Tenho de estudar', '📚'], ['Esqueci-me', '🤦'], ['O cão comeu', '🐶'], ['Tenho um jantar', '🍽️'], ['Choveu', '🌧️']]],
  ['Instrumentos', '🎸', [['Guitarra portuguesa', '🎸'], ['Piano', '🎹'], ['Bateria', '🥁'], ['Violino', '🎻'], ['Acordeão', '🪗'], ['Flauta', '🪈'], ['Trompete', '🎺'], ['Cavaquinho', '🪕']]],
  ['Sítios para jantar', '🍽️', [['Tasca', '🍷'], ['Marisqueira', '🦐'], ['Churrasqueira', '🍗'], ['Pizzaria', '🍕'], ['Sushi', '🍣'], ['Hamburgueria', '🍔'], ['Em casa da avó', '👵'], ['Rodízio', '🥩']]],
  ['Coisas de inverno', '❄️', [['Lareira', '🔥'], ['Mantas', '🛋️'], ['Chuva', '🌧️'], ['Neve na Serra', '🏔️'], ['Castanhas', '🌰'], ['Sopa quente', '🥣'], ['Botas', '👢'], ['Noites longas', '🌙']]],
  ['Bolos de aniversário', '🎂', [['Chocolate', '🍫'], ['Bolacha', '🍪'], ['Morango', '🍓'], ['Cenoura', '🥕'], ['Laranja', '🍊'], ['Red velvet', '❤️'], ['Limão', '🍋'], ['Iogurte', '🥛']]],
  ['Peixes e mariscos', '🐟', [['Sardinha', '🐟'], ['Bacalhau', '🐟'], ['Polvo', '🐙'], ['Camarão', '🦐'], ['Robalo', '🐠'], ['Lulas', '🦑'], ['Carapau', '🐟'], ['Sapateira', '🦀']]],
  ['Jogos de recreio', '🧒', [['Apanhada', '🏃'], ['Escondidas', '🙈'], ['Macaca', '🔢'], ['Berlinde', '🔵'], ['Saltar à corda', '🪢'], ['Mata', '⚽'], ['Pião', '🪀'], ['Elástico', '〰️']]],
  ['Molhos', '🥫', [['Maionese', '🥚'], ['Ketchup', '🍅'], ['Mostarda', '🌭'], ['Piri-piri', '🌶️'], ['Molho de alho', '🧄'], ['Molho de francesinha', '🥪'], ['Barbecue', '🔥'], ['Azeite', '🫒']]],
  ['Ilhas e regiões', '🗺️', [['Madeira', '🌺'], ['Açores', '🐋'], ['Algarve', '🏖️'], ['Alentejo', '🌾'], ['Douro', '🍇'], ['Minho', '🌿'], ['Trás-os-Montes', '⛰️'], ['Beira', '🐑']]],
  ['Coisas para levar para a praia', '🏖️', [['Toalha', '🧺'], ['Protetor solar', '🧴'], ['Chapéu de sol', '⛱️'], ['Bola de praia', '🏐'], ['Geleira', '🧊'], ['Livro', '📖'], ['Raquetes', '🏓'], ['Óculos de sol', '🕶️']]],
  ['Formas de passar a noite', '🌙', [['Jogar online com amigos', '🎮'], ['Ver um filme', '🎬'], ['Sair para jantar', '🍽️'], ['Dormir cedo', '😴'], ['Jogos de tabuleiro', '🎲'], ['Ir a um concerto', '🎤'], ['Conversar na chamada', '📞'], ['Ler', '📚']]],
  ['Sandes', '🥪', [['Prego', '🥩'], ['Bifana', '🐖'], ['Francesinha', '🥪'], ['Tosta mista', '🧀'], ['Sandes de leitão', '🐷'], ['Pão com chouriço', '🌭'], ['Bauru', '🥪'], ['Sandes de panado', '🍗']]],
  ['Cores', '🎨', [['Azul', '🔵'], ['Vermelho', '🔴'], ['Verde', '🟢'], ['Amarelo', '🟡'], ['Preto', '⚫'], ['Roxo', '🟣'], ['Laranja', '🟠'], ['Branco', '⚪']]],
  ['Coisas que se dizem cá', '🇵🇹', [['Fixe', '😎'], ['Bué', '💯'], ['Ya', '👍'], ['Epá', '🤷'], ['Bora', '🏃'], ['Brutal', '🔥'], ['Porreiro', '🙌'], ['Desenrasca-te', '🛠️']]],
  ['Animais selvagens', '🦁', [['Leão', '🦁'], ['Lobo', '🐺'], ['Golfinho', '🐬'], ['Águia', '🦅'], ['Elefante', '🐘'], ['Lince ibérico', '🐆'], ['Polvo', '🐙'], ['Raposa', '🦊']]],
]

export const THEMES = RAW.map(([title, emoji, items]) => ({ title, emoji, items: items.map(([name, e]) => ({ name, emoji: e })) }))

export function dayNumber(day = lisbonDay()) {
  const [y, m, d] = day.split('-').map(Number)
  return Math.floor((Date.UTC(y, m - 1, d) - FIRST_DAY) / 86400000) + 1
}

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled(list, seed) {
  const out = [...list]
  const rand = mulberry32(seed)
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Ordem fixa dos temas; cada dia leva o seguinte (dá a volta ao fim da lista,
// e nessa volta as 5 coisas escolhidas e a ordem já são outras).
const ORDER = shuffled(THEMES.map((_, i) => i), 20261219)

export function puzzleOfDay(n) {
  const k = ((n - 1) % ORDER.length + ORDER.length) % ORDER.length
  const theme = THEMES[ORDER[k]]
  const items = shuffled(theme.items, 7919 * n + 17).slice(0, SLOTS)
  return { n, theme, items }
}

const MEDALS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

// slots: para cada lugar (0..4), o índice da coisa que lá ficou.
export function shareText({ n, theme, items }, slots) {
  const url = `${SITE}${PATH}?utm_source=partilha&utm_medium=social&utm_campaign=ranking_as_cegas`
  const lines = slots.map((i, place) => `${MEDALS[place]} ${items[i].name}`)
  return { text: `Ranking às Cegas #${n} ${theme.emoji} ${theme.title}\n${lines.join('\n')}\nE tu, como ordenavas? 👉`, url }
}

// ---- Guardado neste browser ----
export const STATE_KEY = (day) => `tg-cegas-${day}`
export const DAYS_KEY = 'tg-cegas-dias'
export function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback
  } catch {
    return fallback
  }
}

// Dias seguidos a jogar (dias guardados como "AAAA-MM-DD").
export function streakOf(days, today = lisbonDay()) {
  const set = new Set(days)
  const dayOf = (k) => new Date(FIRST_DAY + (k - 1) * 86400000).toISOString().slice(0, 10)
  let n = dayNumber(today)
  if (!set.has(today)) n -= 1
  let streak = 0
  while (n >= 1 && set.has(dayOf(n))) { streak++; n-- }
  return streak
}

// Ranking de hoje neste browser (null = ainda não acabou).
export function todayRanking() {
  const st = load(STATE_KEY(lisbonDay()), null)
  return st?.slots?.length === SLOTS && st.slots.every((x) => x != null) ? st.slots : null
}
