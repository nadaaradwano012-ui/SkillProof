create table if not exists public.student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  preferred_name text,
  pronouns text,
  university text,
  major text,
  minor text,
  graduation_year integer check (graduation_year is null or graduation_year between 2000 and 2100),
  gpa numeric(4,2) check (gpa is null or (gpa >= 0 and gpa <= 4)),
  professional_summary text check (professional_summary is null or char_length(professional_summary) <= 500),
  personal_email text,
  phone text,
  github_url text,
  linkedin_url text,
  portfolio_url text,
  recruiter_searchable boolean not null default true,
  anonymize_gpa boolean not null default true,
  share_skill_affinity boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;
drop policy if exists "Students can read own profile" on public.student_profiles;
create policy "Students can read own profile" on public.student_profiles for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Students can insert own profile" on public.student_profiles;
create policy "Students can insert own profile" on public.student_profiles for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Students can update own profile" on public.student_profiles;
create policy "Students can update own profile" on public.student_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.student_profiles to authenticated;
notify pgrst, 'reload schema';
