<!--
Adaptação ao stack do Tuga Games (lida antes do resto do documento)

O documento abaixo foi escrito a pensar em Laravel + Redux. O Tuga Games usa
React + Vite no frontend, Supabase (Postgres, Auth, RLS, funções SQL) como
backend e funções do Netlify (incluindo funções agendadas). Como o próprio
documento diz, o desenho mantém-se e só mudam os nomes:

| No documento | No Tuga Games |
| --- | --- |
| Migrations, models e enums | `supabase/schema-marketing.sql` (tabelas `marketing_*`, estados como `check`) |
| Policies `marketing.manage` / `marketing.approve` | Funções SQL `marketing_can_manage()` / `marketing_can_approve()` + RLS (hoje: papel `admin` em `staff`) |
| `PostStateMachine` | Funções SQL `security definer` (`marketing_post_*`), únicas que escrevem; espelho em JS em `src/lib/marketingRules.js` para o painel e os testes |
| `config/marketing_templates.php` | `src/data/marketingTemplates.js` (e a lista de chaves no `check` do SQL) |
| `PostValidator` | `validatePost()` em `src/lib/marketingRules.js` |
| Controllers + rotas `/api/admin/marketing` | Chamadas `supabase.rpc(...)` a partir de `src/lib/marketing.js` (RLS protege tudo) |
| Scheduler + queues do Laravel | Funções agendadas do Netlify (como `netlify/functions/lembrete-diario.mjs`) e as tabelas como fila |
| `.env` do servidor | Variáveis de ambiente do Netlify (nunca `VITE_*`, que vão para o browser) |
| Browsershot | `netlify/lib/marketing-image.mjs`: satori + resvg + jpeg-js, fontes e logótipo em `netlify/assets/`, JPEG no bucket público `marketing` do Supabase |
| Ant Design / Redux-Saga | Componentes e CSS do backoffice que já existem (`src/pages/Admin*.jsx`) |

Resposta à pergunta em aberto: não há Redis nem `schedule:run`; o equivalente
são as funções agendadas do Netlify (já em produção para o lembrete diário).

Mudanças ao desenho (pedidas depois):
- A proposta é mensal e feita por uma sessão agendada do Claude, que desenha
  cada post no Claude Design (o canvas da marca) e o manda para o painel pela
  função `netlify/functions/marketing-ingest.mjs`. O passo a passo da sessão
  está em `docs/marketing-sessao-mensal.md`. Não há chamada à API da Anthropic
  a partir do site (o Claude Design não tem API).
- Dia 15: proposta do mês seguinte (ter 19:30 / qui 09:00 / sex 19:00 e os
  Campeões no dia 1 às 15:00). Dia 1: design dos Campeões com os nomes.
- Campeões: `marketing_fill_champions` tira o top 3 de vitórias do mês (ou da
  semana, com `template_fields.period = 'week'`) e troca [JOGADOR n] e
  [VITÓRIAS n]. São dados, não conteúdo: um post aprovado continua aprovado.
- As imagens geradas por código (`netlify/lib/marketing-image.mjs`) ficam só
  como provisórias, para os posts feitos à mão ou ainda sem design.
- Variáveis no Netlify: `SUPABASE_SERVICE_ROLE_KEY` (já existe) e
  `MARKETING_INGEST_TOKEN` (a chave da sessão mensal; a mesma fica como
  credencial do ambiente do Claude para o host tugagames.pt).
- Publicação (Fase 3): `netlify/functions/marketing-publicar.mjs`, de 5 em 5
  minutos. `marketing_claim_due` reserva os destinos na hora (com `skip
  locked`, para nunca sair duas vezes), a função publica pela Graph API
  (`netlify/lib/marketing-meta.mjs`) e `marketing_finish_target` guarda o
  link ou o erro. Erros passageiros voltam à fila (até 3 tentativas); um post
  que não saiu até 3 horas depois da hora marcada falha e o painel mostra
  "Tentar outra vez". O token é o do utilizador do sistema
  `tugagames-publicador` (validade "Nunca"), só na variável
  `META_ACCESS_TOKEN` do Netlify (não na tabela `marketing_social_accounts`);
  o token da Página pede-se em cada publicação. `META_PAGE_ID`,
  `META_IG_USER_ID` e `META_GRAPH_VERSION` são opcionais (os valores por
  omissão estão no código). Um design em PNG ganha uma cópia JPEG para o
  Instagram. O botão "Testar ligação" do painel confirma tudo sem publicar.
