-- Schéma complet de la base CodeGraft.
--
-- Ce fichier est la source de vérité : il recrée un projet Supabase vide de
-- zéro. Il est rejouable (« if exists » / « if not exists » partout), donc on
-- peut le relancer sur une base déjà peuplée sans rien casser.
--
-- Pour l'exécuter : supabase.com → le projet → SQL Editor → coller → Run.
--
-- Il ne couvre PAS les réglages d'authentification (Site URL, Redirect URLs),
-- qui se font dans Authentication → URL Configuration.

-- ─────────────────────────────────────────────────────────────────────────────
-- Progression de l'apprenant
--
-- Une ligne par compte, créée automatiquement à l'inscription par le
-- déclencheur plus bas. Les colonnes jsonb portent des structures que le code
-- lit telles quelles : voir rowFromDb() dans lib/userProgress.js.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.user_progress (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  display_name       text        not null default '',
  color_id           text        not null default 'indigo',
  avatar_id          text        not null default 'robot',
  avatar_url         text,
  completed_lessons  jsonb       not null default '[]'::jsonb,
  quiz_scores        jsonb       not null default '{}'::jsonb,
  calendar_checks    jsonb       not null default '{}'::jsonb,
  calendar_start     text        not null default '',
  track_preference   text        not null default 'ml',
  xp                 integer     not null default 0,
  activity_dates     jsonb       not null default '[]'::jsonb,
  streak_record      integer     not null default 0,
  weekly_goal_type   text        not null default 'lessons',
  weekly_goal_target integer     not null default 5,
  reminder_opt_in    boolean     not null default false,
  study_plan         jsonb,
  lesson_notes       jsonb       not null default '{}'::jsonb,
  module_time        jsonb       not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.user_progress enable row level security;

drop policy if exists "select own row" on public.user_progress;
create policy "select own row" on public.user_progress for select using (auth.uid() = user_id);

drop policy if exists "insert own row" on public.user_progress;
create policy "insert own row" on public.user_progress for insert with check (auth.uid() = user_id);

drop policy if exists "update own row" on public.user_progress;
create policy "update own row" on public.user_progress for update using (auth.uid() = user_id);

-- Le search_path est figé : sans lui, un schéma placé devant public par
-- l'appelant pourrait détourner un appel de fonction depuis le déclencheur.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_touch_updated_at on public.user_progress;
create trigger trg_touch_updated_at before update on public.user_progress
  for each row execute function public.touch_updated_at();

-- Crée automatiquement une ligne de progression à l'inscription.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_progress (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ces deux fonctions ne doivent être appelées que par leurs déclencheurs.
-- Laissées exécutables, PostgREST les publierait sur /rest/v1/rpc/<nom> —
-- et handle_new_user tourne en SECURITY DEFINER, donc avec les droits du
-- propriétaire. On retire le droit d'exécution à tout le monde.
revoke execute on function public.handle_new_user()  from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- Conversations avec le tuteur
--
-- Le fil mourait au rechargement : il vivait dans un useState. Il vit
-- maintenant ici, une ligne par message, groupé par (piste, leçon) — la
-- conversation générale de /tuteur a piste et lecon à null.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.tutor_messages (
  id         bigserial   primary key,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  piste      text,
  lecon      text,
  role       text        not null check (role in ('user', 'assistant')),
  contenu    text        not null,
  created_at timestamptz not null default now()
);

-- La seule lecture est « les derniers messages de cette conversation » :
-- l'index suit exactement cet accès.
create index if not exists idx_tutor_messages_conversation
  on public.tutor_messages (user_id, piste, lecon, created_at desc);

alter table public.tutor_messages enable row level security;

-- Pas de politique d'update : un message envoyé ne se réécrit pas. Le delete
-- existe pour qu'un apprenant puisse effacer une conversation.
drop policy if exists "select own messages" on public.tutor_messages;
create policy "select own messages" on public.tutor_messages
  for select using (auth.uid() = user_id);

drop policy if exists "insert own messages" on public.tutor_messages;
create policy "insert own messages" on public.tutor_messages
  for insert with check (auth.uid() = user_id);

drop policy if exists "delete own messages" on public.tutor_messages;
create policy "delete own messages" on public.tutor_messages
  for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Réflexions de fin de module (app/api/reflections/route.js)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.reflections (
  id         bigserial   primary key,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  module_id  text        not null,
  track      text        not null,
  prompt     text        not null,
  response   text        not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reflections_user
  on public.reflections (user_id, created_at desc);

alter table public.reflections enable row level security;

drop policy if exists "select own reflections" on public.reflections;
create policy "select own reflections" on public.reflections
  for select using (auth.uid() = user_id);

drop policy if exists "insert own reflections" on public.reflections;
create policy "insert own reflections" on public.reflections
  for insert with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Cartes de révision espacée, algorithme SM-2 (lib/sm2.js)
--
-- La contrainte d'unicité (user_id, question_ref) porte le onConflict de
-- l'upsert dans app/api/review/route.js : sans elle, l'upsert échoue.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.review_cards (
  id            bigserial        primary key,
  user_id       uuid             not null references auth.users(id) on delete cascade,
  question_ref  text             not null,
  easiness      double precision not null default 2.5,
  interval_days integer          not null default 1,
  repetitions   integer          not null default 0,
  due_date      date             not null default current_date,
  last_result   boolean,
  created_at    timestamptz      not null default now(),
  updated_at    timestamptz      not null default now(),
  unique (user_id, question_ref)
);

-- La seule lecture est « les cartes dues aujourd'hui, par échéance ».
create index if not exists idx_review_cards_due
  on public.review_cards (user_id, due_date);

alter table public.review_cards enable row level security;

drop policy if exists "select own cards" on public.review_cards;
create policy "select own cards" on public.review_cards
  for select using (auth.uid() = user_id);

drop policy if exists "insert own cards" on public.review_cards;
create policy "insert own cards" on public.review_cards
  for insert with check (auth.uid() = user_id);

drop policy if exists "update own cards" on public.review_cards;
create policy "update own cards" on public.review_cards
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists trg_touch_review_cards on public.review_cards;
create trigger trg_touch_review_cards before update on public.review_cards
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- Projets soumis et retour du correcteur (app/api/project-feedback/route.js)
--
-- L'écriture passe par la clé de service, après validation côté serveur :
-- pas de politique d'insert, sinon n'importe qui écrirait son propre retour.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.project_submissions (
  id            bigserial   primary key,
  user_id       uuid        not null references auth.users(id) on delete cascade,
  project_id    text        not null,
  project_title text,
  code_or_url   text,
  rubric        jsonb,
  feedback      text,
  created_at    timestamptz not null default now()
);

create index if not exists idx_project_submissions_user
  on public.project_submissions (user_id, created_at desc);

alter table public.project_submissions enable row level security;

drop policy if exists "select own submissions" on public.project_submissions;
create policy "select own submissions" on public.project_submissions
  for select using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Stockage : photos de profil (app/profils/page.js)
--
-- Le chemin est `<user_id>/avatar.<ext>`, et c'est ce premier segment qui porte
-- l'autorisation : chacun n'écrit que dans son propre dossier. Le bucket est
-- public en lecture parce que la page affiche l'URL publique directement.
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars publiquement lisibles" on storage.objects;
create policy "avatars publiquement lisibles" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "televerser son propre avatar" on storage.objects;
create policy "televerser son propre avatar" on storage.objects
  for insert with check (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- L'upload se fait avec upsert: true, donc le remplacement passe par un update.
drop policy if exists "remplacer son propre avatar" on storage.objects;
create policy "remplacer son propre avatar" on storage.objects
  for update using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "supprimer son propre avatar" on storage.objects;
create policy "supprimer son propre avatar" on storage.objects
  for delete using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );
