create extension if not exists pgcrypto;

create table if not exists public.student_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  url text not null check (url ~* '^https?://'),
  evidence_type text not null default 'Other' check (evidence_type in ('GitHub', 'Live Demo', 'Document', 'Certificate', 'Other')),
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_evidence add column if not exists title text;
alter table public.student_evidence add column if not exists url text;
alter table public.student_evidence add column if not exists evidence_type text not null default 'Other';
alter table public.student_evidence add column if not exists description text not null default '';
alter table public.student_evidence add column if not exists created_at timestamptz not null default now();
alter table public.student_evidence add column if not exists updated_at timestamptz not null default now();

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'student_evidence_valid_url' and conrelid = 'public.student_evidence'::regclass) then
    alter table public.student_evidence add constraint student_evidence_valid_url check (url ~* '^https?://') not valid;
  end if;
end $$;

create index if not exists student_evidence_user_created_idx
on public.student_evidence(user_id, created_at desc);

alter table public.student_evidence enable row level security;
drop policy if exists "Users manage own student_evidence" on public.student_evidence;
create policy "Users manage own student_evidence"
on public.student_evidence
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete on public.student_evidence to authenticated;
notify pgrst, 'reload schema';

select to_regclass('public.student_evidence') as student_evidence_table;
