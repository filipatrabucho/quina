// Guias e artigos do site (secção /guias): textos originais sobre os jogos,
// com regras completas, estratégia e curiosidades. Cada guia liga aos jogos
// de que fala (e cada jogo mostra os guias relacionados).
//
// Formato de cada bloco: { h: 'Subtítulo' } | { p: 'Parágrafo' } | { ul: [...] } | { ol: [...] }
// Num parágrafo, [[texto|/caminho]] vira um link interno.

export const ARTICLES = [
  {
    slug: 'jogadas-de-sueca-dos-bons-jogadores',
    title: '6 jogadas de Sueca que separam os bons jogadores',
    description:
      'Quando carregar pontos, com que trunfo cortar, quando puxar trunfo e como contar as cartas: seis situações de Sueca explicadas com exemplos, para ganhares mais mãos.',
    emoji: '♣️',
    date: '2026-12-22',
    games: ['sueca', 'bisca'],
    body: [
      { p: 'Saber as regras da Sueca é fácil. O que distingue quem ganha a maior parte das mãos é decidir bem nas situações que se repetem em todas as partidas. Juntámos seis, com exemplos concretos. Se ainda estás a aprender, lê primeiro as [[regras da Sueca|/guias/regras-da-sueca]].' },

      { h: '1. O parceiro está a ganhar: carrega' },
      { p: 'O trunfo é copas. Um adversário sai com o 4 de espadas, o teu parceiro joga o Ás de espadas e o outro adversário assiste com o 3. És o último a jogar e tens o 7 e o 2 de espadas. A vaza já é da tua equipa, porque ninguém joga depois de ti. Jogar o 2 seria desperdiçar 10 pontos: joga o 7.' },
      { p: 'A regra é simples: quando a vaza é de certeza da tua equipa, junta-lhe os pontos que puderes. O cuidado está no "de certeza". Se ainda falta jogar um adversário que pode cortar ou jogar uma carta mais alta, carregar pode ser oferecer-lhe os pontos.' },

      { h: '2. Corta com o trunfo que chega' },
      { p: 'Quando não tens o naipe que saiu e decides cortar, a pergunta é: que trunfo chega? Se és o último e ninguém cortou, qualquer trunfo ganha a vaza, por isso usa o mais baixo. Guarda o Ás e o 7 de trunfo, que juntos valem 21 pontos e são as cartas mais fortes da mão.' },
      { p: 'Se ainda falta jogar alguém, pensa se essa pessoa também pode cortar. Se um adversário que joga depois de ti já mostrou que não tem esse naipe, pode cortar por cima do teu trunfo baixo, e a vaza muda de dono. Aí vale a pena cortar mais alto, ou não cortar e largar uma carta sem pontos.' },

      { h: '3. Puxa trunfo quando tens muitos' },
      { p: 'Puxar trunfo é sair com trunfo para obrigar os outros a gastarem os deles. Com cinco ou seis trunfos, incluindo cartas altas, vale quase sempre a pena fazê-lo cedo: cada volta de trunfo tira trunfos aos adversários, e quando eles acabarem, os teus Ases dos outros naipes já não podem ser cortados.' },
      { p: 'Com poucos trunfos, o raciocínio é o contrário: puxar trunfo gasta os teus e ajuda quem tem mais. Repara também que, ao puxar trunfo, o teu parceiro é obrigado a assistir e gasta os dele. Se ele já mostrou que tem poucos, guarda os teus para cortar vazas com pontos.' },

      { h: '4. Conta os trunfos' },
      { p: 'Há sempre 10 trunfos em cada mão, e um deles toda a gente conhece: a carta virada, que fica na mão de quem baralhou até ele a jogar. Contar os trunfos que já saíram é a forma mais simples de saber quando o teu trunfo passou a ser o mais alto.' },
      { p: 'Um exemplo: o trunfo é ouros e a carta virada foi o Rei de ouros. Já saíram o Ás e o 7 de ouros, mas o Rei ainda não apareceu. Então sabes duas coisas: o Rei é o trunfo mais alto que resta, e está na mão de quem baralhou. Se esse jogador ainda joga depois de ti, o teu Valete de ouros não está seguro.' },
      { p: 'Não é preciso decorar todas as cartas. Basta contar os trunfos e lembrar onde estão o Ás e o 7 de cada naipe, que valem 84 dos 120 pontos.' },

      { h: '5. Lê os naipes que faltam' },
      { p: 'Cada vez que alguém corta ou balda, está a dizer que já não tem aquele naipe. É informação de graça. Se um adversário cortou a primeira vaza de paus, sair com o Ás de paus é dar-lhe 11 pontos. Se foi o teu parceiro que cortou, sair a paus pode ser a melhor jogada, porque ele volta a cortar e a vaza é vossa, a não ser que um adversário também já não tenha paus e corte por cima.' },

      { h: '6. Sabe quando a mão já está ganha' },
      { p: 'Com mais de 60 pontos, a mão está ganha. A partir daí o objetivo muda: com 91 é capote, que vale 2 jogos, e com os 120 é bandeira, que vale 4. Por isso conta os pontos durante a mão, não só no fim. Uma forma rápida é contar os Ases e os Setes: três Ases e três Setes já são 63 pontos.' },
      { p: 'O mesmo vale ao contrário. Se os adversários já passaram dos 60, deixa de arriscar para ganhar a mão e passa a defender. Basta a tua equipa fazer 30 pontos para não haver capote, e cada vaza com pontos conta para isso.' },

      { h: 'Treinar' },
      { p: 'A melhor maneira de interiorizar isto é jogar muitas mãos. Na [[Sueca online|/sueca]] do Tuga Games podes jogar contra bots, sem conta, e experimentar cada uma destas situações com calma. Quando te sentires à vontade, cria uma mesa e chama os amigos. Se gostas de jogos de vazas, a [[Bisca|/bisca]] usa as mesmas cartas e os mesmos pontos, mas com outra estratégia: explicamos tudo no [[guia da Bisca|/guias/como-jogar-bisca]].' },
    ],
  },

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
  {
    slug: 'regras-do-domino',
    title: 'Regras do Dominó: como jogar e estratégias para ganhar',
    description:
      'Guia completo do Dominó com 28 pedras: distribuição, quem começa, como encostar as pedras, comprar ao monte, jogo fechado, contagem de pontos e as estratégias de quem joga no café.',
    emoji: '🁫',
    date: '2026-11-28',
    games: ['domino'],
    body: [
      { p: 'O Dominó é um daqueles jogos que parece simples à primeira vista e que, depois de umas partidas, se revela cheio de estratégia. Em Portugal joga-se muito nos cafés, nas coletividades e nas férias, quase sempre a quatro e em equipas, com um barulho característico de pedras a bater na mesa.' },
      { p: 'Neste guia explicamos as regras da versão mais comum, com o jogo de duplo seis, e as estratégias que fazem a diferença.' },

      { h: 'As pedras' },
      { p: 'Um jogo de duplo seis tem 28 pedras. Cada pedra tem dois lados com um número de 0 (branco) a 6, e há uma pedra para cada combinação possível: do 0-0 ao 6-6. As sete pedras com os dois lados iguais chamam-se duplos.' },
      { p: 'Um pormenor útil para a estratégia: cada número aparece em exatamente 7 pedras. Por exemplo, as pedras com o 3 são 3-0, 3-1, 3-2, 3-3, 3-4, 3-5 e 3-6.' },

      { h: 'Distribuição e quem começa' },
      { ul: [
        'Baralham-se as pedras viradas para baixo e cada jogador tira 7.',
        'A 2 ou 3 jogadores, as pedras que sobram ficam no monte para comprar.',
        'A 4 jogadores, ficam todas distribuídas: não há monte. Joga-se em duas equipas de dois, com os parceiros frente a frente.',
        'Na primeira mão começa quem tem o duplo mais alto, normalmente o 6-6. Nas mãos seguintes começa quem ganhou a anterior.',
      ] },

      { h: 'Como se joga' },
      { p: 'Joga-se à vez, no sentido do relógio. Na tua vez encostas uma pedra a uma das duas pontas da corrente, de forma a que o número que encosta seja igual ao da ponta. Se a ponta mostra um 4, só podes encostar uma pedra que tenha um 4.' },
      { p: 'Se não tens nenhuma pedra que sirva:' },
      { ul: [
        'Com monte, compras pedras até encontrares uma que dê para jogar.',
        'Sem monte (ou a 4 jogadores), passas a vez. Nos cafés diz-se "passo" e bate-se com os nós dos dedos na mesa.',
      ] },

      { h: 'Como acaba uma mão' },
      { p: 'Há duas formas de acabar:' },
      { ul: [
        'Dominó: um jogador coloca a última pedra e fica sem nenhuma. Ele (ou a sua equipa) ganha a mão.',
        'Jogo fechado: ninguém consegue jogar, porque os números das pontas já não aparecem em mais nenhuma pedra disponível. Nesse caso contam-se os pontos das pedras que cada um tem na mão, e ganha quem tiver menos.',
      ] },

      { h: 'A pontuação' },
      { p: 'Quem ganha a mão soma os pontos de todas as pedras que ficaram nas mãos dos adversários (a soma das pintas). A partida acaba quando alguém chega ao total combinado, que costuma ser 100 pontos. Há mesas que jogam a 50 ou a 200, e outras que contam só as mãos ganhas: combina antes de começar.' },

      { h: 'Estratégias para ganhar' },
      { ul: [
        'Livra-te das pedras pesadas. O 6-6, o 6-5 e o 5-5 valem muitos pontos. Se o jogo fechar e as tiveres na mão, contam contra ti.',
        'Joga os números de que tens mais. Se tens quatro pedras com o 2, tenta deixar 2 nas pontas: é mais provável que consigas jogar e que os adversários não consigam.',
        'Não fiques com um número isolado. Ficar com uma única pedra de um número que já ninguém joga é perigoso, porque podes não ter onde a pôr.',
        'Repara quando alguém passa. Se um adversário passou com um 5 e um 1 nas pontas, sabes que não tem nenhuma pedra com 5 nem com 1. Usa isso para o bloquear.',
        'Conta as pedras de cada número. Como cada número aparece 7 vezes, se já saíram seis pedras com o 4 e tens a sétima, só tu podes jogar nessa ponta.',
        'A 4, joga para o parceiro. Se o teu parceiro jogou um número, ele provavelmente tem mais desse número: deixa-o nas pontas. E evita "tapar" o número que ele acabou de abrir.',
        'Pensa no fecho. Quando estás com poucos pontos na mão e os adversários têm muitas pedras, fechar o jogo pode ser a melhor jogada.',
      ] },

      { h: 'Jogar Dominó online' },
      { p: 'No [[Dominó do Tuga Games|/domino]] jogas com as 28 pedras do duplo seis: a 2 ou 3 jogadores com monte, ou a 4 em equipas. Os lugares que faltarem ficam com bots, e contra bots podes jogar sem conta. O jogo trata de comprar, passar e contar os pontos, por isso é uma boa forma de treinar a estratégia antes da próxima partida no café.' },
    ],
  },

  {
    slug: 'poker-texas-holdem-para-principiantes',
    title: "Poker Texas Hold'em para principiantes: regras, mãos e estratégia",
    description:
      "Aprende a jogar Poker Texas Hold'em: blinds, flop, turn e river, ordem das mãos, quando apostar, pagar ou desistir, e os erros mais comuns de quem está a começar.",
    emoji: '♣️',
    date: '2026-11-28',
    games: ['poker', 'blackjack'],
    body: [
      { p: "O Texas Hold'em é a variante de poker mais jogada no mundo, nos casinos, na televisão e entre amigos. As regras aprendem-se em dez minutos, mas jogar bem exige paciência, atenção aos outros jogadores e alguma matemática simples. Este guia é para quem nunca jogou ou joga só de vez em quando." },
      { p: 'Nota: no Tuga Games o poker joga-se só com fichas a fingir, sem dinheiro real. É a melhor forma de aprender sem arriscar nada.' },

      { h: 'O objetivo' },
      { p: 'Ganhar fichas aos outros jogadores. Em cada mão, as apostas vão para o pote, e quem ganha a mão leva o pote todo. Ganha-se de duas maneiras: tendo a melhor mão no fim, ou fazendo os outros desistirem antes disso.' },

      { h: 'As blinds e o dealer' },
      { p: 'Um botão marca o "dealer" de cada mão e roda pela mesa. Os dois jogadores à esquerda do dealer põem apostas obrigatórias antes de verem as cartas: a small blind e a big blind (normalmente o dobro da small). As blinds garantem que há sempre algo no pote para disputar. Em formato torneio, sobem ao longo do jogo para que a partida não dure para sempre.' },

      { h: 'Como decorre uma mão' },
      { ol: [
        'Pré-flop: cada jogador recebe 2 cartas fechadas, só para si. Há uma ronda de apostas, a começar no jogador à esquerda da big blind.',
        'Flop: aparecem 3 cartas abertas no meio da mesa, que todos podem usar. Nova ronda de apostas.',
        'Turn: aparece uma 4.ª carta na mesa. Nova ronda de apostas.',
        'River: aparece a 5.ª e última carta. Última ronda de apostas.',
        'Showdown: os jogadores que restam mostram as cartas. Ganha a melhor mão de 5 cartas, usando qualquer combinação das 2 da mão e das 5 da mesa.',
      ] },
      { p: 'Em cada ronda de apostas, na tua vez podes: desistir (deitar as cartas fora e perder o que já apostaste), passar (se ninguém apostou ainda), pagar (igualar a aposta) ou aumentar (apostar mais).' },

      { h: 'A ordem das mãos' },
      { p: 'Da mais forte para a mais fraca:' },
      { ol: [
        'Sequência de cor: cinco cartas seguidas do mesmo naipe (a mais alta, de 10 a Ás, é o royal flush).',
        'Póquer: quatro cartas do mesmo valor.',
        'Full house: um trio e um par.',
        'Cor: cinco cartas do mesmo naipe.',
        'Sequência: cinco cartas seguidas de naipes diferentes.',
        'Trio: três cartas do mesmo valor.',
        'Dois pares.',
        'Par.',
        'Carta alta: quando ninguém tem nada, ganha a carta mais alta.',
      ] },

      { h: 'Que mãos jogar' },
      { p: 'O erro número um dos principiantes é jogar demasiadas mãos. Duas cartas quaisquer raramente valem a pena. Como regra simples para começar:' },
      { ul: [
        'Joga quase sempre: pares altos (Ases, Reis, Damas, Valetes) e Ás-Rei.',
        'Joga muitas vezes: pares médios, Ás-Dama, Ás-Valete, Rei-Dama, sobretudo se forem do mesmo naipe.',
        'Joga com cuidado: pares baixos e cartas seguidas do mesmo naipe (como 8-9 de copas), de preferência quando és dos últimos a falar e a aposta é barata.',
        'Deita fora: cartas baixas e soltas, como 7-2 ou 9-3 de naipes diferentes.',
      ] },

      { h: 'A posição conta muito' },
      { p: 'Quem fala depois dos outros numa ronda tem uma grande vantagem: já sabe o que eles fizeram. Por isso, joga mais mãos quando estás perto do dealer (és dos últimos a falar) e menos quando és dos primeiros, logo a seguir às blinds.' },

      { h: 'Erros comuns de principiantes' },
      { ul: [
        'Pagar só para ver. Pagar apostas atrás de apostas com uma mão fraca, à espera de um milagre no river, é a forma mais rápida de perder fichas.',
        'Nunca apostar. Se tens uma boa mão, aposta: obrigas os outros a pagar para continuar e ganhas potes maiores.',
        'Fazer bluff a jogadores que pagam tudo. O bluff só funciona contra quem é capaz de desistir.',
        'Apaixonar-se por um par de Ases. É a melhor mão inicial, mas depois do flop pode já não ser a melhor da mesa.',
        'Esperar demasiado num torneio. Quando as blinds sobem, as tuas fichas valem cada vez menos: com poucas fichas, escolhe uma boa mão e vai all-in.',
      ] },

      { h: 'Praticar' },
      { p: 'No [[Poker do Tuga Games|/poker]] jogas em formato torneio contra bots ou numa mesa com até 6 amigos, sempre com fichas a fingir. Se preferires um jogo de cartas de casino mais simples, experimenta o [[Blackjack|/blackjack]].' },
    ],
  },

  {
    slug: 'estrategia-colonos',
    title: 'Estratégia para Colonos: como chegar primeiro aos 10 pontos',
    description:
      'Dicas para jogos de colonizar uma ilha como o Colonos: onde pôr as primeiras aldeias, que números escolher, que recursos valem mais, como trocar, quando usar o ladrão e como chegar aos 10 pontos.',
    emoji: '🏝️',
    date: '2026-11-28',
    games: ['colonos'],
    body: [
      { p: 'O [[Colonos|/colonos]] é um jogo de tabuleiro de estratégia e negociação: cada jogador coloniza uma ilha, junta recursos, constrói estradas, aldeias e cidades e troca com os outros até chegar aos 10 pontos. Os dados trazem sorte, mas os bons jogadores ganham muito mais vezes do que os outros. A diferença está quase toda nas decisões do início e na forma de trocar.' },

      { h: 'Relembrar o essencial' },
      { ul: [
        'Estrada: madeira e tijolo.',
        'Aldeia: madeira, tijolo, lã e trigo. Vale 1 ponto.',
        'Cidade (melhorar uma aldeia): 2 trigo e 3 minério. Vale 2 pontos e produz o dobro.',
        'Carta de desenvolvimento: lã, trigo e minério.',
        'Estrada mais longa (5 ou mais) e maior exército (3 ou mais cavaleiros) valem 2 pontos cada.',
      ] },

      { h: 'As primeiras aldeias decidem muito' },
      { p: 'As duas aldeias iniciais são as decisões mais importantes do jogo. Três regras ajudam:' },
      { ol: [
        'Escolhe números prováveis. Com dois dados, o 6 e o 8 saem cinco vezes em cada 36 lançamentos, o 5 e o 9 quatro vezes, o 4 e o 10 três vezes, o 3 e o 11 duas, e o 2 e o 12 só uma. Um cruzamento com 6, 8 e 5 produz muito mais do que um com 2, 12 e 3.',
        'Diversifica os recursos. Ter acesso a quatro ou cinco recursos diferentes significa depender menos de trocas.',
        'Pensa no plano. Madeira e tijolo servem para estradas e aldeias (expandir); trigo e minério servem para cidades e cartas (crescer no mesmo sítio). Escolhe um caminho e posiciona-te para ele.',
      ] },
      { p: 'Lembra-te que a segunda aldeia dá logo recursos dos terrenos à volta: escolhe-a também a pensar no que precisas para as primeiras construções.' },

      { h: 'Os portos' },
      { p: 'Trocar com o banco custa 4 cartas iguais por 1. Um porto 3:1 baixa esse custo para 3, e um porto 2:1 deixa trocar 2 cartas de um recurso específico por qualquer outro. Se produzes muito de um recurso, uma aldeia no porto 2:1 desse recurso transforma o excesso em tudo o que precisas.' },

      { h: 'Trocar com os outros' },
      { ul: [
        'Troca cedo e muitas vezes. Ficar à espera de que os dados te deem exatamente o que precisas é a forma mais lenta de jogar.',
        'Não troques com quem está à frente. Ajudar o líder a construir a última cidade é ajudá-lo a ganhar.',
        'Oferece trocas que pareçam justas para os dois. Um jogador que só faz propostas abusivas deixa de receber respostas.',
      ] },

      { h: 'O ladrão' },
      { p: 'Quando sai um 7, ninguém produz e o ladrão move-se. Quem tem mais de 7 cartas na mão descarta metade, por isso não acumules cartas sem as usar. Quando és tu a mover o ladrão, põe-no no terreno mais produtivo do jogador que vai à frente, de preferência num número 6 ou 8, e rouba-lhe uma carta.' },

      { h: 'Cidades: o caminho mais rápido para os pontos' },
      { p: 'Uma cidade vale 2 pontos e duplica a produção desse cruzamento. Depois de teres três ou quatro aldeias, melhorar as que estão nos melhores números costuma valer mais do que continuar a expandir, sobretudo quando o espaço livre na ilha começa a acabar.' },

      { h: 'Contar os pontos dos outros' },
      { p: 'Aos 7 ou 8 pontos, um jogador está perto de ganhar: uma cidade, a estrada mais longa ou o maior exército podem acabar o jogo de repente. Repara em quem está perto dos 10 e junta-te aos outros para o travar: deixa de trocar com ele e põe-lhe o ladrão em cima.' },

      { h: 'Jogar Colonos online' },
      { p: 'No [[Colonos do Tuga Games|/colonos]] jogas de 2 a 4 jogadores online, ou sozinho contra 1 a 3 bots, sem conta. É uma boa forma de testar estratégias diferentes: experimenta uma partida a expandir com estradas e outra a crescer com cidades, e vê qual resulta melhor.' },
    ],
  },

  {
    slug: 'como-ganhar-no-spider-e-freecell',
    title: 'Como ganhar no Spider e no FreeCell: dicas para os solitários clássicos',
    description:
      'Estratégias para os dois solitários mais famosos do computador: colunas vazias, células livres, ordem das jogadas e como planear para ganhar mais partidas no Spider e no FreeCell.',
    emoji: '🕸️',
    date: '2026-11-28',
    games: ['spider', 'freecell'],
    body: [
      { p: 'Quem usou um computador com Windows nos anos 90 ou 2000 conhece bem o Spider e o FreeCell. São solitários: joga-se sozinho, contra as cartas. A grande diferença em relação ao Solitário clássico é que dependem muito mais de estratégia do que de sorte. No FreeCell, quase todos os jogos têm solução; no Spider, planear bem faz a diferença entre ganhar e ficar sem jogadas.' },

      { h: 'Spider: as regras em resumo' },
      { ul: [
        'Usam-se dois baralhos (104 cartas) em 10 colunas, com o resto no monte.',
        'Podes pôr uma carta em cima de outra de valor imediatamente acima, de qualquer naipe.',
        'Só podes mover várias cartas de uma vez se forem seguidas e do mesmo naipe.',
        'Quando não tiveres jogadas, dás 10 cartas novas do monte, uma por coluna.',
        'Uma sequência completa, do Rei ao Ás do mesmo naipe, sai da mesa. Ganhas quando saírem as 8.',
      ] },

      { h: 'Spider: estratégia' },
      { ol: [
        'Esvazia uma coluna o mais cedo possível. Uma coluna vazia é a ferramenta mais poderosa do jogo: deixa-te arrumar sequências, mudar cartas de sítio e desbloquear cartas viradas para baixo.',
        'Dá prioridade a destapar cartas viradas para baixo. Cada carta destapada é informação nova e, muitas vezes, uma jogada nova.',
        'Quando tens várias jogadas possíveis, prefere a que junta cartas do mesmo naipe. Uma sequência de naipes misturados não sai da mesa e não se pode mover de uma vez.',
        'Não te apresses a dar cartas do monte. Antes de cada distribuição, faz todas as jogadas úteis que conseguires, e tenta não deixar Reis no fundo de colunas cheias.',
        'Usa o desfazer para explorar. Se não tens a certeza de qual jogada é melhor, experimenta e volta atrás.',
      ] },
      { p: 'Se nunca jogaste, começa com 1 naipe: aprendes a lógica do jogo sem a dificuldade de separar naipes. Depois passa para 2 e, quando ganhares com frequência, para 4.' },

      { h: 'FreeCell: as regras em resumo' },
      { ul: [
        'As 52 cartas estão todas à vista, em 8 colunas.',
        'Nas colunas, uma carta vai para cima de outra de cor diferente e valor imediatamente acima (um 7 vermelho em cima de um 8 preto).',
        'Há 4 células livres, cada uma guarda uma carta temporariamente.',
        'O objetivo é levar todas as cartas para as 4 fundações, uma por naipe, do Ás ao Rei.',
      ] },

      { h: 'FreeCell: estratégia' },
      { ol: [
        'Antes de mexer, olha. Como todas as cartas estão à vista, procura onde estão os Ases e os 2 e planeia as primeiras jogadas para os libertar.',
        'Poupa as células livres. Cada célula ocupada reduz o número de cartas que consegues mover de uma vez. Uma célula cheia sem plano é uma célula perdida.',
        'Esvaziar uma coluna vale mais do que uma célula livre: numa coluna vazia cabe uma sequência inteira, numa célula só cabe uma carta.',
        'Não mandes cartas para as fundações à pressa. Às vezes um 3 vermelho ainda faz falta numa coluna para receber um 2 preto.',
        'Quando não sabes o que fazer, desfaz e tenta outro caminho. Cada jogo tem um número e é sempre igual, por isso podes recomeçar e aplicar o que aprendeste.',
      ] },

      { h: 'Curiosidade: o jogo impossível' },
      { p: 'Das primeiras 32 000 distribuições numeradas do FreeCell clássico, só uma não tem solução: a n.º 11982. Todas as outras podem ser ganhas com as jogadas certas. Se estás preso num jogo, a solução existe quase de certeza.' },

      { h: 'Jogar online' },
      { p: 'No Tuga Games podes jogar [[Spider|/spider]] (1, 2 ou 4 naipes) e [[FreeCell|/freecell]] grátis, no computador ou no telemóvel, com desfazer ilimitado e o jogo guardado se fechares a página. Com conta, as vitórias contam para as medalhas e para o ranking.' },
    ],
  },

  {
    slug: 'categorias-e-dicas-para-o-stop',
    title: 'Stop: dicas para ganhar e ideias de categorias',
    description:
      'Como ganhar mais pontos no Stop (o jogo das categorias): estratégia para respostas únicas, letras difíceis, palavras de reserva para cada categoria e ideias de categorias novas para jogar em casa.',
    emoji: '✋',
    date: '2026-11-28',
    games: ['stop', 'palavras', 'bombapalavras'],
    body: [
      { p: 'O Stop é um dos jogos de palavras mais populares em Portugal: sai uma letra e todos têm de preencher categorias como nome, país, animal ou comida com palavras começadas por essa letra. Quem acabar primeiro diz "Stop!" e todos param. Joga-se na escola, em viagens de carro e, hoje em dia, também online.' },
      { p: 'Parece um jogo de rapidez, e é, mas há truques que fazem uma grande diferença nos pontos.' },

      { h: 'Como funcionam os pontos' },
      { p: 'No [[Stop do Tuga Games|/stop]], cada resposta vale 20 pontos se fores o único a responder nessa categoria, 10 se a tua resposta for diferente das dos outros e 5 se for repetida. Respostas inválidas podem ser anuladas pelos votos dos outros jogadores. Ou seja: ser original vale até quatro vezes mais do que dar a resposta óbvia.' },

      { h: 'Estratégia: evita a primeira palavra' },
      { p: 'A primeira palavra que te vem à cabeça é, quase sempre, a mesma que vem à cabeça dos outros. Para animal com "C", toda a gente pensa em "cão" ou "cavalo". "Camaleão" ou "caracol" valem mais. Treina-te para escrever a segunda ou terceira ideia, desde que não percas demasiado tempo.' },

      { h: 'Estratégia: a ordem importa' },
      { ul: [
        'Começa pelas categorias mais fáceis para ti, para garantir pontos.',
        'Se ficares preso numa categoria, salta-a e volta depois. Uma casa vazia custa menos do que perder a ronda inteira porque alguém disse "Stop!".',
        'Se fores rápido, carrega em Stop assim que acabares: apanhas os outros com casas por preencher.',
      ] },

      { h: 'Palavras de reserva para as categorias clássicas' },
      { p: 'Os bons jogadores têm, na cabeça, palavras menos óbvias para as letras mais comuns. Alguns exemplos:' },
      { ul: [
        'Nome: Bernardo, Diogo, Filipa, Gonçalo, Leonor, Mafalda, Rodrigo, Tomás.',
        'País ou cidade: Bragança, Dinamarca, Évora, Finlândia, Guarda, Luanda, Marrocos, Nepal, Ovar, Tavira.',
        'Animal: abutre, baleia, camaleão, doninha, esquilo, flamingo, gazela, hiena, lince, mocho, ouriço, pinguim, raposa, toupeira.',
        'Comida: alheira, bacalhau, cozido, empada, francesinha, gaspacho, lampreia, migas, pastel de nata, rojões, sardinha, tripas.',
        'Objeto: agrafador, balde, cabide, dedal, escadote, funil, guarda-chuva, isqueiro, lanterna, martelo, regador, tesoura.',
        'Profissão: arquiteto, bombeiro, canalizador, dentista, enfermeiro, farmacêutico, jardineiro, marceneiro, nadador-salvador, pasteleiro, sapateiro.',
      ] },

      { h: 'Letras difíceis' },
      { p: 'Letras como Q, X, Z ou J apanham muita gente desprevenida. Vale a pena ter uma resposta preparada para cada categoria:' },
      { ul: [
        'Q: Quim, Quénia, quati (um animal da América do Sul), queijada, quadro, químico.',
        'X: Xavier, Xangai, xarroco (um peixe), xerém, xaile, xerife.',
        'Z: Zé, Zâmbia, zebra, zimbro, zarabatana, zelador.',
        'J: Joana, Japão, javali, jardineira, jarra, joalheiro.',
      ] },

      { h: 'Ideias de categorias para jogar em casa' },
      { p: 'Quando jogas em papel, podes inventar as categorias que quiseres. Algumas que dão sempre boas risadas:' },
      { ul: [
        'Desculpa para chegar atrasado.',
        'Coisa que se leva para a praia.',
        'Nome de cão.',
        'Personagem de desenhos animados.',
        'Coisa que se encontra numa cozinha.',
        'Banda ou cantor português.',
        'Palavra que rima com o teu nome.',
        'Prenda de Natal má.',
      ] },

      { h: 'Treinar o vocabulário' },
      { p: 'Se gostas do Stop, há outros jogos que treinam o mesmo músculo: o [[Palavras|/palavras]], com uma palavra nova todos os dias, e a [[Bomba de Palavras|/bomba-de-palavras]], onde tens de pensar numa palavra com uma sílaba antes de a bomba rebentar.' },
    ],
  },

  {
    slug: 'estrategia-4-em-linha-galo-batalha-naval',
    title: 'Estratégia para 4 em Linha, Jogo do Galo e Batalha Naval',
    description:
      'Como ganhar (ou nunca perder) nos três jogos de tabuleiro mais clássicos: ameaças duplas no 4 em Linha, garfos no Jogo do Galo e padrões de tiro na Batalha Naval.',
    emoji: '🎯',
    date: '2026-11-28',
    games: ['quatro', 'galo', 'naval', 'xadrez'],
    body: [
      { p: 'São três jogos que quase toda a gente aprendeu em criança, muitas vezes com papel e caneta. Têm regras simples e partidas rápidas, mas escondem estratégias bem definidas. Quem as conhece ganha muito mais vezes, mesmo contra o computador.' },

      { h: 'Jogo do Galo: nunca perder' },
      { p: 'O Jogo do Galo é um jogo "resolvido": se os dois jogadores jogarem sem erros, acaba sempre empatado. Isso quer dizer que o objetivo realista contra um bom adversário é não perder, e contra um adversário distraído é aproveitar o primeiro erro.' },
      { ul: [
        'Quem começa deve jogar no centro ou num canto. O centro é a jogada mais segura; o canto prepara mais armadilhas.',
        'Se o adversário começou no centro, responde num canto. Responder num lado é um erro clássico que pode dar a vitória ao outro.',
        'Se o adversário começou num canto, responde no centro.',
        'Procura o garfo: uma jogada que cria duas linhas de dois ao mesmo tempo. O adversário só consegue tapar uma.',
        'Regra de ouro: antes de atacares, vê se o adversário tem uma linha de dois por tapar.',
      ] },

      { h: '4 em Linha: pensar em ameaças' },
      { p: 'No 4 em Linha as peças caem até ao fundo da coluna, o que muda tudo: não podes jogar onde quiseres, só no topo de cada coluna. Com jogo perfeito, quem começa ganha, mas só se começar na coluna do meio.' },
      { ul: [
        'Controla o centro. A coluna do meio faz parte de mais linhas de quatro do que qualquer outra. As colunas ao lado dela são as seguintes em importância.',
        'Cria ameaças duplas. Tal como o garfo no Jogo do Galo, duas ameaças de quatro ao mesmo tempo são impossíveis de defender.',
        'Olha para as casas por baixo das ameaças. Se tens uma ameaça numa casa que ainda está "no ar", o adversário vai evitar jogar na casa de baixo, porque isso te daria a vitória. Isto limita as jogadas dele.',
        'Pensa em pares e ímpares. Quem começa tem vantagem com ameaças em linhas ímpares (contando de baixo: 1.ª, 3.ª, 5.ª); quem joga em segundo, em linhas pares. Perto do fim do jogo, isto decide quem é obrigado a abrir caminho ao outro.',
        'Bloqueia cedo. Uma linha de três do adversário com as duas pontas livres já é uma ameaça dupla.',
      ] },

      { h: 'Batalha Naval: atirar com método' },
      { p: 'Na Batalha Naval há sorte, mas também há método. Disparar ao acaso desperdiça tiros; disparar com padrão encontra os navios muito mais depressa.' },
      { ul: [
        'Dispara em padrão de xadrez (uma casa sim, outra não). O navio mais pequeno ocupa 2 casas, por isso nenhum navio escapa a este padrão, e precisas de metade dos tiros.',
        'Quando acertares, procura à volta. Dispara nas quatro casas vizinhas até descobrires a direção do navio, e depois segue nessa linha até o afundar.',
        'Usa a regra do espaço. No Tuga Games os navios não se podem tocar, nem na diagonal. Por isso, à volta de um navio afundado só há água: não gastes tiros aí.',
        'Pensa nos navios que faltam. Se só falta o porta-aviões (5 casas), procura zonas do tabuleiro com espaço para ele e ignora os buracos pequenos.',
      ] },
      { p: 'Ao esconder os teus navios:' },
      { ul: [
        'Não os ponhas todos nas bordas: os jogadores experientes procuram aí primeiro.',
        'Mistura navios na horizontal e na vertical.',
        'Varia de partida para partida: se jogas sempre com a mesma pessoa, ela vai aprender os teus hábitos.',
      ] },

      { h: 'Jogar online' },
      { p: 'Podes treinar tudo isto no [[Jogo do Galo|/galo]], no [[4 em Linha|/quatro-em-linha]] e na [[Batalha Naval|/batalha-naval]], contra o computador ou contra um amigo. Quando estes ficarem fáceis, o passo seguinte é o [[Xadrez|/xadrez]]: temos um [[guia para principiantes|/guias/xadrez-para-principiantes]].' },
    ],
  },
]

export const GUIDES_PATH = '/guias'
export const articlePath = (a) => `${GUIDES_PATH}/${a.slug}`
export const articleBySlug = (slug) => ARTICLES.find((a) => a.slug === slug)
export const articlesForGame = (key) => ARTICLES.filter((a) => a.games.includes(key))

// Texto simples (sem marcação de links), para contar palavras e para o Google.
export const plain = (s) => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