-->

# TugaGames — Módulo Marketing AI

Dec 6, 2026 · @dump

## Resumo

O módulo Marketing AI vive dentro do backoffice que já existe e não precisa de serviços externos além das APIs da Anthropic e da Meta. Todas as semanas o Claude gera um lote de posts (texto, hashtags, template de imagem e data). Tu aprovas ou editas no painel. Um job do próprio backend publica no Facebook e no Instagram à hora marcada e, depois, recolhe as métricas.

Decisões principais:

- **Um único agendador, o teu.** O Instagram não aceita agendamento nativo pela API, por isso o backend publica os dois canais à hora certa. Assim há um só caminho de código, e um post pode ser editado ou cancelado até ao último minuto.
- **O Claude escreve, o servidor desenha.** O Claude não gera imagens. Escolhe um template e preenche os textos (título, subtítulo, etiqueta). O backend renderiza esse template HTML num JPEG 1080×1080, no mesmo estilo dos posts que já desenhámos.
- **Nada é publicado sem aprovação.** Um post gerado nasce em rascunho. Só um admin o passa a aprovado, e só um post aprovado entra na fila de publicação.
- **Sem n8n na v1.** O scheduler e as queues do backend fazem tudo o que é preciso (ver Jobs e agendamento).
- **As chaves nunca saem do servidor.** O frontend fala apenas com a API do teu backoffice.

Pressuposto de stack: backend Laravel (scheduler, queues, Eloquent) e frontend React com Redux, Redux-Saga e Ant Design. Os nomes de classes seguem esse stack. Se o TugaGames usar outro (Node/Express, por exemplo), o desenho mantém-se e só mudam os nomes.

Pergunta em aberto: o backoffice do TugaGames já tem fila de jobs (Redis ou base de dados) e cron do `schedule:run` ativos em produção?

## Fluxo de ponta a ponta

O ciclo repete-se todas as semanas e só avança depois da tua aprovação.

&#91;embedded content: fluxo semanal · 7 passos, 1 decisão\]

Rejeitar um post tira-o da semana e guarda o motivo, que entra no prompt seguinte. Um post que chega à hora marcada sem aprovação não é publicado: fica marcado como expirado.

## Arquitetura

O módulo é uma pasta nova dentro da app que já existe, e não um serviço à parte. O browser só fala com a API do backoffice. São os serviços do servidor que falam com a Anthropic e com a Meta.

&#91;embedded content: arquitetura do módulo · servidor, painel e 3 serviços externos\]

Onde fica cada peça no código:

| Camada | Pasta | Conteúdo |
| --- | --- | --- |
| Rotas e controllers | `routes/admin.php`, `app/Http/Controllers/Admin/Marketing/` | `PostController`, `BatchController`, `CalendarController`, `AnalyticsController`, `AccountController` |
| Validação e permissões | `app/Http/Requests/Marketing/`, `app/Policies/MarketingPostPolicy.php` | Form Requests por ação e a policy com `manage` e `approve` |
| Domínio | `app/Models/Marketing/`, `app/Enums/Marketing/` | Models e enums de estado e de canal |
| Serviços | `app/Services/Marketing/` | `ClaudeClient`, `MetaClient`, `PostImageRenderer`, `PostValidator`, `SlotPlanner`, `PostStateMachine` |
| Jobs e notificações | `app/Jobs/Marketing/`, `app/Notifications/Marketing/` | Os jobs da secção Jobs e agendamento |
| Prompts e templates | `resources/prompts/marketing/`, `resources/views/marketing/templates/` | Prompt versionado e uma view Blade por template |
| Frontend | `src/modules/marketing/` (ou a pasta de módulos que já usas) | Páginas, componentes, actions, sagas, reducer e chamadas ao api gateway |

## Modelo de dados

Sete tabelas novas com o prefixo `marketing_`, sem tocar nas tabelas que já existem, exceto a ligação a `users` para saber quem aprovou. O post é separado dos seus destinos: um post tem uma linha por canal, porque o Facebook pode publicar e o Instagram falhar, e cada um tem o seu ID externo e as suas métricas.

