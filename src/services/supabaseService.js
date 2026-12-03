import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'

export function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.')
  }
  return supabase
}

export function throwIfMissingTable(error, table) {
  const missingTable = error?.code === 'PGRST205'
    || error?.code === '42P01'
    || error?.message?.includes('schema cache')
    || error?.message?.includes('Could not find the table')

  if (missingTable) {
    throw new Error(`Database setup required: public.${table} is not available. Run supabase/${table}.sql in Supabase Dashboard > SQL Editor, then execute NOTIFY pgrst, 'reload schema';`)
  }

  throw error
}

export function getSupabaseErrorMessage(error) {
  return error?.message || 'The request could not be completed.'
}
