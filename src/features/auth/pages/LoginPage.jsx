import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { signIn } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { getActiveRole, setActiveRole, getHomePathForRole } from '../../../lib/roleMode'

const roles = ['Student', 'Recruiter', 'Company Admin']

export default function LoginPage() {
  const navigate = useNavigate()
  const { user, isConfigured } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [role, setRole] = useState('Student')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (user) return <Navigate to={getHomePathForRole(getActiveRole(user))} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError(''); setMessage(''); setLoading(true)
    try {
      await signIn(form)
      const normalized = setActiveRole(role)
      navigate(getHomePathForRole(normalized), { replace: true })
    }
    catch (err) { setError(err.message || 'Unable to sign in. Please try again.') }
    finally { setLoading(false) }
  }

  return <AuthShell>
    <section>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3525cd]">Welcome back</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#131b2e]">Sign in to SkillProof</h1>
        <p className="mt-2 text-sm leading-6 text-[#464555]">Sign in to access your skills dashboard, gap analyses, and applications.</p>
      </div>
      <div className="mt-6" role="tablist" aria-label="Select Profile Mode">
        <p className="mb-2 text-sm font-semibold text-[#131b2e]">Select Profile Mode</p>
        <div className="grid grid-cols-3 gap-2">{roles.map((r) => <button key={r} type="button" role="tab" aria-selected={role === r} onClick={() => setRole(r)} className={`rounded-lg border px-2 py-2.5 text-xs font-bold sm:text-sm ${role === r ? 'border-[#4f46e5] bg-[#e2e7ff] text-[#3323cc]' : 'border-[#e2e8f0] bg-white text-[#464555]'}`}>{r}</button>)}</div>
      </div>
      {error && <div role="alert" className="mt-5 rounded-xl border border-[#ffdad6] bg-[#ffdad6]/40 p-3 text-sm text-[#ba1a1a]">{error}</div>}
      {message && <div role="status" className="mt-5 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-3 text-sm text-[#065f46]">{message}</div>}
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <label className="block"><span className="mb-2 block text-sm font-semibold text-[#131b2e]">University or Work Email <span className="ml-1 rounded-full bg-[#e2e7ff] px-2 py-0.5 text-[10px] font-bold text-[#3323cc]">SSO Available</span></span><span className="relative block"><Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777587]" size={18} /><input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="auth-input pl-11" /></span></label>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-[#131b2e]">Password</span><span className="relative block"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777587]" size={18} /><input required minLength={6} type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" className="auth-input pl-11 pr-12" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777587] hover:text-[#131b2e]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#464555]"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#4f46e5]" />Remember my session for 30 days</label>
          <Link to="/forgot-password" className="text-sm font-semibold text-[#3525cd]">Forgot password?</Link>
        </div>
        <button disabled={loading || !isConfigured} className="sp-btn-primary flex w-full px-4 py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">{loading && <LoaderCircle className="animate-spin" size={18} />}Sign In to SkillProof</button>
      </form>
      <div className="mt-6">
        <p className="text-center text-xs font-semibold text-[#777587]">Or continue with</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => setMessage('University SSO is available for verified university accounts. Sign in with your university email above.')} className="sp-btn-secondary px-3 py-2.5 text-xs">Continue with University SSO</button>
          <button type="button" onClick={() => setMessage('GitHub sign-in links your repositories for evidence verification. Sign in with your university email above to connect it from your profile.')} className="sp-btn-secondary px-3 py-2.5 text-xs">Continue with GitHub</button>
        </div>
      </div>
      <p className="mt-7 text-center text-sm text-[#464555]">Don&apos;t have an account? <Link to="/register" className="font-bold text-[#3525cd]">Sign up for free</Link></p>
      <p className="mt-6 flex flex-wrap justify-center gap-4 text-center text-xs text-[#777587]"><Link to="/welcome">Help &amp; FAQ</Link><Link to="/welcome">Privacy Policy</Link><Link to="/welcome">Terms of Service</Link></p>
    </section>
  </AuthShell>
}