| Tabela | Campos principais | Notas |
| --- | --- | --- |
| `marketing_batches` | `id`, `week_start` (date), `status` (generating, ready, failed), `model`, `prompt_version`, `input_tokens`, `output_tokens`, `error`, timestamps | Um lote por semana gerado pelo Claude. Guarda o uso de tokens para controlares o custo. |
| `marketing_posts` | `id`, `batch_id` (nullable), `status`, `objective`, `caption`, `hashtags` (json), `template_key`, `template_fields` (json), `image_path`, `scheduled_at` (UTC), `ai_generated` (bool), `ai_original` (json), `approved_by`, `approved_at`, `lock_version`, timestamps, soft deletes | `ai_original` guarda a resposta do Claude tal como veio, para comparares com a tua edição. `lock_version` evita que duas abas gravem por cima uma da outra. |
| `marketing_post_targets` | `id`, `post_id`, `channel` (facebook, instagram), `status`, `caption_override` (nullable), `container_id`, `external_id`, `permalink`, `attempts`, `last_error`, `published_at` | Único por (`post_id`, `channel`). `container_id` só se usa no Instagram. |
| `marketing_metrics` | `id`, `target_id`, `captured_at`, `window` (24h, 72h, 7d), `reach`, `views`, `likes`, `comments`, `shares`, `saves`, `clicks`, `raw` (json) | Uma fotografia por janela, em vez de sobrescrever. `raw` guarda a resposta inteira da Meta, porque os nomes das métricas mudam. |
| `marketing_revisions` | `id`, `post_id`, `user_id`, `changes` (json: campo, antes, depois), `created_at` | Histórico de cada edição e aprovação. |
| `marketing_social_accounts` | `id`, `channel`, `external_account_id` (Page ID ou IG User ID), `name`, `access_token` (encriptado), `token_expires_at`, `scopes` (json), `status`, `connected_by` | O token fica cifrado com o cast `encrypted` do Laravel e nunca é enviado ao frontend. |
| `marketing_audit_log` | `id`, `actor_type` (user, system, ai), `actor_id`, `action`, `subject_type`, `subject_id`, `payload` (json), `ip`, `created_at` | Regista as ações sensíveis: aprovar, publicar, ligar contas, trocar tokens. |

Os templates de imagem ficam no código e não na base de dados: uma view Blade por template e um ficheiro `config/marketing_templates.php` com a chave, o nome e os campos de texto de cada um (por exemplo, `palavra-do-dia`: `headline`, `subtitle`, `pill`). Mudar um template passa por uma revisão de código, e o Claude só pode escolher chaves que existam nesse ficheiro.

Estados de `marketing_posts.status`: `draft`, `approved`, `scheduled`, `publishing`, `published`, `partially_published`, `failed`, `rejected`, `cancelled`. As transições estão na secção seguinte.

## Estados do post e regras de aprovação

Todas as mudanças de estado passam por uma única classe, `PostStateMachine`, que recusa qualquer transição fora deste desenho e escreve uma linha no `marketing_audit_log`.

&#91;embedded content: estados do post · 9 estados\]

| De → para | Quem ou o quê | Condição |
| --- | --- | --- |
| Rascunho → Rascunho | Admin (editar) ou Claude (regenerar) | Cada gravação cria uma revisão |
| Rascunho → Aprovado | Admin com `marketing.approve` | Texto e campos válidos, data no futuro, pelo menos um canal |
| Rascunho → Rejeitado | Admin com `marketing.approve` | Motivo obrigatório |
| Aprovado → Agendado | Sistema | Imagem renderizada e conta da Meta ligada |
| Aprovado ou Agendado → Rascunho | Admin edita o texto ou a imagem | Uma alteração depois de aprovar obriga a aprovar de novo |
| Agendado → Cancelado | Admin | Até ao início da publicação |
| Agendado → A publicar | `DispatchDuePosts` | `scheduled_at` já passou |
| A publicar → Publicado, Parcial ou Falhou | Jobs de publicação | Resultado dos dois canais |
| Falhou ou Parcial → Agendado | Admin (tentar de novo) | Só os canais que falharam |

Uma regra importante: mudar a data de um post aprovado não obriga a nova aprovação, mas mudar o texto ou a imagem obriga. Assim, o que sai publicado é sempre o que alguém aprovou.

## Endpoints da API do admin

Todas as rotas ficam em `/api/admin/marketing`, atrás do middleware de autenticação do backoffice e de uma permissão própria, `marketing.manage` (`marketing.approve` para aprovar e publicar). As escritas validam com Form Requests e respondem 409 quando o `lock_version` enviado já não é o atual.

