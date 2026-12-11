-- =========================================================
-- Marketing AI (ver docs/marketing-ai.md): Fase 1 (base) e Fase 3 (fluxo manual)
-- Corre isto no SQL Editor do Supabase DEPOIS de schema-social.sql.
-- Pode correr-se mais de uma vez.
-- =========================================================

-- Garante a tabela dos admins (a mesma de schema-social.sql), para este
-- ficheiro correr sozinho. Se já existe, não muda nada.
create table if not exists public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'tester')),
  added_at timestamptz not null default now()
);
alter table public.staff enable row level security;

-- ---------- Permissões ----------
-- marketing.manage (ver e editar) e marketing.approve (aprovar, publicar,
-- ligar contas). Hoje as duas são do papel admin; para dar só "manage" a
-- alguém, basta mudar marketing_can_manage().
create or replace function public.marketing_can_manage() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid() and s.role = 'admin')
$$;
create or replace function public.marketing_can_approve() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff s where s.user_id = auth.uid() and s.role = 'admin')
$$;

-- ---------- Tabelas ----------
create table if not exists public.marketing_batches (
  id bigint generated always as identity primary key,
  week_start date not null,
  status text not null default 'generating' check (status in ('generating', 'ready', 'failed')),
  model text,
  prompt_version text,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketing_posts (
  id bigint generated always as identity primary key,
  batch_id bigint references public.marketing_batches (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'scheduled', 'publishing', 'published', 'partially_published', 'failed', 'rejected', 'cancelled')),
  objective text not null default 'apresentar',
  caption text not null default '',
  hashtags jsonb not null default '[]'::jsonb,
  template_key text not null check (template_key in ('discord', 'palavra-do-dia', 'impostor', 'classicos', 'emoji-do-dia', 'campeoes', 'convida', 'pergunta', 'epoca-festiva', 'jogo')),
  template_fields jsonb not null default '{}'::jsonb,
  image_path text,
  scheduled_at timestamptz not null,
  ai_generated boolean not null default false,
  ai_original jsonb,
  rationale text,
  reject_reason text,
  approved_by uuid references auth.users (id),
  approved_at timestamptz,
  lock_version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists marketing_posts_status_idx on public.marketing_posts (status, scheduled_at);

create table if not exists public.marketing_post_targets (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.marketing_posts (id) on delete cascade,
  channel text not null check (channel in ('facebook', 'instagram')),
  status text not null default 'pending' check (status in ('pending', 'scheduled', 'publishing', 'published', 'failed', 'cancelled')),
  caption_override text,
  container_id text,
  external_id text,
  permalink text,
  attempts int not null default 0,
  last_error text,
  published_at timestamptz,
  unique (post_id, channel)
);

create table if not exists public.marketing_metrics (
  id bigint generated always as identity primary key,
  target_id bigint not null references public.marketing_post_targets (id) on delete cascade,
  captured_at timestamptz not null default now(),
  "window" text not null check ("window" in ('24h', '72h', '7d')),
  reach int, views int, likes int, comments int, shares int, saves int, clicks int,
  raw jsonb,
  unique (target_id, "window")
);

create table if not exists public.marketing_revisions (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.marketing_posts (id) on delete cascade,
  user_id uuid references auth.users (id),
  changes jsonb not null,
  created_at timestamptz not null default now()
);

-- O token fica aqui e NUNCA sai do servidor: esta tabela não tem nenhuma
-- política, por isso só a service role (funções do Netlify) a lê.
create table if not exists public.marketing_social_accounts (
  id bigint generated always as identity primary key,
  channel text not null check (channel in ('facebook', 'instagram')),
  external_account_id text not null,
  name text,
  access_token text,
  token_expires_at timestamptz,
  scopes jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  connected_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (channel, external_account_id)
);

create table if not exists public.marketing_audit_log (
  id bigint generated always as identity primary key,
  actor_type text not null check (actor_type in ('user', 'system', 'ai')),
  actor_id uuid,
  action text not null,
  subject_type text,
  subject_id bigint,
  payload jsonb,
  ip text,
  created_at timestamptz not null default now()
);

-- ---------- Quem lê o quê ----------
-- Ninguém escreve diretamente: só as funções abaixo (e a service role).
alter table public.marketing_batches enable row level security;
alter table public.marketing_posts enable row level security;
alter table public.marketing_post_targets enable row level security;
alter table public.marketing_metrics enable row level security;
alter table public.marketing_revisions enable row level security;
alter table public.marketing_social_accounts enable row level security;
alter table public.marketing_audit_log enable row level security;

drop policy if exists "mkt: ver lotes" on public.marketing_batches;
create policy "mkt: ver lotes" on public.marketing_batches for select using (public.marketing_can_manage());
drop policy if exists "mkt: ver posts" on public.marketing_posts;
create policy "mkt: ver posts" on public.marketing_posts for select using (public.marketing_can_manage() and deleted_at is null);
drop policy if exists "mkt: ver destinos" on public.marketing_post_targets;
create policy "mkt: ver destinos" on public.marketing_post_targets for select using (public.marketing_can_manage());
drop policy if exists "mkt: ver metricas" on public.marketing_metrics;
create policy "mkt: ver metricas" on public.marketing_metrics for select using (public.marketing_can_manage());
drop policy if exists "mkt: ver revisoes" on public.marketing_revisions;
create policy "mkt: ver revisoes" on public.marketing_revisions for select using (public.marketing_can_manage());
drop policy if exists "mkt: ver registo" on public.marketing_audit_log;
create policy "mkt: ver registo" on public.marketing_audit_log for select using (public.marketing_can_approve());

-- Contas ligadas, sem o token.
create or replace function public.marketing_list_accounts()
returns table (id bigint, channel text, external_account_id text, name text, token_expires_at timestamptz, scopes jsonb, status text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  return query select a.id, a.channel, a.external_account_id, a.name, a.token_expires_at, a.scopes, a.status
    from marketing_social_accounts a order by a.channel;
end $$;

-- ---------- Validação (o mesmo que validatePost em src/lib/marketingRules.js) ----------
create or replace function public.marketing_check_post(p public.marketing_posts, for_approval boolean, channels text[] default null)
returns void language plpgsql stable set search_path = public as $$
declare n int := jsonb_array_length(p.hashtags);
begin
  if btrim(p.caption) = '' then raise exception 'Falta o texto do post.'; end if;
  if length(p.caption) > 2200 then raise exception 'O texto passa dos 2200 caracteres.'; end if;
  if coalesce(btrim(p.template_fields->>'headline'), '') = '' then raise exception 'Falta o título da imagem.'; end if;
  if length(coalesce(p.template_fields->>'headline', '')) > 60 then raise exception 'O título passa dos 60 caracteres.'; end if;
  if length(coalesce(p.template_fields->>'subtitle', '')) > 120 then raise exception 'O subtítulo passa dos 120 caracteres.'; end if;
  if length(coalesce(p.template_fields->>'pill', '')) > 28 then raise exception 'A etiqueta passa dos 28 caracteres.'; end if;
  if n < 3 or n > 6 then raise exception 'Usa de 3 a 6 hashtags.'; end if;
  if exists (select 1 from jsonb_array_elements_text(p.hashtags) h where h !~ '^#[a-z0-9à-öø-ÿ_]+$') then
    raise exception 'Hashtags só em minúsculas, sem espaços.';
  end if;
  if p.template_key <> 'campeoes' and (p.caption || ' ' || p.template_fields::text) ~* '\[(JOGADOR|VIT[ÓO]RIAS) *[0-9]\]' then
    raise exception 'Há marcadores [JOGADOR]/[VITÓRIAS] por trocar; só os posts de Campeões os preenchem sozinhos.';
  end if;
  if for_approval then
    if p.scheduled_at <= now() then raise exception 'A data já passou: escolhe outra.'; end if;
    if coalesce(array_length(channels, 1), 0) = 0 then raise exception 'Escolhe pelo menos um canal.'; end if;
    if to_jsonb(p)->>'format' = 'reel' and to_jsonb(p)->>'video_path' is null then raise exception 'Falta o vídeo do Reel.'; end if;
  end if;
end $$;

create or replace function public.marketing_log(p_action text, p_post bigint, p_payload jsonb)
returns void language sql security definer set search_path = public as $$
  insert into marketing_audit_log (actor_type, actor_id, action, subject_type, subject_id, payload)
  values ('user', auth.uid(), p_action, 'post', p_post, p_payload)
$$;

-- ---------- O ciclo de vida do post (a "PostStateMachine") ----------

-- Criar um post à mão (nasce em rascunho).
create or replace function public.marketing_post_create(p jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare new_id bigint;
begin
  if not marketing_can_manage() then raise exception 'sem permissão'; end if;
  insert into marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at)
  values (coalesce(p->>'objective', 'apresentar'), coalesce(p->>'caption', ''), coalesce(p->'hashtags', '[]'::jsonb),
          p->>'template_key', coalesce(p->'template_fields', '{}'::jsonb), (p->>'scheduled_at')::timestamptz)
  returning id into new_id;
  insert into marketing_revisions (post_id, user_id, changes) values (new_id, auth.uid(), jsonb_build_object('criado', p));
  perform marketing_log('create', new_id, null);
  return new_id;
end $$;

-- Editar. Mudar o texto, as hashtags ou a imagem de um post aprovado volta a
-- pô-lo em rascunho; mudar só a data não. 'conflito' = lock_version antigo.
create or replace function public.marketing_post_update(p_id bigint, p_lock int, p jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare
  cur marketing_posts;
  nxt marketing_posts;
  diff jsonb := '{}'::jsonb;
  k text;
  content_changed boolean := false;
begin
  if not marketing_can_manage() then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.status not in ('draft', 'approved', 'scheduled') then raise exception 'Este post já não pode ser editado (%).', cur.status; end if;

  nxt := cur;
  if p ? 'caption' then nxt.caption := p->>'caption'; end if;
  if p ? 'hashtags' then nxt.hashtags := p->'hashtags'; end if;
  if p ? 'template_key' then nxt.template_key := p->>'template_key'; end if;
  if p ? 'template_fields' then nxt.template_fields := p->'template_fields'; end if;
  if p ? 'objective' then nxt.objective := p->>'objective'; end if;
  if p ? 'scheduled_at' then nxt.scheduled_at := (p->>'scheduled_at')::timestamptz; end if;

  foreach k in array array['caption', 'hashtags', 'template_key', 'template_fields', 'objective', 'scheduled_at'] loop
    if to_jsonb(cur)->k is distinct from to_jsonb(nxt)->k then
      diff := diff || jsonb_build_object(k, jsonb_build_object('antes', to_jsonb(cur)->k, 'depois', to_jsonb(nxt)->k));
      if k in ('caption', 'hashtags', 'template_key', 'template_fields') then content_changed := true; end if;
    end if;
  end loop;
  if diff = '{}'::jsonb then return cur.lock_version; end if;

  if content_changed and cur.status <> 'draft' then
    nxt.status := 'draft';
    nxt.approved_by := null;
    nxt.approved_at := null;
    update marketing_post_targets set status = 'cancelled' where post_id = p_id and status in ('pending', 'scheduled');
    diff := diff || jsonb_build_object('status', jsonb_build_object('antes', cur.status, 'depois', 'draft'));
  end if;

  update marketing_posts set
    caption = nxt.caption, hashtags = nxt.hashtags, template_key = nxt.template_key,
    template_fields = nxt.template_fields, objective = nxt.objective, scheduled_at = nxt.scheduled_at,
    status = nxt.status, approved_by = nxt.approved_by, approved_at = nxt.approved_at,
    lock_version = cur.lock_version + 1, updated_at = now()
  where id = p_id;
  insert into marketing_revisions (post_id, user_id, changes) values (p_id, auth.uid(), diff);
  perform marketing_log('update', p_id, diff);
  return cur.lock_version + 1;
end $$;

-- Aprovar (o único caminho para um post sair um dia). Cria um destino por canal.
create or replace function public.marketing_post_approve(p_id bigint, p_lock int, p_channels text[], p_scheduled_at timestamptz default null)
returns int language plpgsql security definer set search_path = public as $$
declare cur marketing_posts;
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.status <> 'draft' then raise exception 'Só um rascunho pode ser aprovado.'; end if;
  if p_scheduled_at is not null then cur.scheduled_at := p_scheduled_at; end if;
  if exists (select 1 from unnest(p_channels) c where c not in ('facebook', 'instagram')) then raise exception 'canal desconhecido'; end if;
  perform marketing_check_post(cur, true, p_channels);

  update marketing_posts set status = 'approved', scheduled_at = cur.scheduled_at, approved_by = auth.uid(), approved_at = now(),
    reject_reason = null, lock_version = lock_version + 1, updated_at = now()
  where id = p_id;
  delete from marketing_post_targets where post_id = p_id and status in ('pending', 'cancelled') and channel <> all (p_channels);
  insert into marketing_post_targets (post_id, channel, status)
    select p_id, c, 'pending' from unnest(p_channels) c
    on conflict (post_id, channel) do update set status = 'pending' where marketing_post_targets.status in ('pending', 'cancelled');
  insert into marketing_revisions (post_id, user_id, changes)
    values (p_id, auth.uid(), jsonb_build_object('status', jsonb_build_object('antes', 'draft', 'depois', 'approved'), 'canais', to_jsonb(p_channels)));
  perform marketing_log('approve', p_id, jsonb_build_object('channels', to_jsonb(p_channels), 'scheduled_at', cur.scheduled_at));
  return cur.lock_version + 1;
end $$;

-- Rejeitar, com motivo (entra no prompt seguinte do Claude).
create or replace function public.marketing_post_reject(p_id bigint, p_lock int, p_reason text)
returns int language plpgsql security definer set search_path = public as $$
declare cur marketing_posts;
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  if coalesce(btrim(p_reason), '') = '' then raise exception 'Escreve o motivo.'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.status <> 'draft' then raise exception 'Só um rascunho pode ser rejeitado.'; end if;
  update marketing_posts set status = 'rejected', reject_reason = left(p_reason, 500), lock_version = lock_version + 1, updated_at = now() where id = p_id;
  insert into marketing_revisions (post_id, user_id, changes)
    values (p_id, auth.uid(), jsonb_build_object('status', jsonb_build_object('antes', 'draft', 'depois', 'rejected'), 'motivo', p_reason));
  perform marketing_log('reject', p_id, jsonb_build_object('reason', p_reason));
  return cur.lock_version + 1;
end $$;

-- Tirar da fila um post aprovado ou agendado (até começar a publicação).
create or replace function public.marketing_post_cancel(p_id bigint, p_lock int)
returns int language plpgsql security definer set search_path = public as $$
declare cur marketing_posts;
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.status not in ('approved', 'scheduled') then raise exception 'Este post já não pode ser cancelado.'; end if;
  update marketing_posts set status = 'cancelled', lock_version = lock_version + 1, updated_at = now() where id = p_id;
  update marketing_post_targets set status = 'cancelled' where post_id = p_id and status in ('pending', 'scheduled');
  insert into marketing_revisions (post_id, user_id, changes)
    values (p_id, auth.uid(), jsonb_build_object('status', jsonb_build_object('antes', cur.status, 'depois', 'cancelled')));
  perform marketing_log('cancel', p_id, null);
  return cur.lock_version + 1;
end $$;

-- Apagar um rascunho (fica guardado, só deixa de aparecer).
create or replace function public.marketing_post_delete(p_id bigint, p_lock int)
returns void language plpgsql security definer set search_path = public as $$
declare cur marketing_posts;
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.status not in ('draft', 'rejected', 'cancelled') then raise exception 'Só se apagam rascunhos, rejeitados ou cancelados.'; end if;
  update marketing_posts set deleted_at = now(), lock_version = lock_version + 1 where id = p_id;
  perform marketing_log('delete', p_id, null);
end $$;

revoke all on function public.marketing_check_post(public.marketing_posts, boolean, text[]) from public, anon;
revoke all on function public.marketing_log(text, bigint, jsonb) from public, anon, authenticated;

-- ---------- Plano de dez 2026 a mar 2027 (folha "Plano de posts Facebook"), em rascunho ----------
-- Só entra uma vez: o mesmo dia, hora e variante não se repetem.
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'apresentar', 'Feriado e a malta toda em casa? 🎮 No tugagames.pt há mini-jogos para jogar com amigos no Discord: cria uma sala, cola o link no chat e joguem todos durante a chamada. 👉 tugagames.pt', '["#tugagames", "#discord", "#discordportugal", "#jogosonline", "#jogarcomamigos"]'::jsonb, 'discord', '{"headline": "Mini-jogos com a malta, no Discord.", "subtitle": "Cria uma sala, cola o link no chat e joguem todos durante a chamada.", "pill": "Para jogar na chamada", "variant": "FB-Discord"}'::jsonb,
  ('2026-12-08 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Apresentar o site).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-08 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Discord');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Bom dia! ☕ Já adivinhaste a palavra de hoje? Tens 6 tentativas e a palavra é a mesma para toda a gente. Deixa o teu resultado nos comentários 👇 tugagames.pt', '["#tugagames", "#palavradodia", "#wordleportugues", "#desafiodiario"]'::jsonb, 'palavra-do-dia', '{"headline": "Consegues adivinhar a palavra de hoje?", "subtitle": "6 tentativas. A mesma palavra para toda a gente. Partilha o teu resultado.", "pill": "Desafio diário", "variant": "FB-Palavras"}'::jsonb,
  ('2026-12-10 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-10 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Palavras');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'jogo_destaque', 'Sexta à noite, chamada no Discord e… um de vocês é o impostor. 🔪 Faz as tarefas, desconfia de todos e vota antes que seja tarde. De 4 a 10 jogadores, com amigos ou contra bots. tugagames.pt', '["#tugagames", "#oimpostor", "#jogosdeamigos", "#discord", "#sextafeira"]'::jsonb, 'impostor', '{"headline": "Um de vocês é o impostor.", "subtitle": "Faz as tarefas, desconfia de todos e vota antes que seja tarde. Com amigos na chamada ou contra bots.", "pill": "Jogo da semana", "variant": "FB-Impostor"}'::jsonb,
  ('2026-12-11 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Jogo em destaque).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-11 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Impostor');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', '🎬🍿 5 filmes, séries e jogos escondidos em emojis. Hoje é o Emoji do Dia #56: quantos acertas à primeira? Partilha o resultado sem spoilers! tugagames.pt', '["#tugagames", "#emojidodia", "#quiz", "#desafio", "#filmes"]'::jsonb, 'emoji-do-dia', '{"headline": "5 enigmas em emojis. Quantos acertas?", "subtitle": "Filmes, séries e jogos escondidos em emojis. Os mesmos para toda a gente.", "pill": "Desafio diário", "variant": "FB-Emoji"}'::jsonb,
  ('2026-12-15 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-15 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'publico_classico', 'Sueca, Bisca, Dominó, Fiada… os jogos de sempre, agora online. Joga contra bots ou numa sala com a malta no Discord. ♠️♥️ tugagames.pt', '["#tugagames", "#sueca", "#bisca", "#domino", "#jogosdecartas"]'::jsonb, 'classicos', '{"headline": "Os jogos de sempre, agora com os amigos online.", "subtitle": "Contra bots, sozinho, ou numa sala com a malta no Discord.", "pill": "Clássicos portugueses", "variant": "FB-Classicos"}'::jsonb,
  ('2026-12-17 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Público mais velho).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-17 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Classicos');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'convites', 'Quanto mais, melhor! 🎩 Convida amigos para o tugagames.pt e desbloqueia chapéus e cores para a tua personagem. Quem é que levas contigo? Marca-os aqui 👇', '["#tugagames", "#convidaamigos", "#discord", "#jogosonline"]'::jsonb, 'convida', '{"headline": "Traz a malta. Ganha chapéus.", "subtitle": "Os itens com cadeado desbloqueiam-se a convidar amigos. Quanto mais forem, melhor fica a tua personagem.", "pill": "Convida amigos", "variant": "FB-Convida"}'::jsonb,
  ('2026-12-18 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Convites).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-18 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Convida');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'epoca_festiva', 'Férias de Natal a começar 🎄 A família está longe? A Sueca não. Cada um no seu ecrã, todos na mesma chamada. tugagames.pt', '["#tugagames", "#natal", "#feriasdenatal", "#sueca", "#familia"]'::jsonb, 'epoca-festiva', '{"headline": "A família está longe? A Sueca não.", "subtitle": "Cada um no seu ecrã, todos na mesma chamada. Sueca, Bisca, Dominó e muito mais.", "pill": "Boas Festas", "variant": "FB-Festas"}'::jsonb,
  ('2026-12-22 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Época festiva).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-22 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Festas');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'epoca_festiva', 'Consoada sem uma Sueca não é consoada. 🃏 Se faltar um parceiro à mesa, os bots do tugagames.pt ajudam. Boa consoada a todos!', '["#tugagames", "#consoada", "#natal", "#sueca"]'::jsonb, 'epoca-festiva', '{"headline": "Consoada sem Sueca não é consoada.", "subtitle": "Falta um parceiro à mesa? Os bots do tugagames.pt sentam-se contigo.", "pill": "Consoada · 24 dez", "variant": "FB-Consoada"}'::jsonb,
  ('2026-12-24 11:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Época festiva).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-24 11:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Consoada');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'comunidade', 'Feliz Natal da equipa tugagames.pt! 🎁 Obrigado a todos os que jogaram connosco este ano. Hoje há tempo para uma partida em família?', '["#tugagames", "#feliznatal", "#natal"]'::jsonb, 'epoca-festiva', '{"headline": "A família está longe? A Sueca não.", "subtitle": "Cada um no seu ecrã, todos na mesma chamada. Sueca, Bisca, Dominó e muito mais.", "pill": "Boas Festas", "variant": "FB-Festas"}'::jsonb,
  ('2026-12-25 11:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Agradecer à comunidade).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-25 11:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Festas');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Últimos dias do ano, mas a palavra do dia não tira férias. 🧠 Consegues em menos de 4 tentativas? Diz-nos nos comentários! tugagames.pt', '["#tugagames", "#palavradodia", "#wordleportugues"]'::jsonb, 'palavra-do-dia', '{"headline": "À segunda tentativa. E tu?", "subtitle": "Partilha o teu resultado da palavra do dia nos comentários.", "pill": "Palavra do dia", "variant": "FB-Palavras-2"}'::jsonb,
  ('2026-12-29 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-29 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Palavras-2');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'epoca_festiva', 'Último jogo do ano? 🥂 Antes das passas, uma partida com a malta. Bom Ano Novo da tugagames.pt!', '["#tugagames", "#anonovo", "#passagemdeano"]'::jsonb, 'epoca-festiva', '{"headline": "Último jogo do ano?", "subtitle": "Antes das passas, uma partida com a malta.", "pill": "Passagem de ano", "variant": "FB-AnoNovo"}'::jsonb,
  ('2026-12-31 16:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Época festiva).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2026-12-31 16:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-AnoNovo');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'ranking', '🏆 Os campeões de dezembro! Parabéns a [JOGADOR 1], [JOGADOR 2] e [JOGADOR 3]. O ranking de janeiro já começou: vais ser tu? tugagames.pt', '["#tugagames", "#ranking", "#campeoes"]'::jsonb, 'campeoes', '{"headline": "Os campeões do mês.", "subtitle": "", "pill": "Ranking do mês", "variant": "FB-Ranking"}'::jsonb,
  ('2027-01-01 15:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Ranking (pôr os nomes na imagem)).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-01 15:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Ranking');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'jogo_destaque', 'Ano novo, novas desconfianças. 👀 Quem é o primeiro impostor de 2027? Cria uma sala e descobre. tugagames.pt', '["#tugagames", "#oimpostor", "#discord", "#jogosdeamigos"]'::jsonb, 'impostor', '{"headline": "Quem é o primeiro impostor de 2027?", "subtitle": "Ano novo, novas desconfianças. Cria uma sala e descobre.", "pill": "O Impostor", "variant": "FB-Impostor-2027"}'::jsonb,
  ('2027-01-05 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Jogo em destaque).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-05 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Impostor-2027');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'O Emoji do Dia #79 já está no ar! 🎮 5 enigmas, os mesmos para toda a gente. Quem do teu grupo acerta mais? tugagames.pt', '["#tugagames", "#emojidodia", "#quiz", "#desafiodiario"]'::jsonb, 'emoji-do-dia', '{"headline": "Quantos acertas à primeira?", "subtitle": "Filmes, séries e jogos escondidos em emojis. O Emoji do Dia é igual para toda a gente.", "pill": "Desafio diário", "variant": "FB-Emoji-2"}'::jsonb,
  ('2027-01-07 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-07 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji-2');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'apresentar', 'Fim de semana à porta 🎉 Liga a chamada, abre o tugagames.pt e escolhe: Impostor, Desenha e Adivinha, Sueca ou Palavras. Joguem todos na mesma sala.', '["#tugagames", "#discord", "#discordportugal", "#jogarcomamigos", "#fimdesemana"]'::jsonb, 'discord', '{"headline": "Mini-jogos com a malta, no Discord.", "subtitle": "Cria uma sala, cola o link no chat e joguem todos durante a chamada.", "pill": "Para jogar na chamada", "variant": "FB-Discord"}'::jsonb,
  ('2027-01-08 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Apresentar o site).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-08 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Discord');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Quem é que te ensinou a jogar Sueca? 🃏 Conta-nos nos comentários e depois desafia essa pessoa para uma partida no tugagames.pt.', '["#tugagames", "#sueca", "#jogosdecartas", "#tradicao"]'::jsonb, 'pergunta', '{"headline": "Quem é que te ensinou a jogar Sueca?", "subtitle": "O avô? A tia? Os amigos do café? Conta-nos nos comentários.", "pill": "Pergunta da semana", "variant": "FB-QuemEnsinou"}'::jsonb,
  ('2027-01-12 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-12 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-QuemEnsinou');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Desafio para hoje: adivinhar a palavra do dia antes de acabar o café. ☕ Aceitas? tugagames.pt', '["#tugagames", "#palavradodia", "#wordleportugues", "#bomdia"]'::jsonb, 'palavra-do-dia', '{"headline": "Desafio: adivinhar antes de acabar o café.", "subtitle": "Tens 6 tentativas. Aceitas?", "pill": "Palavra do dia", "variant": "FB-Palavras-3"}'::jsonb,
  ('2027-01-14 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-14 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Palavras-3');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'convites', 'Tens um amigo que diz que é imbatível? 😏 Convida-o para o tugagames.pt, ganha chapéus para a tua personagem e prova o contrário.', '["#tugagames", "#convidaamigos", "#desafio"]'::jsonb, 'convida', '{"headline": "Tens um amigo que diz que é imbatível?", "subtitle": "Convida-o e prova o contrário. Ainda ganhas chapéus para a tua personagem.", "pill": "Convida amigos", "variant": "FB-Imbativel"}'::jsonb,
  ('2027-01-15 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Convites).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-15 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Imbativel');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Regra de ouro no Impostor: quem fala muito na reunião… 🤔 Completa a frase nos comentários. Joga em tugagames.pt', '["#tugagames", "#oimpostor", "#jogosdeamigos", "#discord"]'::jsonb, 'impostor', '{"headline": "Regra de ouro: quem fala muito na reunião…", "subtitle": "Completa a frase nos comentários.", "pill": "O Impostor", "variant": "FB-RegraOuro"}'::jsonb,
  ('2027-01-19 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-19 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-RegraOuro');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Emoji do Dia #93: 5 enigmas novos. 🎬 Partilha a tua pontuação e vê quem do grupo ganha. tugagames.pt', '["#tugagames", "#emojidodia", "#quiz"]'::jsonb, 'emoji-do-dia', '{"headline": "5 enigmas. 1 minuto. Zero desculpas.", "subtitle": "Descobre os filmes, séries e jogos escondidos no Emoji do Dia.", "pill": "Desafio diário", "variant": "FB-Emoji-3"}'::jsonb,
  ('2027-01-21 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-21 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji-3');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'comunidade', 'Admins de servidores de Discord 👋 Querem dar vida à comunidade? Juntem a malta numa chamada e joguem mini-jogos no tugagames.pt: basta partilhar o link da sala.', '["#tugagames", "#discord", "#discordportugal", "#comunidade"]'::jsonb, 'discord', '{"headline": "A tua comunidade do Discord merece uma noite de jogos.", "subtitle": "Cria uma sala, partilha o link na chamada e joguem todos.", "pill": "Para admins de servidores", "variant": "FB-Admins"}'::jsonb,
  ('2027-01-22 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Chegar a servidores).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-22 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Admins');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Bisca ou Sueca? ⚔️ Escreve o teu favorito nos comentários e joga os dois em tugagames.pt.', '["#tugagames", "#bisca", "#sueca", "#jogosdecartas"]'::jsonb, 'pergunta', '{"headline": "Bisca ou Sueca?", "subtitle": "Escreve o teu favorito nos comentários.", "pill": "Pergunta da semana", "variant": "FB-BiscaSueca"}'::jsonb,
  ('2027-01-26 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-26 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-BiscaSueca');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Palavra do dia: 5 letras, 6 tentativas e zero spoilers nos comentários, combinado? 🤫 tugagames.pt', '["#tugagames", "#palavradodia", "#wordleportugues"]'::jsonb, 'palavra-do-dia', '{"headline": "Consegues adivinhar a palavra de hoje?", "subtitle": "6 tentativas. A mesma palavra para toda a gente. Partilha o teu resultado.", "pill": "Desafio diário", "variant": "FB-Palavras"}'::jsonb,
  ('2027-01-28 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-28 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Palavras');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'convites', 'Fim do mês = última oportunidade para subir no ranking de janeiro 🏆 Traz a malta, joguem juntos e desbloqueiem itens. tugagames.pt', '["#tugagames", "#ranking", "#convidaamigos"]'::jsonb, 'convida', '{"headline": "Junta a malta antes do fim do mês.", "subtitle": "Sobe no ranking e desbloqueia os itens com cadeado a convidar amigos.", "pill": "Convida amigos", "variant": "FB-Convida-2"}'::jsonb,
  ('2027-01-29 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Convites).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-01-29 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Convida-2');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'ranking', '🏆 Campeões de janeiro: [JOGADOR 1], [JOGADOR 2] e [JOGADOR 3]! Fevereiro é curto, por isso começa já a jogar. tugagames.pt', '["#tugagames", "#ranking", "#campeoes"]'::jsonb, 'campeoes', '{"headline": "Os campeões do mês.", "subtitle": "", "pill": "Ranking do mês", "variant": "FB-Ranking-Jan"}'::jsonb,
  ('2027-02-02 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Ranking (pôr os nomes na imagem)).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-02 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Ranking-Jan');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Emoji do Dia #107 🍿 Quantos dos 5 acertas? Partilha o resultado sem dizer as respostas! tugagames.pt', '["#tugagames", "#emojidodia", "#quiz"]'::jsonb, 'emoji-do-dia', '{"headline": "5 enigmas em emojis. Quantos acertas?", "subtitle": "Filmes, séries e jogos escondidos em emojis. Os mesmos para toda a gente.", "pill": "Desafio diário", "variant": "FB-Emoji"}'::jsonb,
  ('2027-02-04 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-04 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'jogo_destaque', 'Sexta-feira, noite de desconfiar dos amigos. 🔪 De 4 a 10 jogadores na nave: monta a tua tripulação no Discord. tugagames.pt', '["#tugagames", "#oimpostor", "#sextafeira", "#discord"]'::jsonb, 'impostor', '{"headline": "Um de vocês é o impostor.", "subtitle": "Faz as tarefas, desconfia de todos e vota antes que seja tarde. Com amigos na chamada ou contra bots.", "pill": "Jogo da semana", "variant": "FB-Impostor"}'::jsonb,
  ('2027-02-05 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Jogo em destaque).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-05 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Impostor');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'epoca_festiva', 'É Carnaval, ninguém leva a mal… nem ao impostor! 🎭 Mascara a tua personagem e junta a malta. tugagames.pt', '["#tugagames", "#carnaval", "#carnaval2027", "#oimpostor"]'::jsonb, 'epoca-festiva', '{"headline": "É Carnaval, ninguém leva a mal. Nem ao impostor.", "subtitle": "Mascara a tua personagem e junta a malta para uma partida de O Impostor.", "pill": "Carnaval", "variant": "FB-Carnaval"}'::jsonb,
  ('2027-02-09 11:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Época festiva).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-09 11:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Carnaval');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'jogo_destaque', 'Desenha e Adivinha: tu desenhas, a malta adivinha (ou não 😂). Experimenta na próxima chamada. tugagames.pt', '["#tugagames", "#desenhaeadivinha", "#discord", "#jogarcomamigos"]'::jsonb, 'jogo', '{"headline": "Tu desenhas. A malta adivinha. (Ou não.)", "subtitle": "Experimenta na próxima chamada.", "pill": "Desenha e Adivinha", "variant": "FB-Desenha"}'::jsonb,
  ('2027-02-11 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Jogo em destaque).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-11 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Desenha');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'epoca_festiva', 'Dia dos Namorados no domingo 💘 Joga Palavras em Dueto com a tua cara-metade (ou com o melhor amigo). Quem acerta primeiro? tugagames.pt', '["#tugagames", "#diadosnamorados", "#palavras", "#dueto"]'::jsonb, 'palavra-do-dia', '{"headline": "Palavras em Dueto: quem acerta primeiro?", "subtitle": "Joga com a tua cara-metade, ou com o melhor amigo.", "pill": "Dia dos Namorados", "variant": "FB-Dueto"}'::jsonb,
  ('2027-02-12 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Época festiva).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-12 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Dueto');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'publico_classico', 'Dominó à moda antiga, mas sem perder peças debaixo do sofá. 😄 Joga em tugagames.pt', '["#tugagames", "#domino", "#jogosclassicos"]'::jsonb, 'classicos', '{"headline": "Dominó à moda antiga. Sem peças perdidas debaixo do sofá.", "subtitle": "Joga contra bots ou com a malta.", "pill": "Clássicos", "variant": "FB-Domino"}'::jsonb,
  ('2027-02-16 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Público mais velho).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-16 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Domino');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'O Emoji do Dia #121 já saiu 🎬 Desafia quem está ao teu lado. tugagames.pt', '["#tugagames", "#emojidodia", "#quiz"]'::jsonb, 'emoji-do-dia', '{"headline": "Quantos acertas à primeira?", "subtitle": "Filmes, séries e jogos escondidos em emojis. O Emoji do Dia é igual para toda a gente.", "pill": "Desafio diário", "variant": "FB-Emoji-2"}'::jsonb,
  ('2027-02-18 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-18 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji-2');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'convites', 'Ainda não tens a auréola? 😇 Os itens com cadeado ganham-se a convidar amigos. Partilha o teu link este fim de semana. tugagames.pt', '["#tugagames", "#convidaamigos"]'::jsonb, 'convida', '{"headline": "Ainda não tens a auréola?", "subtitle": "Os itens com cadeado ganham-se a convidar amigos.", "pill": "Convida amigos", "variant": "FB-Aureola"}'::jsonb,
  ('2027-02-19 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Convites).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-19 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Aureola');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'jogo_destaque', 'Tripulação completa = mais caos. 👀 Junta 10 amigos e testa a vossa confiança no Impostor. tugagames.pt', '["#tugagames", "#oimpostor", "#discord"]'::jsonb, 'impostor', '{"headline": "Um de vocês é o impostor.", "subtitle": "Faz as tarefas, desconfia de todos e vota antes que seja tarde. Com amigos na chamada ou contra bots.", "pill": "Jogo da semana", "variant": "FB-Impostor"}'::jsonb,
  ('2027-02-23 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Jogo em destaque).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-23 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Impostor');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Sequência de vitórias na palavra do dia? Mostra-nos nos comentários 🔥 tugagames.pt', '["#tugagames", "#palavradodia", "#wordleportugues"]'::jsonb, 'palavra-do-dia', '{"headline": "À segunda tentativa. E tu?", "subtitle": "Partilha o teu resultado da palavra do dia nos comentários.", "pill": "Palavra do dia", "variant": "FB-Palavras-2"}'::jsonb,
  ('2027-02-25 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-25 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Palavras-2');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'apresentar', 'Sem planos para sábado à noite? 🎮 Chamada + tugagames.pt = noite resolvida. Ou joga sozinho contra bots, sem conta e sem esperar.', '["#tugagames", "#discord", "#jogosonline", "#fimdesemana"]'::jsonb, 'discord', '{"headline": "Mini-jogos com a malta, no Discord.", "subtitle": "Cria uma sala, cola o link no chat e joguem todos durante a chamada.", "pill": "Para jogar na chamada", "variant": "FB-Discord"}'::jsonb,
  ('2027-02-26 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Apresentar o site).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-02-26 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Discord');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'ranking', '🏆 Campeões de fevereiro: [JOGADOR 1], [JOGADOR 2] e [JOGADOR 3]. Março começa agora! tugagames.pt', '["#tugagames", "#ranking", "#campeoes"]'::jsonb, 'campeoes', '{"headline": "Os campeões do mês.", "subtitle": "", "pill": "Ranking do mês", "variant": "FB-Ranking-Fev"}'::jsonb,
  ('2027-03-02 19:30'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Ranking (pôr os nomes na imagem)).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-03-02 19:30'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Ranking-Fev');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'interacao', 'Emoji do Dia #135 🍿 5 enigmas, 1 minuto, zero desculpas. tugagames.pt', '["#tugagames", "#emojidodia", "#quiz"]'::jsonb, 'emoji-do-dia', '{"headline": "5 enigmas. 1 minuto. Zero desculpas.", "subtitle": "Descobre os filmes, séries e jogos escondidos no Emoji do Dia.", "pill": "Desafio diário", "variant": "FB-Emoji-3"}'::jsonb,
  ('2027-03-04 09:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Interação).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-03-04 09:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Emoji-3');
insert into public.marketing_posts (objective, caption, hashtags, template_key, template_fields, scheduled_at, rationale)
select 'publico_classico', 'Torneio de Sueca lá em casa? Agora pode ser online. 🃏 Junta 3 amigos e joguem no tugagames.pt.', '["#tugagames", "#sueca", "#torneio", "#jogosdecartas"]'::jsonb, 'classicos', '{"headline": "Torneio de Sueca lá em casa? Agora pode ser online.", "subtitle": "Junta 3 amigos, cada um no seu sofá.", "pill": "Sueca", "variant": "FB-Torneio"}'::jsonb,
  ('2027-03-05 19:00'::timestamp at time zone 'Europe/Lisbon'), 'Plano de 3 meses (Público mais velho).'
where not exists (select 1 from public.marketing_posts where scheduled_at = ('2027-03-05 19:00'::timestamp at time zone 'Europe/Lisbon') and template_fields->>'variant' = 'FB-Torneio');


-- =========================================================
-- Fase 2: campeões automáticos, imagens finais e proposta do mês pelo Claude.
-- A proposta vem da sessão mensal do Claude (Claude Design) pela função
-- marketing-ingest; marketing-diario e marketing-acao usam a service role.
-- O browser só chama marketing_fill_champions.
-- =========================================================
alter table public.marketing_posts add column if not exists image_hash text;
alter table public.marketing_posts add column if not exists image_updated_at timestamptz;
-- 'design' = imagem feita no Claude Design pela sessão mensal; 'template' = gerada pelo servidor (posts feitos à mão).
alter table public.marketing_posts add column if not exists image_source text check (image_source in ('design', 'template'));
alter table public.marketing_batches add column if not exists period_month date;
alter table public.marketing_batches add column if not exists anthropic_batch_id text;
alter table public.marketing_batches add column if not exists requested_by uuid references auth.users (id);
alter table public.marketing_batches add column if not exists notes jsonb;
create unique index if not exists marketing_batches_month_idx on public.marketing_batches (period_month) where status in ('generating', 'ready');

-- Imagens finais: públicas (o Instagram vai buscá-las por URL), só a service role escreve.
insert into storage.buckets (id, name, public) values ('marketing', 'marketing', true) on conflict (id) do nothing;

-- Pedido feito pela service role (funções do Netlify)?
create or replace function public.marketing_is_service() returns boolean
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                  (nullif(current_setting('request.jwt.claims', true), '')::jsonb)->>'role', '') = 'service_role'
$$;

-- Top de vitórias (partidas ganhas com conta) entre duas datas.
create or replace function public.marketing_champions(p_from timestamptz, p_to timestamptz, p_limit int default 3)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not (marketing_can_manage() or marketing_is_service()) then raise exception 'sem permissão'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('rank', rk, 'name', username, 'wins', wins, 'plays', plays) order by rk)
    from (
      select pr.username, count(*) filter (where gp.won) as wins, count(*) as plays,
        row_number() over (order by count(*) filter (where gp.won) desc, count(*) asc, pr.username) as rk
      from game_plays gp join profiles pr on pr.id = gp.user_id
      where gp.kind = 'partida' and gp.user_id is not null and gp.created_at >= p_from and gp.created_at < p_to
      group by pr.username
      having count(*) filter (where gp.won) > 0
    ) t where rk <= greatest(1, least(coalesce(p_limit, 3), 10))
  ), '[]'::jsonb);
