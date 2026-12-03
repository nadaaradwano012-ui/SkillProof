import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, LoaderCircle, Lock, GraduationCap, BriefcaseBusiness, Building2 } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { signUp } from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { getActiveRole, setActiveRole, getHomePathForRole } from '../../../lib/roleMode'

const roles = [
  { value: 'student', title: 'Student', description: 'Track skills, analyze gap scores, and generate learning roadmaps.', Icon: GraduationCap },
  { value: 'recruiter', title: 'Recruiter', description: 'Review verified candidate skill profiles and manage internship pipelines.', Icon: BriefcaseBusiness },
  { value: 'company_admin', title: 'Company Admin', description: 'Create internship skill specifications and coordinate hiring teams.', Icon: Building2 },
]
const gradYears = ['2024', '2025', '2026', '2027', '2028']

const roleUiConfig = {
  student: {
    subtitle: 'Bridge the gap between your university courses and your dream internship. Choose your role to personalize your skill baseline.',
    emailLabel: 'University Email Address',
    emailPlaceholder: 'you@university.edu',
    orgLabel: 'University / College',
    orgPlaceholder: 'Your university',
    fieldLabel: 'Major / Degree Program',
    fieldPlaceholder: 'e.g. Computer Science',
    consentText: 'and authorize SkillProof to verify my academic course progress under FERPA / institutional privacy standards.',
    submitLabel: 'Create Student Account & Begin Skill Audit',
    leftAltBtn: 'University SSO Portal',
    rightAltBtn: 'Connect GitHub Account',
  },
  recruiter: {
    subtitle: 'Evaluate verified student skill evidence, inspect GitHub audits, and streamline your technical internship hiring.',
    emailLabel: 'Work Email Address',
    emailPlaceholder: 'you@company.com',
    orgLabel: 'Company / Organization',
    orgPlaceholder: 'e.g. Vercel Ecosystems',
    fieldLabel: 'Hiring Team / Role Title',
    fieldPlaceholder: 'e.g. Technical University Recruiter',
    consentText: 'and authorize SkillProof to verify my employer credentials and recruiter workspace permissions.',
    submitLabel: 'Create Recruiter Account & Access Talent Pipeline',
    leftAltBtn: 'Corporate SSO Portal',
    rightAltBtn: 'Verify Work Domain',
  },
  company_admin: {
    subtitle: 'Register your organization, define verified internship skill specifications, and manage your company hiring seats.',
    emailLabel: 'Official Company Email',
    emailPlaceholder: 'admin@company.com',
    orgLabel: 'Company Legal Name',
    orgPlaceholder: 'e.g. Vercel Inc.',
    fieldLabel: 'Department / Admin Title',
    fieldPlaceholder: 'e.g. Head of Early Talent',
    consentText: 'and authorize SkillProof to register my organization and manage verified internship skill rubrics.',
    submitLabel: 'Create Company Admin Account & Set Up Organization',
    leftAltBtn: 'Corporate SSO Portal',
    rightAltBtn: 'Verify Company Domain',
  },
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { user, isConfigured } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', role: 'student', university: '', major: '', graduationYear: '2026' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (user) return <Navigate to={getHomePathForRole(getActiveRole(user))} replace />

  const currentUi = roleUiConfig[form.role] || roleUiConfig.student

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
    setLoading(true)
    try {
      const data = await signUp(form)
      const normalized = setActiveRole(form.role)
      if (data.session) navigate(getHomePathForRole(normalized), { replace: true })
      else setSuccess(true)
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.')
    } finally { setLoading(false) }
  }

  return <AuthShell wide>
    <section>
      <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3525cd]">Onboarding Setup · Step 1 of 2</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#131b2e]">Create your SkillProof account</h1><p className="mt-1 text-sm leading-5 text-[#464555]">{currentUi.subtitle}</p></div>
      {error && <div role="alert" className="mt-5 rounded-xl border border-[#ffdad6] bg-[#ffdad6]/40 p-3 text-sm text-[#ba1a1a]">{error}</div>}
      {success ? <div role="status" className="mt-6 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-5 text-sm leading-6 text-[#065f46]"><h2 className="font-bold">Check your email</h2><p className="mt-1">Your account request was received. Follow the confirmation link sent to your email, then sign in.</p><Link to="/login" className="mt-3 inline-block font-bold underline">Go to sign in</Link></div> : <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <fieldset><legend className="mb-2 text-sm font-semibold text-[#131b2e]">Select your profile type</legend><div className="grid gap-2 md:grid-cols-3">{roles.map(({ value, title, description, Icon }) => { const RoleIcon = Icon; return <button key={value} type="button" onClick={() => setForm({ ...form, role: value })} className={`rounded-xl border p-3 text-left transition ${form.role === value ? 'border-[#4f46e5] bg-[#e2e7ff] ring-2 ring-[#c3c0ff]' : 'border-[#e2e8f0] bg-white hover:border-[#c3c0ff]'}`}><span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${form.role === value ? 'bg-[#4f46e5] text-white' : 'bg-[#f2f3ff] text-[#464555]'}`}><RoleIcon size={20} /></span><span className="block font-bold text-[#131b2e]">{title}</span><span className="mt-1 block text-xs leading-5 text-[#464555]">{description}</span>{form.role === value && <span className="mt-2 inline-block rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[10px] font-bold text-[#065f46]">Active Profile</span>}</button> })}</div></fieldset>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block md:col-span-2"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">Full Legal Name</span><input required maxLength={100} autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your full legal name" className="auth-input" /></label>
          <label className="block md:col-span-2"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">{currentUi.emailLabel}</span><input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={currentUi.emailPlaceholder} className="auth-input" /></label>
          <label className="block"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">{currentUi.orgLabel}</span><input required maxLength={120} value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} placeholder={currentUi.orgPlaceholder} className="auth-input" /></label>
          <label className="block"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">{currentUi.fieldLabel}</span><input required maxLength={120} value={form.major} onChange={(e) => setForm({ ...form, major: e.target.value })} placeholder={currentUi.fieldPlaceholder} className="auth-input" /></label>
          {form.role === 'student' && (
            <fieldset className="md:col-span-2"><legend className="mb-1 text-xs font-semibold text-[#131b2e]">Expected Graduation Year</legend><div className="flex flex-wrap gap-2">{gradYears.map((y) => <button key={y} type="button" onClick={() => setForm({ ...form, graduationYear: y })} className={`rounded-lg border px-4 py-2 text-sm font-bold ${form.graduationYear === y ? 'border-[#4f46e5] bg-[#4f46e5] text-white shadow-md' : 'border-[#e2e8f0] bg-white text-[#131b2e]'}`}>{y}</button>)}</div></fieldset>
          )}
          <label className="block"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">Secure Password</span><input required minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" className="auth-input" /><span className="mt-1 block text-[11px] text-[#464555]">Strong password: includes symbols, capital letters, and numbers.</span></label>
          <label className="block"><span className="mb-1 block text-xs font-semibold text-[#131b2e]">Confirm password</span><input required minLength={8} type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Re-enter your password" className="auth-input" /></label>
        </div>
        <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-[#464555]"><input required type="checkbox" className="mt-1 accent-[#4f46e5]" /><span>I agree to the <Link to="/welcome" className="font-bold text-[#3525cd]">Terms of Service</Link>, {currentUi.consentText}</span></label>
        <button disabled={loading || !isConfigured} className="sp-btn-primary flex w-full px-4 py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">{loading && <LoaderCircle className="animate-spin" size={18} />}{currentUi.submitLabel} <ArrowRight size={18} className="shrink-0" /></button>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="sp-btn-secondary px-3 py-2.5 text-xs">{currentUi.leftAltBtn}</button>
          <button type="button" className="sp-btn-secondary px-3 py-2.5 text-xs">{currentUi.rightAltBtn}</button>
        </div>
      </form>}
      <p className="mt-3 text-center text-sm text-[#464555]">Already have an account? <Link to="/login" className="font-bold text-[#3525cd]">Sign in</Link></p>
      <p className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-[#005338]"><Lock size={16} className="shrink-0" />SOC2 Type II &amp; FERPA Compliant · 256-bit SSL</p>
    </section>
  </AuthShell>
}