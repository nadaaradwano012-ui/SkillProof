import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Award,
  CheckCircle2,
  Code2,
  Edit2,
  ExternalLink,
  Filter,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/context/AuthContext'
import { Chip } from '../../../../components/common/skillproof-ui'
import { deleteStudentSkill, getStudentSkills, saveStudentSkill } from '../services/skillsService'
import LoadingState from '../../../../components/common/LoadingState'
import ErrorState from '../../../../components/common/ErrorState'

const EMPTY_FORM = { skill_name: '', category: 'Technical', proficiency_level: 'Beginner', evidence_url: '' }
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
const CATEGORIES = ['Technical', 'Soft Skill', 'Language', 'Tool', 'Other']

const levelStyles = {
  Beginner: 'bg-[#dbe1ff] text-[#0051d5]',
  Intermediate: 'bg-[#fffbeb] text-[#92400e]',
  Advanced: 'bg-[#e2e7ff] text-[#3525cd]',
  Expert: 'bg-[#ecfdf5] text-[#065f46]',
}
const CATALOG_TOOLS = ['Linux / Bash', 'GitHub Actions CI/CD', 'Terraform', 'Postman / Newman']

function SkillForm({ initialValue, onCancel, onSave, saving }) {
  const [values, setValues] = useState(initialValue ?? EMPTY_FORM)
  const [formError, setFormError] = useState('')

  function update(key, value) {
    setValues(current => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setFormError('')
    try {
      await onSave(values)
    } catch (error) {
      setFormError(error.message || 'Unable to save this skill.')
    }
  }

  return <form onSubmit={submit} className="space-y-4">
    {formError && <ErrorState message={formError} />}
    <div>
      <label htmlFor="skill-name" className="mb-1 block text-sm font-medium text-[#131b2e]">Skill name *</label>
      <input id="skill-name" autoFocus required maxLength={80} value={values.skill_name} onChange={event => update('skill_name', event.target.value)} placeholder="e.g. React" className="w-full rounded-xl border border-[#e2e8f0] px-4 py-3 outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]" />
      <p className="mt-1 text-right text-xs text-[#777587]">{values.skill_name.length}/80</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="skill-category" className="mb-1 block text-sm font-medium text-[#131b2e]">Category</label>
        <select id="skill-category" value={values.category} onChange={event => update('category', event.target.value)} className="w-full rounded-xl border border-[#e2e8f0] bg-white px-3 py-3">
          {CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="skill-level" className="mb-1 block text-sm font-medium text-[#131b2e]">Your level</label>
        <select id="skill-level" value={values.proficiency_level} onChange={event => update('proficiency_level', event.target.value)} className="w-full rounded-xl border border-[#e2e8f0] bg-white px-3 py-3">
          {LEVELS.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
    </div>
    <div>
      <label htmlFor="skill-evidence" className="mb-1 block text-sm font-medium text-[#131b2e]">Evidence link <span className="font-normal text-[#777587]">(optional)</span></label>
      <input id="skill-evidence" type="url" value={values.evidence_url} onChange={event => update('evidence_url', event.target.value)} placeholder="https://github.com/username/project" className="w-full rounded-xl border border-[#e2e8f0] px-4 py-3 outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]" />
      <p className="mt-1 text-xs text-[#464555]">A submitted link is not automatically verified. Verification is controlled by an authorized reviewer.</p>
    </div>
    <div className="flex justify-end gap-2 pt-2">
      <button type="button" onClick={onCancel} disabled={saving} className="rounded-xl border border-[#e2e8f0] px-4 py-2.5 text-sm font-medium text-[#464555] disabled:opacity-50">Cancel</button>
      <button disabled={saving} className="rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338ca] disabled:opacity-60">{saving ? 'Saving...' : 'Save skill'}</button>
    </div>
  </form>
}

function MetricCard({ icon: Icon, label, value, detail, tone }) {
  const CardIcon = Icon
  const tones = {
    violet: 'bg-[#e2e7ff] text-[#3525cd]',
    blue: 'bg-[#dbe1ff] text-[#0051d5]',
    emerald: 'bg-[#ecfdf5] text-[#065f46]',
  }

  return <article className="rounded-2xl border border-[#e2e8f0] bg-white p-5">
    <div className="flex items-center gap-2 text-sm text-[#464555]">
      <span className={`flex size-9 items-center justify-center rounded-xl ${tones[tone]}`}><CardIcon size={17} /></span>
      {label}
    </div>
    <p className="mt-3 text-3xl font-bold text-[#131b2e]">{value}</p>
    <p className="mt-1 text-xs text-[#464555]">{detail}</p>
  </article>
}

export default function SkillsPage() {
  const { user, isConfigured } = useAuth()
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [level, setLevel] = useState('All')
  const [modal, setModal] = useState(null)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const loadSkills = useCallback(async () => {
    if (!user?.id || !isConfigured) {
      setSkills([])
      setLoading(false)
      return
    }

    setLoading(true)
    setPageError('')
    try {
      setSkills(await getStudentSkills(user.id))
    } catch (error) {
      setPageError(error.message || 'Unable to load skills.')
    } finally {
      setLoading(false)
    }
  }, [user?.id, isConfigured])

  useEffect(() => {
    loadSkills()
  }, [loadSkills])

  const filteredSkills = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return skills.filter(skill => {
      const matchesSearch = String(skill.skill_name ?? '').toLowerCase().includes(normalizedSearch)
      const matchesCategory = category === 'All' || skill.category === category
      const matchesLevel = level === 'All' || skill.proficiency_level === level
      return matchesSearch && matchesCategory && matchesLevel
    })
  }, [skills, search, category, level])

  const submittedCount = skills.filter(skill => skill.verification_status === 'submitted').length
  const verifiedCount = skills.filter(skill => skill.verification_status === 'verified').length

  async function handleSave(values) {
    if (!user?.id) throw new Error('Your session has expired. Sign in again to save this skill.')
    setSaving(true)
    try {
      const saved = await saveStudentSkill(user.id, values, modal?.skill?.id)
      setSkills(current => modal?.skill
        ? current.map(item => item.id === saved.id ? saved : item)
        : [saved, ...current])
      setModal(null)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(skill) {
    if (!window.confirm(`Delete ${skill.skill_name} from your skills? This action cannot be undone.`)) return

    setDeletingId(skill.id)
    setPageError('')
    try {
      await deleteStudentSkill(user.id, skill.id)
      setSkills(current => current.filter(item => item.id !== skill.id))
    } catch (error) {
      setPageError(error.message || 'Unable to delete skill.')
    } finally {
      setDeletingId(null)
    }
  }

  return <div className="space-y-7">
    <nav className="flex flex-wrap gap-2" aria-label="Profile sections">
      <Link to="/student/profile" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Student Profile</Link>
      <span className="rounded-full bg-[#4f46e5] px-4 py-2 text-xs font-bold text-white shadow-md">Skills Management</span>
      <Link to="/student/projects" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Projects &amp; Evidence</Link>
    </nav>
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-semibold text-[#3525cd]">Competency Dossier · Updated 2h ago</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#131b2e]">Skills Management</h1>
        <p className="mt-2 max-w-2xl text-[#464555]">Manage your technical and core competencies. Connect verifiable artifacts from coursework and repositories to elevate your recruiter readiness affinity.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setCatalogOpen((v) => !v)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-5 py-3 text-sm font-semibold text-[#131b2e] shadow-sm"><Search size={16} /> Browse Developer Tool Catalog</button>
        <button onClick={() => setModal({ skill: null })} disabled={!isConfigured || !user?.id} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50"><Plus size={18} /> Add New Skill</button>
      </div>
    </header>

    <section className="grid gap-4 sm:grid-cols-3">
      <MetricCard icon={Code2} label="Total skills" value={skills.length} detail="Skills in your profile" tone="violet" />
      <MetricCard icon={ShieldCheck} label="Evidence submitted" value={submittedCount} detail="Waiting for reviewer assessment" tone="blue" />
      <MetricCard icon={Award} label="Verified skills" value={verifiedCount} detail="Reviewed by an authorized reviewer" tone="emerald" />
    </section>

    {catalogOpen && <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <h2 className="font-bold text-[#131b2e]">Developer Tool Catalog</h2>
      <p className="mt-1 text-sm text-[#464555]">Search and add industry developer tools like CI/CD, Terraform, Linux, or Kubernetes to strengthen your technical footprint.</p>
      <div className="mt-4 flex flex-wrap gap-2">{CATALOG_TOOLS.map((tool) => <button key={tool} onClick={() => { setModal({ skill: null, presetName: tool, presetCategory: 'Tool' }); setCatalogOpen(false) }} className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-[#f2f3ff] px-3 py-2 text-xs font-bold text-[#3323cc]"><Plus size={14} />{tool}</button>)}</div>
    </section>}
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Verification Index</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['Tracked Competencies', skills.length], ['Verified', verifiedCount], ['Under Review', submittedCount], ['Self-Reported', skills.length - verifiedCount - submittedCount]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f2f3ff] p-3"><p className="text-2xl font-extrabold text-[#131b2e]">{value}</p><p className="mt-0.5 text-xs text-[#464555]">{label}</p></div>)}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#464555]"><strong className="text-[#131b2e]">Evidence Integrity Standard:</strong> Recruiters inspect proof provenance. Unverified submissions remain segregated. Duplicate shield active: entries auto-consolidate to strongest evidence record.</p>
    </section>

    {!isConfigured && <ErrorState message="Supabase is not configured. Add your project URL and publishable/anon key to .env.local, then restart the dev server." />}
    {pageError && <div className="space-y-2"><ErrorState message={pageError} /><button onClick={loadSkills} className="text-sm font-semibold text-[#3525cd] hover:underline">Try again</button></div>}

    <section className="flex flex-col gap-3 sm:flex-row" aria-label="Filter skills">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777587]" size={18} />
        <input aria-label="Search skills" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search your skills..." className="w-full rounded-xl border border-[#e2e8f0] bg-white py-3 pl-10 pr-4 outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-3 text-[#777587]"><Filter size={16} /><select aria-label="Filter by category" value={category} onChange={event => setCategory(event.target.value)} className="min-w-32 bg-transparent py-3 text-sm text-[#131b2e] outline-none"><option value="All">All categories</option>{CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        <select aria-label="Filter by proficiency" value={level} onChange={event => setLevel(event.target.value)} className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]"><option value="All">All levels</option>{LEVELS.map(item => <option key={item} value={item}>{item}</option>)}</select>
      </div>
    </section>

    {loading ? <LoadingState label="Loading your skills..." /> : filteredSkills.length === 0 ? <div className="rounded-2xl border border-dashed border-[#c7c4d8] bg-white px-6 py-14 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#e2e7ff] text-[#3525cd]"><Code2 size={22} /></div>
      <h2 className="mt-4 text-lg font-semibold text-[#131b2e]">{skills.length ? 'No matching skills' : 'Build your skills profile'}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#464555]">{skills.length ? 'Try another search term or change your filters.' : 'Add your first skill and select the level that best describes your current proficiency.'}</p>
      {!skills.length && <button onClick={() => setModal({ skill: null })} disabled={!isConfigured || !user?.id} className="mt-5 rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Add your first skill</button>}
      {skills.length > 0 && <button onClick={() => { setSearch(''); setCategory('All'); setLevel('All') }} className="mt-4 text-sm font-semibold text-[#3525cd] hover:underline">Clear filters</button>}
    </div> : <section className="grid gap-4 md:grid-cols-2" aria-label="Your skills">
      {filteredSkills.map(skill => {
        const verified = skill.verification_status === 'verified'
        const submitted = skill.verification_status === 'submitted'
        return <article key={skill.id} className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-[#131b2e]">{skill.skill_name}</h2>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${levelStyles[skill.proficiency_level] || 'bg-[#f2f3ff] text-[#131b2e]'}`}>{skill.proficiency_level}</span>
              </div>
              <p className="mt-1 text-sm text-[#464555]">{skill.category}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => setModal({ skill })} disabled={verified} title={verified ? 'Verified skills cannot be edited by students' : `Edit ${skill.skill_name}`} aria-label={`Edit ${skill.skill_name}`} className="rounded-lg p-2 text-[#464555] hover:bg-[#e2e7ff] hover:text-[#3525cd] disabled:cursor-not-allowed disabled:opacity-30"><Edit2 size={17} /></button>
              <button disabled={deletingId === skill.id} onClick={() => handleDelete(skill)} aria-label={`Delete ${skill.skill_name}`} className="rounded-lg p-2 text-[#464555] hover:bg-red-50 hover:text-red-600 disabled:opacity-40"><Trash2 size={17} /></button>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${verified ? 'text-[#065f46]' : submitted ? 'text-[#0051d5]' : 'text-[#464555]'}`}>
              {verified ? <CheckCircle2 size={14} /> : submitted ? <ShieldCheck size={14} /> : <Sparkles size={14} />}
              {verified ? 'Verified Evidence' : submitted ? 'Under Review (Audit Pending)' : 'Self-Attested (No Artifact)'}
            </span>
            {skill.evidence_url && <a href={skill.evidence_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#3525cd] hover:underline">View evidence <ExternalLink size={13} /></a>}
          </div>
        </article>
      })}
    </section>}

    {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#131b2e]/40 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !saving) setModal(null) }}>
      <div role="dialog" aria-modal="true" aria-labelledby="skill-modal-title" className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div><h2 id="skill-modal-title" className="text-xl font-bold text-[#131b2e]">{modal.skill ? 'Edit skill' : 'Add a skill'}</h2><p className="mt-1 text-sm text-[#464555]">Keep your skill information accurate and up to date.</p></div>
          <button onClick={() => setModal(null)} disabled={saving} aria-label="Close dialog" className="rounded-lg p-2 text-[#777587] hover:bg-[#f2f3ff] disabled:opacity-50"><X size={19} /></button>
        </div>
        <SkillForm key={modal.skill?.id || modal.presetName || 'new'} initialValue={modal.skill ? { skill_name: modal.skill.skill_name, category: modal.skill.category, proficiency_level: modal.skill.proficiency_level, evidence_url: modal.skill.evidence_url || '' } : modal.presetName ? { ...EMPTY_FORM, skill_name: modal.presetName, category: modal.presetCategory || 'Tool' } : EMPTY_FORM} onCancel={() => setModal(null)} onSave={handleSave} saving={saving} />
      </div>
    </div>}
  </div>
}
