import { requireSupabase, throwIfMissingTable } from '../../../../services/supabaseService'

const PROFILE_TABLE = 'student_profiles'

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function optionalUrl(value, label) {
  const input = cleanText(value)
  if (!input) return null

  let parsed
  try {
    parsed = new URL(input)
  } catch {
    throw new Error(`${label} must be a valid URL starting with http:// or https://.`)
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`${label} must start with http:// or https://.`)
  }

  return parsed.toString()
}

function validateProfile(userId, values) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('You must be signed in to save your profile.')
  }

  const fullName = cleanText(values.full_name)
  if (!fullName) throw new Error('Full name is required.')
  if (fullName.length > 120) throw new Error('Full name must be 120 characters or fewer.')

  const summary = cleanText(values.professional_summary)
  if (summary.length > 500) throw new Error('Professional summary must be 500 characters or fewer.')

  const graduationYear = values.graduation_year === '' || values.graduation_year == null
    ? null
    : Number(values.graduation_year)
  if (graduationYear !== null && (!Number.isInteger(graduationYear) || graduationYear < 2000 || graduationYear > 2100)) {
    throw new Error('Enter a valid graduation year between 2000 and 2100.')
  }

  const gpa = values.gpa === '' || values.gpa == null ? null : Number(values.gpa)
  if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > 4)) {
    throw new Error('Enter a GPA between 0 and 4.')
  }

  const personalEmail = cleanText(values.personal_email)
  if (personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail)) {
    throw new Error('Enter a valid personal email address.')
  }

  const phone = cleanText(values.phone)
  if (phone && !/^[+()\d\s.-]{7,25}$/.test(phone)) {
    throw new Error('Enter a valid phone number.')
  }

  return {
    user_id: userId,
    full_name: fullName,
    preferred_name: cleanText(values.preferred_name) || null,
    pronouns: cleanText(values.pronouns) || null,
    university: cleanText(values.university) || null,
    major: cleanText(values.major) || null,
    minor: cleanText(values.minor) || null,
    graduation_year: graduationYear,
    gpa,
    professional_summary: summary || null,
    personal_email: personalEmail || null,
    phone: phone || null,
    github_url: optionalUrl(values.github_url, 'GitHub link'),
    linkedin_url: optionalUrl(values.linkedin_url, 'LinkedIn link'),
    portfolio_url: optionalUrl(values.portfolio_url, 'Portfolio link'),
    recruiter_searchable: Boolean(values.recruiter_searchable),
    anonymize_gpa: Boolean(values.anonymize_gpa),
    share_skill_affinity: Boolean(values.share_skill_affinity),
    updated_at: new Date().toISOString(),
  }
}

export async function getStudentProfile(userId) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('You must be signed in to view your profile.')
  }

  const supabase = requireSupabase()
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throwIfMissingTable(error, PROFILE_TABLE)
  return data
}

export async function saveStudentProfile(userId, values) {
  const supabase = requireSupabase()
  const payload = validateProfile(userId, values)

  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .upsert(payload, { onConflict: 'user_id' })
    .select()
    .single()

  if (error) throwIfMissingTable(error, PROFILE_TABLE)
  return data
}