| Método e rota | Para quê | Permissão |
| --- | --- | --- |
| `GET /posts?status=&from=&to=&channel=&page=` | Lista paginada, com filtros (pendentes, agendados, enviados) | manage |
| `GET /posts/{id}` | Detalhe com destinos, revisões e pré-visualização | manage |
| `POST /posts` | Criar um post à mão, sem IA | manage |
| `PATCH /posts/{id}` | Editar texto, hashtags, template, campos ou data. Volta a renderizar a imagem se mudar o template ou os campos | manage |
| `POST /posts/{id}/approve` | Aprovar. Body opcional com `scheduled_at` e `channels` | approve |
| `POST /posts/{id}/reject` | Rejeitar com motivo, que fica para melhorar os prompts seguintes | approve |
| `POST /posts/{id}/regenerate` | Pedir ao Claude outra versão deste post, com instruções opcionais (“mais curto”, “sem emojis”) | manage |
| `POST /posts/{id}/cancel` | Tirar da fila um post agendado | approve |
| `POST /posts/{id}/publish-now` | Publicar já, sem esperar pela hora | approve |
| `POST /posts/{id}/retry` | Repetir os destinos que falharam | approve |
| `GET /posts/{id}/preview.jpg` | Imagem renderizada, por URL assinado e temporário | manage |
| `POST /batches` | Gerar um lote fora de horas (por exemplo, uma semana especial) | approve |
| `GET /batches` e `GET /batches/{id}` | Lotes, estado e uso de tokens | manage |
| `GET /calendar?from=&to=` | Posts por dia, para a vista de calendário | manage |
| `PATCH /calendar/{postId}` | Arrastar um post para outro dia ou hora | manage |
| `GET /analytics/summary?from=&to=` | Totais por canal e por objetivo, e top posts | manage |
| `GET /analytics/posts/{id}` | Série de métricas de um post (24h, 72h, 7d) | manage |
| `GET /templates` | Templates disponíveis e os seus campos | manage |
| `GET /accounts` | Contas ligadas, estado e validade do token (nunca o token) | approve |
| `POST /accounts/{channel}/connect` e `DELETE /accounts/{id}` | Ligar ou desligar a Página e a conta de Instagram | approve |

Nenhum endpoint devolve tokens nem chaves, e nenhum aceita uma chave vinda do browser.

## Integração com o Claude

Uma chamada por semana à Messages API gera o lote inteiro, com saída estruturada: o Claude responde com JSON que segue um schema teu, por isso não há texto para interpretar. A saída estruturada usa o parâmetro `output_config.format` com um JSON Schema ([documentação](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)). O schema exige `additionalProperties: false` em todos os objetos.

**Onde vive.** Um serviço `App\Services\Marketing\ClaudeClient` usa o cliente HTTP do Laravel e lê a chave de `config('services.anthropic.key')`. O modelo fica em `.env` (`ANTHROPIC_MODEL`), para trocares sem mexer no código. Um modelo Sonnet chega para escrever posts e custa menos do que um Opus.

**O que vai no pedido.** O prompt é um ficheiro versionado, `resources/prompts/marketing/weekly_v1.md`, e o `prompt_version` fica gravado no lote. O backend junta-lhe, em blocos separados:

1. O guia da marca: tom, português de Portugal, frases proibidas e factos que se podem afirmar (por exemplo, “sem conta” só para jogar sozinho contra bots).
2. Os jogos, cada um com uma descrição curta e verdadeira.
3. Os templates disponíveis e os seus campos, com os limites de caracteres.
4. As vagas da semana (data, hora, objetivo), geradas pelo backend a partir do ritmo terça, quinta e sexta, mais as datas especiais.
5. Os posts das últimas 8 semanas, para o Claude não se repetir.
6. Um resumo das métricas: os 3 melhores e os 3 piores posts do mês e o motivo das últimas rejeições.

