-- Nadi: run this once in Supabase > SQL Editor > New query > Run.
-- It is safe to run again. It creates three tables that only their owner can read or change.

create table if not exists public.day_logs (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date       date not null,
  day        smallint not null check (day between 1 and 90),
  stages     text[] not null default '{}',
  note       text not null default '' check (char_length(note) <= 2000),
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

create table if not exists public.takes (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         uuid not null,
  script_id  text not null,
  day        smallint not null check (day between 1 and 90),
  taken_at   timestamptz not null,
  seconds    integer not null default 0 check (seconds >= 0),
  lines      smallint check (lines between 1 and 5),
  clarity    smallint check (clarity between 1 and 5),
  ease       smallint check (ease between 1 and 5),
  truth      smallint check (truth between 1 and 5),
  note       text not null default '' check (char_length(note) <= 2000),
  deleted    boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.recall (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  script_id  text not null,
  step       smallint not null default 0 check (step between 0 and 10),
  due        date not null,
  weak       smallint[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, script_id)
);

alter table public.day_logs enable row level security;
alter table public.takes    enable row level security;
alter table public.recall   enable row level security;

drop policy if exists "own rows" on public.day_logs;
drop policy if exists "own rows" on public.takes;
drop policy if exists "own rows" on public.recall;

create policy "own rows" on public.day_logs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.takes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.recall for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.day_logs, public.takes, public.recall from anon;
grant select, insert, update, delete on public.day_logs, public.takes, public.recall to authenticated;

notify pgrst, 'reload schema';
