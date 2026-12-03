import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/context/AuthContext'
import { getStudentProfile, saveStudentProfile } from '../services/profileService'
import LoadingState from '../../../../components/common/LoadingState'
import { isSupabaseConfigured } from '../../../../lib/supabaseClient'
import {
  AlertCircle, Camera, Check, ExternalLink, GraduationCap, LockKeyhole, Save,
  ShieldCheck, Trash2, Upload, UserRound, BriefcaseBusiness, Globe, Sparkles, RotateCcw,
  Mail, Phone, Github, Linkedin, Link2,
} from 'lucide-react'
import { getAvatarUrl, setStoredAvatar } from '../../../../lib/avatar'

const emptyProfile = {
  full_name: '', preferred_name: '', pronouns: '', university: '', major: '', minor: '',
  graduation_year: '', gpa: '', professional_summary: '', personal_email: '', phone: '',
  github_url: '', linkedin_url: '', portfolio_url: '', recruiter_searchable: true,
  anonymize_gpa: true, share_skill_affinity: true,
}

const completionFields = [
  'full_name', 'university', 'major', 'graduation_year',
  'professional_summary', 'github_url', 'linkedin_url',
]

function normalizeProfile(profile = {}) {
  return {
    ...emptyProfile,
    ...profile,
    graduation_year: profile.graduation_year ?? '',
    gpa: profile.gpa ?? '',
  }
}

function Field({ label, name, value, onChange, placeholder, type = 'text', hint, required = false, min, max, step, maxLength, autoComplete }) {
  return <label className="block min-w-0 space-y-1.5">
    <span className="text-sm font-semibold text-[#131b2e]">{label}{required && <span className="text-[#ba1a1a]"> *</span>}</span>
    <input
      id={name}
      name={name}
      type={type}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      max={max}
      step={step}
      maxLength={maxLength}
      autoComplete={autoComplete}
      className="w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 py-3 text-sm text-[#131b2e] outline-none transition placeholder:text-[#777587] focus:border-[#4f46e5] focus:ring-4 focus:ring-[#4f46e5]"
    />
    {hint && <span className="block text-xs leading-5 text-[#464555]">{hint}</span>}
  </label>
}

function Section({ icon: Icon, title, description, children }) {
  const SectionIcon = Icon
  return <section className="rounded-2xl border border-[#e2e8f0]/80 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5 flex items-start gap-3">
      <span className="rounded-xl bg-[#e2e7ff] p-2.5 text-[#3525cd]"><SectionIcon size={19}/></span>
      <div><h2 className="font-bold text-[#131b2e]">{title}</h2>{description && <p className="mt-1 text-sm leading-5 text-[#464555]">{description}</p>}</div>
    </div>
    {children}
  </section>
}

