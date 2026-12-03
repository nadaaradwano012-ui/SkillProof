SELECT
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
  AND c.relname IN (
    'student_profiles',
    'student_skills',
    'student_projects',
    'student_certificates',
    'student_evidence'
  )
ORDER BY c.relname;

SELECT
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'student_profiles',
    'student_skills',
    'student_projects',
    'student_certificates',
    'student_evidence'
  )
ORDER BY tablename, policyname;

SELECT
  table_name,
  grantee,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN (
    'student_profiles',
    'student_skills',
    'student_projects',
    'student_certificates',
    'student_evidence'
  )
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

SELECT
  conrelid::regclass AS table_name,
  conname AS constraint_name,
  convalidated AS validated
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
  AND conrelid::regclass::text IN (
    'student_profiles',
    'student_skills',
    'student_projects',
    'student_certificates',
    'student_evidence'
  )
ORDER BY table_name, constraint_name;
