import { requireSupabase } from '../../../../services/supabaseService'

const tables = {
  projects: 'student_projects',
  certificates: 'student_certificates',
  evidence: 'student_evidence',
}

function handleDatabaseError(error, table) {
  if (
    error?.code === 'PGRST205' ||
    error?.code === '42P01' ||
    error?.message?.includes('schema cache') ||
    error?.message?.includes('Could not find the table')
  ) {
    throw new Error(
      `Database setup required: public.${table} is not available in Supabase. Run supabase/${table}.sql in Supabase Dashboard > SQL Editor, then refresh this page. If the script was already run, execute: NOTIFY pgrst, 'reload schema';`
    )
  }
  throw error
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function requireUserId(userId) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('You must be signed in to manage portfolio items.')
  }
}

function cleanUrl(value, fieldLabel = 'URL') {
  const url = cleanText(value)
  if (!url) return null

  let parsed
  try {
    parsed = new URL(url)
  } catch {
    throw new Error(`${fieldLabel} must be a valid URL starting with http:// or https://.`)
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`${fieldLabel} must start with http:// or https://.`)
  }

  return parsed.toString()
}

function validateTitle(value, maxLength, label) {
  const title = cleanText(value)
  if (!title) throw new Error(`${label} is required.`)
  if (title.length > maxLength) throw new Error(`${label} must be ${maxLength} characters or fewer.`)
  return title
}

function cleanDate(value, label) {
  const date = cleanText(value)
  if (!date) return null

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`${label} must be a valid date.`)
  }

  const parsed = new Date(`${date}T00:00:00.000Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`${label} must be a valid date.`)
  }

  return date
}

function validateDateRange(startDate, endDate, label) {
  if (startDate && endDate && endDate < startDate) {
    throw new Error(`${label} end date cannot be earlier than its start date.`)
  }
}

function cleanDescription(value, maxLength, label = 'Description') {
  const description = cleanText(value)
  if (description.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`)
  }
  return description
}

export async function getPortfolioData(userId) {
  requireUserId(userId)
  const db = requireSupabase()
  const results = await Promise.all(
    Object.entries(tables).map(async ([key, table]) => {
      const { data, error } = await db
        .from(table)
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) handleDatabaseError(error, table)
      return [key, data || []]
    })
  )
  return Object.fromEntries(results)
}

async function persist(table, userId, values, id) {
  requireUserId(userId)
  const payload = {
    ...values,
    user_id: userId,
    updated_at: new Date().toISOString(),
  }
  delete payload.id
  delete payload.created_at

  const query = requireSupabase().from(table)
  const result = id
    ? await query.update(payload).eq('id', id).eq('user_id', userId).select().single()
    : await query.insert(payload).select().single()

  if (result.error) handleDatabaseError(result.error, table)
  return result.data
}

async function remove(table, userId, id) {
  requireUserId(userId)
  if (typeof id !== 'string' || !id.trim()) throw new Error('The item to delete could not be identified.')

  const { data, error } = await requireSupabase()
    .from(table)
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')

  if (error) handleDatabaseError(error, table)
  if (!data?.length) throw new Error('This item was not found or you do not have permission to delete it.')
}

export function saveProject(userId, values, id) {
  const startDate = cleanDate(values.start_date, 'Project start date')
  const endDate = cleanDate(values.end_date, 'Project end date')
  validateDateRange(startDate, endDate, 'Project')

  const normalizedSkills = (Array.isArray(values.skills) ? values.skills : (values.skills || '').split(','))
    .map(cleanText)
    .filter(Boolean)
    .map((skill) => skill.replace(/\s+/g, ' '))
  if (normalizedSkills.some((skill) => skill.length > 80)) {
    throw new Error('Related skill names must be 80 characters or fewer.')
  }
  const skills = [...new Map(normalizedSkills.map((skill) => [skill.toLocaleLowerCase(), skill])).values()]

  return persist('student_projects', userId, {
    title: validateTitle(values.title, 120, 'Project title'),
    description: cleanDescription(values.description, 1200, 'Project description'),
    github_url: cleanUrl(values.github_url, 'GitHub URL'),
    live_demo_url: cleanUrl(values.live_demo_url, 'Live demo URL'),
    start_date: startDate,
    end_date: endDate,
    skills,
  }, id)
}

export const deleteProject = (userId, id) => remove('student_projects', userId, id)

export function saveCertificate(userId, values, id) {
  const issueDate = cleanDate(values.issue_date, 'Certificate issue date')
  const expiryDate = cleanDate(values.expiry_date, 'Certificate expiry date')
  validateDateRange(issueDate, expiryDate, 'Certificate')

  return persist('student_certificates', userId, {
    title: validateTitle(values.title, 160, 'Certificate title'),
    issuer: cleanDescription(values.issuer, 160, 'Issuing organization'),
    issue_date: issueDate,
    expiry_date: expiryDate,
    credential_id: cleanDescription(values.credential_id, 160, 'Credential ID') || null,
    credential_url: cleanUrl(values.credential_url, 'Credential URL'),
  }, id)
}

export const deleteCertificate = (userId, id) => remove('student_certificates', userId, id)

export function saveEvidence(userId, values, id) {
  const evidenceTypes = ['GitHub', 'Live Demo', 'Document', 'Certificate', 'Other']
  const evidenceType = values.evidence_type || 'Other'
  if (!evidenceTypes.includes(evidenceType)) throw new Error('Choose a valid evidence type.')

  return persist('student_evidence', userId, {
    title: validateTitle(values.title, 160, 'Evidence title'),
    url: cleanUrl(values.url, 'Evidence URL') || (() => { throw new Error('Evidence URL is required.') })(),
    evidence_type: evidenceType,
    description: cleanDescription(values.description, 600, 'Evidence description'),
  }, id)
}

export const deleteEvidence = (userId, id) => remove('student_evidence', userId, id)