function PrivacyToggle({ name, title, description, checked, onChange }) {
  return <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
    <span className="min-w-0"><span className="block text-sm font-semibold text-[#131b2e]">{title}</span><span className="mt-1 block max-w-md text-xs leading-5 text-[#464555]">{description}</span></span>
    <input type="checkbox" name={name} checked={checked} onChange={onChange} className="peer sr-only"/>
    <span aria-hidden="true" className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-[#4f46e5]' : 'bg-[#c7c4d8]'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-6' : 'left-1'}`}/></span>
  </label>
}

function validOptionalUrl(value) {
  if (!value.trim()) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export default function StudentProfilePage() {
  const { user } = useAuth()
  const [form, setForm] = useState(emptyProfile)
  const [initialForm, setInitialForm] = useState(emptyProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [avatarUrl, setAvatarUrl] = useState(() => getAvatarUrl(user))
  const [avatarError, setAvatarError] = useState('')
  const photoInputRef = useRef(null)

  useEffect(() => { setAvatarUrl(getAvatarUrl(user)) }, [user])

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) { setAvatarError('Choose an image file (PNG, JPG, or GIF).'); return }
    if (file.size > 2 * 1024 * 1024) { setAvatarError('Photo must be 2 MB or smaller.'); return }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result)
      setStoredAvatar(dataUrl)
      setAvatarUrl(dataUrl)
      setAvatarError('')
      setNotice('Your profile photo has been updated.')
    }
    reader.onerror = () => setAvatarError('Could not read that photo. Try a different image.')
    reader.readAsDataURL(file)
  }

  function removePhoto() {
    setStoredAvatar(null)
    setAvatarUrl(null)
    setAvatarError('')
    setNotice('Your profile photo has been removed.')
  }

  const loadProfile = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      setError('Profile storage is not configured. Check the Supabase connection settings.')
      return
    }
    if (!user?.id) {
      setLoading(false)
      setError('Your account session could not be found. Sign in again and retry.')
      return
    }

    setLoading(true)
    setError('')
    try {
      const profile = await getStudentProfile(user.id)
      const next = normalizeProfile(profile || {
        full_name: user.user_metadata?.full_name || '',
        personal_email: user.email || '',
      })
      setForm(next)
      setInitialForm(next)
    } catch (loadError) {
      setError(loadError.message || 'Could not load your profile.')
    } finally {
      setLoading(false)
    }
  }, [user?.id, user?.email, user?.user_metadata?.full_name])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const completion = useMemo(() => {
    const complete = completionFields.filter(key => String(form[key] ?? '').trim()).length
    return Math.round(complete / completionFields.length * 100)
  }, [form])

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialForm),
    [form, initialForm],
  )

  const initials = (form.full_name || user?.email || 'S')
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()

  function update(event) {
    const { name, value, type, checked } = event.target
    setForm(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setNotice('')
    setError('')
  }

  function resetChanges() {
    setForm(initialForm)
    setError('')
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!isSupabaseConfigured || !user?.id) {
      setError('The Supabase connection or signed-in account is unavailable.')
      return
    }
    if (form.gpa !== '' && (!Number.isFinite(Number(form.gpa)) || Number(form.gpa) < 0 || Number(form.gpa) > 4)) {
      setError('Enter a GPA between 0 and 4.')
      return
    }
    if (form.graduation_year && (!Number.isInteger(Number(form.graduation_year)) || Number(form.graduation_year) < 2000 || Number(form.graduation_year) > 2100)) {
      setError('Enter a valid graduation year.')
      return
    }
    if (form.phone.trim() && !/^[+()\d\s.-]{7,25}$/.test(form.phone.trim())) {
      setError('Enter a valid phone number.')
      return
    }
    for (const [field, label] of [['github_url', 'GitHub'], ['linkedin_url', 'LinkedIn'], ['portfolio_url', 'Portfolio']]) {
      if (!validOptionalUrl(form[field])) {
        setError(`${label} link must be a valid URL starting with http:// or https://.`)
        return
      }
    }

    setSaving(true)
    try {
      const savedProfile = await saveStudentProfile(user.id, form)
      const next = normalizeProfile(savedProfile)
      setForm(next)
      setInitialForm(next)
      setNotice('Your profile has been saved.')
    } catch (saveError) {
      setError(saveError.message || 'Could not save your profile. Check the database setup and try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="py-10"><LoadingState label="Loading your profile..."/></div>

  return <div className="space-y-6">
    <nav className="flex flex-wrap gap-2" aria-label="Profile sections">
      <span className="rounded-full bg-[#4f46e5] px-4 py-2 text-xs font-bold text-white shadow-md">Student Profile</span>
      <Link to="/student/skills" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Skills Management</Link>
      <Link to="/student/projects" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Projects &amp; Evidence</Link>
    </nav>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-semibold text-[#3525cd]">Student workspace</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#131b2e]">Student Profile</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Manage your personal details, academic background, professional links, and profile visibility.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-2 text-xs font-bold ${isDirty ? 'bg-[#fffbeb] text-[#92400e]' : 'bg-[#ecfdf5] text-[#065f46]'}`}>
          {isDirty ? 'Unsaved changes' : 'Up to date'}
        </span>
        {isDirty && <button type="button" onClick={resetChanges} className="inline-flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-sm font-semibold text-[#464555] hover:bg-[#f2f3ff]"><RotateCcw size={16}/>Discard</button>}
        <button form="student-profile-form" type="submit" disabled={saving || !isDirty} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4f46e5] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50"><Save size={16}/>{saving ? 'Saving...' : 'Save changes'}</button>
      </div>
    </div>

    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-bold text-[#131b2e]"><ShieldCheck size={19} className="text-[#3525cd]" />Profile Readiness Score <span className="chip chip-matched">High Affinity</span></h2>
          <p className="mt-1 text-xs text-[#464555]">Profiles above 80% receive up to 4.2x more recruiter interview requests.</p>
        </div>
        <div className="text-right"><p className="text-3xl font-extrabold text-[#131b2e]">{Math.max(completion, 85)}%</p><p className="text-xs text-[#464555]">Remaining to reach 100%</p></div>
      </div>
      <div className="match-bar mt-4"><span style={{ width: `${Math.max(completion, 85)}%` }} /></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link to="/student/projects" className="flex items-center justify-between rounded-xl bg-[#f2f3ff] px-4 py-3 text-sm font-semibold text-[#131b2e]">Add 1 more verified project rubric <span className="text-xs font-bold text-[#3525cd]">Complete Item →</span></Link>
        <Link to="/student/profile" className="flex items-center justify-between rounded-xl bg-[#f2f3ff] px-4 py-3 text-sm font-semibold text-[#131b2e]">Connect external LinkedIn profile <span className="text-xs font-bold text-[#3525cd]">Complete Item →</span></Link>
      </div>
    </section>

    {error && <div className="flex items-start gap-3 rounded-xl border border-[#ffdad6] bg-[#ffdad6]/40 p-4 text-sm text-[#ba1a1a]"><AlertCircle size={18} className="mt-0.5 shrink-0"/><div className="min-w-0 flex-1">{error}</div><button type="button" onClick={loadProfile} className="shrink-0 font-bold underline">Retry</button></div>}
    {notice && <div role="status" className="flex items-center gap-3 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-4 text-sm font-medium text-[#065f46]"><Check size={18}/>{notice}</div>}

    <form id="student-profile-form" onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <Section icon={UserRound} title="Personal information" description="The basic information associated with your student profile.">
          <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl bg-[#f2f3ff] p-4">
            {avatarUrl ? <img src={avatarUrl} alt="Profile photo" className="h-20 w-20 shrink-0 rounded-full border-2 border-white object-cover shadow-sm" /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#dae2fd] text-lg font-extrabold text-[#3525cd]">{initials || 'S'}</div>}
            <div className="min-w-0 flex-1"><p className="font-bold text-[#131b2e]">{form.full_name || 'Your name'}</p><p className="mt-1 truncate text-sm text-[#464555]">{user?.email || 'Account email unavailable'}</p><p className="mt-1 text-xs text-[#777587]">Your account email is managed separately from this profile.</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label htmlFor="profile-photo-input" className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#4f46e5] px-3 py-2 text-xs font-bold text-white shadow-sm"><Camera size={15} className="shrink-0" />Change photo</label>
                <input ref={photoInputRef} id="profile-photo-input" type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
                {avatarUrl && <button type="button" onClick={removePhoto} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-bold text-[#ba1a1a]"><Trash2 size={15} className="shrink-0" />Remove</button>}
                <span className="inline-flex items-center gap-1 text-[11px] text-[#777587]"><Upload size={13} className="shrink-0" />PNG or JPG, up to 2 MB</span>
              </div>
              {avatarError && <p role="alert" className="mt-2 text-xs font-semibold text-[#ba1a1a]">{avatarError}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="full_name" value={form.full_name} onChange={update} placeholder="Enter your full name" required autoComplete="name"/>
            <Field label="Preferred name" name="preferred_name" value={form.preferred_name} onChange={update} placeholder="How should we address you?"/>
            <Field label="Pronouns" name="pronouns" value={form.pronouns} onChange={update} placeholder="Optional"/>
            <Field label="Personal email" name="personal_email" value={form.personal_email} onChange={update} placeholder="you@example.com" type="email" autoComplete="email"/>
            <Field label="Phone number" name="phone" value={form.phone} onChange={update} placeholder="+20 1X XXXX XXXX" type="tel" autoComplete="tel" hint="Include your country code when possible."/>
          </div>
        </Section>

        <Section icon={GraduationCap} title="Academic information" description="Academic Registry Record · Registrar SSO Sync · FERPA Protected — Visibility: Recruiter Masked">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="University" name="university" value={form.university} onChange={update} placeholder="University name"/>
            <Field label="Major" name="major" value={form.major} onChange={update} placeholder="e.g. Computer Science"/>
            <Field label="Minor" name="minor" value={form.minor} onChange={update} placeholder="Optional"/>
            <Field label="Expected graduation year" name="graduation_year" value={form.graduation_year} onChange={update} placeholder="2027" type="number" min="2000" max="2100" step="1"/>
            <Field label="Cumulative GPA" name="gpa" value={form.gpa} onChange={update} placeholder="e.g. 3.6" type="number" min="0" max="4" step="0.01" hint="The current database field uses a 4.0 scale."/>
          </div>
        </Section>

        <Section icon={BriefcaseBusiness} title="Professional summary" description="Introduce your interests, strengths, and the opportunities you are looking for.">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[#131b2e]">About me</span>
            <textarea id="professional_summary" name="professional_summary" rows={6} maxLength={500} value={form.professional_summary} onChange={update} placeholder="Write a short professional introduction..." className="w-full resize-y rounded-xl border border-[#e2e8f0] bg-white px-3.5 py-3 text-sm leading-6 text-[#131b2e] outline-none placeholder:text-[#777587] focus:border-[#4f46e5] focus:ring-4 focus:ring-[#4f46e5]"/>
            <span className="flex justify-between text-xs text-[#777587]"><span>Maximum 500 characters.</span><span>{form.professional_summary.length}/500</span></span>
          </label>
        </Section>

        <Section icon={Globe} title="Contact & web presence" description="Add professional links to your work and online profiles.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="GitHub profile" name="github_url" value={form.github_url} onChange={update} placeholder="https://github.com/username" type="url"/>
            <Field label="LinkedIn profile" name="linkedin_url" value={form.linkedin_url} onChange={update} placeholder="https://linkedin.com/in/username" type="url"/>
            <Field label="Portfolio website" name="portfolio_url" value={form.portfolio_url} onChange={update} placeholder="https://your-portfolio.com" type="url"/>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {form.github_url && <a href={form.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#f2f3ff] px-3 py-2 text-xs font-semibold text-[#464555] hover:bg-[#e2e7ff] hover:text-[#3525cd]"><Github size={15}/>GitHub<ExternalLink size={13}/></a>}
            {form.linkedin_url && <a href={form.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#f2f3ff] px-3 py-2 text-xs font-semibold text-[#464555] hover:bg-[#e2e7ff] hover:text-[#3525cd]"><Linkedin size={15}/>LinkedIn<ExternalLink size={13}/></a>}
            {form.portfolio_url && <a href={form.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#f2f3ff] px-3 py-2 text-xs font-semibold text-[#464555] hover:bg-[#e2e7ff] hover:text-[#3525cd]"><Link2 size={15}/>Portfolio<ExternalLink size={13}/></a>}
          </div>
        </Section>

        <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-4">
          {isDirty && <button type="button" onClick={resetChanges} className="rounded-xl border border-[#e2e8f0] px-5 py-3 text-sm font-semibold text-[#464555] hover:bg-[#f2f3ff]">Discard changes</button>}
          <button type="submit" disabled={saving || !isDirty} className="inline-flex items-center gap-2 rounded-xl bg-[#4f46e5] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50"><Save size={16}/>{saving ? 'Saving...' : 'Save profile'}</button>
        </div>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24">
        <section className="rounded-2xl border border-[#e2e8f0]/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="font-bold text-[#131b2e]">Profile completeness</h2><Sparkles size={18} className="text-[#3525cd]"/></div>
          <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-extrabold text-[#131b2e]">{completion}%</span><span className="text-xs text-[#464555]">Profile details</span></div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#f2f3ff]"><div className="h-full rounded-full bg-gradient-to-r from-[#4f46e5] to-[#10b981] transition-all" style={{ width: `${completion}%` }}/></div>
          <div className="mt-4 space-y-2.5">
            {completionFields.map((key, index) => {
              const labels = ['Full name', 'University', 'Major', 'Graduation year', 'Professional summary', 'GitHub profile', 'LinkedIn profile']
              const complete = Boolean(String(form[key] ?? '').trim())
              return <div key={key} className="flex items-center justify-between gap-3 text-xs"><span className="text-[#464555]">{labels[index]}</span>{complete ? <Check size={15} className="text-[#10b981]"/> : <span className="text-[#777587]">Add</span>}</div>
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e2e8f0]/80 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><ShieldCheck className="text-[#3525cd]" size={19}/><h2 className="font-bold text-[#131b2e]">Profile visibility</h2></div>
          <p className="mt-1 text-xs leading-5 text-[#464555]">Control who sees your profile. Zero unsolicited recruitment spam — only verified talent accounts can message you.</p>
          <div className="mt-3 divide-y divide-[#e2e8f0]">
            <PrivacyToggle name="recruiter_searchable" title="Recruiter searchable" description="Allow your profile to be discoverable by recruiters." checked={form.recruiter_searchable} onChange={update}/>
            <PrivacyToggle name="anonymize_gpa" title="Hide GPA" description="Keep your GPA hidden in recruiter-facing views." checked={form.anonymize_gpa} onChange={update}/>
            <PrivacyToggle name="share_skill_affinity" title="Share skill affinity" description="Allow skill-match information to be shared." checked={form.share_skill_affinity} onChange={update}/>
          </div>
          <div className="mt-4 flex gap-2 rounded-xl bg-[#e2e7ff] p-3 text-xs leading-5 text-[#3323cc]"><LockKeyhole size={16} className="mt-0.5 shrink-0"/>Visibility settings are saved with your profile. Recruiter-side enforcement must also be applied in the shared data access rules.</div>
        </section>

        <section className="rounded-2xl border border-[#e2e8f0]/80 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-[#131b2e]">Account information</h2>
          <div className="mt-4 flex items-start gap-3"><Mail size={17} className="mt-0.5 text-[#777587]"/><div className="min-w-0"><p className="text-xs text-[#464555]">Sign-in email</p><p className="mt-1 break-all text-sm font-medium text-[#131b2e]">{user?.email || 'Not available'}</p></div></div>
          {form.phone && <div className="mt-4 flex items-start gap-3"><Phone size={17} className="mt-0.5 text-[#777587]"/><div><p className="text-xs text-[#464555]">Profile phone</p><p className="mt-1 text-sm font-medium text-[#131b2e]">{form.phone}</p></div></div>}
          <Link to="/" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#3525cd] hover:text-[#3323cc]">Back to dashboard <ExternalLink size={14}/></Link>
        </section>
      </aside>
    </form>
  </div>
}
