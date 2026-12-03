// Frontend-only demo adapter.
// Data is stored in this browser's localStorage and can later be replaced by the real API.
const STORAGE_PREFIX = 'skillproof_demo_'
const SESSION_KEY = `${STORAGE_PREFIX}session`
const USERS_KEY = `${STORAGE_PREFIX}users`
const TABLES = ['student_profiles', 'student_skills', 'student_projects', 'student_certificates', 'student_evidence']
const listeners = new Set()

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}
function rows(table) { return read(`${STORAGE_PREFIX}${table}`, []) }
function saveRows(table, value) { write(`${STORAGE_PREFIX}${table}`, value) }
function notify(event, session) { listeners.forEach(callback => callback(event, session)) }
function makeSession(user) {
  return { access_token: `demo-${user.id}`, token_type: 'bearer', user: { id: user.id, email: user.email, user_metadata: { full_name: user.full_name, requested_role: user.role } } }
}
function currentSession() { return read(SESSION_KEY, null) }
function setSession(session) {
  if (session) write(SESSION_KEY, session)
  else localStorage.removeItem(SESSION_KEY)
  notify(session ? 'SIGNED_IN' : 'SIGNED_OUT', session)
}
function result(data, error = null, count = undefined) {
  return { data, error, ...(count === undefined ? {} : { count }) }
}

class LocalQuery {
  constructor(table) {
    this.table = table
    this.operation = 'select'
    this.payload = null
    this.filters = []
    this.sort = null
    this.singleMode = null
    this.projection = '*'
    this.countRequested = false
  }
  select(columns = '*') { this.projection = columns; return this }
  insert(values) { this.operation = 'insert'; this.payload = values; return this }
  upsert(values) { this.operation = 'upsert'; this.payload = values; return this }
  update(values) { this.operation = 'update'; this.payload = values; return this }
  delete(options = {}) { this.operation = 'delete'; this.countRequested = options.count === 'exact'; return this }
  eq(column, value) { this.filters.push([column, value]); return this }
  order(column, options = {}) { this.sort = [column, options.ascending !== false]; return this }
  maybeSingle() { this.singleMode = 'maybe'; return this }
  single() { this.singleMode = 'single'; return this }
  then(resolve, reject) { return this.execute().then(resolve, reject) }
  async execute() {
    let items = rows(this.table)
    const matches = item => this.filters.every(([key, value]) => item[key] === value)
    if (this.operation === 'select') {
      let found = items.filter(matches)
      if (this.sort) {
        const [key, ascending] = this.sort
        found = [...found].sort((a, b) => {
          const left = a[key] ?? ''
          const right = b[key] ?? ''
          const comparison = left < right ? -1 : left > right ? 1 : 0
          return ascending ? comparison : -comparison
        })
      }
      const projected = this.projection === '*' ? found : found.map(item => {
        const output = {}
        this.projection.split(',').map(value => value.trim()).forEach(key => { output[key] = item[key] })
        return output
      })
      if (this.singleMode === 'single') return result(projected[0] ?? null, projected.length ? null : { message: 'No rows found.' })
      if (this.singleMode === 'maybe') return result(projected[0] ?? null)
      return result(projected)
    }
    if (this.operation === 'insert') {
      const values = Array.isArray(this.payload) ? this.payload : [this.payload]
      const created = values.map(value => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...value }))
      saveRows(this.table, [...items, ...created])
      return result(this.singleMode ? created[0] : created)
    }
    if (this.operation === 'upsert') {
      const value = this.payload
      const index = items.findIndex(item => item.user_id === value.user_id)
      const saved = index >= 0
        ? { ...items[index], ...value }
        : { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...value }
      if (index >= 0) items[index] = saved
      else items.push(saved)
      saveRows(this.table, items)
      return result(this.singleMode ? saved : [saved])
    }
    if (this.operation === 'update') {
      const changed = []
      items = items.map(item => {
        if (!matches(item)) return item
        const updated = { ...item, ...this.payload }
        changed.push(updated)
        return updated
      })
      saveRows(this.table, items)
      return result(this.singleMode ? changed[0] ?? null : changed)
    }
    if (this.operation === 'delete') {
      const removed = items.filter(matches)
      saveRows(this.table, items.filter(item => !matches(item)))
      return result(this.countRequested ? null : removed, null, removed.length)
    }
    return result(null, { message: 'Unsupported local data operation.' })
  }
}

const auth = {
  async getSession() { return { data: { session: currentSession() }, error: null } },
  onAuthStateChange(callback) {
    listeners.add(callback)
    return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } }
  },
  async signInWithPassword({ email, password }) {
    const user = read(USERS_KEY, []).find(item => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password)
    if (!user) return { data: { user: null, session: null }, error: { message: 'Invalid email or password. Create an account first if this is your first visit.' } }
    const session = makeSession(user)
    setSession(session)
    return { data: { user: session.user, session }, error: null }
  },
  async signUp({ email, password, options = {} }) {
    const users = read(USERS_KEY, [])
    if (users.some(item => item.email.toLowerCase() === email.trim().toLowerCase())) {
      return { data: { user: null, session: null }, error: { message: 'An account with this email already exists.' } }
    }
    const user = {
      id: crypto.randomUUID(),
      email: email.trim(),
      password,
      full_name: options.data?.full_name || email.split('@')[0],
      role: options.data?.requested_role || 'student',
    }
    write(USERS_KEY, [...users, user])
    const session = makeSession(user)
    setSession(session)
    return { data: { user: session.user, session }, error: null }
  },
  async signOut() { setSession(null); return { error: null } },
  async resetPasswordForEmail(email) {
    const exists = read(USERS_KEY, []).some(item => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!exists) return { error: { message: 'No account was found for this email.' } }
    return { error: null }
  },
  async updateUser({ password }) {
    const session = currentSession()
    if (!session?.user?.id) return { data: null, error: { message: 'Sign in again to update your password.' } }
    const users = read(USERS_KEY, [])
    const updated = users.map(user => user.id === session.user.id ? { ...user, password } : user)
    write(USERS_KEY, updated)
    return { data: { user: session.user }, error: null }
  },
}

export const isSupabaseConfigured = true
export const supabase = {
  auth,
  from(table) {
    if (!TABLES.includes(table)) throw new Error(`Unknown local demo table: ${table}`)
    return new LocalQuery(table)
  },
}
