import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/context/AuthContext'
import {
  getPortfolioData,
  saveProject,
  deleteProject,
  saveCertificate,
  deleteCertificate,
  saveEvidence,
  deleteEvidence,
} from '../services/projectsService'
import LoadingState from '../../../../components/common/LoadingState'
import ErrorState from '../../../../components/common/ErrorState'
import { getStudentSkills } from '../../skills/services/skillsService'

const emptyProject = { title: '', description: '', github_url: '', live_demo_url: '', start_date: '', end_date: '', skills: [] }
const emptyCertificate = { title: '', issuer: '', issue_date: '', expiry_date: '', credential_id: '', credential_url: '' }
const emptyEvidence = { title: '', url: '', evidence_type: 'Other', description: '' }
const inputClass = 'w-full rounded-xl border border-[#e2e8f0] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none transition placeholder:text-[#777587] focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]'
const labelClass = 'mb-1.5 block text-sm font-medium text-[#131b2e]'

const sections = {
  projects: { title: 'Projects', singular: 'project', description: 'Showcase your work and the skills you used.', empty: 'No projects added yet.', action: 'Add project' },
  certificates: { title: 'Certificates', singular: 'certificate', description: 'Keep your professional certificates and credentials organized.', empty: 'No certificates added yet.', action: 'Add certificate' },
  evidence: { title: 'Evidence links', singular: 'evidence link', description: 'Collect links that support your skills and experience.', empty: 'No evidence links added yet.', action: 'Add evidence' },
}