**O schema de resposta** (resumido):

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["posts"],
  "properties": {
    "posts": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["slot_id", "objective", "caption", "hashtags", "template_key", "headline", "subtitle", "pill", "alt_text", "rationale"],
        "properties": {
          "slot_id": { "type": "string" },
          "objective": { "type": "string", "enum": ["apresentar", "interacao", "jogo_destaque", "convites", "epoca_festiva", "ranking"] },
          "caption": { "type": "string" },
          "hashtags": { "type": "array", "items": { "type": "string" } },
          "template_key": { "type": "string", "enum": ["discord", "palavra-do-dia", "impostor", "classicos", "emoji-do-dia", "campeoes", "convida", "pergunta"] },
          "headline": { "type": "string" },
          "subtitle": { "type": "string" },
          "pill": { "type": "string" },
          "alt_text": { "type": "string" },
          "rationale": { "type": "string" }
        }
      }
    }
  }
}
```

O `enum` de `template_key` é gerado a partir de `config/marketing_templates.php` em cada pedido, por isso o Claude nunca escolhe um template que não existe. `rationale` explica a escolha e aparece no painel ao lado do post, para decidires mais depressa.

**Validação depois da resposta.** O schema garante a forma, não o conteúdo. Um `PostValidator` verifica os limites de caracteres por template, de 3 a 6 hashtags no formato `#minusculas`, as frases proibidas, que cada `slot_id` existe e que nenhuma data está no passado. Um post que falha fica em rascunho com um aviso, em vez de ser descartado.

**Erros e custos.** O job tenta 3 vezes, com espera crescente, em respostas 429 e 5xx. Antes de ler o JSON, confirma que a resposta não parou por limite de tokens (`stop_reason`). O uso de tokens de cada resposta vai para o lote e o painel mostra o total do mês.

**Regenerar um post.** O mesmo serviço, com o mesmo schema e um só item. O pedido leva o post atual e a tua instrução (“mais curto”, “muda o tom”).

