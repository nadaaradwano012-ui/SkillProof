import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { requestPasswordReset } from '../services/authService'
import { useAuth } from '../context/AuthContext'

export default function ForgotPasswordPage() {
  const { isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try { await requestPasswordReset(email); setSent(true) }
    catch (err) { setError(err.message || 'Unable to send reset email.') }
    finally { setLoading(false) }
  }
  return <AuthShell><section>
    <h1 className="text-2xl font-bold text-[#131b2e]">Reset your password</h1>
    <p className="mt-2 text-sm leading-6 text-[#464555]">Enter the email address associated with your SkillProof account and we will send you a link to reset your password.</p>
    {error && <p role="alert" className="mt-4 rounded-lg bg-[#ffdad6] p-3 text-sm text-[#ba1a1a]">{error}</p>}
    {sent ? <div role="status" className="mt-5 rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] p-4"><p className="font-bold text-[#065f46]">Check your email</p><p className="mt-1 text-sm leading-6 text-[#065f46]">If an account exists for {email}, a password reset link has been sent. Follow the link to choose a new password.</p><Link to="/login" className="mt-3 inline-block font-bold text-[#3525cd]">Back to sign in</Link></div> : <form onSubmit={handleSubmit} className="mt-6 space-y-4"><label className="block"><span className="mb-2 block text-sm font-semibold text-[#131b2e]">Email address</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="auth-input" /></label><button disabled={loading || !isConfigured} className="sp-btn-primary w-full px-4 py-3 text-sm disabled:opacity-50">{loading ? 'Sending...' : 'Send reset link'}</button></form>}
    <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-[#3525cd]">Back to sign in</Link>
  </section></AuthShell>
}
