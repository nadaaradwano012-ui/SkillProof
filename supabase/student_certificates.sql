create extension if not exists pgcrypto;

create table if not exists public.student_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  issuer text not null default '',
  issue_date date,
  expiry_date date,
  credential_id text,
  credential_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_certificates_valid_dates check (expiry_date is null or issue_date is null or expiry_date >= issue_date)
);

alter table public.student_certificates add column if not exists issuer text not null default '';
alter table public.student_certificates add column if not exists issue_date date;
alter table public.student_certificates add column if not exists expiry_date date;
alter table public.student_certificates add column if not exists credential_id text;
alter table public.student_certificates add column if not exists credential_url text;
alter table public.student_certificates add column if not exists created_at timestamptz not null default now();
alter table public.student_certificates add column if not exists updated_at timestamptz not null default now();

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'student_certificates_valid_dates' and conrelid = 'public.student_certificates'::regclass) then
    alter table public.student_certificates add constraint student_certificates_valid_dates check (expiry_date is null or issue_date is null or expiry_date >= issue_date) not valid;
  end if;
end $$;

create index if not exists student_certificates_user_created_idx
on public.student_certificates(user_id, created_at desc);

alter table public.student_certificates enable row level security;
drop policy if exists "Users manage own student_certificates" on public.student_certificates;
create policy "Users manage own student_certificates"
on public.student_certificates
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update, delete on public.student_certificates to authenticated;
notify pgrst, 'reload schema';

select to_regclass('public.student_certificates') as student_certificates_table;
