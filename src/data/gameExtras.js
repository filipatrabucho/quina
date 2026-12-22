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
    sections: [
      {
        h: 'Como funciona a palavra do dia',
        p: [
          'Todos os dias há uma palavra nova de cinco letras, igual para toda a gente, por isso dá para comparar o resultado com os amigos. As tentativas podem ser qualquer palavra real do português europeu: o jogo verifica-as num dicionário com quase 10 000 palavras de cinco letras. Os acentos e a cedilha não contam, por isso "serão" escreve-se SERAO.',
          'Há três modos com a palavra do dia. No Clássico adivinhas uma palavra em 6 tentativas. No Dueto adivinhas duas ao mesmo tempo, com 7 tentativas, e no Quarteto quatro, com 9: cada palavra que escreves conta para todos os tabuleiros. No 1vs1 jogas contra um amigo.',
        ],
      },
      {
        h: 'O que dizem os números',
        p: [
          'Contámos as 9 894 palavras de cinco letras do dicionário que o jogo usa, já sem acentos. Os resultados ajudam a escolher as primeiras tentativas.',
        ],
        ul: [
          'O A aparece em 64% das palavras. Seguem-se o O (44%), o E (40%), o I (38%) e o R (35%). O S, o U, o L, o M e o C também estão em mais de uma palavra em cada cinco.',
          'O Q só aparece em cerca de 1% das palavras, e o K, o W e o Y quase nunca: estão em poucas dezenas de palavras, quase todas estrangeiras.',
          'As palavras começam mais vezes por A (12%), C (10%) e P (8%), e acabam quase sempre em A (23%), O (21%), S (13%) ou E (12%).',
          'As terminações de duas letras mais comuns são -AS, -AR, -ES, -AM, -EM e -OS.',
          '43% das palavras têm pelo menos uma letra repetida. Quando nada encaixa, pensa numa palavra como TERRA ou CASAS.',
          'Pelas contas, as melhores aberturas são palavras com cinco letras diferentes e muito frequentes, como SERAO, AUREO ou RAIOS.',
        ],
      },
      {
        h: 'Um jogo comentado',
        p: [
          'Imagina que a palavra é CINTO. Começamos com SERAO, e só o O fica verde, no fim: ficamos a saber que a palavra acaba em O e que não tem S, E, R nem A.',
          'A segunda tentativa, LINDO, testa outras letras comuns: o I e o N ficam verdes, nas posições 2 e 3, e o L e o D ficam cinzentos. A palavra é do tipo _IN_O. Há várias hipóteses: CINTO, PINTO, TINTO, MINTO, FINTO, VINHO, PINHO…',
          'Em vez de as tentar uma a uma, a terceira tentativa, TEMPO, testa o T, o M e o P de uma vez. O T fica amarelo, porque está na palavra mas não no início, e o M e o P ficam cinzentos. Isso elimina TINTO, PINTO, MINTO, VINHO e PINHO. Sobram CINTO e FINTO, e à quarta tentativa a mais comum é a certa.',
        ],
      },
      {
        h: 'Erros comuns',
        ul: [
          'Voltar a pôr uma letra amarela no mesmo sítio. Se ficou amarela, ali não é.',
          'Usar letras que já ficaram cinzentas, quando a tentativa podia testar letras novas.',
          'Tentar palavras uma a uma quando sobram muitas parecidas. Uma tentativa que teste várias letras diferentes poupa jogadas.',
          'Esquecer as letras repetidas, que estão em quase metade das palavras.',
        ],
      },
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
    sections: [
      {
        h: 'Como corre uma partida',
        p: [
          'Numa sala jogam de 2 a 10 pessoas. Em cada ronda todos desenham uma vez, e a partida tem 2 ou 3 rondas, à escolha de quem cria a sala. Quem desenha tem 15 segundos para escolher uma de três palavras, uma fácil, uma média e uma difícil, e depois 60, 80 ou 100 segundos para desenhar. Há mais de 250 palavras portuguesas no jogo, do dia a dia, da comida, dos desportos e de expressões como "hora de ponta".',
          'Enquanto um desenha, os outros escrevem palpites na conversa. Os acentos e as maiúsculas não contam, e se o palpite estiver quase certo o jogo avisa só quem o escreveu. A meio do tempo aparece uma letra de ajuda, e outra perto do fim. A vez acaba quando todos acertam ou quando o tempo acaba.',
        ],
      },
      {
        h: 'Como se ganham pontos',
        p: [
          'Quem acerta ganha entre 50 e 300 pontos: quanto mais tempo faltar, mais pontos. O primeiro a acertar ganha mais 50. Quem desenha ganha 40 pontos por cada pessoa que acerta, por isso um desenho claro vale mais do que um desenho bonito. No fim das rondas ganha quem tiver mais pontos.',
        ],
      },
      {
        h: 'Dicas para desenhar melhor',
        ul: [
          'Desenha primeiro a forma geral e o sítio onde as coisas estão. Uma onda e um sol dizem "praia" em dois segundos.',
          'Para palavras compostas, desenha cada parte. Para "hora de ponta", um relógio e uma fila de carros.',
          'Escolhe a palavra fácil quando a sala é grande: mais gente a acertar dá-te mais pontos do que uma palavra difícil que ninguém adivinha.',
          'Usa setas e círculos para apontar o que interessa. Letras e números é que não valem.',
          'Se ninguém está a acertar, recomeça com outra ideia em vez de acrescentar pormenores ao mesmo desenho.',
        ],
      },
      {
        h: 'Dicas para adivinhar',
        ul: [
          'Escreve logo o que vês, mesmo que pareça óbvio. Acertar no início vale até 300 pontos; perto do fim, só 50.',
          'Lê os palpites dos outros: um "quase" que o jogo te deu a ti não aparece aos outros, mas os palpites errados deles ajudam-te a eliminar ideias.',
          'Quando aparecer a letra de ajuda, conta o número de letras e pensa em palavras com esse tamanho.',
        ],
      },
      {
        h: 'Jogar com amigos no Discord',
        p: [
          'O Desenha e Adivinha foi pensado para jogar numa chamada. Quem cria a sala manda o link no chat e cada um entra no seu telemóvel ou computador, onde desenha com o dedo ou com o rato. Sem conta, há o modo Num só ecrã: uma pessoa partilha o ecrã na chamada, desenha, e os outros dizem os palpites em voz alta. Na chamada só há uma regra de ouro: quem desenha não pode dar pistas a falar.',
        ],
      },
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
    sections: [
      {
        h: 'O mapa da nave',
        p: [
          'A nave tem nove salas: Cozinha, Refeitório, Comunicações, Enfermaria, Escritório, Armazém, Máquinas, Ponte de comando e Laboratório. O botão de emergência fica no Refeitório, onde todos começam. Há 12 sítios com tarefas, e cada tripulante recebe 5, por isso ninguém tem exatamente as mesmas.',
          'Os impostores podem usar as condutas de ar, que ligam três salas de cada vez: Cozinha, Enfermaria e Máquinas; Comunicações, Armazém e Laboratório; e Refeitório, Escritório e Ponte de comando. Se alguém aparece numa destas salas sem ter passado pelo corredor, é suspeito.',
        ],
      },
      {
        h: 'Como correr uma boa reunião',
        ul: [
          'Primeiro quem reportou: onde estava o corpo e quem estava perto.',
          'Depois cada um diz onde estava e quem viu. Factos curtos, sem acusar ainda.',
          'Procurem contradições: duas pessoas que dizem ter estado juntas mas não se viram, ou alguém numa sala ligada por conduta ao sítio do corpo.',
          'Só então se fala em suspeitos. Na dúvida, saltem o voto: expulsar um inocente deixa a tripulação mais pequena e ajuda o impostor.',
        ],
      },
      {
        h: 'Palavras do jogo',
        dl: [
          ['Tripulante', 'Quem faz tarefas e tenta descobrir os impostores. É a maioria.'],
          ['Impostor', 'Finge fazer tarefas e elimina tripulantes. Há 1, ou 2 a partir de 8 jogadores.'],
          ['Reportar', 'Avisar que se encontrou um corpo. Abre logo uma reunião.'],
          ['Reunião de emergência', 'Cada jogador pode carregar uma vez no botão do Refeitório para chamar todos.'],
          ['Saltar o voto', 'Não votar em ninguém. Em caso de empate, ninguém é expulso.'],
          ['Conduta', 'Passagem secreta que só os impostores podem usar.'],
          ['Fantasma', 'Quem foi eliminado. Os tripulantes fantasmas ainda podem fazer tarefas.'],
        ],
      },
      {
        h: 'Erros comuns',
        ul: [
          'Como tripulante, andar sempre sozinho. Ver pouco à volta é o ponto fraco da tripulação.',
          'Votar no primeiro que é acusado. Quem acusa depressa também pode ser o impostor.',
          'Esquecer as tarefas. Se a barra encher, a tripulação ganha sem precisar de descobrir ninguém.',
          'Como impostor, eliminar logo a seguir ao tempo de espera acabar, sempre no mesmo sítio. Os padrões dão nas vistas.',
          'Como impostor, ficar calado nas reuniões. Quem não diz onde estava torna-se suspeito.',
        ],
      },
      {
        h: 'Jogar com amigos',
        p: [
          'O Impostor joga-se de 4 a 10, e se faltarem pessoas a sala completa-se com bots. O ideal é jogar numa chamada de Discord ou de WhatsApp: falam na chamada durante as reuniões e votam no jogo. Quem cria a sala escolhe o tempo de espera entre eliminações, de 10 a 30 segundos, e o tempo das reuniões, de 30 a 90 segundos. Para experimentar sozinho, joga contra bots, sem conta.',
        ],
      },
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
    sections: [
      {
        h: 'Como corre uma mão de Dominó',
        p: [
          'O jogo tem 28 pedras, com todas as combinações dos números de 0 a 6. Cada jogador recebe 7. A dois, ficam 14 pedras no monte; a três, ficam 7; a quatro, não sobra nenhuma e joga-se em equipas de dois, com o parceiro sentado à frente.',
          'Na primeira mão começa quem tem o duplo mais alto, e tem de o jogar. Depois, cada um encosta uma pedra a uma das pontas da corrente, com o número igual. Quem não tem pedra que sirva compra do monte até poder jogar, ou passa a vez se já não houver monte. A mão acaba quando alguém fica sem pedras ou quando ninguém consegue jogar.',
        ],
      },
      {
        h: 'As contas que ajudam a ganhar',
        p: [
          'Cada número aparece em 7 pedras, contando o duplo. Por isso, se já estão na mesa seis pedras com o 4, só falta uma: se a tiveres, sabes que ninguém mais pode jogar no 4. É assim que se fecha o jogo de propósito.',
          'As 28 pedras somam 168 pintas. Quem faz dominó soma as pintas que ficaram nas mãos dos adversários. No jogo fechado ganha o lado com menos pintas na mão, e soma as dos outros; se houver empate, ninguém marca. Por isso as pedras pesadas, como o 6-6 ou o 6-5, são um risco: se o jogo fechar, contam contra ti.',
        ],
      },
      {
        h: 'Palavras que se ouvem à mesa',
        dl: [
          ['Pedra', 'Cada peça do dominó, com dois números de 0 a 6.'],
          ['Duplo', 'Uma pedra com o mesmo número dos dois lados, como o 3-3.'],
          ['Pontas', 'Os dois extremos da corrente, onde se pode encostar a pedra seguinte.'],
          ['Monte', 'As pedras que sobram depois de dar 7 a cada um, quando se joga a dois ou a três.'],
          ['Passar', 'Ficar sem jogar porque nenhuma pedra serve e já não há monte.'],
          ['Dominó', 'Ficar sem pedras na mão. Quem o faz ganha a mão.'],
          ['Jogo fechado', 'Quando ninguém consegue jogar. Ganha quem tiver menos pintas na mão.'],
        ],
      },
      {
        h: 'Jogar a quatro, em equipas',
        p: [
          'A quatro não há monte, por isso cada passe diz muito: quem passa não tem nenhum dos números das pontas. Repara também no que o teu parceiro joga. Se ele abriu um número, é provável que tenha mais pedras desse número, e vale a pena deixá-lo nas pontas em vez de o fechares. Quando um adversário está quase a ficar sem pedras, tenta deixar nas pontas números que ele já mostrou não ter.',
        ],
      },
      {
        h: 'Erros comuns de quem está a começar',
        ul: [
          'Ficar com as pedras pesadas até ao fim. Se o jogo fechar, são elas que fazem perder.',
          'Jogar sempre a pedra que encaixa primeiro, sem pensar no número que fica na ponta.',
          'Abrir um número de que não tens mais pedras, e ficar sem jogada na volta seguinte.',
          'Não reparar em quem passou. Quem passa mostrou que não tem os números que estavam nas pontas.',
          'Esquecer o parceiro, quando se joga a quatro: fechar o número dele é ajudar os adversários.',
        ],
      },
      {
        h: 'Jogar Dominó online no Tuga Games',
        p: [
          'Aqui jogas a 2, a 3 ou a 4, contra bots e sem precisar de conta, ou numa mesa com amigos, em que os lugares que faltam ficam com bots. O jogo avisa quando tens de comprar do monte ou passar a vez, e faz as contas no fim de cada mão. Ganha quem chegar primeiro aos 100 pontos.',
        ],
      },
    ],
  },
  bisca: {
    strategy: [
      'Enquanto há monte, não és obrigado a assistir: aproveita para jogar cartas sem pontos nas vazas que não queres ganhar. Não jogues um Ás ou um 7 de outro naipe enquanto houver muitos trunfos por sair, porque o adversário pode cortá-lo.',
      'Ganhar uma vaza também significa comprar primeiro, e a carta de trunfo virada é a última a sair. Num jogo a dois, quem perde a última vaza com monte fica com ela: se a virada for um Ás ou um 7, pode valer a pena perder essa vaza de propósito.',
    ],
    trivia: [
      'Em muitas zonas do país chama-se "bisca" (ou "manilha") ao 7, a segunda carta mais forte do jogo, que vale 10 pontos.',
      'A Bisca é parente da Briscola italiana e de outros jogos de vazas com trunfo jogados no sul da Europa há séculos.',
    ],
    sections: [
      {
        h: 'Como corre uma mão de Bisca',
        p: [
          'Cada jogador recebe 3 cartas e o resto do baralho fica no monte, com uma carta virada por baixo: é o trunfo. A dois, ficam 34 cartas no monte e a mão tem 20 vazas; a quatro, ficam 28 e a mão tem 10 vazas.',
          'Começa o jogador a seguir a quem baralhou. Depois de cada vaza, quem a ganhou compra a primeira carta do monte e os outros compram a seguir, por isso todos voltam a ter 3 cartas. Quando o monte acaba, joga-se o resto das cartas da mão, agora com a obrigação de assistir.',
        ],
      },
      {
        h: 'As duas fases da mão',
        p: [
          'Enquanto há monte, a Bisca é um jogo de paciência. Não és obrigado a assistir, por isso o adversário pode sempre cortar a tua carta com trunfo ou largar uma carta sem valor. Sair com um Ás de um naipe que não é trunfo é arriscado: se o outro tiver um trunfo baixo, leva-te 11 pontos de graça. Nesta fase, joga cartas sem pontos nas vazas que não te interessam e guarda os trunfos para apanhar Ases e Setes.',
          'Quando o monte acaba, o jogo muda: passa a ser obrigatório assistir, e é aqui que se ganham muitas mãos. Num jogo a dois, quem foi decorando as cartas que saíram sabe exatamente as 3 cartas que o adversário tem na mão. Com essa informação, dá para escolher a ordem certa das últimas vazas e não deixar pontos para trás.',
        ],
      },
      {
        h: 'Palavras que se ouvem à mesa',
        dl: [
          ['Monte', 'As cartas que sobram depois de dar 3 a cada um. Compra-se uma carta do monte depois de cada vaza.'],
          ['Trunfo', 'O naipe da carta virada por baixo do monte. Qualquer trunfo ganha a qualquer carta de outro naipe.'],
          ['Vaza', 'As cartas jogadas numa volta. Fica para quem jogou a carta mais forte.'],
          ['Assistir', 'Jogar uma carta do naipe que saiu. Na Bisca só é obrigatório depois de o monte acabar.'],
          ['Cortar', 'Ganhar uma vaza de outro naipe com um trunfo.'],
          ['Trocar o 2', 'Quem tem o 2 de trunfo pode trocá-lo pela carta de trunfo virada, enquanto o monte tiver pelo menos duas cartas.'],
          ['Bisca ou manilha', 'O nome que em muitas zonas se dá ao 7, a segunda carta mais forte de cada naipe.'],
          ['Capote e bandeira', 'Capote é fazer 91 ou mais pontos numa mão (2 jogos). Bandeira é fazer os 120 (4 jogos).'],
        ],
      },
      {
        h: 'Erros comuns de quem está a começar',
        ul: [
          'Gastar um trunfo para ganhar uma vaza sem pontos. Um trunfo vale mais quando apanha um Ás ou um 7.',
          'Sair com Ases e Setes enquanto há monte, quando o adversário ainda pode cortar.',
          'Esquecer de trocar o 2 de trunfo quando a carta virada é alta. Só dá enquanto o monte tiver pelo menos duas cartas.',
          'Não contar os trunfos que já saíram. São 10 em cada mão: se já viste 8, os outros 2 estão contigo, com o adversário ou no monte.',
          'Deixar a última fase ao acaso. Quando o monte acaba, pensa antes de cada carta: é aí que a mão se decide.',
        ],
      },
      {
        h: 'Jogar Bisca online no Tuga Games',
        p: [
          'Aqui jogas a Bisca de 3 contra um bot ou contra um amigo, ou 2 contra 2 numa mesa online. Os lugares vazios ficam com bots, e não precisas de conta para jogar contra eles. O jogo só deixa jogar cartas permitidas, por isso não há enganos ao assistir, e mostra a carta virada e quantas cartas restam no monte. Se a mão acabar 60 a 60, é empate e ninguém ganha jogos.',
        ],
      },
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
    sections: [
      {
        h: 'Como corre uma mão de Sueca',
        p: [
          'Quem baralha dá 10 cartas a cada jogador, a começar pelo seguinte, e a sua última carta fica virada para cima: o naipe dessa carta é o trunfo da mão. Começa o jogador a seguir a quem baralhou, e cada um joga uma carta à vez. Quem ganha a vaza leva as quatro cartas e sai na vaza seguinte.',
          'Uma mão tem sempre 10 vazas. No fim, cada equipa soma os pontos das cartas que apanhou. Na mão seguinte baralha o jogador a seguir, e assim até uma equipa chegar aos 4 jogos.',
        ],
      },
      {
        h: 'Contar pontos sem te enganares',
        p: [
          'Cada naipe vale 30 pontos: Ás 11, 7 10, Rei 4, Valete 3 e Dama 2. As outras cartas não valem nada. Em cada naipe, o Ás e o 7 juntos valem 21, e os quatro pares de Ás e 7 valem 84 dos 120 pontos da mão.',
          'Por isso, para saber depressa se ganhaste, conta primeiro os Ases e os Setes. Três Ases e três Setes já dão 63 pontos: a mão está ganha, faça o resto o que fizer. E se a outra equipa não apanhou nenhum Ás nem nenhum 7, tem no máximo 36 pontos.',
        ],
      },
      {
        h: 'Palavras que se ouvem à mesa',
        dl: [
          ['Vaza', 'As quatro cartas jogadas numa volta. Fica para quem jogou a carta mais forte.'],
          ['Trunfo', 'O naipe da carta virada. Qualquer trunfo ganha a qualquer carta de outro naipe. Há 10 trunfos em cada mão.'],
          ['Assistir', 'Jogar uma carta do naipe que saiu. Na Sueca é sempre obrigatório quando se tem.'],
          ['Cortar', 'Jogar trunfo numa vaza de outro naipe, porque não se tem esse naipe.'],
          ['Baldar', 'Largar uma carta de outro naipe, sem ser trunfo, quando não se tem o naipe que saiu.'],
          ['Carregar', 'Jogar uma carta com muitos pontos, como o Ás ou o 7, numa vaza que a tua equipa vai ganhar.'],
          ['Puxar trunfo', 'Sair com trunfo para obrigar os adversários a gastarem os deles.'],
          ['Renúncia', 'Não assistir quando se tem cartas do naipe que saiu. Numa mesa a sério é uma falta grave.'],
          ['Capote e bandeira', 'Capote é fazer 91 ou mais pontos numa mão (2 jogos). Bandeira é fazer os 120 (4 jogos).'],
        ],
      },
      {
        h: 'Erros comuns de quem está a começar',
        ul: [
          'Guardar os Ases para o fim. Quanto mais a mão avança, maior é a hipótese de alguém já não ter esse naipe e cortar. Nas primeiras vazas, quase todos ainda têm cartas de cada naipe e o Ás está mais seguro.',
          'Cortar com um trunfo alto quando um baixo chegava. Se és o último a jogar e ninguém cortou, o trunfo mais baixo ganha a vaza na mesma.',
          'Largar pontos numa vaza que é dos adversários. Se tens de assistir e a vaza está perdida, joga a carta mais baixa desse naipe.',
          'Esquecer o que o parceiro já mostrou. Se ele cortou uma vaza de copas, não tem copas: sair a copas pode dar-lhe outra vaza.',
          'Não contar os trunfos. São 10 em cada mão. Se já saíram 7 e tens 3, os trunfos que restam são todos teus.',
        ],
      },
      {
        h: 'Jogar Sueca online no Tuga Games',
        p: [
          'Aqui jogas Sueca contra bots, sem precisar de conta, ou crias uma mesa e mandas o link aos amigos: os lugares que faltarem ficam com bots, por isso dá para jogar com 2 ou 3 pessoas. O jogo só deixa jogar cartas permitidas, por isso não há renúncias, e mostra sempre o trunfo da mão. Se a mão acabar 60 a 60, é empate e ninguém ganha jogos.',
        ],
      },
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