end $$;

-- Período de um post de Campeões: o mês de calendário (ou a semana de segunda
-- a domingo, com template_fields.period = 'week') anterior à data do post.
create or replace function public.marketing_champion_period(p_at timestamptz, p_kind text)
returns table (period_from timestamptz, period_to timestamptz, label text)
language sql immutable set search_path = public as $$
  with d as (select (p_at at time zone 'Europe/Lisbon')::date as day),
  b as (
    select case when p_kind = 'week' then (date_trunc('week', day) - interval '7 days')::date
                else (date_trunc('month', day) - interval '1 month')::date end as f,
           case when p_kind = 'week' then date_trunc('week', day)::date
                else date_trunc('month', day)::date end as t
    from d
  )
  select (f::timestamp at time zone 'Europe/Lisbon'), (t::timestamp at time zone 'Europe/Lisbon'),
    case when p_kind = 'week'
      then 'Semana de ' || extract(day from f) ||
           case when extract(month from f) <> extract(month from t - 1) then ' de ' || (array['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'])[extract(month from f)] else '' end ||
           ' a ' || extract(day from t - 1) || ' de ' ||
           (array['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'])[extract(month from t - 1)]
      else (array['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'])[extract(month from f)] || ' ' || extract(year from f)
    end
  from b
$$;

