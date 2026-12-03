import { isSupabaseConfigured, supabase } from '../../../lib/supabaseClient'

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('SkillProof is not connected yet. Add the project URL and anon key to .env.local, then restart the app.')
  }
}

export async function signIn({ email, password }) {
  ensureConfigured()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUp({ fullName, email, password, role, university, major, graduationYear }) {
  ensureConfigured()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, requested_role: role, university: university || '', major: major || '', graduation_year: graduationYear || '' } },
  })
  if (error) throw error
  return data
}

export async function requestPasswordReset(email) {
  ensureConfigured()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function updatePassword(password) {
  ensureConfigured()
  const { data, error } = await supabase.auth.updateUser({ password })
  if (error) throw error
  return data
}
