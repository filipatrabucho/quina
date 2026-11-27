// Guias e artigos do site (secção /guias): textos originais sobre os jogos,
// com regras completas, estratégia e curiosidades. Cada guia liga aos jogos
// de que fala (e cada jogo mostra os guias relacionados).
//
// Formato de cada bloco: { h: 'Subtítulo' } | { p: 'Parágrafo' } | { ul: [...] } | { ol: [...] }
// Num parágrafo, [[texto|/caminho]] vira um link interno.

export const ARTICLES = [
  {
    slug: 'regras-da-sueca',
    title: 'Regras da Sueca: guia completo e dicas para ganhar',
    description:
      'Aprende a jogar Sueca de uma vez: baralho, trunfo, assistir, valor das cartas, contagem de pontos, capote e bandeira, e as dicas que os bons jogadores usam para ganhar.',
    emoji: '♠️',
    date: '2026-11-27',
    games: ['sueca', 'bisca'],
    body: [
      { p: 'A Sueca é provavelmente o jogo de cartas mais jogado em Portugal. Joga-se nos cafés, nas férias de verão, nos jantares de família e nas associações de bairro, e quase toda a gente aprendeu com um avô, um tio ou um grupo de amigos. As regras base são simples, mas a Sueca tem muito de estratégia: contar cartas, ler o parceiro e saber quando carregar pontos faz toda a diferença.' },
      { p: 'Neste guia explicamos as regras completas, como se contam os pontos e o que fazer para ganhar mais vezes. No fim, podes treinar tudo na [[Sueca online|/sueca]], contra bots ou com amigos.' },

      { h: 'Quantos jogadores e que baralho' },
      { p: 'A Sueca joga-se a quatro, em duas equipas de dois. Os parceiros sentam-se frente a frente, por isso as jogadas alternam sempre entre as duas equipas. Usa-se um baralho de 40 cartas: tira-se os 8, os 9 e os 10 de um baralho normal de 52 (os jokers também ficam de fora).' },
      { p: 'Cada jogador recebe 10 cartas, ou seja, o baralho é todo distribuído. Não há monte para comprar: o que tens na mão no início é tudo o que vais jogar nessa mão.' },

      { h: 'O trunfo' },
      { p: 'O trunfo é o naipe mais forte da mão. Na forma mais comum de jogar, quem dá as cartas mostra a sua última carta (ou a primeira, conforme a tradição da mesa) e esse naipe passa a ser o trunfo. A carta fica com quem a recebeu, que a joga normalmente.' },
      { p: 'Qualquer carta de trunfo ganha a qualquer carta de outro naipe. Um 2 de trunfo, que é a carta mais baixa, ganha a um Ás de outro naipe.' },

      { h: 'A ordem das cartas' },
      { p: 'Esta é a parte que mais confunde quem vem de outros jogos: na Sueca, o 7 vale mais do que o Rei. A ordem, da mais forte para a mais fraca, é:' },
      { ol: ['Ás', '7 (a "bisca" ou "manilha")', 'Rei', 'Valete', 'Dama', '6', '5', '4', '3', '2'] },
      { p: 'Repara também que, na Sueca, o Valete fica acima da Dama, ao contrário do que acontece em muitos jogos estrangeiros.' },

      { h: 'Como se joga uma vaza' },
      { p: 'Começa o jogador a seguir a quem deu as cartas. Cada um, à vez, joga uma carta para a mesa. As quatro cartas formam uma vaza, e quem a ganhar leva-a para a sua equipa e começa a vaza seguinte.' },
      { ul: [
        'Assistir é obrigatório: se tens cartas do naipe que saiu primeiro, tens de jogar uma delas.',
        'Se não tens cartas desse naipe, podes jogar o que quiseres: cortar com um trunfo ou largar uma carta de outro naipe.',
        'Ganha a vaza o trunfo mais alto. Se ninguém jogou trunfo, ganha a carta mais alta do naipe que saiu.',
      ] },
      { p: 'Não assistir quando se tem cartas do naipe chama-se renúncia, e numa mesa a sério dá direito a perder a mão. No jogo online isso não acontece: o próprio jogo só te deixa jogar as cartas permitidas.' },

      { h: 'Os pontos' },
      { p: 'Só cinco cartas valem pontos. As outras (6, 5, 4, 3 e 2) servem para ganhar vazas, mas não contam nada.' },
      { ul: ['Ás: 11 pontos', '7: 10 pontos', 'Rei: 4 pontos', 'Valete: 3 pontos', 'Dama: 2 pontos'] },
      { p: 'Cada naipe vale 30 pontos e o baralho todo vale 120. No fim da mão, cada equipa soma os pontos das cartas que apanhou nas suas vazas.' },

      { h: 'Quem ganha: jogos, capote e bandeira' },
      { p: 'Para ganhar a mão, uma equipa precisa de mais de metade dos pontos, ou seja, 61 ou mais. Se as duas fizerem 60, é empate e ninguém marca. A forma mais habitual de contar é:' },
      { ul: [
        '61 a 90 pontos: a equipa ganha 1 jogo.',
        '91 a 119 pontos: é capote, e a equipa ganha 2 jogos.',
        '120 pontos (todas as vazas com pontos): é bandeira, e vale 4 jogos.',
      ] },
      { p: 'A partida termina quando uma equipa chega aos 4 jogos. Há mesas que jogam a mais jogos ou que contam de outra forma: o importante é combinar antes de começar.' },

      { h: 'Dicas para ganhar' },
      { p: 'A Sueca é um jogo de equipa. Os jogadores que ganham mais não são os que têm melhores cartas, são os que jogam a pensar no parceiro.' },
      { ul: [
        'Carrega quando o parceiro está a ganhar. Se o teu parceiro jogou a carta mais alta da vaza, aproveita para lhe dar pontos: o Ás ou o 7 desse naipe, se os tiveres.',
        'Não gastes trunfos à toa. Cortar uma vaza de 6, 5 e 4 com um trunfo é desperdício. Guarda-os para apanhar Ases e Setes.',
        'Conta os trunfos. Há 10 trunfos no baralho. Saber quantos já saíram diz-te quando o teu 7 de trunfo já é a carta mais alta em jogo.',
        'Conta os Ases e os Setes de cada naipe. Se o Ás de copas já saiu, o 7 de copas passa a ser a carta mais forte desse naipe.',
        'Puxa trunfos quando tens muitos. Se tens cinco ou seis trunfos, jogá-los cedo tira os trunfos aos adversários e deixa as tuas cartas altas a salvo.',
        'Joga um naipe de que o parceiro não tem. Se reparaste que o teu parceiro cortou copas, voltar a jogar copas pode dar-lhe a vaza.',
      ] },

      { h: 'Sueca e Bisca: qual é a diferença?' },
      { p: 'As duas usam o mesmo baralho de 40 cartas e a mesma ordem e valor das cartas. A grande diferença é que, na [[Bisca|/bisca]], cada jogador só tem 3 cartas e vai comprando do monte, e enquanto há monte não é preciso assistir. Na Sueca as 10 cartas vêm logo e assistir é sempre obrigatório. Temos um [[guia da Bisca|/guias/como-jogar-bisca]] se quiseres aprender as duas.' },

      { h: 'Treinar online' },
      { p: 'A melhor forma de aprender é jogar. Na [[Sueca do Tuga Games|/sueca]] podes jogar contra bots, sem conta, ou criar uma mesa e enviar o link aos amigos: os lugares que faltarem ficam com bots. Como o jogo só deixa jogar cartas válidas, é uma boa forma de interiorizar as regras antes de ires para a mesa do café.' },
    ],
  },

  {
    slug: 'como-jogar-bisca',
    title: 'Como jogar à Bisca: regras, pontos e estratégia',
    description:
      'Guia da Bisca de 3, o jogo de cartas português: baralho, trunfo, troca do 2, quando é obrigatório assistir, como se contam os pontos e dicas para ganhar.',
    emoji: '🃏',
    date: '2026-11-27',
    games: ['bisca', 'sueca'],
    body: [
      { p: 'A Bisca é um dos jogos de cartas mais antigos e populares de Portugal. É rápida, dá para jogar a dois (o que não acontece com a Sueca) e tem uma mistura muito boa de sorte e memória. Há várias versões, com 3, 7 ou 9 cartas na mão; aqui falamos da mais comum, a Bisca de 3.' },

      { h: 'O baralho e a distribuição' },
      { p: 'Usa-se o baralho português de 40 cartas, sem os 8, 9 e 10. Cada jogador recebe 3 cartas. A carta seguinte vira-se para cima e fica atravessada por baixo do monte: o seu naipe é o trunfo, e ela será a última carta a ser comprada.' },
      { p: 'Pode jogar-se um contra um, ou dois contra dois, com os parceiros frente a frente.' },

      { h: 'A ordem e o valor das cartas' },
      { p: 'A ordem é igual à da [[Sueca|/guias/regras-da-sueca]]: Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2. Os pontos também:' },
      { ul: ['Ás: 11', '7 (a bisca): 10', 'Rei: 4', 'Valete: 3', 'Dama: 2', '6, 5, 4, 3 e 2: zero pontos'] },
      { p: 'No total há 120 pontos em jogo.' },

      { h: 'Como decorre uma mão' },
      { ol: [
        'Quem está a seguir a quem deu começa, jogando uma carta.',
        'Cada jogador joga uma carta. Ganha a vaza o trunfo mais alto ou, se não houver trunfos, a carta mais alta do naipe que saiu.',
        'Quem ganhou a vaza compra a primeira carta do monte; depois compram os outros, pela ordem. Todos voltam a ter 3 cartas.',
        'Quem ganhou a vaza começa a seguinte.',
        'Quando o monte acaba, joga-se até não haver cartas nas mãos.',
      ] },

      { h: 'A grande diferença: assistir só no fim' },
      { p: 'Enquanto há cartas no monte, podes jogar a carta que quiseres. Não és obrigado a assistir ao naipe nem a cortar. É isto que torna a Bisca tão estratégica: podes "fugir" de uma vaza deitando uma carta sem pontos, mesmo tendo cartas altas.' },
      { p: 'Quando o monte acaba, as regras apertam: passa a ser obrigatório assistir ao naipe que saiu. Muitas mesas obrigam também a ganhar a vaza se for possível; combina isso antes de jogar.' },

      { h: 'A troca do 2 de trunfo' },
      { p: 'Quem tiver o 2 de trunfo na mão pode trocá-lo pela carta de trunfo virada debaixo do monte, enquanto ainda houver monte. Se a carta virada for um Ás ou um 7, a troca é quase sempre uma óptima jogada: ficas com uma carta que vale 10 ou 11 pontos e ainda é das mais fortes do jogo.' },

      { h: 'Como se ganha' },
      { p: 'No fim da mão, cada lado conta os pontos das vazas que fez. Com mais de 60 pontos ganha-se a mão. É comum contar assim:' },
      { ul: ['61 a 90 pontos: 1 jogo', '91 a 119: 2 jogos (capote)', '120: 4 jogos (bandeira)'] },
      { p: 'Ganha a partida quem chegar primeiro a 4 jogos. Muitas famílias jogam simplesmente "à melhor de três mãos", o que também funciona.' },

      { h: 'Estratégia: o que os bons jogadores fazem' },
      { ul: [
        'Não desperdices trunfos em vazas sem pontos. Um trunfo vale ouro quando o adversário joga um Ás ou um 7.',
        'Joga as cartas sem pontos (os "brancos") quando não queres ganhar a vaza. Assim guardas as cartas valiosas para quando valem a pena.',
        'Não jogues um Ás ou um 7 de um naipe que não é trunfo se ainda houver muitos trunfos por sair: o adversário pode cortá-lo e levar 10 ou 11 pontos de borla.',
        'Conta o que já saiu. Sabendo que o Ás e o 7 de espadas já foram jogados, o teu Rei de espadas passa a ser a carta mais alta desse naipe.',
        'Na fase final, sem monte, a memória é tudo. Com 3 cartas na mão de cada um, quem se lembra do que falta sabe exatamente o que o adversário tem.',
        'Ganhar a vaza também significa comprar primeiro. Às vezes vale a pena ganhar uma vaza sem pontos só para ficar com a próxima carta do monte, sobretudo perto do fim, quando a carta virada é alta.',
      ] },

      { h: 'Jogar Bisca online' },
      { p: 'Na [[Bisca do Tuga Games|/bisca]] jogas a Bisca de 3, um contra um ou dois contra dois, contra bots (sem conta) ou numa mesa com amigos. O jogo faz a troca do 2, conta os pontos e avisa-te quando o monte acaba e passa a ser obrigatório assistir.' },
    ],
  },

  {
    slug: 'dicas-para-ganhar-no-impostor',
    title: 'Como ganhar no Impostor: dicas para tripulantes e impostores',
    description:
      'Estratégias para jogos de dedução social como O Impostor: como apanhar o impostor nas reuniões, como fazer tarefas em segurança e, do outro lado, como enganar toda a gente.',
    emoji: '🕵️',
    date: '2026-11-27',
    games: ['impostor', 'verdades'],
    body: [
      { p: 'Os jogos de dedução social, em que um ou mais jogadores escondem a sua identidade e os outros têm de descobrir quem são, existem há décadas: dos jogos de "lobisomem" e "máfia" que se jogavam em acampamentos às versões online que hoje enchem as chamadas de Discord. O nosso [[Impostor|/impostor]] segue a mesma ideia: uma nave, uma tripulação a fazer tarefas e um ou dois impostores que os eliminam às escondidas.' },
      { p: 'Ganhar não depende só da sorte de calhar impostor. Depende de observar, de falar bem e de saber quando desconfiar. Estas são as estratégias que mais funcionam.' },

      { h: 'Como tripulante: as tarefas' },
      { ul: [
        'Faz as tarefas, mas não te isoles. Um tripulante sozinho num canto do mapa é o alvo perfeito.',
        'Andar em pares ou trios é mais seguro. Se o impostor eliminar alguém à frente de outra pessoa, é apanhado na reunião.',
        'Memoriza onde viste as pessoas e a que horas. "Vi o Verde no Reator logo antes da reunião" é o tipo de informação que ganha jogos.',
        'Repara na barra de tarefas. Se alguém diz que acabou uma tarefa e a barra não mexeu, é suspeito.',
        'Desconfia de quem está sempre perto de condutas de ar. Só os impostores as podem usar para viajar pelo mapa.',
      ] },

      { h: 'Como tripulante: as reuniões' },
      { p: 'A reunião é onde o jogo se decide. Uma boa reunião tem informação concreta; uma má reunião tem acusações vagas e votos à pressa.' },
      { ul: [
        'Começa por dizer onde estavas e o que viste. Factos primeiro, opiniões depois.',
        'Pergunta a quem encontrou o corpo onde estava e de onde vinha.',
        'Cruza as histórias. Se dois jogadores dizem que estiveram juntos e um deles não confirma, há algo errado.',
        'Na dúvida, salta o voto. Expulsar um tripulante inocente ajuda o impostor tanto como uma eliminação.',
        'Repara em quem muda de opinião depressa ou segue sempre o voto da maioria sem dizer porquê.',
      ] },

      { h: 'Como impostor: passar despercebido' },
      { ul: [
        'Finge tarefas de forma credível. Para junto de uma tarefa o tempo que ela demora e só depois sai.',
        'Não elimines à frente de ninguém, e evita eliminar perto de onde acabaste de ser visto.',
        'Usa as condutas para fugir depressa, mas nunca quando alguém está a ver.',
        'Escolhe bem os alvos. Os jogadores que dão boa informação nas reuniões são os mais perigosos para ti.',
        'Às vezes, reportar o próprio corpo funciona: ninguém espera que o impostor chame a reunião. Mas tem uma boa história preparada.',
      ] },

      { h: 'Como impostor: as reuniões' },
      { ul: [
        'Fala como um tripulante normal: diz onde estavas e o que fizeste, com naturalidade.',
        'Não acuses logo alguém com muita força. Quem acusa sem provas costuma chamar a atenção.',
        'Concordar com uma suspeita que já existe é mais seguro do que inventar uma nova.',
        'Se fores dois impostores, não se defendam um ao outro de forma óbvia.',
      ] },

      { h: 'Jogar com amigos numa chamada' },
      { p: 'O Impostor foi pensado para jogar com amigos numa chamada de Discord ou WhatsApp: falam na chamada, votam no jogo. Se forem poucos, a sala completa-se com bots. Também podes treinar sozinho contra bots, sem conta, para conhecer o mapa e as tarefas antes de jogares com os teus amigos.' },
      { p: 'Se gostas de jogos de bluff, experimenta também o [[2 Verdades 1 Mentira|/2-verdades-1-mentira]], onde ganha quem melhor engana e quem melhor desconfia.' },
    ],
  },

  {
    slug: 'melhores-jogos-para-jogar-no-discord',
    title: 'Os 10 melhores jogos para jogar com amigos no Discord',
    description:
      'Uma lista de jogos para jogar durante uma chamada de Discord, no browser e sem instalar nada: jogos de festa, de cartas, de palavras e de estratégia, para 2 a 10 pessoas.',
    emoji: '🎮',
    date: '2026-11-27',
    games: ['impostor', 'desenho', 'stop', 'sueca', 'emojis', 'memes', 'bombapalavras', 'poker', 'colonos', 'naval'],
    body: [
      { p: 'Estar numa chamada com amigos e não saber o que jogar é um clássico. Nem toda a gente tem o mesmo jogo instalado, nem o mesmo computador, nem vontade de esperar por um download de 50 GB. Os jogos de browser resolvem isso: alguém cria uma sala, cola o link no chat e em 30 segundos estão todos a jogar, no PC ou no telemóvel.' },
      { p: 'Juntámos aqui os jogos que melhor funcionam numa chamada, por tipo e número de jogadores. Todos podem ser jogados grátis no Tuga Games.' },

      { h: '1. O Impostor (4 a 10 jogadores)' },
      { p: 'O rei dos jogos de chamada. Uma tripulação faz tarefas numa nave e um ou dois impostores tentam eliminá-los sem serem descobertos. A parte melhor são as reuniões: todos falam, acusam e defendem-se, e é aí que a chamada de voz faz toda a diferença. Lê o nosso [[guia de dicas para o Impostor|/guias/dicas-para-ganhar-no-impostor]] antes da primeira partida. [[Jogar O Impostor|/impostor]].' },

      { h: '2. Desenha e Adivinha (3 a 10 jogadores)' },
      { p: 'Um desenha, os outros adivinham. É impossível jogar sem rir, sobretudo quando quem desenha não tem jeito nenhum. Funciona muito bem com grupos grandes e com pessoas que não jogam muito. [[Jogar Desenha e Adivinha|/desenha-e-adivinha]].' },

      { h: '3. Stop (2 a 10 jogadores)' },
      { p: 'O jogo de papel e caneta que toda a gente jogou na escola: sai uma letra e é preciso escrever um nome, um país, um animal, uma comida... começados por essa letra. Quem acaba primeiro grita "Stop!". Online é ainda melhor porque o jogo conta os pontos e os outros votam nas respostas duvidosas. [[Jogar Stop|/stop]].' },

      { h: '4. Sueca (4 jogadores)' },
      { p: 'Para quem quer um jogo de cartas a sério. A Sueca joga-se em duas equipas de dois e é perfeita para uma chamada: dá para falar enquanto se joga, e os lugares que faltarem ficam com bots. Se alguém não souber as regras, temos um [[guia completo da Sueca|/guias/regras-da-sueca]]. [[Jogar Sueca|/sueca]].' },

      { h: '5. Emoji Battle (2 a 10 jogadores)' },
      { p: 'Adivinha o filme, a série ou a música a partir de uma sequência de emojis. É rápido, cada ronda dura poucos segundos e funciona bem como aquecimento antes de um jogo mais longo. [[Jogar Emoji Battle|/emoji-battle]].' },

      { h: '6. Jogo dos Memes (3 a 10 jogadores)' },
      { p: 'Aparece uma imagem e cada um escreve a legenda mais engraçada. Depois votam todos na melhor. Ganha o grupo mais criativo, e as melhores legendas costumam virar piadas internas durante semanas. [[Jogar o Jogo dos Memes|/memes]].' },

      { h: '7. Bomba de Palavras (2 a 8 jogadores)' },
      { p: 'Aparece uma sílaba e tens de escrever uma palavra que a contenha antes que a bomba rebente. Parece fácil até a pressão do relógio te fazer esquecer todas as palavras da língua portuguesa. [[Jogar Bomba de Palavras|/bomba-de-palavras]].' },

      { h: '8. Poker Texas Hold\'em (2 a 6 jogadores)' },
      { p: 'Um clássico para noites de amigos, só com fichas a fingir e sem dinheiro real. O formato torneio, com as blinds a subir, garante que a partida tem fim e que há sempre emoção. [[Jogar Poker|/poker]].' },

      { h: '9. Colonos (2 a 4 jogadores)' },
      { p: 'Para quem gosta de jogos de tabuleiro de estratégia: junta recursos, constrói aldeias e estradas e troca com os outros jogadores até chegar aos 10 pontos. Uma partida demora mais, mas é das mais intensas. [[Jogar Colonos|/colonos]].' },

      { h: '10. Batalha Naval (2 jogadores)' },
      { p: 'Para quando são só dois na chamada. Esconde os teus barcos e tenta afundar os do adversário antes que ele afunde os teus. Simples, rápido e sempre divertido. [[Jogar Batalha Naval|/batalha-naval]].' },

      { h: 'Como jogar com amigos no Discord' },
      { ol: [
        'Entra numa chamada de voz com os teus amigos.',
        'Abre o jogo no Tuga Games e escolhe "Jogar com amigos" para criar uma sala.',
        'Copia o link da sala e cola-o no chat do Discord.',
        'Os teus amigos abrem o link no browser e entram na sala. Não precisam de instalar nada.',
      ] },
      { p: 'Para criar salas online é preciso uma conta grátis, que serve também para guardar o teu nome, avatar, medalhas e lugar no [[ranking|/ranking]]. Contra bots podes jogar sem conta.' },
      { p: 'Vê todos os jogos pensados para chamadas na página [[Jogos para o Discord|/jogos-para-discord]].' },
    ],
  },

  {
    slug: 'jogos-de-cartas-tradicionais-portugueses',
    title: 'Jogos de cartas tradicionais portugueses: Sueca, Bisca e outros',
    description:
      'Os jogos de cartas que se jogam em Portugal há gerações: Sueca, Bisca, Copas, King, Sete e Meio e Burro. Como se jogam, quantos jogadores são precisos e onde jogar online.',
    emoji: '🂡',
    date: '2026-11-27',
    games: ['sueca', 'bisca', 'noventa', 'blackjack'],
    body: [
      { p: 'Em Portugal, um baralho de cartas é quase obrigatório em qualquer casa de férias. Os jogos de cartas passam de geração em geração, muitas vezes com regras que mudam ligeiramente de família para família ou de terra para terra. Aqui ficam os mais conhecidos, com uma explicação curta de cada um.' },

      { h: 'O baralho português' },
      { p: 'Muitos jogos tradicionais portugueses usam um baralho de 40 cartas: o baralho normal sem os 8, 9 e 10. As figuras são a Dama, o Valete e o Rei, e em jogos como a Sueca e a Bisca a ordem das cartas é diferente da habitual: o 7 vale mais do que o Rei, e o Valete vale mais do que a Dama.' },

      { h: 'Sueca' },
      { p: 'O jogo de cartas mais popular do país. Joga-se a quatro, em equipas de dois, com o baralho de 40 cartas e 10 cartas para cada jogador. Há trunfo, é obrigatório assistir ao naipe e ganha a equipa que fizer mais de 60 dos 120 pontos. É um jogo de equipa e de memória, e há quem jogue a vida inteira sem nunca se cansar.' },
      { p: 'Explicamos tudo no [[guia das regras da Sueca|/guias/regras-da-sueca]], e podes jogar [[Sueca online|/sueca]].' },

      { h: 'Bisca' },
      { p: 'A "prima" da Sueca. Usa o mesmo baralho e os mesmos valores, mas cada jogador tem só 3 cartas e vai comprando do monte. Enquanto há monte não é preciso assistir, o que dá muita liberdade para enganar o adversário. Dá para jogar a dois, o que a torna ideal para quando não há quatro pessoas à mesa.' },
      { p: 'Vê o [[guia da Bisca|/guias/como-jogar-bisca]] ou joga [[Bisca online|/bisca]].' },

      { h: 'Copas' },
      { p: 'Um jogo de vazas em que o objetivo é o contrário do habitual: evitar ganhar cartas. Cada carta de copas conta pontos contra quem a apanha, e a Dama de espadas vale ainda mais. Ganha quem tiver menos pontos no fim. Há uma jogada arriscada que todos tentam pelo menos uma vez: apanhar todas as cartas de copas e a Dama de espadas, o que inverte a pontuação a favor de quem o consegue.' },

      { h: 'King' },
      { p: 'Um jogo para quatro em que cada mão tem um objetivo diferente: não fazer vazas, não apanhar copas, não apanhar Damas, não apanhar Reis ou Valetes, não fazer as duas últimas vazas, e no fim mãos em que se joga para ganhar vazas com trunfo. É longo e exige adaptar a estratégia a cada mão, por isso é muito apreciado por quem gosta de jogos de cartas "a sério".' },

      { h: 'Sete e Meio' },
      { p: 'Um jogo de apostas parecido com o Blackjack, mas com o baralho de 40 cartas. As cartas numeradas valem o seu número e as figuras valem meio ponto. O objetivo é chegar o mais perto possível de 7 e meio sem passar. É muito jogado no Natal, em família, a feijões ou rebuçados. Se gostas, experimenta o [[Blackjack|/blackjack]], que segue a mesma ideia com o objetivo de 21.' },

      { h: 'Burro' },
      { p: 'Um jogo simples e rápido, popular entre crianças e em grupos grandes. Há muitas versões, mas a ideia comum é livrar-se das cartas o mais depressa possível: quem ficar com cartas na mão no fim é o "burro" e perde a ronda. É uma boa forma de ensinar os mais novos a jogar às cartas.' },

      { h: 'E jogos mais recentes' },
      { p: 'Além dos tradicionais, há jogos de cartas mais recentes que se tornaram presença habitual nas mesas portuguesas. O [[99|/99]] é um jogo rápido em que cada carta soma ao total da mesa e perde quem passar de 99. As [[Cartas Coloridas|/cartas]] seguem a ideia dos jogos de combinar cores e números, com cartas especiais que saltam jogadores, invertem o sentido ou obrigam a comprar.' },

      { h: 'Onde jogar online' },
      { p: 'No Tuga Games podes jogar Sueca, Bisca, 99, Blackjack, Poker e Cartas Coloridas no browser, grátis, contra bots ou com amigos. Também temos solitários, como o [[Spider|/spider]] e o [[FreeCell|/freecell]], para jogar sozinho.' },
    ],
  },

  {
    slug: 'dicas-palavras-wordle-portugues',
    title: 'Palavras (Wordle em português): as melhores palavras para começar',
    description:
      'Estratégia para o jogo diário de adivinhar palavras em português: que palavras usar na primeira tentativa, como usar as cores, letras repetidas e acentos, e erros a evitar.',
    emoji: '🟩',
    date: '2026-11-27',
    games: ['palavras', 'bombapalavras', 'stop'],
    body: [
      { p: 'Os jogos de adivinhar uma palavra de cinco letras em seis tentativas tornaram-se um hábito diário para muita gente. O nosso [[Palavras|/palavras]] segue essa fórmula, em português de Portugal: todos os dias à meia-noite há uma palavra nova, igual para toda a gente. Neste guia explicamos como pensar cada tentativa para acertar mais vezes e em menos jogadas.' },

      { h: 'Como funciona' },
      { ul: [
        'Escreves uma palavra válida de cinco letras.',
        'Verde: a letra está na palavra e no lugar certo.',
        'Amarelo: a letra está na palavra, mas noutro lugar.',
        'Cinzento: a letra não está na palavra.',
      ] },
      { p: 'Os acentos e a cedilha não contam: escreves "SERAO" e o jogo aceita "serão".' },

      { h: 'A primeira palavra é a mais importante' },
      { p: 'A primeira tentativa não serve para acertar, serve para recolher informação. A palavra ideal tem cinco letras diferentes, várias vogais e consoantes muito comuns em português, como R, S, T, N e L.' },
      { p: 'Algumas boas escolhas para começar:' },
      { ul: [
        'AREIA: testa três vogais (A, E, I) e o R, uma das consoantes mais frequentes.',
        'AUREO: quatro vogais de uma vez. Ótima para descobrir logo as vogais.',
        'POETA: mistura vogais e consoantes comuns.',
        'SERAO: S, R e três vogais, todas muito frequentes.',
        'CARNE ou TORTA: boas para uma segunda tentativa, depois de saberes as vogais.',
      ] },
      { p: 'Uma estratégia muito usada é ter duas palavras de abertura fixas que, juntas, testam as cinco vogais e as consoantes mais comuns. Por exemplo, AUREO seguida de uma palavra com I, S, T e N.' },

      { h: 'Como usar as cores' },
      { ul: [
        'As letras verdes ficam no sítio. Nas tentativas seguintes, mantém-nas lá.',
        'As amarelas têm de mudar de posição. Não as voltes a pôr no mesmo sítio, porque já sabes que não é ali.',
        'As cinzentas estão excluídas. Não as uses outra vez, a não ser que te ajudem a testar outras letras.',
      ] },
      { p: 'O teclado no ecrã mostra as cores de cada letra já usada, por isso olha para ele antes de cada tentativa.' },

      { h: 'Atenção às letras repetidas' },
      { p: 'Um erro comum é esquecer que a mesma letra pode aparecer duas vezes, como em "CASAS" ou "TORTA". Se já tens poucas letras possíveis e nenhuma palavra encaixa, pensa numa com uma letra repetida.' },

      { h: 'Terminações típicas do português' },
      { p: 'Saber como as palavras portuguesas costumam acabar ajuda muito. Terminações frequentes em palavras de cinco letras são -AR, -ER, -IR (verbos), -ADO, -IDO, -OSO, -ÇÃO (escrito CAO), -EIA e -ADA. Se já sabes as três primeiras letras, experimenta mentalmente estas terminações.' },

      { h: 'Quando arriscar' },
      { p: 'Às vezes, à terceira tentativa, ainda há quatro ou cinco palavras possíveis que só diferem numa letra, por exemplo PASTA, PALTA, PARTA. Em vez de as tentar uma a uma, escolhe uma palavra que use várias dessas letras diferentes (S, L, R) de uma só vez. Perdes uma tentativa, mas ficas a saber a resposta.' },

      { h: 'Modos para quem quer mais' },
      { p: 'No Palavras também há Dueto (duas palavras ao mesmo tempo), Quarteto (quatro) e 1vs1 contra um amigo. Se gostas de jogos de palavras, experimenta a [[Bomba de Palavras|/bomba-de-palavras]], onde tens de pensar depressa numa palavra com uma sílaba, e o [[Stop|/stop]], o clássico das categorias.' },
    ],
  },

  {
    slug: 'xadrez-para-principiantes',
    title: 'Xadrez para principiantes: regras básicas e 10 dicas',
    description:
      'Aprende a jogar xadrez: como se movem as peças, o que é xeque e xeque-mate, roque, en passant e promoção, e 10 conselhos simples para ganhares as tuas primeiras partidas.',
    emoji: '♟️',
    date: '2026-11-27',
    games: ['xadrez', 'quatro', 'galo'],
    body: [
      { p: 'O xadrez é um dos jogos de estratégia mais antigos do mundo, com origem na Índia há mais de mil e quinhentos anos. As regras aprendem-se numa tarde, mas há sempre algo novo a descobrir. Este guia é para quem está a começar: explica as regras e dá conselhos práticos para ganhar as primeiras partidas.' },

      { h: 'O tabuleiro e as peças' },
      { p: 'Joga-se num tabuleiro de 8×8 casas, com a casa do canto inferior direito de cada jogador a ser branca. Cada jogador tem 16 peças: 1 rei, 1 dama, 2 torres, 2 bispos, 2 cavalos e 8 peões. As brancas jogam sempre primeiro.' },

      { h: 'Como se move cada peça' },
      { ul: [
        'Rei: uma casa em qualquer direção.',
        'Dama: quantas casas quiser, em linha reta ou na diagonal. É a peça mais forte.',
        'Torre: quantas casas quiser, em linha reta (horizontal ou vertical).',
        'Bispo: quantas casas quiser, na diagonal. Cada bispo fica sempre nas casas da mesma cor.',
        'Cavalo: em "L", duas casas numa direção e uma para o lado. É a única peça que salta por cima das outras.',
        'Peão: anda uma casa em frente (ou duas na primeira jogada) e captura na diagonal, uma casa à frente.',
      ] },

      { h: 'Xeque e xeque-mate' },
      { p: 'Quando o rei está a ser atacado, diz-se que está em xeque. O jogador tem de sair do xeque logo: mover o rei, tapar o ataque com outra peça ou capturar a peça que ataca. Se não houver nenhuma forma de o fazer, é xeque-mate e o jogo acaba.' },
      { p: 'Se um jogador não estiver em xeque mas não tiver nenhuma jogada legal, é "rei afogado" e a partida acaba empatada.' },

      { h: 'Três regras especiais' },
      { ul: [
        'Roque: o rei anda duas casas para o lado de uma torre e a torre salta para o outro lado do rei. Só é possível se nenhuma das duas peças se mexeu, se não houver peças entre elas e se o rei não estiver nem passar por casas atacadas.',
        'Promoção: um peão que chega à última fila transforma-se noutra peça, quase sempre numa dama.',
        'En passant: se um peão avança duas casas e fica ao lado de um peão adversário, este pode capturá-lo como se tivesse avançado só uma casa, mas apenas na jogada imediatamente a seguir.',
      ] },

      { h: '10 dicas para principiantes' },
      { ol: [
        'Controla o centro. As quatro casas do meio do tabuleiro são as mais importantes no início. Avança os peões do rei e da dama.',
        'Desenvolve as peças. Nas primeiras jogadas, tira os cavalos e os bispos das casas iniciais.',
        'Não mexas a dama cedo. Se a tirares logo, o adversário vai atacá-la com peças menores e ganhar tempo.',
        'Faz o roque cedo. Põe o rei a salvo e liga as torres.',
        'Não movas a mesma peça duas vezes na abertura sem uma boa razão.',
        'Antes de cada jogada, pergunta: o que é que o meu adversário quer fazer? Muitas partidas perdem-se por não ver uma ameaça simples.',
        'Vê se as tuas peças estão defendidas. Peças soltas são alvos fáceis.',
        'Conhece o valor das peças: peão 1, cavalo e bispo 3, torre 5, dama 9. Não troques uma torre por um cavalo sem motivo.',
        'Quando estiveres em vantagem, troca peças. Com menos peças no tabuleiro, a vantagem pesa mais.',
        'Aprende os mates básicos: dama e rei contra rei, e torre e rei contra rei. São a base para ganhar finais.',
      ] },

      { h: 'Praticar online' },
      { p: 'No [[Xadrez do Tuga Games|/xadrez]] podes jogar contra o computador em vários níveis, do fácil ao difícil, ou contra um amigo. Começa pelo nível fácil e vai subindo à medida que ganhas confiança. Se quiseres algo mais rápido para aquecer o raciocínio, experimenta o [[4 em Linha|/quatro-em-linha]] ou o [[Jogo do Galo|/galo]].' },
    ],
  },

  {
    slug: 'jogos-de-festa-para-jogar-com-amigos',
    title: 'Jogos de festa para jogar com amigos (ao vivo ou online)',
    description:
      'Ideias de jogos para festas, jantares e chamadas com amigos: Stop, 2 Verdades 1 Mentira, Desenha e Adivinha, Continua a Frase, Jogo dos Memes e Emoji Battle, com dicas para cada um.',
    emoji: '🎉',
    date: '2026-11-27',
    games: ['stop', 'verdades', 'desenho', 'frase', 'memes', 'emojis'],
    body: [
      { p: 'Um bom jogo de festa tem três ingredientes: regras que se explicam em meio minuto, rondas curtas e muitas oportunidades para rir. Não interessa quem ganha, interessa que toda a gente participe, incluindo quem diz "eu não tenho jeito para jogos".' },
      { p: 'Estes são os jogos de festa que mais funcionam, tanto à mesa como numa chamada com amigos à distância. Todos podem ser jogados online no Tuga Games, com o telemóvel de cada um.' },

      { h: 'Stop' },
      { p: 'Sorteia-se uma letra e cada jogador tem de escrever uma palavra para cada categoria: nome, país, animal, fruta, profissão, marca... Quem acabar primeiro diz "Stop!" e todos param. Respostas únicas valem mais do que respostas repetidas.' },
      { p: 'Dica: inventem categorias novas para cada grupo, como "desculpa para chegar atrasado" ou "coisa que se leva para a praia". O [[Stop online|/stop]] conta os pontos sozinho e deixa votar nas respostas duvidosas.' },

      { h: '2 Verdades 1 Mentira' },
      { p: 'Cada jogador diz três afirmações sobre si próprio: duas verdadeiras e uma falsa. Os outros tentam adivinhar qual é a mentira. É ótimo para grupos em que nem todos se conhecem bem, e surpreendente em grupos de amigos de longa data.' },
      { p: 'Dica: a melhor mentira é plausível e as melhores verdades parecem inventadas. [[Jogar 2 Verdades 1 Mentira|/2-verdades-1-mentira]].' },

      { h: 'Desenha e Adivinha' },
      { p: 'Um jogador recebe uma palavra e tem de a desenhar; os outros tentam adivinhar o mais depressa possível. Não é preciso saber desenhar, aliás, quanto pior o desenho, mais divertido.' },
      { p: 'Dica: começa pela forma geral e pelo contexto (um quadrado com rodas para "carro") em vez de detalhes. [[Jogar Desenha e Adivinha|/desenha-e-adivinha]].' },

      { h: 'Continua a Frase' },
      { p: 'Um jogo de escrita criativa: o jogo dá o início de uma frase e cada jogador completa-a da forma mais original ou engraçada. Depois votam todos na melhor. Funciona bem com grupos com sentido de humor e é uma boa alternativa para quem não gosta de desenhar.' },
      { p: '[[Jogar Continua a Frase|/continua-a-frase]].' },

      { h: 'Jogo dos Memes' },
      { p: 'Aparece uma imagem e cada um escreve a legenda que acha mais engraçada. Na votação, ninguém sabe quem escreveu o quê, o que dá algumas surpresas.' },
      { p: 'Dica: as legendas que funcionam melhor são as que fazem referência a coisas que o grupo conhece. [[Jogar o Jogo dos Memes|/memes]].' },

      { h: 'Emoji Battle' },
      { p: 'Uma sequência de emojis representa um filme, uma série ou uma música, e ganha quem adivinhar primeiro. É ótimo como primeiro jogo da noite, porque é rápido e não precisa de explicação. Se quiseres um desafio a solo, há o [[Emoji do Dia|/emoji-do-dia]], com cinco desafios novos todos os dias.' },
      { p: '[[Jogar Emoji Battle|/emoji-battle]].' },

      { h: 'Dicas para uma boa noite de jogos' },
      { ul: [
        'Começa com um jogo rápido e fácil, para aquecer, e deixa os mais longos para depois.',
        'Alterna jogos de rapidez (Emoji Battle, Stop) com jogos criativos (Memes, Continua a Frase).',
        'Não deixes ninguém de fora: escolhe jogos para o número de pessoas que estão.',
        'Numa chamada à distância, usa uma app de voz e o jogo no browser: assim todos falam e jogam ao mesmo tempo.',
        'Faz uma tabela de pontos da noite, com um prémio simbólico para o vencedor.',
      ] },
      { p: 'Mais ideias na lista dos [[10 melhores jogos para jogar no Discord|/guias/melhores-jogos-para-jogar-no-discord]].' },
    ],
  },
]

export const GUIDES_PATH = '/guias'
export const articlePath = (a) => `${GUIDES_PATH}/${a.slug}`
export const articleBySlug = (slug) => ARTICLES.find((a) => a.slug === slug)
export const articlesForGame = (key) => ARTICLES.filter((a) => a.games.includes(key))

// Texto simples (sem marcação de links), para contar palavras e para o Google.
export const plain = (s) => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
