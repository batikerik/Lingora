-- Lingora database schema. Run once in Supabase: SQL Editor → New query → paste → Run.
-- Safe to run again: every statement is idempotent.

-- 1. Invite list. Only these emails can create an email account. Anonymous guests (no email) are always allowed.
create table if not exists public.allowed_emails (
  email text primary key check (email = lower(email)),
  note text,
  created_at timestamptz not null default now()
);
alter table public.allowed_emails enable row level security;
-- No policies: the table is managed from the Supabase dashboard only, the app cannot read it.

create or replace function public.check_invite()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.is_anonymous or new.email is null then
    return new;
  end if;
  if not exists (select 1 from public.allowed_emails where email = lower(new.email)) then
    raise exception 'This email is not on the Lingora invite list';
  end if;
  return new;
end;
$$;

drop trigger if exists check_invite on auth.users;
create trigger check_invite
  before insert on auth.users
  for each row execute function public.check_invite();

-- 2. Progress per topic.
create table if not exists public.topic_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id text not null,
  best_score int not null default 0,
  last_score int not null default 0,
  attempts int not null default 0,
  lesson_viewed boolean not null default false,
  mistakes text[] not null default '{}',
  last_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);
alter table public.topic_progress enable row level security;

drop policy if exists "own progress" on public.topic_progress;
create policy "own progress" on public.topic_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Every finished test, for history and future statistics.
create table if not exists public.test_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id text not null,
  score int not null,
  questions jsonb not null,
  answers jsonb not null,
  results jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists test_attempts_user_idx on public.test_attempts (user_id, created_at desc);
alter table public.test_attempts enable row level security;

drop policy if exists "own attempts read" on public.test_attempts;
create policy "own attempts read" on public.test_attempts
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own attempts insert" on public.test_attempts;
create policy "own attempts insert" on public.test_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- 4. Voice conversations with their AI review.
create table if not exists public.speaking_sessions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  level text not null,
  scenario text not null,
  duration_sec int not null,
  turns jsonb not null,
  review jsonb,
  created_at timestamptz not null default now()
);
create index if not exists speaking_sessions_user_idx on public.speaking_sessions (user_id, created_at desc);
alter table public.speaking_sessions enable row level security;

drop policy if exists "own speaking read" on public.speaking_sessions;
create policy "own speaking read" on public.speaking_sessions
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own speaking insert" on public.speaking_sessions;
create policy "own speaking insert" on public.speaking_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- 5. Daily AI limits, so nobody can spend the whole Gemini quota.
-- One row per person per day, plus a row with the all-zero id that counts the whole site.
create table if not exists public.ai_usage (
  user_id uuid not null,
  day date not null,
  calls int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
-- No policies: visitors can't read or change the counters, only use_ai_quota() touches them.

-- Counts one AI request for the current user. Returns 'ok', 'user' (personal limit reached)
-- or 'total' (site limit reached). To change the limits, edit the two numbers and run this again.
create or replace function public.use_ai_quota()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  per_user constant int := 40;   -- AI requests per person per day
  per_site constant int := 400;  -- AI requests for the whole site per day
  site constant uuid := '00000000-0000-0000-0000-000000000000';
  uid uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  used int;
begin
  if uid is null then
    return 'user';
  end if;

  select calls into used from public.ai_usage where user_id = site and day = today;
  if coalesce(used, 0) >= per_site then
    return 'total';
  end if;

  insert into public.ai_usage as u (user_id, day, calls) values (uid, today, 1)
  on conflict (user_id, day) do update set calls = u.calls + 1 where u.calls < per_user
  returning calls into used;
  if used is null then
    return 'user';
  end if;

  insert into public.ai_usage as u (user_id, day, calls) values (site, today, 1)
  on conflict (user_id, day) do update set calls = u.calls + 1;

  delete from public.ai_usage where day < today - 7;
  return 'ok';
end;
$$;

revoke all on function public.use_ai_quota() from public, anon;
grant execute on function public.use_ai_quota() to authenticated;
