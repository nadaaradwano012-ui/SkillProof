create extension if not exists pgcrypto;

create table if not exists public.student_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  description text not null default '',
  github_url text,
  live_demo_url text,
  start_date date,
  end_date date,
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_projects_valid_dates check (end_date is null or start_date is null or end_date >= start_date)
);

alter table public.student_projects add column if not exists description text not null default '';
alter table public.student_projects add column if not exists github_url text;
alter table public.student_projects add column if not exists live_demo_url text;
alter table public.student_projects add column if not exists start_date date;
alter table public.student_projects add column if not exists end_date date;
alter table public.student_projects add column if not exists skills text[] not null default '{}';
alter table public.student_projects add column if not exists created_at timestamptz not null default now();
alter table public.student_projects add column if not exists updated_at timestamptz not null default now();

create index if not exists student_projects_user_created_idx
on public.student_projects(user_id, created_at desc);

alter table public.student_projects enable row level security;

drop policy if exists "Users manage own student_projects" on public.student_projects;
create policy "Users manage own student_projects"
on public.student_projects
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete
on public.student_projects
to authenticated;

notify pgrst, 'reload schema';

select to_regclass('public.student_projects') as student_projects_table;
