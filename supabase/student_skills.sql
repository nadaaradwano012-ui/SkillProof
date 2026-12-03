create table if not exists public.student_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_name text not null check (char_length(trim(skill_name)) between 1 and 80),
  category text not null default 'Other' check (category in ('Technical', 'Soft Skill', 'Language', 'Tool', 'Other')),
  proficiency_level text not null default 'Beginner' check (proficiency_level in ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  evidence_url text,
  verification_status text not null default 'self_reported' check (verification_status in ('self_reported', 'submitted', 'verified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop index if exists public.student_skills_user_skill_unique;
create unique index student_skills_user_skill_unique on public.student_skills (user_id, lower(regexp_replace(trim(skill_name), '[[:space:]]+', ' ', 'g')));
create index if not exists student_skills_user_id_idx on public.student_skills(user_id);
alter table public.student_skills enable row level security;
drop policy if exists "Students can view their own skills" on public.student_skills;
create policy "Students can view their own skills" on public.student_skills for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Students can add their own skills" on public.student_skills;
create policy "Students can add their own skills" on public.student_skills for insert to authenticated with check (auth.uid() = user_id and verification_status in ('self_reported', 'submitted'));
drop policy if exists "Students can update their own skills" on public.student_skills;
create policy "Students can update their own skills" on public.student_skills for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and verification_status in ('self_reported', 'submitted'));
drop policy if exists "Students can delete their own skills" on public.student_skills;
create policy "Students can delete their own skills" on public.student_skills for delete to authenticated using (auth.uid() = user_id);
create or replace function public.prevent_student_editing_verified_skill()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if old.verification_status = 'verified' and auth.uid() = old.user_id then
    raise exception 'Verified skills cannot be edited by students.';
  end if;
  return new;
end;
$$;

drop trigger if exists student_skills_protect_verified on public.student_skills;
create trigger student_skills_protect_verified
before update on public.student_skills
for each row execute function public.prevent_student_editing_verified_skill();

grant select, insert, update, delete on public.student_skills to authenticated;
notify pgrst, 'reload schema';