Para decidir: o Instagram tem agora um parâmetro `is_ai_generated` que aplica a etiqueta de conteúdo gerado por IA ([changelog](https://developers.facebook.com/documentation/instagram-platform/changelog)). Como as imagens são templates teus e só o texto vem do Claude, decide se o queres ligar. Fica como opção nas definições do módulo.

## Imagens: templates renderizados

Cada template é uma view Blade de 1080×1080 px com o mesmo estilo dos posts já desenhados (fundo escuro, título grande, logótipo, botão “Joga em tugagames.pt”). O backend renderiza-a num browser headless e grava um JPEG.

- **Render.** `spatie/browsershot`, que usa Puppeteer e Chrome. No servidor Debian isto obriga a instalar Node e Chromium uma vez. A classe `PostImageRenderer` recebe `template_key` e os campos e devolve o caminho do ficheiro.
- **Formato.** JPEG, porque o Instagram só aceita JPEG nas imagens e precisa de um URL público para cada ficheiro ([guia de publicação](https://www.socialync.io/blog/instagram-graph-api-posting-guide-2026)).
- **Onde fica.** No disco público (ou num bucket S3), em `marketing/{post_id}/{hash}.jpg`. O `hash` é calculado a partir do template e dos campos: um nome impossível de adivinhar, e a mesma imagem nunca é renderizada duas vezes.
- **Fontes e logótipo.** Ficam no servidor, sem pedidos ao Google Fonts no momento do render. Assim o render não falha por rede e a imagem sai sempre igual.
- **Pré-visualização.** O painel mostra o mesmo JPEG que vai ser publicado. Quando editas o título, um job volta a renderizar e o painel atualiza a imagem quando ele termina.
- **Limites de texto.** Cada template define o máximo de caracteres por campo (por exemplo, `headline` até 60). Isso evita títulos cortados, e o validador recusa textos maiores antes do render.

Num post com nomes reais, como os Campeões do mês, os campos vêm do ranking do site e não do Claude: o backend preenche `[JOGADOR]` com os 3 primeiros do mês anterior antes de renderizar.

## Integração com a Meta

Usa o caminho do Instagram com Facebook Login: a conta de Instagram profissional fica ligada à Página do Facebook, e um só token de Página publica nos dois canais e lê as métricas. Fixa a versão da Graph API em `config('services.meta.graph_version')` (as referências atuais usam `v25.0`) e sobe-a de propósito, nunca por omissão.

**Facebook.** Um pedido por post: `POST /{page-id}/photos` com `url` (o JPEG público) e `caption`. A API também agenda posts de Página (`published=false` e `scheduled_publish_time`), mas só entre 10 minutos e 30 dias no futuro ([guia](https://postproxy.dev/blog/facebook-graph-api-posting-guide/)). Como o Instagram não tem nada igual, o teu job publica os dois canais à hora marcada, e o post pode ser editado até ao fim.

**Instagram.** Publicar são três passos: criar um container, esperar que fique processado e publicar ([guia](https://www.socialync.io/blog/instagram-graph-api-posting-guide-2026)).

1. `POST /{ig-user-id}/media` com `image_url`, `caption` e `alt_text` → devolve o `container_id`, que fica gravado no destino.
2. `GET /{container_id}?fields=status_code` até `FINISHED`, com nova tentativa a cada 30 segundos e no máximo 10.
3. `POST /{ig-user-id}/media_publish` com `creation_id` → devolve o ID do post, que fica em `external_id`.

Há um limite de publicações por conta em 24 horas. A documentação da Meta indica 100 numa página e 50 noutra, por isso o valor certo é o que o endpoint `content_publishing_limit` devolve para a tua conta ([análise](https://www.blotato.com/blog/instagram-posting-api)). Com 3 posts por semana nunca te aproximas dele, mas o job consulta-o antes de publicar e regista o uso.

**Métricas.** Um job recolhe as métricas de cada destino 24 horas, 72 horas e 7 dias depois de publicado, e grava uma linha por janela. No Instagram usa as insights do media (alcance, visualizações, gostos, comentários, guardados, partilhas). No Facebook, as insights do post. Os nomes das métricas mudam entre versões da API, por isso confirma-os na versão que fixares, mapeia-os para as colunas da tabela e guarda a resposta completa em `raw`.

**Permissões.** Para publicar: `pages_manage_posts`, `pages_read_engagement`, `instagram_basic` e `instagram_content_publish`. Para métricas: `read_insights` e `instagram_manage_insights`. Como só publicas na tua própria Página e conta, confirma no painel da app Meta se precisas de App Review ou se o acesso normal chega.

**Token.** Cria um System User no Meta Business Manager, dá-lhe acesso à Página e gera um token de Página para esse utilizador. Um token assim não depende da tua sessão pessoal nem caduca quando mudas a password. Guarda-o encriptado em `marketing_social_accounts`. Um job diário chama `GET /debug_token`, confirma validade e permissões, e avisa-te se algo mudou.

## Jobs e agendamento

O scheduler do Laravel (um cron a correr `schedule:run` a cada minuto) e uma queue (Redis, ou a base de dados para começar) fazem todo o trabalho em segundo plano. As datas gravam-se em UTC, o scheduler corre em `Europe/Lisbon` e o painel mostra a hora de Lisboa, por isso as mudanças de hora de março e outubro não desviam nada.

| Job | Quando corre | O que faz |
| --- | --- | --- |
| `GenerateWeeklyBatch` | Sexta, 10:00 | Cria as vagas da semana seguinte, chama o Claude, grava os posts em rascunho, pede o render das imagens e envia a notificação. |
| `RenderPostImage` | Ao criar ou editar um post | Gera o JPEG e atualiza `image_path`. |
| `SendApprovalReminder` | Todos os dias, 18:00 | Avisa se há rascunhos marcados para as próximas 48 horas. |
| `DispatchDuePosts` | A cada minuto, com `withoutOverlapping()` | Procura destinos `scheduled` com hora vencida, muda-os para `publishing` numa única atualização atómica e lança um job por canal. |
| `PublishToFacebook` e `PublishToInstagram` | Na queue | Publicam. 3 tentativas, com 1, 5 e 15 minutos de espera. |
| `CollectPostMetrics` | De hora a hora | Recolhe as janelas de 24 horas, 72 horas e 7 dias que já venceram. |
| `CheckMetaToken` | Todos os dias, 09:00 | Valida o token e as permissões. |

**Publicar uma só vez.** Os jobs são idempotentes: se o destino já tem `external_id`, o job termina sem fazer nada; se o Instagram já tem `container_id`, o job reutiliza-o em vez de criar outro. A mudança atómica para `publishing` impede que dois workers peguem no mesmo post.

**Post não aprovado a tempo.** Não é publicado. Fica em rascunho com a marca “expirou” e o painel propõe a próxima vaga livre.

**Notificações.** Usa as Notifications do Laravel com dois canais: email e um webhook de Discord (um canal privado da equipa encaixa bem no TugaGames). A mensagem leva o número de posts e um link para o painel, nunca um botão de aprovar sem login.

**n8n: não na v1.** Tudo o que este fluxo precisa (cron, filas, novas tentativas, notificações) já existe no backend, e o n8n traria mais um serviço para alojar, proteger e manter, com as chaves duplicadas fora da tua app. Passa a fazer sentido se mais tarde quiseres ligar canais sem escrever código (TikTok, X, newsletter). Nesse caso o n8n chama webhooks do teu backend assinados com HMAC e nunca recebe as chaves da Meta nem da Anthropic.

## Frontend do painel

Uma entrada nova, “Marketing AI”, no menu do backoffice, com cinco páginas. Os dados passam pela estrutura Redux que já usas: um módulo `marketing` com actions, sagas, reducer e chamadas no api gateway baseado em `fetch`. Os componentes são do Ant Design.

| Página | O que mostra | Ações |
| --- | --- | --- |
| Pendentes | Um cartão por rascunho: imagem, texto, hashtags, data, canais e o “porquê” do Claude | Aprovar, editar, rejeitar com motivo, regenerar, aprovar vários de uma vez |
| Calendário | Mês com os posts em cada dia, por cor de estado (`Calendar` com `dateCellRender`) | Abrir um post, mudar a data num modal |
| Enviados | Tabela com o estado por canal, link para o post, alcance aos 7 dias e erro, se houver | Tentar de novo, abrir no Facebook ou no Instagram |
| Analytics | Totais do período por canal, evolução do alcance, melhores posts e resultados por objetivo | Filtrar por datas e por canal |
| Definições | Contas ligadas, validade do token, horários do ritmo semanal, modelo do Claude e etiqueta de IA | Ligar ou desligar contas, mudar horários |

**Editor do post.** Um `Drawer` com o formulário à esquerda e a pré-visualização à direita, num separador para o feed do Facebook e outro para o do Instagram. Mostra contadores de caracteres por campo, a data num `DatePicker` com hora e a diferença para o texto original do Claude. Ao gravar, envia o `PATCH` com o `lock_version`. Se o template mudar, o saga faz polling do post até a imagem nova estar pronta.

**Estados vazios e erros.** Pendentes sem posts mostra a data do próximo lote e um botão “Gerar agora”. Uma resposta 409 mostra “Este post foi alterado noutra janela” e recarrega-o. Uma falha de publicação aparece no cartão com a mensagem da Meta traduzida e o botão “Tentar de novo”.

Se o backoffice do TugaGames seguir as mesmas regras do teu trabalho, reutiliza as classes de CSS e os componentes partilhados que já existem, em vez de estilos inline.

## Segurança e gestão de chaves

As chaves vivem só no servidor, cada uma no sítio certo, e nenhum pedido do browser as vê.

| Segredo | Onde fica | Regras |
| --- | --- | --- |
| Chave da API da Anthropic | `.env` do servidor (`ANTHROPIC_API_KEY`), lida via `config/services.php` | Uma chave só para este módulo, com limite de gasto mensal na consola da Anthropic. Nunca no repositório, nunca no bundle do frontend. |
| App Secret da Meta | `.env` (`META_APP_SECRET`) | Usado para o `appsecret_proof` em cada chamada à Graph API, o que impede o uso do token noutra app. |
| Token de Página (System User) | `marketing_social_accounts.access_token`, cifrado com o cast `encrypted` | Cifrado com a `APP_KEY`. Nunca aparece em logs, respostas da API nem mensagens de erro. |
| `APP_KEY` do Laravel | `.env` | Se mudar, os tokens cifrados deixam de abrir: guarda uma cópia segura e segue a rotação com `APP_PREVIOUS_KEYS`. |

**Regras para o código:**

- `.env` no `.gitignore`, e um `.env.example` só com nomes, sem valores. Num servidor Debian com Apache e PHP-FPM, o ficheiro fica fora da pasta pública com permissões `640`, dono o utilizador da aplicação.
- `php artisan config:cache` em produção, e `env()` só dentro dos ficheiros de `config/`.
- Um processador de logs que tapa `access_token`, `x-api-key` e `Authorization` em qualquer mensagem. As exceções do cliente HTTP não podem ir para o log com o pedido inteiro.
- Chaves com o menor acesso possível: o token da Meta só com as permissões da secção Meta e o System User só com acesso à tua Página.
- Rotação: muda a chave da Anthropic e o token da Meta pelo menos uma vez por ano, e logo que alguém saia da equipa ou suspeites de uma fuga.

**Acesso ao módulo:**

- Duas permissões: `marketing.manage` (ver e editar) e `marketing.approve` (aprovar, publicar, ligar contas). Aprovar e ligar contas pede uma sessão recente; se o backoffice já tiver 2FA, exige-o para quem tem `marketing.approve`.
- CSRF e rate limit nas rotas de escrita. `/batches` e `/regenerate` gastam tokens da Anthropic, por isso têm um limite apertado (por exemplo, 10 por hora).
- Tudo o que é sensível vai para o `marketing_audit_log`: quem aprovou, quem publicou já, quem ligou ou desligou contas.

**Conteúdo gerado:**

- O texto do Claude é tratado como dado, nunca como instrução: o painel mostra-o com escape (sem `dangerouslySetInnerHTML`) e as views Blade usam `{{ }}`, nunca `{!! !!}`.
- Os dados que vão no prompt (nomes de jogadores do ranking, comentários) são limitados e escapados, para um nome de utilizador não conseguir mudar o que o Claude escreve.
- Nada é publicado sem aprovação humana; o único caminho para `scheduled` é o endpoint `approve`.

## Plano de implementação para o Claude Code

Sete fases, uma por pull request, cada uma utilizável sozinha. A ordem põe a publicação manual a funcionar antes da IA, para testares a parte arriscada (a Meta) com posts escritos por ti.

1. **Base.** Migrations das 7 tabelas, models, enums de estado, permissões `marketing.manage` e `marketing.approve`, `config/marketing.php` e `config/marketing_templates.php`. *Pronto quando* as migrations correm, há factories e os testes dos models passam.
2. **Templates e render.** Passar os designs do canvas para views Blade, `PostImageRenderer` com Browsershot e o endpoint de pré-visualização. *Pronto quando* cada template gera um JPEG 1080×1080 igual ao design, com fontes e logótipo locais.
3. **Fluxo manual.** CRUD de posts, aprovar e rejeitar, revisões, e no frontend as páginas Pendentes e o editor. *Pronto quando* crias, editas e aprovas um post à mão e o `lock_version` bloqueia gravações em conflito.
4. **Publicação na Meta.** Contas ligadas com token cifrado, `CheckMetaToken`, `DispatchDuePosts` e os jobs de Facebook e Instagram. Testa primeiro numa Página e numa conta de Instagram de teste. *Pronto quando* um post aprovado sai nos dois canais à hora certa, uma falha num canal não trava o outro e repetir o job não duplica posts.
5. **Geração com o Claude.** `ClaudeClient`, prompt `weekly_v1`, schema, `PostValidator`, `GenerateWeeklyBatch`, regenerar e notificações por email e Discord. *Pronto quando* o lote de sexta aparece em Pendentes com imagens prontas e chega a notificação.
6. **Calendário e Enviados.** As duas páginas, mudar a data, cancelar, publicar já e tentar de novo. *Pronto quando* consegues gerir a semana toda sem sair do painel.
7. **Métricas e Analytics.** `CollectPostMetrics`, endpoints de analytics, a página Analytics e o resumo de métricas que entra no prompt seguinte. *Pronto quando* um post publicado mostra as janelas de 24 horas, 72 horas e 7 dias.

**Como entregar isto ao Claude Code.** Exporta este documento em Markdown para `docs/marketing-ai.md` no repositório e começa cada fase com um pedido assim:

```text
Lê docs/marketing-ai.md e implementa só a Fase 1.
Antes de escrever código, explora o projeto e segue os padrões que já existem:
estrutura de pastas, autenticação do backoffice, Form Requests, policies,
módulos Redux (actions, sagas, reducer, api gateway com fetch) e componentes
partilhados. Não uses axios. Não alteres código fora do módulo marketing
sem me perguntares. Escreve testes; nas chamadas à Anthropic e à Meta usa
Http::fake e nunca chaves reais. No fim, lista o que ficou feito e o que falta.
```

Nos testes, nenhuma fase precisa de chaves reais: `Http::fake()` simula as respostas da Anthropic e da Meta, incluindo os erros 429 e as respostas truncadas.

## Fontes

- [Structured outputs, documentação da Anthropic](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Content Publishing, Instagram Platform](https://developers.facebook.com/docs/instagram-platform/content-publishing/)
- [Changelog da Instagram Platform (is\_ai\_generated)](https://developers.facebook.com/documentation/instagram-platform/changelog)
- [Pages API: posts e scheduled\_publish\_time](https://developers.facebook.com/docs/pages-api/posts)
- [Instagram Graph API: posting, cost and limits (Socialync)](https://www.socialync.io/blog/instagram-graph-api-posting-guide-2026)
- [Instagram posting API e os dois limites (Blotato)](https://www.blotato.com/blog/instagram-posting-api)
- [Facebook Graph API posting guide (Postproxy)](https://postproxy.dev/blog/facebook-graph-api-posting-guide/)