-- Preenche os campeões de um post (nomes e vitórias na imagem, e no texto
-- troca [JOGADOR n] e [VITÓRIAS n]). São dados do ranking, não conteúdo novo:
-- um post aprovado continua aprovado. Antes de o período acabar fica marcado
-- como provisório e o trabalho de hora a hora volta a preencher no fim.
create or replace function public.marketing_fill_champions(p_id bigint, p_lock int default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  cur marketing_posts;
  per record;
  top jsonb;
  players jsonb := '[]'::jsonb;
  src text;
  cap text;
  f jsonb;
  i int;
  service boolean := marketing_is_service();
begin
  if not (marketing_can_manage() or service) then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if p_lock is not null and cur.lock_version <> p_lock then raise exception 'conflito'; end if;
  if cur.template_key <> 'campeoes' then raise exception 'Só os posts de Campeões têm nomes do ranking.'; end if;
  if cur.status not in ('draft', 'approved', 'scheduled') then raise exception 'Este post já não pode ser alterado (%).', cur.status; end if;

  select * into per from marketing_champion_period(cur.scheduled_at, cur.template_fields->>'period');
  top := marketing_champions(per.period_from, per.period_to, 3);
  for i in 0..2 loop
    players := players || jsonb_build_array(coalesce(
      (select jsonb_build_object('name', e->>'name', 'wins', (e->>'wins')::int) from jsonb_array_elements(top) e where (e->>'rank')::int = i + 1),
      jsonb_build_object('name', '—', 'wins', 0)));
  end loop;

  -- O texto original (com os marcadores) fica guardado para se poder voltar a preencher.
  src := coalesce(cur.template_fields->>'caption_source', case when cur.caption ~* '\[(JOGADOR|VIT[ÓO]RIAS) *[0-9]\]' then cur.caption end);
  cap := cur.caption;
  if src is not null then
    cap := src;
    for i in 1..3 loop
      cap := regexp_replace(cap, '\[JOGADOR *' || i || '\]', players->(i - 1)->>'name', 'gi');
      cap := regexp_replace(cap, '\[VIT[ÓO]RIAS *' || i || '\]', players->(i - 1)->>'wins', 'gi');
    end loop;
  end if;

  f := cur.template_fields || jsonb_build_object(
    'players', players, 'period_label', per.label,
    'period_from', per.period_from, 'period_to', per.period_to,
    'filled_at', now(), 'provisional', per.period_to > now(), 'real_players', jsonb_array_length(top));
  if src is not null then f := f || jsonb_build_object('caption_source', src); end if;

  update marketing_posts set caption = cap, template_fields = f, lock_version = lock_version + 1, updated_at = now() where id = p_id;
  insert into marketing_revisions (post_id, user_id, changes)
    values (p_id, auth.uid(), jsonb_build_object('campeoes', jsonb_build_object('periodo', per.label, 'jogadores', players, 'provisorio', per.period_to > now())));
  insert into marketing_audit_log (actor_type, actor_id, action, subject_type, subject_id, payload)
    values (case when service then 'system' else 'user' end, auth.uid(), 'fill_champions', 'post', p_id, jsonb_build_object('players', players, 'period', per.label));
  return jsonb_build_object('lock_version', cur.lock_version + 1, 'players', players, 'period', per.label, 'provisional', per.period_to > now(), 'found', jsonb_array_length(top));
end $$;

-- Para o trabalho de hora a hora: posts de Campeões dos próximos 7 dias cujo
-- período já acabou e que ainda não têm os nomes finais.
create or replace function public.marketing_fill_due_champions()
returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  if not marketing_is_service() then raise exception 'sem permissão'; end if;
  for r in
    select p.id from marketing_posts p, lateral marketing_champion_period(p.scheduled_at, p.template_fields->>'period') per
    where p.template_key = 'campeoes' and p.deleted_at is null and p.status in ('draft', 'approved', 'scheduled')
      and p.scheduled_at between now() and now() + interval '7 days'
      and per.period_to <= now()
      and (p.template_fields->>'filled_at' is null or (p.template_fields->>'filled_at')::timestamptz < per.period_to)
  loop
    perform marketing_fill_champions(r.id);
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function public.marketing_champions(timestamptz, timestamptz, int) from public, anon;
revoke all on function public.marketing_fill_champions(bigint, int) from public, anon;
revoke all on function public.marketing_fill_due_champions() from public, anon, authenticated;
grant execute on function public.marketing_champions(timestamptz, timestamptz, int) to authenticated, service_role;
grant execute on function public.marketing_fill_champions(bigint, int) to authenticated, service_role;
grant execute on function public.marketing_fill_due_champions() to service_role;

-- ============================================================================
-- Fase 3: publicação no Facebook e no Instagram (função marketing-publicar do
-- Netlify, de 5 em 5 minutos). Só a service role reserva e fecha destinos.
-- ============================================================================
alter table public.marketing_post_targets add column if not exists claimed_at timestamptz;

-- Estado do post a partir dos destinos (Facebook/Instagram).
create or replace function public.marketing_refresh_post_status(p_id bigint)
returns text language plpgsql security definer set search_path = public as $$
declare total int; pub int; busy int; nxt text;
begin
  select count(*), count(*) filter (where status = 'published'), count(*) filter (where status in ('pending', 'scheduled', 'publishing'))
    into total, pub, busy from marketing_post_targets where post_id = p_id and status <> 'cancelled';
  if total = 0 then return null; end if;
  nxt := case when busy > 0 then 'publishing' when pub = total then 'published' when pub > 0 then 'partially_published' else 'failed' end;
  update marketing_posts set status = nxt, lock_version = lock_version + 1, updated_at = now()
    where id = p_id and status in ('approved', 'scheduled', 'publishing', 'published', 'partially_published', 'failed') and status <> nxt;
  return nxt;
end $$;

-- Reserva os destinos que já estão na hora. Antes disso:
--  - um post aprovado cuja hora passou há mais de p_window não sai (falha);
--  - um destino que ficou "a publicar" mais de 15 minutos (a função caiu a
--    meio) fica como falhado, para não publicar duas vezes.
create or replace function public.marketing_claim_due(p_limit int default 4, p_window interval default interval '3 hours')
returns table (target_id bigint, post_id bigint, channel text, container_id text, attempts int)
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if not marketing_is_service() then raise exception 'sem permissão'; end if;
  for r in
    update marketing_post_targets t set status = 'failed', claimed_at = null,
      last_error = 'A hora de publicação passou sem o site conseguir publicar. Usa "Tentar outra vez" ou publica à mão.'
    from marketing_posts p
    where p.id = t.post_id and t.status in ('pending', 'scheduled') and p.deleted_at is null
      and p.status in ('approved', 'scheduled', 'publishing') and p.scheduled_at < now() - p_window
    returning t.post_id
  loop perform marketing_refresh_post_status(r.post_id); end loop;
  for r in
    update marketing_post_targets t set status = 'failed', claimed_at = null,
      last_error = 'A publicação ficou a meio. Confirma na página se saiu antes de tentar outra vez.'
    where t.status = 'publishing' and t.claimed_at < now() - interval '15 minutes'
    returning t.post_id
  loop perform marketing_refresh_post_status(r.post_id); end loop;

  return query
  with due as (
    select t.id from marketing_post_targets t join marketing_posts p on p.id = t.post_id
    where t.status in ('pending', 'scheduled') and p.deleted_at is null
      and p.status in ('approved', 'scheduled', 'publishing') and p.scheduled_at <= now()
    order by p.scheduled_at, t.id
    limit greatest(1, least(p_limit, 20))
    for update of t skip locked
  ), claimed as (
    update marketing_post_targets t set status = 'publishing', claimed_at = now(), attempts = t.attempts + 1
    from due where t.id = due.id
    returning t.id, t.post_id, t.channel, t.container_id, t.attempts
  ), posts as (
    update marketing_posts p set status = 'publishing', lock_version = p.lock_version + 1, updated_at = now()
    where p.id in (select c.post_id from claimed c) and p.status in ('approved', 'scheduled')
  )
  select c.id, c.post_id, c.channel, c.container_id, c.attempts from claimed c;
end $$;

-- Fecha um destino: publicado, ou falhou (volta à fila se der para tentar
-- outra vez, até 3 tentativas).
create or replace function public.marketing_finish_target(p_target bigint, p_ok boolean, p_external_id text default null,
  p_permalink text default null, p_error text default null, p_retry boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare t marketing_post_targets;
begin
  if not marketing_is_service() then raise exception 'sem permissão'; end if;
  select * into t from marketing_post_targets where id = p_target for update;
  if not found then raise exception 'destino não encontrado'; end if;
  if t.status <> 'publishing' then return t.status; end if;
  if p_ok then
    update marketing_post_targets set status = 'published', external_id = p_external_id, permalink = p_permalink,
      published_at = now(), last_error = null, claimed_at = null where id = p_target;
  elsif p_retry and t.attempts < 3 then
    update marketing_post_targets set status = 'pending', last_error = left(p_error, 500), claimed_at = null where id = p_target;
  else
    update marketing_post_targets set status = 'failed', last_error = left(p_error, 500), claimed_at = null where id = p_target;
  end if;
  insert into marketing_audit_log (actor_type, action, subject_type, subject_id, payload)
    values ('system', case when p_ok then 'published' else 'publish_error' end, 'post', t.post_id,
      jsonb_build_object('channel', t.channel, 'external_id', p_external_id, 'permalink', p_permalink, 'error', p_error, 'attempt', t.attempts));
  return marketing_refresh_post_status(t.post_id);
end $$;

-- Painel: voltar a tentar os destinos que falharam (os publicados ficam).
-- Se a hora original já passou, sai na próxima volta (até 5 minutos).
create or replace function public.marketing_post_retry(p_id bigint)
returns int language plpgsql security definer set search_path = public as $$
declare cur marketing_posts; n int;
begin
  if not marketing_can_approve() then raise exception 'sem permissão'; end if;
  select * into cur from marketing_posts where id = p_id and deleted_at is null for update;
  if not found then raise exception 'post não encontrado'; end if;
  if cur.status not in ('failed', 'partially_published') then raise exception 'Só se repetem posts que falharam.'; end if;
  update marketing_post_targets set status = 'pending', attempts = 0, container_id = null, claimed_at = null
    where post_id = p_id and status = 'failed';
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Não há nada para repetir.'; end if;
  -- A hora fica, salvo se já passou há mais de 1 hora (aí conta a partir de agora,
  -- senão a reserva achava que estava atrasado demais).
  update marketing_posts set status = 'publishing',
    scheduled_at = case when scheduled_at < now() - interval '1 hour' then now() else scheduled_at end,
    lock_version = lock_version + 1, updated_at = now()
  where id = p_id;
  insert into marketing_revisions (post_id, user_id, changes)
    values (p_id, auth.uid(), jsonb_build_object('status', jsonb_build_object('antes', cur.status, 'depois', 'publishing'), 'repetir', n));
  perform marketing_log('retry', p_id, jsonb_build_object('targets', n));
  return cur.lock_version + 1;
end $$;

revoke all on function public.marketing_refresh_post_status(bigint) from public, anon, authenticated;
revoke all on function public.marketing_claim_due(int, interval) from public, anon, authenticated;
revoke all on function public.marketing_finish_target(bigint, boolean, text, text, text, boolean) from public, anon, authenticated;
revoke all on function public.marketing_post_retry(bigint) from public, anon;
grant execute on function public.marketing_refresh_post_status(bigint) to service_role;
grant execute on function public.marketing_claim_due(int, interval) to service_role;
grant execute on function public.marketing_finish_target(bigint, boolean, text, text, text, boolean) to service_role;
grant execute on function public.marketing_post_retry(bigint) to authenticated, service_role;

-- ---------- Reels (vídeo vertical) ----------
-- Um Reel é um post com format = 'reel' e o vídeo em video_path (MP4 no bucket
-- "marketing"); image_path fica com a capa. Sai no Instagram como Reel e no
-- Facebook como Reel da Página.
alter table public.marketing_posts add column if not exists format text not null default 'image';
alter table public.marketing_posts add column if not exists video_path text;
do $$ begin
  alter table public.marketing_posts add constraint marketing_posts_format_check check (format in ('image', 'reel'));
exception when duplicate_object then null; end $$;

-- O vídeo ainda está a ser processado pela Meta: volta à fila sem gastar uma
-- das 3 tentativas (a janela de 3 horas da reserva continua a pôr um limite).
create or replace function public.marketing_requeue_target(p_target bigint, p_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare t marketing_post_targets;
begin
  if not marketing_is_service() then raise exception 'sem permissão'; end if;
  select * into t from marketing_post_targets where id = p_target for update;
  if not found then raise exception 'destino não encontrado'; end if;
  if t.status <> 'publishing' then return t.status; end if;
  update marketing_post_targets set status = 'pending', attempts = greatest(0, attempts - 1), claimed_at = null,
    last_error = left(p_note, 500) where id = p_target;
  return marketing_refresh_post_status(t.post_id);
end $$;
revoke all on function public.marketing_requeue_target(bigint, text) from public, anon, authenticated;
grant execute on function public.marketing_requeue_target(bigint, text) to service_role;

-- Avisa a API do Supabase das tabelas e funções novas (sem isto pode dizer
-- "Could not find the table ... in the schema cache" durante uns minutos).
notify pgrst, 'reload schema';
