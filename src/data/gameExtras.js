// Texto extra de cada jogo, visível por baixo do jogo: estratégia (para quem
// já sabe as regras e quer jogar melhor) e curiosidades ("Sabias que…").
export const GAME_EXTRAS = {
  palavras: {
    strategy: [
      'Usa as duas primeiras tentativas para recolher informação, não para acertar: escolhe palavras com cinco letras diferentes, várias vogais e consoantes frequentes em português (R, S, T, N, L). Palavras como AREIA, AUREO ou SERAO descobrem logo quase todas as vogais.',
      'A partir da terceira tentativa, pensa nas terminações típicas do português (-AR, -ADO, -OSO, -EIA, -ADA). Quando restam várias palavras parecidas, gasta uma tentativa numa palavra que teste as letras que as distinguem.',
    ],
    trivia: [
      'O formato de adivinhar uma palavra de cinco letras em seis tentativas tornou-se viral em 2021 e espalhou-se por dezenas de línguas.',
      'Em português, como os acentos não contam, palavras como "serão" e "serao" são a mesma tentativa, o que torna a lista de palavras diferente da de outras línguas.',
    ],
  },
  fiada: {
    strategy: [
      'No início, põe números baixos nos cantos de cima e à esquerda e números altos em baixo e à direita, deixando "espaço" entre eles. Um tabuleiro com saltos grandes entre números vizinhos aceita muito mais cartas.',
      'Troca cartas sempre que melhorares o espaçamento: substituir um 9 apertado entre um 8 e um 10 por um número que abra caminho noutra linha costuma compensar.',
    ],
  },
  quatro: {
    strategy: [
      'A coluna do meio é a mais valiosa: faz parte de mais linhas possíveis do que qualquer outra. Começa por aí e tenta ocupá-la ao longo do jogo.',
      'Mais do que fazer uma linha de três, tenta criar duas ameaças ao mesmo tempo. O adversário só consegue tapar uma. Repara também nas casas que ficam por baixo de uma ameaça tua: o adversário vai evitar jogar lá.',
    ],
    trivia: [
      'O 4 em Linha está "resolvido" desde 1988: com jogo perfeito, quem começa ganha sempre, desde que comece na coluna do meio.',
      'O tabuleiro clássico tem 7 colunas e 6 linhas, o que dá mais de 4 biliões de posições possíveis.',
    ],
  },
  galo: {
    strategy: [
      'O centro é a melhor primeira jogada, seguido dos cantos. As casas do meio dos lados são as mais fracas para começar.',
      'Para ganhar a um adversário distraído, procura um "garfo": uma jogada que cria duas linhas de dois ao mesmo tempo. Para não perderes, tapa sempre a linha de dois do adversário antes de pensares no teu ataque.',
    ],
    trivia: [
      'Se os dois jogadores jogarem sem erros, o Jogo do Galo acaba sempre empatado.',
      'Há apenas 255 168 partidas possíveis de Jogo do Galo, por isso foi um dos primeiros jogos a ser programado em computadores, nos anos 50.',
    ],
  },
  xadrez: {
    strategy: [
      'Nas primeiras jogadas, segue três princípios: controla o centro com os peões, desenvolve os cavalos e os bispos e faz o roque. Evita tirar a dama cedo e mover a mesma peça várias vezes.',
      'Antes de cada jogada pergunta-te o que o adversário ameaça. A maioria das partidas entre principiantes decide-se por uma peça deixada sem defesa, não por grandes planos. Temos um guia completo de xadrez para principiantes na secção de guias.',
    ],
    trivia: [
      'O xadrez nasceu na Índia por volta do século VI, num jogo chamado chaturanga, e chegou à Europa através da Pérsia e do mundo árabe.',
      'Em 1997, o computador Deep Blue, da IBM, venceu o campeão do mundo Garry Kasparov num encontro de seis partidas.',
    ],
  },
  memes: {
    strategy: [
      'As legendas que ganham costumam ser curtas e ligadas a algo que o grupo conhece: uma piada interna, um momento da chamada ou um amigo em comum. Uma legenda de três palavras bem escolhidas vale mais do que uma frase longa.',
      'Pensa na imagem do ponto de vista da personagem: o que estaria ela a pensar? Esse truque dá quase sempre uma legenda melhor do que descrever o que se vê.',
    ],
    trivia: [
      'A palavra "meme" foi criada pelo biólogo Richard Dawkins em 1976, no livro "O Gene Egoísta", para falar de ideias que se espalham de pessoa para pessoa.',
    ],
  },
  naval: {
    strategy: [
      'Dispara em padrão de xadrez (casa sim, casa não): como o barco mais pequeno ocupa duas casas, nunca te escapa. Quando acertares, procura à volta até descobrires a direção do barco.',
      'Ao esconder os teus barcos, evita encostá-los todos uns aos outros e não os ponhas sempre nas bordas: os jogadores experientes procuram primeiro aí.',
    ],
    trivia: [
      'A Batalha Naval começou como um jogo de papel e lápis, jogado em folhas quadriculadas muito antes de existir em tabuleiro ou em computador.',
    ],
  },
  stop: {
    strategy: [
      'Respostas únicas valem mais. Em vez da primeira palavra que te vem à cabeça (que provavelmente é a dos outros), escolhe a segunda ou a terceira. Para "animal com P", "panda" vale mais do que "pato" se todos escreverem "pato".',
      'Começa pelas categorias em que és mais rápido e deixa as difíceis para o fim. Se ficares preso numa, salta-a: uma casa vazia é melhor do que perder a ronda inteira.',
    ],
    trivia: [
      'No Brasil, o mesmo jogo chama-se Adedonha ou Adedanha, e há quem lhe chame simplesmente "jogo das categorias".',
      'As letras K, W e Y quase nunca saem nas versões portuguesas, porque há muito poucas palavras começadas por elas.',
    ],
  },
  cartas: {
    strategy: [
      'Guarda as cartas de mudar de cor e os +4 para quando precisares mesmo: são a tua saída quando não tens nada que sirva. Livra-te primeiro das cartas com números altos e das cores de que tens mais cartas.',
      'Repara em quem tem poucas cartas. Se o jogador a seguir a ti está quase a acabar, um Saltar, um +2 ou uma mudança para uma cor que ele não tem pode salvar a ronda. E lembra-te que podes jogar várias cartas iguais de uma vez.',
    ],
    trivia: [
      'Os jogos de cartas de combinar cor e número tornaram-se populares nos anos 70 e são hoje dos jogos de cartas mais vendidos no mundo.',
    ],
  },
  cegas: {
    strategy: [
      'Pensa em cada coisa em relação ao tema todo e não só às que já viste: se a primeira é boa mas não excelente, um 2.º ou 3.º lugar deixa espaço para o que aí vem.',
      'Com duas coisas por aparecer e só lugares extremos livres, decide pelo que tens à frente: arriscar tudo no último lugar costuma dar rankings engraçados.',
    ],
    trivia: [
      'O "blind ranking" tornou-se um dos formatos de jogo mais populares nas redes sociais: alguém revela as coisas uma a uma e quem joga tem de as ordenar sem voltar atrás.',
    ],
  },
  emojidia: {
    strategy: [
      'Lê os emojis como uma frase: muitas vezes cada um representa uma palavra do título, pela ordem. Outras vezes resumem a história. Se não encaixar de uma forma, tenta a outra.',
      'Se não chegas ao título em português, tenta o original em inglês: o desafio aceita os dois, e às vezes o título original é mais fácil de "desenhar" em emojis.',
    ],
    trivia: [
      'Os primeiros emojis foram criados em 1999 no Japão por Shigetaka Kurita, para telemóveis. A palavra vem do japonês "e" (imagem) e "moji" (carácter).',
    ],
  },
  spider: {
    strategy: [
      'Antes de pedir cartas novas ao monte, esvazia uma coluna se puderes: uma coluna vazia é a coisa mais valiosa no Spider, porque te deixa reorganizar sequências.',
      'Dá prioridade a destapar cartas viradas para baixo. Ao mover sequências, prefere juntar cartas do mesmo naipe, porque só as sequências completas de um naipe saem do tabuleiro.',
    ],
    trivia: [
      'O Spider ficou famoso por vir incluído no Windows a partir do final dos anos 90, ao lado do Solitário e do FreeCell.',
      'Com 4 naipes, nem todas as distribuições do Spider têm solução, mesmo para o melhor jogador.',
    ],
  },
  freecell: {
    strategy: [
      'Usa as células livres com cuidado: cada célula ocupada reduz o número de cartas que podes mover de uma vez. O objetivo é tê-las vazias o mais possível.',
      'Antes de começar, procura onde estão os Ases e os 2. Planeia as primeiras jogadas para os libertar, e tenta esvaziar uma coluna inteira cedo: vale mais do que uma célula livre.',
    ],
    trivia: [
      'Quase todas as distribuições do FreeCell têm solução. Das primeiras 32 000 distribuições numeradas da versão clássica, só a n.º 11982 é impossível.',
    ],
  },
  desenho: {
    strategy: [
      'Quando desenhas, começa pela forma geral e pelo contexto, não pelos pormenores. Um traço de chão e uma bola por cima dizem "futebol" mais depressa do que um jogador desenhado com cuidado.',
      'Quando adivinhas, escreve tudo o que te vier à cabeça, mesmo palavras parecidas: cada tentativa ajuda quem desenha a perceber se está no caminho certo.',
    ],
    trivia: [
      'Os jogos de desenhar para os outros adivinharem tornaram-se um clássico de tabuleiro nos anos 80 e passaram depois para a televisão e para a internet.',
    ],
  },
  bombapalavras: {
    strategy: [
      'Prepara uma lista mental de palavras "curinga" para as sílabas mais comuns em português (como "ção", "men", "ar", "ta"). Quando a pressão aperta, é muito mais fácil ir buscar uma palavra já pensada.',
      'Palavras curtas escrevem-se mais depressa: não precisas de impressionar ninguém, precisas de despachar a bomba.',
    ],
    trivia: [
      'Uma das palavras mais longas da língua portuguesa é "pneumoultramicroscopicossilicovulcanoconiótico", com 46 letras: é o nome de uma doença dos pulmões causada pela cinza vulcânica.',
    ],
  },
  impostor: {
    strategy: [
      'Como tripulante, a melhor arma é a informação: memoriza onde viste cada jogador e quando. Nas reuniões, diz primeiro factos (onde estavas, quem viste) e só depois desconfianças. Na dúvida, salta o voto: expulsar um inocente ajuda o impostor.',
      'Como impostor, finge tarefas o tempo que elas demoram, nunca elimines à frente de ninguém e usa as condutas só quando ninguém está a ver. Nas reuniões, concordar com uma suspeita que já existe é mais seguro do que acusar alguém do nada.',
    ],
    trivia: [
      'Os jogos de dedução social nasceram em 1986, com o jogo "Máfia", criado por Dimitry Davidoff na Universidade de Moscovo. Mais tarde ficou conhecido também como "Lobisomem".',
    ],
  },
  domino: {
    strategy: [
      'Conta as pedras de cada número: há sete pedras com cada número (contando o duplo). Se já saíram seis com o 4, sabes que só falta uma, e podes fechar o jogo nesse número.',
      'Tenta deixar nas pontas números de que tens várias pedras e de que os adversários não têm. Quando um adversário passa a vez, aponta os números que estavam nas pontas: ele não os tem.',
    ],
    trivia: [
      'O dominó tem origem na China e chegou à Europa no século XVIII, através de Itália.',
      'Um jogo de duplo seis tem 28 pedras: todas as combinações possíveis dos números de 0 a 6.',
    ],
  },
  bisca: {
    strategy: [
      'Enquanto há monte, não és obrigado a assistir: aproveita para jogar cartas sem pontos nas vazas que não queres ganhar. Não jogues um Ás ou um 7 de outro naipe enquanto houver muitos trunfos por sair, porque o adversário pode cortá-lo.',
      'Ganhar uma vaza também significa comprar primeiro. Perto do fim do monte, quando a carta de trunfo virada é alta, pode valer a pena ganhar uma vaza sem pontos só para a ficares com ela.',
    ],
    trivia: [
      'Em muitas zonas do país chama-se "bisca" (ou "manilha") ao 7, a segunda carta mais forte do jogo, que vale 10 pontos.',
      'A Bisca é parente da Briscola italiana e de outros jogos de vazas com trunfo jogados no sul da Europa há séculos.',
    ],
  },
  sueca: {
    strategy: [
      'Quando é o adversário a ganhar a vaza e não a consegues apanhar, joga a carta mais baixa que puderes: um 2 ou um 3 não dá pontos a ninguém. Se tens muitos trunfos, puxa-os cedo para tirar os trunfos aos adversários e deixar os teus Ases a salvo.',
      'Repara no naipe que o teu parceiro corta: se ele já não tem copas, voltar a jogar copas dá-lhe a oportunidade de cortar e levar os pontos. Temos um guia completo da Sueca, com mais estratégia, na secção de guias.',
    ],
    trivia: [
      'Na Sueca o baralho de 40 cartas é distribuído por inteiro, 10 a cada jogador, por isso é possível saber exatamente que cartas faltam sair.',
      'Os pontos somam sempre 120: cada naipe vale 30 (Ás 11, 7 10, Rei 4, Valete 3 e Dama 2).',
    ],
  },
  poker: {
    strategy: [
      'A regra mais importante para quem começa: joga menos mãos, mas joga-as com força. Pares altos e cartas altas do mesmo naipe valem a pena; a maioria das outras mãos vai para o lixo.',
      'A posição conta muito: quem fala por último numa ronda tem mais informação. Joga mais mãos quando estás perto do botão do dealer e menos quando és dos primeiros a falar.',
    ],
    trivia: [
      'No Texas Hold\'em há 1326 combinações possíveis de duas cartas iniciais, mas só 169 tipos diferentes de mão (por exemplo, todos os pares de Ases contam como o mesmo tipo).',
    ],
  },
  blackjack: {
    strategy: [
      'Assume que a carta escondida da banca vale 10: há mais cartas a valer 10 do que qualquer outro valor. Com 12 a 16 contra uma carta alta da banca (7 a Ás), costuma valer a pena pedir; contra uma carta baixa (2 a 6), costuma valer a pena ficar.',
      'Dobra com 11 contra quase tudo e separa sempre os pares de Ases e de 8. Nunca separes os 10.',
    ],
    trivia: [
      'A probabilidade de receber um blackjack (Ás e uma carta de 10) nas duas primeiras cartas é de cerca de 4,8%.',
    ],
  },
  bombas: {
    strategy: [
      'No início, rebenta caixas para apanhar prémios: mais bombas e mais alcance fazem toda a diferença no resto da partida.',
      'Nunca ponhas uma bomba sem saber para onde vais fugir. Os melhores jogadores encurralam os adversários em corredores, onde não há para onde escapar.',
    ],
    trivia: [
      'Os jogos de bombas em labirinto ficaram famosos nos anos 80, nas consolas e computadores japoneses, e o modo de vários jogadores tornou-se um clássico das festas.',
    ],
  },
  snake: {
    strategy: [
      'Mantém a cobra junto às paredes e faz curvas largas: assim deixas o centro livre para manobrar. Quando a cobra fica comprida, anda em "S" pelo tabuleiro em vez de ir direito à comida.',
      'Planeia sempre uma saída antes de apanhar a comida: o perigo não é a comida, é ficares preso no teu próprio corpo logo a seguir.',
    ],
    trivia: [
      'O Snake ficou famoso nos telemóveis Nokia no final dos anos 90, e muita gente lembra-se dele como o primeiro jogo que jogou num telemóvel.',
    ],
  },
  memoria: {
    strategy: [
      'Vira as cartas por ordem (por exemplo, linha a linha) em vez de ao acaso: é muito mais fácil lembrares-te de onde está cada uma.',
      'Diz em voz baixa o nome de cada carta e a posição ("gato, canto de cima"): juntar a palavra à imagem ajuda a memória.',
    ],
    trivia: [
      'Um estudo famoso de 1956, do psicólogo George Miller, sugeriu que conseguimos guardar na memória de curto prazo cerca de 7 coisas de cada vez.',
    ],
  },
  noventa: {
    strategy: [
      'Guarda as cartas especiais (o K, o 9, o 4 e o 10) para quando o total estiver perto de 99. Usá-las cedo é desperdiçá-las.',
      'Repara em quantas cartas especiais já saíram: quando já não há muitas, quem tiver uma na mão tem uma grande vantagem no fim.',
    ],
  },
  verdades: {
    strategy: [
      'Para enganar: escolhe uma mentira plausível e duas verdades que pareçam inventadas. A melhor mentira tem pormenores e é dita no mesmo tom das verdades.',
      'Para descobrir: desconfia da afirmação mais "certinha". As verdades surpreendentes costumam ser verdade, porque ninguém as inventaria.',
    ],
    trivia: [
      'Vários estudos de psicologia mostram que, em média, as pessoas só acertam em pouco mais de metade das vezes quando tentam perceber se alguém está a mentir.',
    ],
  },
  frase: {
    strategy: [
      'As respostas que ganham costumam surpreender: em vez de completar a frase de forma lógica, dá-lhe uma reviravolta no fim.',
      'Conhece o teu público: uma referência a algo que todos na chamada conhecem vale mais votos do que a piada mais elaborada.',
    ],
    trivia: [
      'Nos anos 20, os artistas surrealistas inventaram o "cadáver esquisito", um jogo em que cada pessoa escrevia uma parte de uma frase sem ver o que os outros tinham escrito.',
    ],
  },
  emojis: {
    strategy: [
      'Lê os emojis pela ordem e tenta transformar cada um numa palavra: muitas vezes formam o título palavra a palavra. Se não der, pensa na história do filme ou nas personagens.',
      'Responde depressa mesmo sem certeza: cada ronda dá pontos a quem acerta primeiro.',
    ],
    trivia: [
      'Em 2015, o emoji "😂" (a chorar a rir) foi escolhido como "palavra do ano" pelos dicionários Oxford.',
    ],
  },
  colonos: {
    strategy: [
      'Escolhe as primeiras aldeias em cruzamentos de números prováveis (6, 8, 5, 9) e com recursos variados. O 7 é o número que mais sai, mas não produz nada: é o do ladrão.',
      'No início, madeira e tijolo são essenciais para estradas e aldeias; mais tarde, trigo e minério para cidades. Troca com os outros jogadores sempre que te faltar um recurso: ficar à espera dos dados é a forma mais lenta de ganhar.',
    ],
    trivia: [
      'Com dois dados, o 7 sai em média uma vez em cada 6 lançamentos, enquanto o 2 e o 12 só saem uma vez em cada 36.',
    ],
  },
}
