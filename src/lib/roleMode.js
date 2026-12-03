export const ROLE_KEY = 'skillproof-active-role'
export const ROLE_CHANGED_EVENT = 'skillproof-role-changed'

export function normalizeRole(raw) {
  if (!raw) return 'student'
  const val = String(raw).toLowerCase().trim()
  if (val.includes('company') || val === 'company_admin') return 'company_admin'
  if (val.includes('recruiter')) return 'recruiter'
  return 'student'
}

export function getActiveRole(user) {
  const stored = localStorage.getItem(ROLE_KEY)
  if (stored) return normalizeRole(stored)
  return normalizeRole(user?.user_metadata?.requested_role)
}

export function setActiveRole(role) {
  const normalized = normalizeRole(role)
  localStorage.setItem(ROLE_KEY, normalized)
  window.dispatchEvent(new Event(ROLE_CHANGED_EVENT))
  return normalized
}

export function clearActiveRole() {
  localStorage.removeItem(ROLE_KEY)
  window.dispatchEvent(new Event(ROLE_CHANGED_EVENT))
}

export function getHomePathForRole(role) {
  const normalized = normalizeRole(role)
  if (normalized === 'recruiter') return '/recruiter/dashboard'
  if (normalized === 'company_admin') return '/company/dashboard'
  return '/'
}