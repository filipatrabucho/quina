# Contexto de marketing: Tuga Games PT (tugagames.pt)

Lido pelas skills de marketing em `.claude/skills` antes de qualquer trabalho.
A voz e as regras dos posts vêm de `docs/marketing-sessao-mensal.md` (secção "A voz da marca"); se houver diferenças, manda esse ficheiro.

## Produto
- **Numa frase:** site português de mini-jogos online, grátis, para jogar com amigos (na chamada de Discord ou à mesa) ou sozinho contra bots.
- **O que faz:** cria-se uma sala, cola-se o link no chat e a malta entra pelo browser, no computador ou no telemóvel. Sem instalar nada e sem adicionar bots ao Discord.
- **Categoria (onde nos procuram):** "jogos online com amigos", "jogos para jogar na chamada", "sueca online", "jogos de palavras em português".
- **Modelo:** grátis, com publicidade (AdSense). Contas grátis (email, Google ou Discord) para jogar online e entrar no ranking.
- **Jogos:** Desenha e Adivinha, Bomba de Palavras, O Impostor, Emoji do Dia, Bisca, Spider, FreeCell, Dominó, Sueca, Colonos, Bombas & Companhia, Blackjack, Poker, Emoji Battle, 99, Continua a Frase, 2 Verdades 1 Mentira, Memória, Snake, Jogo dos Memes, Batalha Naval, Stop, Cartas Coloridas, Xadrez, 4 em Linha, Jogo do Galo, Palavras (Palavra do Dia) e Fiada. A lista certa está sempre em `src/data/games.js`.
- **Desafios diários:** Palavra do Dia e Emoji do Dia (iguais para toda a gente). Ranking mensal com os 3 campeões anunciados no dia 1. Recompensas (chapéus, cores) para quem convida amigos.

## Público
- **Principal:** malta portuguesa dos 16 aos 35 anos que joga com amigos em chamada de Discord, à noite e ao fim de semana.
- **Secundário:** público mais velho que gosta dos clássicos portugueses (Sueca, Bisca, Dominó) e famílias separadas pela distância.
- **Para que nos "contratam":** passar uma noite com amigos sem instalar nada; um desafio rápido do dia (palavras, emojis); jogar uma sueca quando não há parceiros à mão.

## Problemas que resolvemos
- Os jogos de grupo pedem instalações, contas pagas ou bots no Discord.
- Muitos jogos de palavras e de cartas estão em inglês ou em português do Brasil.
- Os clássicos portugueses (Sueca, Bisca) quase não existem online, ou estão cheios de anúncios e mal feitos.

## Concorrência
- **Direta:** sites de jogos de festa/ dedução online (tipo "draw and guess" e jogos de impostor), apps de sueca e bisca.
- **Indireta:** jogos de consola/ PC em grupo; jogar presencialmente.
- **O que nos distingue:** tudo em português de Portugal, grátis, no browser, com os clássicos portugueses e jogos de festa no mesmo sítio.

## Objeções
- "Tenho de criar conta?": só para salas online; contra bots ou a solo, não.
- "Funciona no telemóvel?": sim, no browser.
- "É seguro/ tem vírus?": não se instala nada.

## Linguagem e voz
- Português de Portugal, "tu", frases curtas, bem-disposto. Palavras nossas: "malta", "chamada", "sala", "partida".
- Um ou dois emojis chegam. Termina sempre a chamar para tugagames.pt.
- Nunca inventar números de jogadores, prémios ou funcionalidades.

## Canais
- Instagram @tugagamespt e Página de Facebook (publicação automática a partir do painel Marketing AI, com aprovação de um admin).
- Reels gerados em `scripts/reels/` (vozes pt-PT, música original, memes); regras de alcance em `docs/marketing-sessao-mensal.md`.
- Links com UTM: tugagames.pt/ig, /fb e /fb/post; Google Analytics G-W28QZ5ZBHF.

## Aprendizagens (atualizar com os resultados)
- Dezembro de 2026: arranque das redes; o site ainda tem poucos jogadores. Medir nos Reels o tempo médio de visualização e os envios por mensagem.
- 19/12/2026 (ação `estatisticas`, últimos 28 dias):
  - Redes muito pequenas: 9 seguidores no Instagram e 11 no Facebook. Gostos por post entre 0 e 6; o melhor no Instagram foi a imagem do Discord (6), depois a do Impostor (3); os Reels tiveram 2 cada. Sem comentários. Amostra pequena demais para escolher formatos.
  - O alcance e as visualizações não chegam: o token da Meta não tem `read_insights` nem `instagram_manage_insights`. No Facebook, as métricas de post também falham (nomes antigos e permissão).
  - Site: 378 visitantes, só 8 voltaram noutro dia (2 %). O problema principal é a volta, não a primeira visita.
  - As partidas reais vêm de grupos a jogar juntos online: Desenha e Adivinha (86 partidas, quase todas num só dia), Sueca (30), Bomba de Palavras (26), Batalha Naval (16). Os desafios diários quase não têm partidas (Emoji do Dia 5).
  - Há dias com dezenas de aberturas e quase nenhuma partida (6, 12, 13 e 15/12): podem ser pré-visualizações de links ou robôs; não dá para separar com os dados atuais.
  - Conclusão para os posts: puxar pelo "joga com a malta na chamada" (Desenha, Sueca, Impostor) e por convites a grupos; os diários servem para trazer de volta quem já veio.

## Decisão 19/12/2026 (dono)
- Acabaram os Reels: não fazer mais vídeos nem rascunhos em formato reel.
- Nada de modas das redes que não tenham a ver com os jogos do site (o Ranking às Cegas foi retirado).
- O esforço vai para o site: fazer quem joga em grupo voltar (convites, revanche, lembretes).
