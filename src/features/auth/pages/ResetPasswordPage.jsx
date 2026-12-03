import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { updatePassword } from '../services/authService'
import { useAuth } from '../context/AuthContext'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { user, loading, isConfigured } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      setError('This password reset link is invalid or has expired. Request a new link to continue.')
    }
  }, [loading, user])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    setSaving(true)
    try {
      await updatePassword(password)
      setSuccess(true)
      window.setTimeout(() => navigate('/', { replace: true }), 1800)
    } catch (err) {
      setError(err.message || 'Unable to update your password. Request a new reset link and try again.')
    } finally {
      setSaving(false)
    }
  }

  return <AuthShell>
    <section>
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3525cd]">Account security</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#131b2e]">Choose a new password</h1>
        <p className="mt-2 text-sm leading-6 text-[#464555]">Create a new password for your SkillProof account.</p>
      </div>
      {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success ? <div role="status" className="mt-6 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-4 text-sm leading-6 text-[#065f46]">Your password has been updated successfully. Redirecting you to your dashboard...</div> : user && <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#131b2e]">New password</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777587]" size={18}/>
            <input required minLength={8} type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" className="auth-input pl-11 pr-12"/>
            <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777587] hover:text-[#131b2e]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </span>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[#131b2e]">Confirm new password</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777587]" size={18}/>
            <input required minLength={8} type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Enter the new password again" className="auth-input pl-11 pr-12"/>
            <button type="button" onClick={() => setShowConfirmPassword(value => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777587] hover:text-[#131b2e]" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>{showConfirmPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </span>
        </label>
        <button disabled={saving || !isConfigured} className="w-full rounded-xl bg-[#4f46e5] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#e2e7ff] transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Updating password...' : 'Update password'}</button>
      </form>}
      {!user && !loading && <Link to="/forgot-password" className="mt-6 block text-center text-sm font-semibold text-[#3525cd] hover:text-[#3323cc]">Request a new reset link</Link>}
      <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-[#3525cd] hover:text-[#3323cc]">Back to sign in</Link>
    </section>
  </AuthShell>
}
