DO $$
BEGIN
  IF to_regclass('public.student_profiles') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_profiles_full_name_valid' AND conrelid = 'public.student_profiles'::regclass) THEN
      ALTER TABLE public.student_profiles ADD CONSTRAINT student_profiles_full_name_valid CHECK (char_length(full_name) <= 120) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_profiles_summary_length' AND conrelid = 'public.student_profiles'::regclass) THEN
      ALTER TABLE public.student_profiles ADD CONSTRAINT student_profiles_summary_length CHECK (professional_summary IS NULL OR char_length(professional_summary) <= 500) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_profiles_github_url_valid' AND conrelid = 'public.student_profiles'::regclass) THEN
      ALTER TABLE public.student_profiles ADD CONSTRAINT student_profiles_github_url_valid CHECK (github_url IS NULL OR github_url ~* '^https?://') NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_profiles_linkedin_url_valid' AND conrelid = 'public.student_profiles'::regclass) THEN
      ALTER TABLE public.student_profiles ADD CONSTRAINT student_profiles_linkedin_url_valid CHECK (linkedin_url IS NULL OR linkedin_url ~* '^https?://') NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_profiles_portfolio_url_valid' AND conrelid = 'public.student_profiles'::regclass) THEN
      ALTER TABLE public.student_profiles ADD CONSTRAINT student_profiles_portfolio_url_valid CHECK (portfolio_url IS NULL OR portfolio_url ~* '^https?://') NOT VALID;
    END IF;
  END IF;

  IF to_regclass('public.student_skills') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_skills_name_valid' AND conrelid = 'public.student_skills'::regclass) THEN
      ALTER TABLE public.student_skills ADD CONSTRAINT student_skills_name_valid CHECK (char_length(trim(skill_name)) BETWEEN 1 AND 80) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_skills_evidence_url_valid' AND conrelid = 'public.student_skills'::regclass) THEN
      ALTER TABLE public.student_skills ADD CONSTRAINT student_skills_evidence_url_valid CHECK (evidence_url IS NULL OR evidence_url ~* '^https?://') NOT VALID;
    END IF;
  END IF;

  IF to_regclass('public.student_projects') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_projects_title_valid' AND conrelid = 'public.student_projects'::regclass) THEN
      ALTER TABLE public.student_projects ADD CONSTRAINT student_projects_title_valid CHECK (char_length(trim(title)) BETWEEN 1 AND 120) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_projects_github_url_valid' AND conrelid = 'public.student_projects'::regclass) THEN
      ALTER TABLE public.student_projects ADD CONSTRAINT student_projects_github_url_valid CHECK (github_url IS NULL OR github_url ~* '^https?://') NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_projects_live_demo_url_valid' AND conrelid = 'public.student_projects'::regclass) THEN
      ALTER TABLE public.student_projects ADD CONSTRAINT student_projects_live_demo_url_valid CHECK (live_demo_url IS NULL OR live_demo_url ~* '^https?://') NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_projects_description_length' AND conrelid = 'public.student_projects'::regclass) THEN
      ALTER TABLE public.student_projects ADD CONSTRAINT student_projects_description_length CHECK (char_length(description) <= 1200) NOT VALID;
    END IF;
  END IF;

  IF to_regclass('public.student_certificates') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_certificates_credential_url_valid' AND conrelid = 'public.student_certificates'::regclass) THEN
      ALTER TABLE public.student_certificates ADD CONSTRAINT student_certificates_credential_url_valid CHECK (credential_url IS NULL OR credential_url ~* '^https?://') NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_certificates_title_valid' AND conrelid = 'public.student_certificates'::regclass) THEN
      ALTER TABLE public.student_certificates ADD CONSTRAINT student_certificates_title_valid CHECK (title IS NOT NULL AND char_length(trim(title)) BETWEEN 1 AND 160) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_certificates_text_lengths' AND conrelid = 'public.student_certificates'::regclass) THEN
      ALTER TABLE public.student_certificates ADD CONSTRAINT student_certificates_text_lengths CHECK (char_length(issuer) <= 160 AND (credential_id IS NULL OR char_length(credential_id) <= 160)) NOT VALID;
    END IF;
  END IF;

  IF to_regclass('public.student_evidence') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_evidence_title_valid' AND conrelid = 'public.student_evidence'::regclass) THEN
      ALTER TABLE public.student_evidence ADD CONSTRAINT student_evidence_title_valid CHECK (title IS NOT NULL AND char_length(trim(title)) BETWEEN 1 AND 160) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_evidence_description_length' AND conrelid = 'public.student_evidence'::regclass) THEN
      ALTER TABLE public.student_evidence ADD CONSTRAINT student_evidence_description_length CHECK (char_length(description) <= 600) NOT VALID;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'student_evidence_valid_url' AND conrelid = 'public.student_evidence'::regclass) THEN
      ALTER TABLE public.student_evidence ADD CONSTRAINT student_evidence_valid_url CHECK (url IS NOT NULL AND url ~* '^https?://') NOT VALID;
    END IF;
  END IF;
END $$;

SELECT
  conrelid::regclass AS table_name,
  conname AS constraint_name,
  convalidated AS validated
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
  AND conrelid::regclass::text IN (
    'student_projects',
    'student_certificates',
    'student_evidence',
    'student_skills',
    'student_profiles'
  )
ORDER BY table_name, constraint_name;

NOTIFY pgrst, 'reload schema';
