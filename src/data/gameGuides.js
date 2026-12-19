// Textos de cada jogo: o que é, como se joga, dicas e perguntas frequentes.
// Aparecem por baixo do jogo e nas páginas estáticas para o Google.
export const GUIDES = {
  palavras: {
    intro:
      'O Palavras é o jogo diário de adivinhar uma palavra portuguesa de cinco letras em seis tentativas. Todos os dias à meia-noite há uma palavra nova, igual para toda a gente, por isso podes comparar o resultado com os amigos.',
    rules: [
      'Escreve uma palavra válida de cinco letras e carrega em Enter.',
      'Verde: a letra está na palavra e no lugar certo.',
      'Amarelo: a letra existe na palavra, mas noutra posição.',
      'Cinzento: a letra não aparece na palavra.',
      'Podes escrever em qualquer casa: clica numa casa vazia para pôr lá a letra.',
      'No Dueto e no Quarteto adivinhas duas ou quatro palavras ao mesmo tempo, e no 1vs1 jogas contra um amigo.',
    ],
    tips: [
      'Começa com uma palavra com várias vogais diferentes e consoantes comuns (R, S, T, L) para eliminar letras depressa.',
      'Usa o teclado do ecrã: as cores mostram as letras que já usaste.',
      'Lembra-te que a mesma letra pode aparecer duas vezes.',
    ],
    faq: [
      ['A palavra muda todos os dias?', 'Sim. Há uma palavra nova à meia-noite (hora de Portugal) e é igual para todos os jogadores.'],
      ['Os acentos contam?', 'Não: o teclado não tem acentos nem cedilha e o jogo aceita a palavra escrita sem eles.'],
    ],
  },
  fiada: {
    intro:
      'A Fiada é um jogo de números em que tens de encher um tabuleiro 4×4 com trevos numerados, sempre por ordem crescente em cada linha e em cada coluna. Ganha quem completar o tabuleiro primeiro.',
    rules: [
      'Na tua vez vira uma carta do baralho, ou escolhe uma carta que esteja na mesa.',
      'Coloca-a numa casa vazia ou troca-a por uma carta que já tenhas no tabuleiro.',
      'Em cada linha e em cada coluna os números têm de subir da esquerda para a direita e de cima para baixo.',
      'Se a carta não te servir, passa-a para a mesa e os outros podem apanhá-la.',
      'Ganha o primeiro a preencher as 16 casas.',
    ],
    tips: [
      'Deixa espaço entre os números: um 5 no canto de cima à esquerda bloqueia menos do que um 12.',
      'Fica atento à mesa: às vezes a carta perfeita foi descartada por outro jogador.',
    ],
    faq: [['Quantos jogadores podem jogar?', 'Podes jogar sozinho o desafio do dia ou de 2 a 5 jogadores online.']],
  },
  quatro: {
    intro:
      'O 4 em Linha é o clássico jogo de tabuleiro vertical: deixa cair as tuas peças nas colunas e tenta juntar quatro seguidas antes do adversário. Joga contra o computador, com três níveis, ou contra um amigo online.',
    rules: [
      'O tabuleiro tem 7 colunas e 6 linhas. Na tua vez escolhe uma coluna e a peça cai até ao fundo.',
      'Ganha quem juntar quatro peças seguidas na horizontal, na vertical ou na diagonal.',
      'Se o tabuleiro encher sem ninguém fazer quatro, é empate.',
    ],
    tips: [
      'Joga pelo centro: a coluna do meio entra em mais linhas possíveis do que as das pontas.',
      'Antes de jogares, vê sempre se o adversário pode fazer quatro na jogada seguinte.',
      'Tenta criar duas ameaças ao mesmo tempo: o adversário só consegue tapar uma.',
    ],
    faq: [['O bot difícil é imbatível?', 'Não, mas pensa várias jogadas à frente. Para o venceres tens de preparar ameaças duplas.']],
  },
  galo: {
    intro:
      'O Jogo do Galo, também conhecido como três em linha, é o jogo mais simples para passar o tempo: X contra O num tabuleiro de 3×3. Joga contra o bot (o nível difícil nunca perde) ou contra um amigo online.',
    rules: [
      'Os jogadores alternam e marcam uma casa vazia com X ou com O.',
      'Ganha quem fizer três seguidos na horizontal, na vertical ou na diagonal.',
      'Se as nove casas ficarem cheias sem três seguidos, é empate.',
    ],
    tips: [
      'Quem começa deve jogar num canto: dá mais hipóteses de criar duas ameaças.',
      'Se o adversário começar num canto, responde no centro.',
      'Contra o bot difícil o melhor resultado possível é o empate.',
    ],
    faq: [['Quem começa?', 'O X começa sempre. Contra o bot, em cada partida nova trocas de símbolo, por isso começas uma vez sim, outra não.']],
  },
  xadrez: {
    intro:
      'Joga xadrez online grátis contra o computador, com três níveis de dificuldade, ou contra um amigo numa sala privada. Todas as regras oficiais estão incluídas: roque, en passant, promoção, xeque-mate e empates.',
    rules: [
      'As brancas começam. Clica numa peça para veres as jogadas possíveis e depois clica no destino.',
      'O objetivo é dar xeque-mate: atacar o rei adversário sem que ele possa escapar.',
      'Há empate por afogamento, repetição de posição, regra dos 50 lances ou material insuficiente.',
      'Quando um peão chega à última linha escolhes a peça em que se promove.',
    ],
    tips: [
      'Na abertura, controla o centro, desenvolve cavalos e bispos e faz o roque cedo.',
      'Antes de cada jogada pergunta: que peças minhas ficam desprotegidas?',
      'Contra o bot, usa o botão Anular para experimentar e aprender.',
    ],
    faq: [['Posso jogar com as pretas?', 'Sim, no modo contra o bot escolhes jogar com as brancas ou com as pretas.']],
  },
  memes: {
    intro:
      'O Jogo dos Memes é um jogo de festa para 2 a 8 jogadores: cada um recebe uma imagem e escreve as legendas mais engraçadas que conseguir. Depois toda a gente vota no melhor meme. Perfeito para jogar em chamada com amigos.',
    rules: [
      'Cria uma sala e envia o link aos amigos.',
      'Em cada ronda tens um tempo limite para escrever as legendas. Podes arrastá-las para onde quiseres na imagem.',
      'Podes trocar de imagem uma vez por ronda.',
      'Na votação escolhes o melhor meme; não podes votar no teu.',
      'Cada voto vale 100 pontos e o meme mais votado da ronda ganha mais 50.',
    ],
    tips: ['Piadas internas do grupo costumam ganhar mais votos do que piadas genéricas.', 'Textos curtos leem-se melhor.'],
    faq: [['Preciso de conta para jogar?', 'Sim: este jogo é online, com amigos, e para isso precisas de uma conta grátis (email, Google ou Discord). Assim ficas também com estatísticas, medalhas e lugar no top.']],
  },
  naval: {
    intro:
      'A Batalha Naval é o clássico jogo de estratégia em que escondes a tua frota e tentas afundar os navios do adversário. Joga contra o computador ou contra um amigo online, num tabuleiro de 10×10.',
    rules: [
      'Coloca os 5 navios: porta-aviões (5 casas), couraçado (4), cruzador (3), submarino (3) e contratorpedeiro (2).',
      'Os navios não se podem tocar, nem na diagonal.',
      'No PC roda o navio com a roda do rato, o botão direito ou a tecla R. No telemóvel usa o botão Rodar navio.',
      'À vez, disparem numa casa do mar inimigo: água ou acerto.',
      'Ganha quem afundar primeiro todos os navios do outro.',
    ],
    tips: [
      'Quando acertares, dispara nas casas à volta para descobrir a direção do navio.',
      'No início dispara em xadrez (uma casa sim, outra não): encontras os navios com menos tiros.',
      'Como os navios não se tocam, à volta de um navio afundado só há água.',
    ],
    faq: [['Posso escolher onde ficam os navios?', 'Sim, colocas cada navio à mão ou usas o botão Aleatório.']],
  },
  stop: {
    intro:
      'O Stop é o jogo de palavras de toda a vida, agora online: sai uma letra e todos têm de encontrar um nome, um país ou cidade, um animal, um objeto, uma comida e uma profissão começados por essa letra. Quem acabar primeiro carrega em STOP!',
    rules: [
      'O anfitrião escolhe o número de rondas e o tempo de cada uma.',
      'Em cada ronda sai uma letra diferente para todos.',
      'Preenche as seis categorias com palavras começadas por essa letra.',
      'Quando alguém completa tudo e carrega em STOP, a ronda acaba para todos.',
      'Na revisão podem contestar respostas que não valham; com votos suficientes a resposta é anulada.',
      'Pontos: 20 se fores o único a responder na categoria, 10 se a tua resposta for diferente e 5 se for repetida.',
    ],
    tips: ['Respostas menos óbvias valem mais pontos.', 'Preenche primeiro as categorias mais fáceis e volta às difíceis.'],
    faq: [['Quantos jogadores?', 'De 2 a 10 jogadores na mesma sala.']],
  },
  cartas: {
    intro:
      'As Cartas Coloridas são um jogo de cartas rápido para 2 a 8 jogadores, ou contra bots: combina cores e números, usa as cartas especiais e sê o primeiro a ficar sem cartas.',
    rules: [
      'Cada jogador começa com 7 cartas.',
      'Joga uma carta da mesma cor ou com o mesmo número ou símbolo da carta da mesa.',
      'Se não tiveres nenhuma, compra uma do baralho; se servir, podes jogá-la logo.',
      'Se tiveres várias cartas iguais (o mesmo número ou o mesmo símbolo, de qualquer cor), podes jogá-las todas de uma vez: a primeira tem de servir e a última fica em cima e manda na cor.',
      'Saltar: o próximo perde a vez. Inverter: muda o sentido do jogo. Mais dois: o próximo compra 2 cartas.',
      'Quem leva um +2 ou +4 pode responder com outro +2 ou +4: os castigos acumulam e passam ao seguinte. Por cima de um +4 serve um +4, ou um +2 da cor escolhida. Quem não puder responder compra tudo e perde a vez.',
      'Cartas especiais iguais juntas somam o efeito: Saltar ×2 salta os 2 jogadores seguintes, +2 ×2 acumula +4 e +4 ×2 acumula +8. Também podes jogar vários Muda a cor ou Inverter juntos.',
      'Quem fica sem cartas fica com o lugar seguinte (1.º, 2.º, 3.º…) e a partida continua até sobrar só um, que fica em último.',
      'Muda a cor e Mais quatro servem em qualquer altura e escolhes a cor seguinte.',
      'Ganha quem ficar sem cartas primeiro.',
    ],
    tips: ['Guarda os coringas para o fim.', 'Fica atento a quem tem só uma carta e usa as cartas especiais nesse jogador.'],
    faq: [['Posso jogar sozinho?', 'Sim, contra 1 a 3 bots.']],
  },
  emojidia: {
    intro:
      'O Emoji do Dia é um desafio diário, como o Wordle: todos os dias há 5 filmes, séries, jogos ou personagens escondidos em emojis, e são os mesmos para toda a gente. Joga grátis, sem conta, compara o resultado com os teus amigos e volta amanhã para um desafio novo.',
    rules: [
      'Há 5 enigmas por dia. Escreve o nome do filme, série, jogo ou personagem (em português ou em inglês).',
      'Tens 3 tentativas por enigma. À 3.ª tentativa aparece uma pista com a primeira letra de cada palavra.',
      'Pequenos erros de escrita contam como certos.',
      'No fim vês o teu resultado em quadrados: 🟩 à primeira, 🟨 à segunda, 🟧 à terceira e 🟥 falhado. Partilha-o sem estragar a surpresa a ninguém.',
      'O desafio muda à meia-noite (hora de Portugal).',
    ],
    tips: ['Lê os emojis pela ordem: muitas vezes contam a história do filme.', 'Se não sabes o título em português, tenta em inglês.', 'Joga todos os dias para manter a sequência 🔥.'],
    faq: [
      ['Preciso de conta?', 'Não. Com conta grátis, as tuas partidas contam também para as medalhas e para o top.'],
      ['Posso jogar o desafio de ontem?', 'Não, cada dia tem o seu. Se quiseres mais enigmas, joga o Emoji Battle sozinho ou com amigos.'],
    ],
  },
  spider: {
    intro:
      'O Spider é um dos solitários mais jogados no mundo, o mesmo que vinha nos computadores com Windows. Aqui jogas Spider Solitário online e grátis, no computador ou no telemóvel, com 1 naipe (fácil), 2 naipes (médio) ou 4 naipes (difícil). Podes desfazer as jogadas que quiseres e o jogo fica guardado se fechares a página.',
    rules: [
      'Joga-se com 104 cartas (dois baralhos). Há 10 colunas na mesa e o resto fica no monte.',
      'Podes pôr uma carta em cima de outra com um valor acima, de qualquer naipe: um 7 em cima de um 8, um Valete em cima de uma Dama.',
      'Só podes mudar várias cartas de uma vez se forem do mesmo naipe e estiverem seguidas.',
      'Numa coluna vazia podes pôr qualquer carta ou sequência.',
      'Quando não tiveres jogadas, dá mais 10 cartas do monte (uma por coluna). Para isso nenhuma coluna pode estar vazia.',
      'Cada sequência completa do Rei ao Ás do mesmo naipe sai da mesa. Ganhas quando saírem as 8.',
    ],
    tips: [
      'Tenta esvaziar uma coluna cedo: dá muito jeito para arrumar sequências.',
      'Quando puderes escolher, junta cartas do mesmo naipe.',
      'Antes de dar cartas do monte, faz todas as jogadas que conseguires.',
    ],
    faq: [
      ['Preciso de conta?', 'Não. Com conta grátis, as vitórias contam para as medalhas e para o top.'],
      ['Posso desfazer?', 'Sim, quantas vezes quiseres, com o botão Desfazer.'],
      ['Qual é a diferença entre 1, 2 e 4 naipes?', 'Com mais naipes é mais difícil fazer sequências do mesmo naipe. Começa com 1 naipe se nunca jogaste.'],
    ],
  },
  freecell: {
    intro:
      'O FreeCell é o solitário de estratégia que ficou famoso no Windows. Aqui jogas FreeCell online e grátis, com as mesmas distribuições numeradas (o Jogo #1 é sempre o mesmo), desfazer ilimitado e o jogo guardado se fechares a página. Quase todos os jogos têm solução: é tudo uma questão de planear.',
    rules: [
      'Todas as 52 cartas estão à vista, em 8 colunas.',
      'Nas colunas só podes pôr uma carta em cima de outra de cor diferente e com um valor acima (por exemplo, um 7♥ em cima de um 8♠).',
      'As 4 células livres guardam uma carta cada, temporariamente.',
      'Numa coluna vazia podes pôr qualquer carta.',
      'O objetivo é levar todas as cartas para as 4 fundações, uma por naipe, do Ás ao Rei.',
      'Podes mudar várias cartas seguidas de uma vez se tiveres células livres e colunas vazias suficientes.',
    ],
    tips: [
      'Liberta primeiro os Ases e os 2, que costumam estar enterrados.',
      'Não enchas as células livres sem necessidade: são a tua margem de manobra.',
      'Uma coluna vazia vale mais do que uma célula livre.',
    ],
    faq: [
      ['Todos os jogos têm solução?', 'Quase todos: dos 32 000 jogos clássicos, só um (o #11982) não tem solução conhecida.'],
      ['Posso repetir o mesmo jogo?', 'Sim, com o botão Recomeçar. Cada jogo tem um número e é sempre igual.'],
      ['Preciso de conta?', 'Não. Com conta grátis, as vitórias contam para as medalhas e para o top.'],
    ],
  },
  desenho: {
    intro:
      'O Desenha e Adivinha é o clássico jogo de desenhar e adivinhar, para jogar com amigos numa chamada de Discord: à vez, cada jogador escolhe uma palavra e desenha-a, e os outros escrevem palpites. Quanto mais depressa acertas, mais pontos ganhas. Sem conta, dá para jogar num só ecrã, a partilhar o ecrã na chamada.',
    rules: [
      'Em cada ronda, todos desenham uma vez. Quem desenha escolhe uma de três palavras: fácil, média ou difícil.',
      'Os outros escrevem palpites na conversa. Os acentos e as maiúsculas não contam.',
      'Quem acerta ganha mais pontos quanto mais cedo acertar, e o primeiro ganha um bónus. Quem desenha ganha pontos por cada pessoa que acerta.',
      'A meio do tempo aparece uma letra de ajuda, e outra perto do fim.',
      'A vez acaba quando todos acertam ou quando o tempo acaba. Ganha quem tiver mais pontos no fim das rondas.',
    ],
    tips: [
      'Começa pelo mais importante: a forma geral primeiro, os pormenores depois.',
      'Não vale escrever letras ou números no desenho!',
      'Se o palpite estiver quase certo, o jogo avisa-te só a ti.',
    ],
    faq: [
      ['Preciso de conta para jogar?', 'Para criar uma sala online, sim (é grátis). Sem conta podes jogar Num só ecrã, a partilhar o ecrã na chamada.'],
      ['Quantas pessoas podem jogar?', 'De 2 a 10 na mesma sala.'],
      ['Dá para jogar no telemóvel?', 'Sim, desenha-se com o dedo.'],
      ['Quantas rondas tem uma partida?', 'Duas ou três, à escolha de quem cria a sala. Em cada ronda todos desenham uma vez.'],
      ['Quanto tempo há para desenhar?', '60, 80 ou 100 segundos, à escolha de quem cria a sala.'],
      ['Como se ganham pontos?', 'Quem acerta ganha entre 50 e 300 pontos, mais quanto mais cedo acertar, e o primeiro ganha mais 50. Quem desenha ganha 40 por cada pessoa que acerta.'],
    ],
  },
  bombapalavras: {
    intro:
      'A Bomba de Palavras é um jogo de palavras rápido: aparece uma sílaba e quem tem a bomba tem de escrever uma palavra que a contenha antes que rebente. Quem ficar com a bomba quando ela explode perde uma vida. Joga contra bots, sem conta, ou com amigos numa chamada de Discord.',
    rules: [
      'No centro aparece uma sílaba (por exemplo «CA»). Quem tem a bomba escreve uma palavra que a tenha: casa, macaco, faca…',
      'A palavra tem de existir, ter pelo menos 3 letras e não pode ter sido usada antes no mesmo jogo. Os acentos não contam.',
      'Se acertares, a bomba passa ao seguinte, com uma sílaba nova.',
      'Não há relógio à vista: a bomba rebenta quando calhar, e quem a tiver perde uma vida.',
      'Usa todas as letras do alfabeto ao longo do jogo para ganhares uma vida extra.',
      'Ganha quem ficar por último.',
    ],
    tips: [
      'Não procures a palavra perfeita: uma palavra curta e certa vale mais do que uma longa.',
      'Palavras com letras raras (X, Z, J) ajudam a completar o alfabeto.',
      'Os plurais e os verbos contam: casa, casas, casar…',
    ],
    faq: [
      ['Preciso de conta para jogar?', 'Não para jogar contra os bots. Para jogar online com amigos precisas de uma conta grátis.'],
      ['Que palavras são aceites?', 'As palavras de um dicionário de português com mais de 140 mil palavras, incluindo plurais e formas verbais.'],
      ['Quantas pessoas podem jogar?', 'Até 8 na mesma sala, e os lugares vazios podem ser bots.'],
    ],
  },
  impostor: {
    intro:
      'O Impostor é um jogo de dedução social para 4 a 10 jogadores, ideal para jogar com amigos numa chamada de Discord. Estão todos numa nave: a maioria são tripulantes que fazem tarefas, mas 1 ou 2 são impostores que os eliminam às escondidas. Quando aparece um corpo, há reunião: falam, desconfiam uns dos outros e votam em quem expulsar. Também dá para jogar sozinho contra bots, sem conta.',
    rules: [
      'No início cada um fica a saber o seu papel: tripulante ou impostor. Com 8 ou mais jogadores há 2 impostores.',
      'Os tripulantes andam pela nave e fazem as suas tarefas (pequenos desafios nos ícones amarelos). Se a barra de tarefas da tripulação encher, a tripulação ganha.',
      'Os impostores fingem que fazem tarefas e podem eliminar quem estiver perto, com um tempo de espera entre cada vez.',
      'Quem encontra um corpo pode reportar. Cada jogador também pode carregar uma vez no botão de emergência do Refeitório.',
      'Na reunião todos falam e votam. Quem tiver mais votos é expulso; em caso de empate ninguém sai.',
      'A tripulação ganha se expulsar todos os impostores. Os impostores ganham quando forem tantos como os tripulantes vivos.',
      'Quem morre fica como fantasma: os tripulantes fantasmas ainda podem fazer tarefas.',
    ],
    tips: [
      'Os tripulantes veem pouco à volta: andar em grupo protege, mas é mais lento a fazer as tarefas.',
      'Repara em quem diz que fez uma tarefa mas a barra não mexeu.',
      'Como impostor, não mates à frente de ninguém e aparece nas reuniões com uma história.',
    ],
    faq: [
      ['Preciso de conta para jogar O Impostor?', 'Não para jogar contra os bots. Para criar uma sala com os teus amigos precisas de uma conta grátis.'],
      ['Quantas pessoas podem jogar?', 'De 4 a 10. Se forem menos, completa a sala com bots.'],
      ['Como falamos nas reuniões?', 'O jogo foi pensado para jogar numa chamada (Discord, WhatsApp, etc.): falam lá e votam aqui.'],
      ['Quantos impostores há?', 'Um, ou dois a partir de 8 jogadores.'],
      ['Quantas tarefas tem cada tripulante?', 'Cinco, espalhadas pelas salas da nave. A barra de tarefas mostra o progresso de toda a tripulação.'],
      ['Dá para mudar o tempo de espera do impostor?', 'Sim. Quem cria a sala escolhe entre 10 e 30 segundos entre eliminações, e a duração das reuniões.'],
    ],
  },
  domino: {
    intro:
      'O Dominó é o jogo de pedras que toda a gente conhece, das mesas de café às férias em família. Aqui jogas Dominó online grátis com as 28 pedras do duplo seis: a 2 ou 3 jogadores com monte para comprar, ou a 4 em equipas de dois. Contra bots (sem conta) ou numa mesa com os teus amigos.',
    rules: [
      'Cada jogador recebe 7 pedras. A 2 ou 3 jogadores, as que sobram ficam no monte; a 4 joga-se em equipas e não há monte.',
      'Na primeira mão começa quem tem o duplo mais alto. Nas seguintes começa quem ganhou a mão anterior.',
      'Na tua vez encostas uma pedra a uma das pontas da corrente: o número tem de ser igual.',
      'Se nenhuma pedra encaixar, compras do monte até poderes jogar. Sem monte, passas a vez.',
      'A mão acaba quando alguém fica sem pedras (dominó) ou quando ninguém consegue jogar (jogo fechado). No jogo fechado ganha quem tiver menos pontos na mão.',
      'Quem ganha a mão soma os pontos das pedras que ficaram aos adversários. Ganha a partida quem chegar primeiro a 100 pontos.',
    ],
    tips: [
      'Livra-te cedo das pedras pesadas (como o 6-6 ou o 6-5): se o jogo fechar, contam contra ti.',
      'Tenta deixar nas pontas números de que tens mais pedras.',
      'Repara nos números que os adversários não conseguiram jogar: é sinal de que não os têm.',
    ],
    faq: [
      ['Preciso de conta para jogar Dominó?', 'Não para jogar contra os bots. Para jogar online com amigos, ganhar medalhas e aparecer no top precisas de uma conta grátis.'],
      ['Posso jogar a 4 em equipas?', 'Sim. Na mesa de 4 jogas com um parceiro contra outra equipa; os lugares que faltarem ficam com bots.'],
      ['O que é o jogo fechado?', 'É quando nenhum jogador consegue encaixar uma pedra. A mão acaba e ganha quem tiver menos pontos nas pedras que lhe ficaram.'],
      ['Quantas pedras tem o monte?', 'A dois ficam 14 pedras no monte e a três ficam 7. A quatro não há monte: todas as pedras são dadas.'],
      ['E se o jogo fechar empatado?', 'Se os dois lados tiverem as mesmas pintas na mão, ninguém marca pontos nessa mão.'],
      ['Quantos pontos é preciso fazer?', 'Ganha a partida quem chegar primeiro aos 100 pontos.'],
    ],
  },
  bisca: {
    intro:
      'A Bisca é um dos jogos de cartas mais tradicionais de Portugal, jogada há gerações em cafés e reuniões de família. Aqui jogas a Bisca de 3 online e grátis: um contra um ou dois contra dois, contra bots (sem precisar de conta) ou numa mesa com os teus amigos.',
    rules: [
      'Usa-se o baralho de 40 cartas (sem os 8, 9 e 10). Cada jogador recebe 3 cartas e o resto fica no monte.',
      'A carta virada por baixo do monte é o trunfo. É a última carta a ser comprada.',
      'Depois de cada vaza, quem a ganhou compra uma carta do monte primeiro e depois os outros, para todos ficarem outra vez com 3.',
      'Enquanto houver cartas no monte podes jogar qualquer carta. Quando o monte acaba, passa a ser obrigatório assistir ao naipe que saiu.',
      'Ganha a vaza o trunfo mais alto ou, sem trunfos, a carta mais alta do naipe que saiu. A ordem é Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2.',
      'Quem tiver o 2 de trunfo pode trocá-lo pela carta de trunfo virada, enquanto houver monte.',
      'Pontos: Ás 11, 7 10, Rei 4, Valete 3, Dama 2 (120 por mão). Mais de 60 vale 1 jogo, 91 ou mais 2 (capote) e 120 vale 4 (bandeira). Ganha quem chegar primeiro a 4 jogos.',
    ],
    tips: [
      'Não gastes trunfos em vazas sem pontos: guarda-os para apanhar Ases e Setes.',
      'Lembra-te das cartas que já saíram, sobretudo no fim, quando o monte acaba e é preciso assistir.',
      'Se tiveres o 2 de trunfo e a carta virada for alta (Ás ou 7), troca-a logo.',
    ],
    faq: [
      ['Preciso de conta para jogar Bisca?', 'Não para jogar contra os bots. Para jogar online com amigos, ganhar medalhas e aparecer no top precisas de uma conta grátis.'],
      ['Qual é a diferença entre a Bisca e a Sueca?', 'Na Bisca cada um tem só 3 cartas e vai comprando do monte, e enquanto há monte não é preciso assistir. Na Sueca dão-se as 10 cartas logo e é sempre obrigatório assistir.'],
      ['Posso jogar a dois?', 'Sim: um contra um, contra um bot ou contra um amigo. Também dá para 2 contra 2.'],
      ['Quem fica com a carta de trunfo virada?', 'É a última carta do monte a ser comprada. Num jogo a dois, fica com ela quem perde a última vaza em que ainda há monte.'],
      ['Até quando posso trocar o 2 de trunfo?', 'Enquanto o monte tiver pelo menos duas cartas. Depois disso, a carta virada já não pode ser trocada.'],
      ['O que acontece se a mão acabar 60 a 60?', 'É empate: ninguém ganha jogos e passa-se à mão seguinte.'],
    ],
  },
  sueca: {
    intro:
      'A Sueca é o jogo de cartas mais jogado em Portugal, nos cafés, nas férias e nas festas de família. Joga-se a 4, em duas equipas de 2: o teu parceiro senta-se à tua frente. Aqui podes jogar Sueca online grátis contra bots (sem precisar de conta) ou criar uma mesa e convidar os teus amigos; os lugares que faltarem ficam com bots.',
    rules: [
      'Usa-se um baralho de 40 cartas (sem os 8, 9 e 10) e cada jogador recebe 10 cartas.',
      'A última carta de quem baralha fica virada para cima: é o trunfo dessa mão.',
      'Quem está a seguir a quem baralhou começa. Se tiveres cartas do naipe que saiu, és obrigado a assistir; se não tiveres, podes cortar com trunfo ou largar outra carta.',
      'Ganha a vaza o trunfo mais alto; se ninguém jogou trunfo, ganha a carta mais alta do naipe que saiu. A ordem é Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2.',
      'No fim contam-se os pontos das vazas de cada equipa: Ás 11, 7 10, Rei 4, Valete 3 e Dama 2 (120 pontos no total).',
      'Mais de 60 pontos vale 1 jogo, 91 ou mais vale 2 (capote) e fazer as 120 vale 4 (bandeira). Ganha a primeira equipa a chegar aos 4 jogos.',
    ],
    tips: [
      'Quando o teu parceiro já está a ganhar a vaza, carrega pontos: joga o Ás ou o 7 desse naipe.',
      'Não gastes trunfos em vazas sem pontos; guarda-os para cortar Ases e Setes.',
      'Conta os trunfos que já saíram: assim sabes quando o teu Ás ou 7 de trunfo já é a carta mais alta.',
    ],
    faq: [
      ['Preciso de conta para jogar Sueca?', 'Não para jogar contra os bots. Para criar uma mesa online com amigos, ganhar medalhas e aparecer no top precisas de uma conta grátis.'],
      ['Posso jogar Sueca com só 2 ou 3 amigos?', 'Sim. Os lugares que faltarem ficam com bots, e com 2 pessoas podem escolher jogar na mesma equipa ou um contra o outro.'],
      ['O que é a renúncia?', 'É não assistir ao naipe quando se tem cartas dele. Aqui não acontece: o jogo só te deixa jogar cartas permitidas.'],
      ['O que é um capote e uma bandeira?', 'Capote é fazer 91 ou mais pontos numa mão (vale 2 jogos). Bandeira é fazer os 120 pontos todos (vale 4 jogos e ganha logo a partida).'],
      ['Quantos trunfos há em cada mão?', 'Dez: todas as cartas do naipe da carta virada. Contá-los ajuda a saber quando o teu trunfo já é o mais alto.'],
      ['O que acontece se a mão acabar 60 a 60?', 'É empate: nenhuma equipa ganha jogos e passa-se à mão seguinte.'],
      ['Quem baralha a seguir?', 'O jogador a seguir a quem baralhou na mão anterior.'],
    ],
  },
  poker: {
    intro:
      "O Poker Texas Hold'em é a variante de poker mais jogada no mundo. Aqui jogas em formato torneio: todos começam com as mesmas fichas (a fingir), as blinds vão subindo e ganha quem ficar com todas as fichas. Joga contra bots ou monta uma mesa com até 6 amigos.",
    rules: [
      'Cada jogador recebe 2 cartas fechadas. Na mesa aparecem 5 cartas comunitárias: 3 no flop, 1 no turn e 1 no river.',
      'Há uma ronda de apostas antes do flop e depois de cada fase. Podes desistir, passar (sem aposta), pagar ou aumentar.',
      'Os dois jogadores à esquerda do dealer põem as blinds (apostas obrigatórias). Sobem de 6 em 6 mãos.',
      'No fim, ganha a melhor mão de 5 cartas entre as tuas 2 e as 5 da mesa. Se todos os outros desistirem, ganhas sem mostrar.',
      'Quem faz all-in só pode ganhar o que conseguiu cobrir; o resto vai para potes laterais.',
    ],
    tips: ['Joga poucas mãos antes do flop, mas joga-as com força.', 'A posição conta: agir depois dos outros dá-te mais informação.', 'Quando as blinds sobem, as fichas valem menos: não esperes demasiado.'],
    faq: [
      ['Qual é a ordem das mãos?', 'Da mais forte para a mais fraca: sequência de cor, póquer, full house, cor, sequência, trio, dois pares, par e carta alta.'],
      ['É a dinheiro?', 'Não, as fichas são a fingir.'],
    ],
  },
  blackjack: {
    intro:
      'O Blackjack (ou 21) é o jogo de cartas de casino mais conhecido: tenta fazer uma mão mais perto de 21 do que a banca, sem passar. Joga numa mesa com bots ou senta-te com até 5 amigos. As fichas são a fingir e ficam guardadas na tua conta: o que ganhas ou perdes conta para a próxima vez.',
    rules: [
      'As cartas de 2 a 10 valem o número, as figuras valem 10 e o Ás vale 11 ou 1 (o que der mais jeito).',
      'Aposta antes de cada mão. Recebes 2 cartas e a banca mostra só uma das dela.',
      'Pedir dá-te mais uma carta; Ficar passa a vez. Se passares de 21, rebentas e perdes a aposta.',
      'Dobrar duplica a aposta e recebes só mais uma carta. Com duas cartas iguais podes Dividir em duas mãos.',
      'A banca pede cartas até ter 17 ou mais. Ganhar paga 1 para 1 e o Blackjack (Ás + carta de 10) paga 3 para 2.',
    ],
    tips: ['Com 17 ou mais costuma ser melhor ficar.', 'Se a banca mostra 2 a 6, ela rebenta mais vezes: fica com mãos mais baixas.', 'Divide sempre ases e oitos; nunca dividas dez.'],
    faq: [
      ['É a dinheiro?', 'Não. As fichas são a fingir e, se ficares sem nenhuma, recomeças com 1000.'],
      ['As minhas fichas ficam guardadas?', 'Sim. O teu saldo fica na tua conta e passa de uma partida para a outra, sozinho ou na mesa com amigos.'],
      ['Quantos podem jogar na mesa?', 'Até 5 pessoas, cada uma contra a banca.'],
    ],
  },
  bombas: {
    intro:
      'O Bombas & Companhia é um jogo de arena para até 4 jogadores: anda pelo labirinto, põe bombas para rebentar as caixas de madeira, apanha os prémios escondidos e elimina os adversários antes que te apanhem a ti. Joga contra bots ou cria uma sala e convida os teus amigos.',
    rules: [
      'Anda com as setas ou WASD e põe uma bomba com Espaço. No telemóvel usa o comando e o botão 💣 no ecrã.',
      'Cada bomba explode passado pouco mais de 2 segundos, em cruz. A explosão para nas paredes de pedra e parte a primeira caixa que encontrar.',
      'Quem for apanhado pela explosão (incluindo quem pôs a bomba) sai da ronda. Uma explosão faz rebentar as bombas que apanhar.',
      'Algumas caixas escondem prémios: 💣 mais uma bomba de cada vez, 🔥 explosões mais compridas e 👟 mais velocidade.',
      'Ganha a ronda o último que ficar na arena. Na morte súbita (ao fim de 1 minuto contra bots e de 2 minutos online) caem blocos de pedra em espiral e a arena vai fechando.',
    ],
    tips: [
      'Antes de pores uma bomba, vê para onde vais fugir: os corredores sem saída são armadilhas.',
      'Junta prémios de alcance com cuidado: as explosões compridas também te apanham a ti.',
      'Usa as bombas para fechar o caminho aos adversários.',
    ],
    faq: [
      ['Posso jogar sozinho?', 'Sim, no modo vs Bots jogas contra 1 a 3 bots. Numa sala online o anfitrião também pode juntar bots.'],
      ['Quantos jogadores dá?', 'Até 4 na mesma arena, entre pessoas e bots.'],
    ],
  },
  snake: {
    intro:
      'O Snake é o clássico jogo da cobra dos telemóveis antigos: guia a cobra até à comida, cresce e tenta não bater em ti própria. Joga diretamente no browser, no PC ou no telemóvel, e bate o teu recorde.',
    rules: [
      'Usa as setas ou WASD no PC. No telemóvel desliza o dedo no tabuleiro ou usa os botões.',
      'A cobra começa com 3 de tamanho e cada peça de comida fá-la crescer 1.',
      'O recorde é o maior tamanho a que a tua cobra chegou. O top 3 mostra as maiores cobras de quem tem conta.',
      'A cobra fica mais rápida à medida que come.',
      'Com paredes: perdes se bateres na borda. Sem paredes: sais de um lado e entras pelo outro.',
      'Perdes se bateres no teu próprio corpo. Carrega em Espaço para pausa.',
    ],
    tips: ['Anda junto às paredes para deixar o meio livre.', 'Planeia o caminho para não ficares fechado dentro do teu próprio corpo.'],
    faq: [['O recorde fica guardado?', 'Sim. O teu melhor fica no browser, separado para cada modo; com conta, a tua maior cobra conta para o top 3 do site.']],
  },
  memoria: {
    intro:
      'O jogo da Memória é o clássico de virar cartas e encontrar os pares. Treina a memória sozinho contra o relógio, em quatro tamanhos, ou joga à vez com até 6 amigos online.',
    rules: [
      'Vira duas cartas de cada vez.',
      'Se forem iguais ficam viradas; se não, voltam a esconder-se.',
      'No modo solo tenta acabar com o menor número de jogadas e no menor tempo.',
      'No multiplayer jogam à vez: quem acerta num par joga outra vez e ganha quem tiver mais pares.',
    ],
    tips: ['Vira primeiro as cartas que ainda não viste.', 'Divide o tabuleiro em zonas para te lembrares melhor de onde está cada carta.'],
    faq: [['Que tamanhos há?', 'Fácil (6 pares), Normal (8), Difícil (12) e Enorme (18).']],
  },
  noventa: {
    intro:
      'O 99 é um jogo de cartas de nervos: cada carta jogada soma ao total da mesa e ninguém pode passar dos 99. Quem não conseguir jogar perde uma vida. Joga contra até 5 bots ou com até 8 amigos online.',
    rules: [
      'Cada jogador tem 3 cartas e 3 vidas. Depois de jogares, compras outra carta.',
      'As cartas de 2 a 8 somam o seu valor; o J e a Q somam 10.',
      'O Ás vale 1 ou 11, o 10 tira ou soma 10, o 9 vale 0 e o 4 vale 0 e inverte o sentido.',
      'O K põe o total logo em 99.',
      'Se na tua vez nenhuma carta der para jogar sem passar dos 99, perdes uma vida e começa uma mão nova.',
      'Ganha o último jogador com vidas.',
    ],
    tips: [
      'Guarda o K, o 9, o 4 e o 10 para quando o total estiver perto de 99.',
      'Com o total baixo, joga as cartas altas para pôr pressão nos outros.',
    ],
    faq: [['É o mesmo 99 do Board Game Arena?', 'É inspirado no 99 clássico de somar cartas, com as cartas especiais mais conhecidas.']],
  },
  verdades: {
    intro:
      'Duas Verdades e Uma Mentira é o jogo perfeito para conhecer melhor os amigos: cada um escreve três frases sobre si, duas verdadeiras e uma falsa, e os outros tentam descobrir a mentira.',
    rules: [
      'Todos escrevem três frases sobre si e marcam qual é a mentira.',
      'Depois, à vez, as frases de cada jogador aparecem baralhadas e os outros votam na mentira.',
      'Acertar na mentira dá 100 pontos.',
      'O autor ganha 50 pontos por cada pessoa que enganar.',
      'Ganha quem tiver mais pontos no fim.',
    ],
    tips: ['As melhores mentiras são detalhes pequenos e credíveis.', 'Usa verdades surpreendentes: parecem mentira.'],
    faq: [['Quantos jogadores?', 'De 2 a 10, mas fica mais divertido a partir de 4.']],
  },
  frase: {
    intro:
      'O Continua a Frase é um jogo de festa: aparece o início de uma frase e todos têm o mesmo tempo para escrever a continuação mais engraçada. Depois votam na melhor.',
    rules: [
      'O anfitrião escolhe o número de rondas e o tempo para escrever, de 30 a 90 segundos.',
      'Em cada ronda aparece o início de uma frase. Escreve o final e carrega em Pronto.',
      'Na votação as frases aparecem sem nome e escolhes a melhor; não podes votar na tua.',
      'Cada voto vale 100 pontos e a frase mais votada da ronda ganha mais 50.',
    ],
    tips: ['Respostas inesperadas ganham mais do que as óbvias.', 'Termina sempre antes do tempo: a frase que não for enviada não entra na votação.'],
    faq: [['Preciso de conta?', 'Sim, uma conta grátis. Depois é só entrar na sala com o código ou o link.']],
  },
  emojis: {
    intro:
      'No Emoji Battle tens de descobrir o filme, a série, o jogo ou a personagem escondidos numa sequência de emojis. Há mais de 140 enigmas e podes responder em português ou em inglês. Joga sozinho ou contra amigos.',
    rules: [
      'Em cada enigma aparecem os emojis e a categoria (filme, série, jogo ou personagem).',
      'Escreve o nome em português de Portugal ou em inglês. Pequenas gralhas contam.',
      'A meio do tempo aparece uma pista com a primeira letra de cada palavra.',
      'Quanto mais depressa acertares, mais pontos ganhas (até 150), e o primeiro a acertar leva mais 25.',
      'No modo solo são 10 enigmas de 30 segundos.',
    ],
    tips: ['Pensa nos títulos portugueses e nos originais: os dois são aceites.', 'Se disser "Quase!", estás a uma ou duas letras.'],
    faq: [['Posso escolher o tema?', 'Sim: filmes, séries, jogos, personagens ou tudo misturado.']],
  },
  colonos: {
    intro:
      'Colonos é um jogo de estratégia e negociação: coloniza uma ilha, junta recursos, constrói estradas, aldeias e cidades e troca com os outros jogadores até chegares aos 10 pontos.',
    rules: [
      'No início cada jogador coloca 2 aldeias e 2 estradas; a segunda aldeia dá logo recursos.',
      'Na tua vez lança os dados: cada terreno com esse número dá recursos às aldeias (1) e cidades (2) à volta.',
      'Com 7 o ladrão move-se: quem tem mais de 7 cartas descarta metade e tu roubas uma carta a alguém.',
      'Estrada: madeira e tijolo. Aldeia: madeira, tijolo, lã e trigo. Cidade: 2 trigo e 3 minério. Carta de desenvolvimento: lã, trigo e minério.',
      'Troca 4 cartas iguais por 1 com o banco, ou melhor ainda com os portos (3:1 e 2:1), ou negoceia com os outros jogadores.',
      'Aldeia vale 1 ponto, cidade 2, estrada mais longa (5+) 2 e maior exército (3+ cavaleiros) 2. Ganha quem chegar aos 10.',
    ],
    tips: ['Escolhe cruzamentos com números variados e recursos diferentes.', 'Os números 6 e 8 saem mais vezes.'],
    faq: [['Quantos jogadores?', 'De 2 a 4 online, ou sozinho contra 1 a 3 bots.']],
  },
}