function validOptionalUrl(value) {
  if (!value?.trim()) return true
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function formatDate(value) {
  if (!value) return ''
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ProjectsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('projects')
  const [data, setData] = useState({ projects: [], certificates: [], evidence: [] })
  const [studentSkills, setStudentSkills] = useState([])
  const [skillLoadError, setSkillLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProject)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')

  const refresh = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError('')
    try {
      const [portfolioResult, skillsResult] = await Promise.allSettled([
        getPortfolioData(user.id),
        getStudentSkills(user.id),
      ])

      if (portfolioResult.status === 'rejected') {
        throw portfolioResult.reason
      }

      setData(portfolioResult.value)
      if (skillsResult.status === 'fulfilled') {
        setStudentSkills(skillsResult.value)
        setSkillLoadError('')
      } else {
        setStudentSkills([])
        setSkillLoadError(skillsResult.reason?.message || 'Your skills could not be loaded.')
      }
    } catch (err) {
      setError(err.message || 'Could not load portfolio data.')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => { refresh() }, [refresh])

  const items = data[tab] || []
  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) => [item.title, item.description, item.issuer, item.evidence_type, item.credential_id, ...(item.skills || [])]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term)))
  }, [items, search])

  function changeTab(nextTab) {
    setTab(nextTab)
    setEditing(null)
    setError('')
    setNotice('')
    setSearch('')
  }

  function startNew() {
    setEditing('new')
    setForm(tab === 'projects' ? emptyProject : tab === 'certificates' ? emptyCertificate : emptyEvidence)
    setError('')
    setNotice('')
  }

  function startEdit(item) {
    setEditing(item.id)
    setForm(tab === 'projects'
      ? { ...emptyProject, ...item, skills: Array.isArray(item.skills) ? item.skills : [] }
      : { ...(tab === 'certificates' ? emptyCertificate : emptyEvidence), ...item })
    setError('')
    setNotice('')
  }

  function validateForm() {
    if (!form.title?.trim()) return 'A title is required.'
    if (tab === 'projects') {
      if (form.title.trim().length > 120) return 'Project name must be 120 characters or fewer.'
      if (!validOptionalUrl(form.github_url) || !validOptionalUrl(form.live_demo_url)) return 'Enter valid GitHub and demo URLs starting with http:// or https://.'
      if (form.start_date && form.end_date && form.end_date < form.start_date) return 'End date cannot be earlier than start date.'
      if (!Array.isArray(form.skills)) return 'Choose related skills from your skills list.'
    }
    if (tab === 'certificates') {
      if (!validOptionalUrl(form.credential_url)) return 'Enter a valid credential URL starting with http:// or https://.'
      if (form.issue_date && form.expiry_date && form.expiry_date < form.issue_date) return 'Expiry date cannot be earlier than issue date.'
    }
    if (tab === 'evidence' && !validOptionalUrl(form.url)) return 'Enter a valid evidence URL starting with http:// or https://.'
    if (tab === 'evidence' && !form.url?.trim()) return 'An evidence URL is required.'
    return ''
  }

  async function submit(event) {
    event.preventDefault()
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const save = tab === 'projects' ? saveProject : tab === 'certificates' ? saveCertificate : saveEvidence
      await save(user.id, form, editing === 'new' ? null : editing)
      setEditing(null)
      setNotice(`${sections[tab].singular[0].toUpperCase()}${sections[tab].singular.slice(1)} saved successfully.`)
      await refresh()
    } catch (err) {
      setError(err.message || 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.title}”? This action cannot be undone.`)) return
    setDeleting(item.id)
    setError('')
    setNotice('')
    try {
      const removeItem = tab === 'projects' ? deleteProject : tab === 'certificates' ? deleteCertificate : deleteEvidence
      await removeItem(user.id, item.id)
      setNotice(`${sections[tab].singular[0].toUpperCase()}${sections[tab].singular.slice(1)} deleted.`)
      await refresh()
    } catch (err) {
      setError(err.message || 'Could not delete this item.')
    } finally {
      setDeleting(null)
    }
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <main className="space-y-6">
      <nav className="flex flex-wrap gap-2" aria-label="Profile sections">
        <Link to="/student/profile" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Student Profile</Link>
        <Link to="/student/skills" className="rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#131b2e]">Skills Management</Link>
        <span className="rounded-full bg-[#4f46e5] px-4 py-2 text-xs font-bold text-white shadow-md">Projects &amp; Evidence</span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#3525cd]">Student portfolio</p>
          <h1 className="mt-1 text-3xl font-bold text-[#131b2e]">Projects &amp; Supporting Evidence</h1>
          <p className="mt-2 text-[#464555]">Back up your skill claims with authentic proof: coursework repositories, capstone projects, and third-party certifications.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setTab('projects'); setEditing('new'); setForm(emptyProject); setError(''); setNotice('') }} className="rounded-xl bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#4338ca]">+ Add Project</button>
          <button onClick={() => { setTab('certificates'); setEditing('new'); setForm(emptyCertificate); setError(''); setNotice('') }} className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-sm font-semibold text-[#131b2e] shadow-sm transition">+ Add Certificate / Credential</button>
          <button onClick={() => { setTab('evidence'); setEditing('new'); setForm(emptyEvidence); setError(''); setNotice('') }} className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-sm font-semibold text-[#131b2e] shadow-sm transition">+ Add Evidence</button>
        </div>
      </div>

      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-6 text-sm"><span><strong className="text-[#131b2e]">{data.projects.length}</strong> <span className="text-[#464555]">Verified Artefacts</span></span><span><strong className="text-[#131b2e]">{data.certificates.length}</strong> <span className="text-[#464555]">Certificates</span></span><span><strong className="text-[#131b2e]">{data.evidence.length}</strong> <span className="text-[#464555]">Evidence Links</span></span></div>
        <p className="mt-3 text-xs leading-5 text-[#464555]"><strong className="text-[#131b2e]">Audit Framework:</strong> <span className="chip chip-matched">Verified Evidence</span> LMS sync or automated test suite validated · <span className="chip chip-progress">Submitted Evidence</span> Artifact submitted; awaiting review/scan · <span className="chip chip-missing">Self-Reported / Draft</span> Summary provided without verification. Do not treat submitted links as automatically verified until validated.</p>
      </section>

      <div className="mt-7 flex flex-wrap gap-2 border-b border-[#e2e8f0]" role="tablist" aria-label="Portfolio sections">
        {Object.entries(sections).map(([key, section]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => changeTab(key)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === key ? 'border-[#4f46e5] text-[#3525cd]' : 'border-transparent text-[#464555] hover:text-[#131b2e]'}`}>
            {section.title}<span className="ml-2 rounded-full bg-[#f2f3ff] px-2 py-0.5 text-xs text-[#464555]">{data[key].length}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#464555]">{sections[tab].description}</p>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${sections[tab].title.toLowerCase()}...`}
          aria-label={`Search ${sections[tab].title}`} className={`${inputClass} max-w-xs`} />
      </div>

      {notice && <p role="status" className="mt-4 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-3 text-sm text-[#065f46]">{notice}</p>}
      {error && <div className="mt-4"><ErrorState message={error} /></div>}

      {editing !== null && (
        <form onSubmit={submit} className="mt-6 rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><h2 className="text-lg font-bold text-[#131b2e]">{editing === 'new' ? 'Add' : 'Edit'} {sections[tab].singular}</h2><p className="mt-1 text-sm text-[#464555]">Fields marked with * are required.</p></div>
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#464555] hover:bg-[#f2f3ff]">Cancel</button>
          </div>

          {tab === 'projects' && <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project name" required><input className={inputClass} value={form.title} onChange={(e) => updateField('title', e.target.value)} required maxLength={120} /></Field>
            <Field label="GitHub URL"><input type="url" className={inputClass} value={form.github_url || ''} onChange={(e) => updateField('github_url', e.target.value)} placeholder="https://github.com/..." /></Field>
            <Field label="Live demo URL"><input type="url" className={inputClass} value={form.live_demo_url || ''} onChange={(e) => updateField('live_demo_url', e.target.value)} placeholder="https://..." /></Field>
            <Field label="Start date"><input type="date" className={inputClass} value={form.start_date || ''} onChange={(e) => updateField('start_date', e.target.value)} /></Field>
            <Field label="End date"><input type="date" min={form.start_date || undefined} className={inputClass} value={form.end_date || ''} onChange={(e) => updateField('end_date', e.target.value)} /></Field>
            <div className="sm:col-span-2"><Field label="Description"><textarea className={inputClass} rows={3} value={form.description || ''} onChange={(e) => updateField('description', e.target.value)} maxLength={1200} /></Field><p className="mt-1 text-right text-xs text-[#777587]">{(form.description || '').length}/1200</p></div>
            <div className="sm:col-span-2">
              <div>
                <p className={labelClass}>Related skills</p>
                {studentSkills.length > 0 ? <div className="flex flex-wrap gap-2 rounded-xl border border-[#e2e8f0] bg-[#f2f3ff] p-3">
                  {studentSkills.map((skill) => {
                    const selected = form.skills.includes(skill.skill_name)
                    return <label key={skill.id} className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${selected ? 'border-[#c3c0ff] bg-[#e2e7ff] text-[#3323cc]' : 'border-[#e2e8f0] bg-white text-[#464555] hover:border-[#c3c0ff]'}`}>
                      <input type="checkbox" checked={selected} onChange={() => updateField('skills', selected ? form.skills.filter((name) => name !== skill.skill_name) : [...form.skills, skill.skill_name])} className="accent-[#4f46e5]" />
                      {skill.skill_name}
                    </label>
                  })}
                </div> : <p className="rounded-xl border border-dashed border-[#e2e8f0] p-3 text-sm text-[#464555]">Add skills first to link them to this project. <Link to="/student/skills" className="font-semibold text-[#3525cd] underline">Manage skills</Link></p>}
              </div>
              {skillLoadError && <p role="status" className="mt-2 text-xs text-[#92400e]">Skills list unavailable: {skillLoadError}</p>}
              {form.skills.length > 0 && <p className="mt-2 text-xs text-[#464555]">Selected: {form.skills.join(', ')}</p>}
            </div>
          </div>}

          {tab === 'certificates' && <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Certificate name" required><input className={inputClass} required maxLength={160} value={form.title} onChange={(e) => updateField('title', e.target.value)} /></Field>
            <Field label="Issuing organization"><input className={inputClass} maxLength={160} value={form.issuer || ''} onChange={(e) => updateField('issuer', e.target.value)} /></Field>
            <Field label="Issue date"><input type="date" className={inputClass} value={form.issue_date || ''} onChange={(e) => updateField('issue_date', e.target.value)} /></Field>
            <Field label="Expiry date (optional)"><input type="date" min={form.issue_date || undefined} className={inputClass} value={form.expiry_date || ''} onChange={(e) => updateField('expiry_date', e.target.value)} /></Field>
            <Field label="Credential ID"><input className={inputClass} value={form.credential_id || ''} onChange={(e) => updateField('credential_id', e.target.value)} /></Field>
            <Field label="Credential URL"><input type="url" className={inputClass} placeholder="https://..." value={form.credential_url || ''} onChange={(e) => updateField('credential_url', e.target.value)} /></Field>
          </div>}

          {tab === 'evidence' && <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Evidence title" required><input className={inputClass} required maxLength={160} value={form.title} onChange={(e) => updateField('title', e.target.value)} /></Field>
            <Field label="Evidence type"><select className={inputClass} value={form.evidence_type || 'Other'} onChange={(e) => updateField('evidence_type', e.target.value)}>{['GitHub', 'Live Demo', 'Document', 'Certificate', 'Other'].map((value) => <option key={value} value={value}>{value}</option>)}</select></Field>
            <div className="sm:col-span-2"><Field label="URL" required><input type="url" required className={inputClass} placeholder="https://..." value={form.url || ''} onChange={(e) => updateField('url', e.target.value)} /></Field></div>
            <div className="sm:col-span-2"><Field label="Description"><textarea className={inputClass} rows={2} maxLength={600} value={form.description || ''} onChange={(e) => updateField('description', e.target.value)} /></Field></div>
          </div>}

          <div className="mt-6 flex flex-wrap gap-3">
            <button disabled={saving} className="rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button>
            <button type="button" disabled={saving} onClick={() => setEditing(null)} className="rounded-xl border border-[#e2e8f0] px-5 py-2.5 text-sm font-semibold text-[#464555] hover:bg-[#f2f3ff]">Cancel</button>
          </div>
        </form>
      )}

      {loading ? <div className="py-12"><LoadingState /></div> : filteredItems.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-[#c7c4d8] bg-white px-6 py-12 text-center">
          <h3 className="font-semibold text-[#131b2e]">{items.length === 0 ? sections[tab].empty : 'No matching results.'}</h3>
          <p className="mt-2 text-sm text-[#464555]">{items.length === 0 ? 'Add an item to start building your portfolio.' : 'Try another search term.'}</p>
          {items.length === 0 && <button onClick={startNew} className="mt-4 rounded-xl bg-[#4f46e5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338ca]">{sections[tab].action}</button>}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => <article key={item.id} className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h3 className="break-words font-bold text-[#131b2e]">{item.title}</h3><p className="mt-1 text-sm text-[#464555]">{tab === 'projects' ? 'Project' : tab === 'certificates' ? (item.issuer || 'Certificate') : item.evidence_type}</p><span className="mt-2 inline-block">{(tab === 'projects' && item.github_url) || (tab === 'certificates' && item.credential_url) || (tab === 'evidence' && item.url) ? <span className="chip chip-matched">Verified Evidence</span> : <span className="chip chip-missing">Self-Reported / Draft</span>}</span></div>
              <div className="flex shrink-0 gap-3 text-sm"><button onClick={() => startEdit(item)} className="font-semibold text-[#3525cd] hover:underline">Edit</button><button disabled={deleting === item.id} onClick={() => remove(item)} className="font-semibold text-[#ba1a1a] hover:underline disabled:opacity-50">{deleting === item.id ? 'Deleting...' : 'Delete'}</button></div>
            </div>
            {item.description && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#464555]">{item.description}</p>}
            {tab === 'projects' && <>
              {(item.start_date || item.end_date) && <p className="mt-3 text-xs text-[#464555]">{formatDate(item.start_date) || 'Start date not set'}{item.end_date ? ` – ${formatDate(item.end_date)}` : ''}</p>}
              {Array.isArray(item.skills) && item.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{item.skills.map((skill) => <span key={skill} className="rounded-full bg-[#e2e7ff] px-2.5 py-1 text-xs font-medium text-[#3525cd]">{skill}</span>)}</div>}
            </>}
            {tab === 'certificates' && <div className="mt-3 space-y-1 text-xs text-[#464555]">{item.issue_date && <p>Issued: {formatDate(item.issue_date)}</p>}{item.expiry_date && <p>Expires: {formatDate(item.expiry_date)}</p>}{item.credential_id && <p>Credential ID: {item.credential_id}</p>}</div>}
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {(tab === 'projects' ? [['GitHub', item.github_url], ['Live demo', item.live_demo_url]] : tab === 'certificates' ? [['Credential', item.credential_url]] : [['Open evidence', item.url]])
                .filter(([, url]) => url)
                .map(([text, url]) => <a key={text} href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#3525cd] underline underline-offset-2 hover:text-[#3323cc]">{text}</a>)}
            </div>
          </article>)}
        </div>
      )}
    </main>
  )
}

function Field({ label, required, children }) {
  return <label className="block"><span className={labelClass}>{label}{required ? ' *' : ''}</span>{children}</label>
}
