-- Guía IA · esquema inicial
-- Catálogo público (lectura abierta) + progreso privado por usuario (RLS)

create table if not exists public.topics (
  id            text primary key,
  title         text not null,
  tagline       text not null,
  icon          text not null default 'spark',
  angle         numeric not null,
  est_minutes   int  not null default 15,
  status        text not null default 'available' check (status in ('available','soon')),
  order_index   int  not null,
  created_at    timestamptz not null default now()
);

create table if not exists public.steps (
  id            text primary key,
  topic_id      text not null references public.topics(id) on delete cascade,
  order_index   int  not null,
  kind          text not null default 'milestone' check (kind in ('milestone','branch','note')),
  title         text not null,
  summary       text not null,
  body_md       text not null default '',
  practice_md   text,
  minutes       int  not null default 5
);
create index if not exists steps_topic_idx on public.steps (topic_id, order_index);

create table if not exists public.step_checks (
  id            uuid primary key default gen_random_uuid(),
  step_id       text not null references public.steps(id) on delete cascade,
  question      text not null,
  options       jsonb not null,
  answer_index  int  not null,
  explain       text not null default ''
);
create index if not exists step_checks_step_idx on public.step_checks (step_id);

create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  level_self    int check (level_self between 1 and 5),
  goal          text check (goal in ('trabajo','estudio','vida')),
  created_at    timestamptz not null default now()
);

create table if not exists public.step_progress (
  user_id       uuid not null references auth.users(id) on delete cascade,
  step_id       text not null references public.steps(id) on delete cascade,
  state         text not null default 'done' check (state in ('done','skipped')),
  note          text,
  completed_at  timestamptz not null default now(),
  primary key (user_id, step_id)
);
create index if not exists step_progress_user_idx on public.step_progress (user_id);

-- ---------- RLS ----------
alter table public.topics        enable row level security;
alter table public.steps         enable row level security;
alter table public.step_checks   enable row level security;
alter table public.profiles      enable row level security;
alter table public.step_progress enable row level security;

drop policy if exists "topics_public_read" on public.topics;
create policy "topics_public_read" on public.topics
  for select to anon, authenticated using (true);

drop policy if exists "steps_public_read" on public.steps;
create policy "steps_public_read" on public.steps
  for select to anon, authenticated using (true);

drop policy if exists "step_checks_public_read" on public.step_checks;
create policy "step_checks_public_read" on public.step_checks
  for select to anon, authenticated using (true);

drop policy if exists "profiles_own_select" on public.profiles;
create policy "profiles_own_select" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "profiles_own_insert" on public.profiles;
create policy "profiles_own_insert" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profiles_own_update" on public.profiles;
create policy "profiles_own_update" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "progress_own_select" on public.step_progress;
create policy "progress_own_select" on public.step_progress
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "progress_own_insert" on public.step_progress;
create policy "progress_own_insert" on public.step_progress
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "progress_own_update" on public.step_progress;
create policy "progress_own_update" on public.step_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "progress_own_delete" on public.step_progress;
create policy "progress_own_delete" on public.step_progress
  for delete to authenticated using (auth.uid() = user_id);
