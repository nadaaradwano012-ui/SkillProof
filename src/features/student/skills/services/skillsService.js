import { requireSupabase, throwIfMissingTable } from '../../../../services/supabaseService'

const TABLE = 'student_skills'
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
const CATEGORIES = ['Technical', 'Soft Skill', 'Language', 'Tool', 'Other']

function normalizeSkillName(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ')
}

function validateEvidenceUrl(value) {
  const input = String(value ?? '').trim()
  if (!input) return null

  let parsed
  try {
    parsed = new URL(input)
  } catch {
    throw new Error('Enter a valid evidence URL.')
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Evidence links must start with http:// or https://.')
  }

  return parsed.toString()
}

export async function getStudentSkills(userId) {
  if (!userId) throw new Error('You must be signed in to view your skills.')

  const { data, error } = await requireSupabase()
    .from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throwIfMissingTable(error, TABLE)
  return data ?? []
}

export async function saveStudentSkill(userId, values, skillId = null) {
  if (!userId) throw new Error('You must be signed in to save a skill.')

  const supabase = requireSupabase()
  const skillName = normalizeSkillName(values.skill_name)
  const category = CATEGORIES.includes(values.category) ? values.category : 'Other'
  const proficiencyLevel = LEVELS.includes(values.proficiency_level) ? values.proficiency_level : null
  const evidenceUrl = validateEvidenceUrl(values.evidence_url)

  if (!skillName) throw new Error('Enter a skill name.')
  if (skillName.length > 80) throw new Error('Skill names must be 80 characters or fewer.')
  if (!proficiencyLevel) throw new Error('Choose a valid proficiency level.')

  if (skillId) {
    const { data: existingSkill, error: existingError } = await supabase
      .from(TABLE)
      .select('id, verification_status')
      .eq('id', skillId)
      .eq('user_id', userId)
      .maybeSingle()

    if (existingError) throw existingError
    if (!existingSkill) throw new Error('This skill could not be found.')
    if (existingSkill.verification_status === 'verified') {
      throw new Error('Verified skills cannot be edited. You can add a new skill or contact the reviewer if this information needs to change.')
    }
  }

  const { data: existingSkills, error: duplicateError } = await supabase
    .from(TABLE)
    .select('id, skill_name')
    .eq('user_id', userId)

  if (duplicateError) throwIfMissingTable(duplicateError, TABLE)

  const normalizedName = skillName.toLocaleLowerCase()
  const duplicate = existingSkills?.some(skill =>
    skill.id !== skillId && normalizeSkillName(skill.skill_name).toLocaleLowerCase() === normalizedName,
  )
  if (duplicate) throw new Error('You already added this skill. Choose a different name.')

  const payload = {
    user_id: userId,
    skill_name: skillName,
    category,
    proficiency_level: proficiencyLevel,
    evidence_url: evidenceUrl,
    verification_status: evidenceUrl ? 'submitted' : 'self_reported',
    updated_at: new Date().toISOString(),
  }

  const query = skillId
    ? supabase.from(TABLE).update(payload).eq('id', skillId).eq('user_id', userId)
    : supabase.from(TABLE).insert(payload)

  const { data, error } = await query.select().single()
  if (error) {
    if (error.code === '23505') throw new Error('You already added this skill.')
    if (error.code === 'PGRST205' || error.code === '42P01' || error.message?.includes('schema cache')) throwIfMissingTable(error, TABLE)
    if (error.code === '42501') throw new Error('You do not have permission to change this skill.')
    throw error
  }

  return data
}

export async function deleteStudentSkill(userId, skillId) {
  if (!userId || !skillId) throw new Error('The skill could not be identified.')

  const { error, count } = await requireSupabase()
    .from(TABLE)
    .delete({ count: 'exact' })
    .eq('id', skillId)
    .eq('user_id', userId)

  if (error) throwIfMissingTable(error, TABLE)
  if (count === 0) throw new Error('This skill was not found or could not be deleted.')
}
