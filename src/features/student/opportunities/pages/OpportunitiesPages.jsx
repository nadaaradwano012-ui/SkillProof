import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, Bookmark, Brain, CalendarDays, CheckCircle2,
  Clock, ExternalLink, FileCheck, FilterX, Flag, FolderKanban, Globe, Hourglass, Info, Lightbulb,
  ListChecks, Lock, MapPin, Radar, RefreshCw, RotateCcw, Route, Search, Send, Sparkles, Terminal, Wallet, AlarmClock, X,
} from 'lucide-react'
import { MatchRing, MatchBar, SAVED_KEY, readSaved } from '../../../../components/common/skillproof-ui'
import { useAuth } from '../../../auth/context/AuthContext'
import {
  addSkillsToRoadmap,
  getCandidates,
  getCompanyJobs,
  RECRUITER_UPDATED_EVENT,
  submitStudentApplication,
} from '../../../recruiter/data/recruiterStore'

const card = 'sp-card p-5'
const pill = 'inline-flex items-center gap-1 rounded-full border border-[#e2e8f0] bg-[#faf8ff] px-3 py-1 text-xs font-semibold text-[#464555]'

function useSavedIds() {
  const [saved, setSaved] = useState(() => readSaved())
  useEffect(() => { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)) }, [saved])
  const toggle = (id) => setSaved((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])
  return { saved, toggle }
}

function useLiveInternships() {
  const [jobs, setJobs] = useState(() => getCompanyJobs().filter((j) => j.status !== 'Paused'))
  useEffect(() => {
    const sync = () => setJobs(getCompanyJobs().filter((j) => j.status !== 'Paused'))
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return jobs
}

/* ---------------- Internship list ---------------- */
export function InternshipListPage() {
  const internships = useLiveInternships()
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('All Domains')
  const [location, setLocation] = useState('All Locations')
  const [mode, setMode] = useState('All Modes')
  const [filter, setFilter] = useState('Active / Accepting')
  const [sort, setSort] = useState('Highest match')
  const { saved, toggle } = useSavedIds()

  const filtered = useMemo(() => {
    let list = internships.filter((item) =>
      `${item.title} ${item.company} ${(item.skills || []).join(' ')}`.toLowerCase().includes(query.toLowerCase())
    )
    if (location !== 'All Locations') {
      list = list.filter(
        (i) =>
          (i.location || '').includes(location.replace(' (US / Global)', '')) ||
          (i.locationDetail || '').includes(location)
      )
    }
    if (mode !== 'All Modes') list = list.filter((i) => i.mode === mode)
    if (filter === 'Saved Internships') list = list.filter((i) => saved.includes(i.id))
    if (filter === 'Matches > 80%') list = list.filter((i) => (i.match || 80) > 80)
    if (sort === 'Highest match') list = [...list].sort((a, b) => (b.match || 80) - (a.match || 80))
    if (sort === 'Soonest deadline') list = [...list].sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))
    return list
  }, [internships, query, location, mode, filter, sort, saved])

  return <div className="space-y-6">
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Early Career Opportunity Matcher · Spring &amp; Summer Cycle</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Explore Internships &amp; Blueprints</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Browse verified industry internship roles, audit required skills against your verified coursework, and test your readiness before submitting.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="chip chip-matched"><FileCheck size={16} className="shrink-0" />Profile Verified · 14 Skills</span>
        <span className="chip chip-matched"><Sparkles size={16} className="shrink-0" />High Affinity · {internships.length} Active Roles</span>
      </div>
    </div>

    <div className={`${card} flex flex-col gap-3`}>
      <label className="relative flex-1">
        <Search className="absolute left-3 top-3 text-[#777587]" size={18} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search internships, required skills, or companies…" aria-label="Search internships" className="w-full rounded-lg border border-[#cbd5e1] py-2.5 pl-10 pr-10 text-sm text-[#131b2e] outline-none placeholder:text-[#94a3b8] focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]" />
        {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-2.5 text-[#777587] hover:text-[#131b2e]"><X size={18} className="shrink-0" /></button>}
      </label>
      <div className="flex flex-wrap gap-2">
        <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Domain" className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]">{['All Domains', 'Software Engineering', 'Frontend & Web', 'Data Infrastructure & AI', 'Cloud Architecture & DevOps', 'Security & Systems'].map((o) => <option key={o}>{o}</option>)}</select>
        <select value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Location" className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]">{['All Locations', 'San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Austin, TX', 'Remote (US / Global)'].map((o) => <option key={o}>{o}</option>)}</select>
        <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Work mode" className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]">{['All Modes', 'Remote', 'Hybrid', 'On-site'].map((o) => <option key={o}>{o}</option>)}</select>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Status filter" className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]">{['Active / Accepting', 'Priority Deadlines (< 20 days)', 'Saved Internships', 'Matches > 80%'].map((o) => <option key={o}>{o}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2.5 text-sm text-[#131b2e] outline-none focus:border-[#4f46e5]">{['Highest match', 'Soonest deadline'].map((o) => <option key={o}>{o}</option>)}</select>
        <button onClick={() => { setQuery(''); setDomain('All Domains'); setLocation('All Locations'); setMode('All Modes'); setFilter('Active / Accepting'); setSort('Highest match') }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2.5 text-sm font-semibold text-[#131b2e]"><RotateCcw size={18} className="shrink-0" />Reset Filters</button>
      </div>
    </div>

    <p className="text-sm text-[#464555]">Showing <strong className="text-[#131b2e]">{filtered.length}</strong> active internships</p>

    {!filtered.length ? <div className={`${card} py-12 text-center`}>
      <FilterX size={28} className="mx-auto shrink-0 text-[#777587]" />
      <h2 className="mt-3 text-lg font-bold text-[#131b2e]">No internships match your filters</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#464555]">Try adjusting your search query, clearing work mode or location filters, or exploring adjacent roles across our Software Engineering catalog.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button onClick={() => { setQuery(''); setDomain('All Domains'); setLocation('All Locations'); setMode('All Modes'); setFilter('Active / Accepting') }} className="sp-btn-primary px-4 py-2.5 text-sm">Reset All Filters</button>
        <Link to="/student/skill-gap-matcher" className="sp-btn-secondary px-4 py-2.5 text-sm">Browse General Roles</Link>
      </div>
    </div> : <div className="grid gap-4 lg:grid-cols-2">{filtered.map((item) => <article key={item.id} className={`${card} sp-card-hover`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-base font-extrabold text-[#3323cc]">{(item.shortCompany || item.company || 'SP').slice(0, 2).toUpperCase()}</span>
          <div className="min-w-0"><p className="text-xs font-semibold text-[#464555]">{item.company}</p><h2 className="mt-0.5 font-bold leading-tight text-[#131b2e]">{item.title}</h2></div>
        </div>
        <span className="shrink-0 rounded-xl bg-[#ecfdf5] px-3 py-2 text-sm font-extrabold text-[#065f46]">{item.match || 80}% Match</span>
      </div>
      <p className="mt-3 text-xs font-semibold text-[#464555]">{item.covered}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#464555]">
        <span className={pill}><MapPin className="mr-1 inline" size={13} />{item.location}</span>
        <span className={pill}>{item.term}</span>
        <span className={pill}><Hourglass size={13} className="shrink-0" />{item.deadlineShort || item.deadline}</span>
      </div>
      <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#464555]">Coursework Affinity Analysis · <span className="text-[#005338]">{item.readiness || 'Verified Match'}</span></p>
      <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#464555]">Skill Blueprint Requirements</p>
      <div className="mt-2 flex flex-wrap gap-2">{(item.skills || []).map((s) => <span key={s} className="rounded-full bg-[#f2f3ff] px-3 py-1 text-xs font-semibold text-[#3323cc]">{s}</span>)}</div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button onClick={() => toggle(item.id)} aria-pressed={saved.includes(item.id)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-bold ${saved.includes(item.id) ? 'border-[#4f46e5] bg-[#e2e7ff] text-[#3323cc]' : 'border-[#e2e8f0] bg-white text-[#131b2e]'}`}><Bookmark size={14} fill={saved.includes(item.id) ? 'currentColor' : 'none'} />{saved.includes(item.id) ? 'Saved' : 'Save'}</button>
        <Link to={`/student/skill-gap-matcher?internship=${item.id}`} className="sp-btn-secondary px-3 py-2.5 text-xs"><Radar size={16} className="shrink-0" />Quick Match</Link>
        <Link to={`/student/internships/${item.id}`} className="sp-btn-primary ml-auto px-4 py-2.5 text-xs">View Details <ArrowRight size={14} /></Link>
      </div>
    </article>)}</div>}

    <section className="rounded-2xl border border-[#e2e8f0] bg-[#e2e7ff] p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-extrabold leading-tight text-[#131b2e]"><BadgeCheck size={20} className="shrink-0 text-[#005338]" />Evidence-First Guarantee</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Need proof of hands-on Kafka or Next.js mastery? SkillProof integrates your verified GitHub pull requests and academic capstone rubrics so recruiters see true demonstrated capability instead of raw buzzwords.</p>
      <Link to="/student/skill-gap-matcher" className="sp-btn-primary mt-4 inline-flex px-4 py-2.5 text-sm">Generate Readiness Audit <ArrowRight size={16} /></Link>
    </section>
  </div>
}

/* ---------------- Internship details ---------------- */
export function InternshipDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const internships = useLiveInternships()
  const item = internships.find((j) => j.id === id) || internships[0]
  const { saved, toggle } = useSavedIds()
  const isSaved = saved.includes(item.id)

  const requiredSkills = item.requiredSkills || []
  const preferredSkills = item.preferredSkills || []
  const responsibilities = item.responsibilities || []
  const verifiedCount = requiredSkills.filter((s) => s.verified).length
  const gap = requiredSkills.find((s) => !s.verified)
  const matchScore = requiredSkills.length
    ? Math.round((verifiedCount / requiredSkills.length) * 100)
    : item.match || 80

  const [applied, setApplied] = useState(() => {
    const email = (user?.email || 'student@skillproof.edu').toLowerCase()
    return getCandidates().some((c) => c.roleId === item.id && c.email.toLowerCase() === email)
  })

  useEffect(() => {
    const email = (user?.email || 'student@skillproof.edu').toLowerCase()
    setApplied(getCandidates().some((c) => c.roleId === item.id && c.email.toLowerCase() === email))
  }, [item.id, user])

  function handleApplyNow() {
    submitStudentApplication({
      user,
      internship: item,
      matchPercent: matchScore,
      matchedSkills: requiredSkills.filter((s) => s.verified).map((s) => s.name),
      missingSkills: requiredSkills.filter((s) => !s.verified).map((s) => s.name),
    })
    setApplied(true)
  }

  function handleAddGapToRoadmap() {
    if (gap) {
      addSkillsToRoadmap([{ skill: gap.name, roleTitle: item.title, company: item.company }])
    }
    navigate('/student/learning-roadmap')
  }

  return <div className="space-y-5">
    <Link to="/student/internships" className="inline-flex items-center gap-2 text-sm font-semibold text-[#3525cd]"><ArrowLeft size={16} />Back to Internships</Link>
    <p className="text-xs text-[#464555]">/ Internships <span className="text-[#131b2e]">›</span> {item.title} at {item.company}</p>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className={`${card} p-6 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="chip chip-matched"><BadgeCheck size={16} className="shrink-0" />Verified Role Listing</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#131b2e]">{item.title}</h1>
            <p className="mt-2 font-semibold text-[#464555]">{item.company} · Developer Tooling &amp; Cloud Platforms · 1,200+ employees</p>
            <p className="mt-1 flex items-start gap-1 text-xs leading-5 text-[#464555]"><Clock size={16} className="mt-0.5 shrink-0" /><span>{item.posted} · Early Career Cohort · Req ID: {item.reqId}</span></p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[['Work Mode', item.locationDetail || item.location, Globe], ['Term Duration', item.term, CalendarDays], ['Compensation', item.pay, Wallet], ['Deadline', item.deadline, AlarmClock]].map(([label, value, Icon]) => { const MetaIcon = Icon; return <div key={label} className="min-w-0 rounded-2xl border border-[#e2e8f0] p-4"><p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#464555]"><MetaIcon size={16} className="shrink-0" />{label}</p><p className="mt-2 break-words text-sm font-bold leading-6 text-[#131b2e]">{value}</p></div> })}
        </div>
        <h2 className="mt-8 flex items-center gap-2 text-lg font-bold text-[#131b2e]"><Info size={20} className="shrink-0 text-[#3525cd]" />About the Internship</h2>
        <p className="mt-2 text-sm leading-7 text-[#464555]">{item.description}</p>
        <p className="mt-3 text-sm leading-7 text-[#464555]">At {item.shortCompany || item.company}, interns are treated as integral software contributors. From day one, you will own scoped features across production repositories, push live pull requests, and receive mentorship on modern software architecture, accessibility standards (WCAG AAA), and Core Web Vitals optimization.</p>
        <h2 className="mt-8 flex items-center gap-2 text-lg font-bold text-[#131b2e]"><ListChecks size={20} className="shrink-0 text-[#3525cd]" />Key Responsibilities</h2>
        <ul className="mt-3 space-y-2.5">{responsibilities.map((r) => <li key={r} className="flex gap-2 text-sm leading-6 text-[#464555]"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#10b981]" />{r}</li>)}</ul>
        <h2 className="mt-8 flex items-center gap-2 text-lg font-bold text-[#131b2e]"><Brain size={20} className="shrink-0 text-[#3525cd]" />Skills &amp; Competencies</h2>
        <p className="mt-1 text-xs text-[#464555]">Categorized criteria evaluated during automated portfolio analysis · {requiredSkills.length} Mandatory • {preferredSkills.length} Preferred</p>
        <h3 className="mt-5 text-sm font-bold">Required Skills (Mandatory for eligibility) <span className="ml-1 text-xs font-semibold text-[#464555]">Validated via SkillProof rubric</span></h3>
        <div className="mt-3 space-y-3">{requiredSkills.map((s) => <div key={s.name} className="rounded-2xl border border-[#e2e8f0] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold">{s.name}</p>{s.verified ? <span className="chip chip-matched">Verified in Profile</span> : <span className="chip chip-progress">Evidence Pending (Gap)</span>}</div>
          <p className="mt-1.5 text-xs leading-5 text-[#464555]">{s.detail}</p>
        </div>)}</div>
        {preferredSkills.length > 0 && <>
          <h3 className="mt-6 text-sm font-bold">Optional Preferred Skills (Bonus)</h3>
          <div className="mt-2 flex flex-wrap gap-2">{preferredSkills.map((s) => <span key={s} className="rounded-full bg-[#f2f3ff] px-3 py-1.5 text-xs font-semibold text-[#3323cc]">{s}</span>)}</div>
        </>}
        <div className="mt-6 rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#065f46]"><FileCheck size={18} className="shrink-0" />SkillProof Verification Guarantee</p>
          <p className="mt-1.5 text-xs leading-5 text-[#065f46]">SkillProof verified roles cross-reference your uploaded GitHub evidence and university course syllabi to calculate exact required-skill coverage. Submitting through SkillProof fast-tracks your profile directly to university hiring leads.</p>
        </div>
        <h2 className="mt-8 text-lg font-bold text-[#131b2e]">Engineering Culture &amp; Environment</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[['Daily Async Engineering', 'High autonomy with paired mentorship and transparent GitHub discussions.'], ['Dedicated Cohort Buddy', 'Matched 1:1 with an L5 staff engineer for weekly technical 1:1s.'], ['Open-Source Impact', 'Your contributions ship to production systems used by thousands of developers.']].map(([t, d]) => <div key={t} className="rounded-2xl border border-[#e2e8f0] p-4"><p className="text-sm font-bold">{t}</p><p className="mt-1.5 text-xs leading-5 text-[#464555]">{d}</p></div>)}
        </div>
        {gap && <div className="mt-6 rounded-2xl border border-[#e2e8f0] p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><Route size={20} className="shrink-0 text-[#3525cd]" />Need to bridge the gap?</p>
          <p className="mt-2 text-xs leading-5 text-[#464555]"><strong className="text-[#131b2e]">1 Recommended Fast-Track Module</strong> · {gap.name} · 2.5 hrs — Covers the workflows required to verify your {gap.name} skill requirement.</p>
          <button type="button" onClick={handleAddGapToRoadmap} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#3525cd] hover:underline">Add module to Learning Roadmap <ArrowRight size={16} /></button>
        </div>}
      </section>

      <aside className="space-y-5 lg:sticky lg:top-24">
        <section className={`${card} p-5`}>
          <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Candidate Decision Center · Actively Reviewing</p>
          <div className="mt-4 flex items-center gap-4"><MatchRing value={matchScore} size={96} stroke={7} /><div><p className="text-sm font-bold">Estimated Profile Match</p><p className="mt-1 text-xs text-[#464555]">{matchScore}% Required · {verifiedCount}/{requiredSkills.length}</p><p className="mt-1 text-xs text-[#464555]">{verifiedCount} Verified · {requiredSkills.length - verifiedCount} Evidence Gap{gap ? ` (${gap.name.split(' ')[0]})` : ''}</p></div></div>
          <p className="mt-4 text-xs leading-5 text-[#464555]">Your academic coursework and projects satisfy {verifiedCount} of {requiredSkills.length} requirements.{gap ? ` Resolve your ${gap.name.split(' ')[0]} gap to attain 100% eligibility.` : ' You meet 100% of the required criteria!'}</p>
          <div className="mt-4 space-y-2">
            {applied ? (
              <Link to="/student/applications-tracker" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#065f46] px-4 py-3 text-sm font-bold text-white shadow-sm">
                <CheckCircle2 size={18} /> Applied via SkillProof · Track Status
              </Link>
            ) : (
              <button type="button" onClick={handleApplyNow} className="sp-btn-primary w-full px-4 py-3 text-sm">
                <Send size={16} className="shrink-0" /> Apply with SkillProof Profile
              </button>
            )}
            <Link to={`/student/skill-gap-matcher?internship=${item.id}`} className="sp-btn-secondary w-full px-4 py-3 text-sm"><Radar size={18} className="shrink-0" />Run Skill Gap Matcher</Link>
            <button onClick={() => toggle(item.id)} className="sp-btn-secondary w-full px-4 py-3 text-sm"><Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />{isSaved ? 'Saved to Wishlist' : 'Save to Wishlist'}</button>
          </div>
          <div className="mt-5 border-t border-[#e2e8f0] pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#464555]">Hiring Team Lead</p>
            <p className="mt-2 text-sm font-bold">Sarah Chen</p><p className="text-xs text-[#464555]">Campus Talent Lead at {item.shortCompany || item.company}</p>
            <p className="mt-3 rounded-xl bg-[#f2f3ff] p-3 text-xs leading-5 text-[#464555]"><strong className="text-[#131b2e]">Recruiter Note:</strong> “We prioritize candidates with clear evidence of collaborative component creation and genuine curiosity for web standards.”</p>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-5 text-[#464555]"><Lock size={14} className="mt-0.5 shrink-0" /><span>Applications reviewed on rolling basis through {item.deadline}</span></p>
          </div>
        </section>
      </aside>
    </div>
  </div>
}

/* ---------------- Skill Gap Matcher ---------------- */
export function SkillGapMatcherPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const internships = useLiveInternships()

  const activeId = searchParams.get('internship') || internships[0]?.id
  const targetRole = useMemo(
    () => internships.find((item) => item.id === activeId) || internships[0],
    [internships, activeId]
  )

  const requiredSkillsList = useMemo(
    () => targetRole?.requiredSkills || [],
    [targetRole]
  )

  const [selected, setSelected] = useState(() =>
    requiredSkillsList.filter((s) => s.verified).map((s) => s.name)
  )
  const [rerun, setRerun] = useState(0)

  useEffect(() => {
    setSelected(requiredSkillsList.filter((s) => s.verified).map((s) => s.name))
    setRerun(0)
  }, [targetRole?.id, requiredSkillsList])

  function handleSelectRole(roleId) {
    setSearchParams({ internship: roleId })
  }

  const toggle = (value) =>
    setSelected((cur) => (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]))

  const requiredNames = requiredSkillsList.map((s) => s.name)
  const matched = requiredNames.filter((s) => selected.includes(s))
  const missing = requiredNames.filter((s) => !selected.includes(s))
  const percent = requiredNames.length ? Math.round((matched.length / requiredNames.length) * 100) : 0

  function handleAddSingleSkill(skillName) {
    addSkillsToRoadmap([{ skill: skillName, roleTitle: targetRole.title, company: targetRole.company }])
    navigate('/student/learning-roadmap')
  }

  function handleAddAllMissing() {
    if (!missing.length) return
    addSkillsToRoadmap(
      missing.map((skill) => ({ skill, roleTitle: targetRole.title, company: targetRole.company }))
    )
    navigate('/student/learning-roadmap')
  }

  function handleProceedToApply() {
    submitStudentApplication({
      user,
      internship: targetRole,
      matchPercent: percent,
      matchedSkills: matched,
      missingSkills: missing,
    })
    navigate('/student/applications-tracker')
  }

  if (!targetRole) return null

  return <div className="space-y-6">
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Target Internship Readiness · Interactive Skill Audit</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Skill Gap Matcher</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#464555]">Select any available internship below to compare your verified skills against its requirements and add missing skills directly to your Learning Roadmap.</p>
    </div>

    {/* Internship Selector Cards */}
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#131b2e]">1. Choose an Internship to Audit ({internships.length} Available)</h2>
          <p className="text-xs text-[#464555]">Click any role to load its required skills and calculate your match readiness</p>
        </div>
        <Link to="/student/internships" className="text-xs font-bold text-[#3525cd] hover:underline">
          View full internship catalog →
        </Link>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {internships.map((role) => {
          const isSelected = role.id === targetRole.id
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => handleSelectRole(role.id)}
              className={`rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#4f46e5] bg-[#e2e7ff]/70 ring-2 ring-[#c3c0ff]'
                  : 'border-[#e2e8f0] bg-white hover:border-[#c3c0ff] hover:bg-[#faf8ff]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#f2f3ff] px-2 py-0.5 text-[10px] font-bold text-[#3323cc]">
                  {role.shortCompany || role.company}
                </span>
                <span className="text-xs font-extrabold text-[#065f46]">{role.match || 80}%</span>
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-bold text-[#131b2e]">{role.title}</p>
              <p className="mt-1 text-[11px] text-[#464555]">
                {(role.requiredSkills || []).length} Required Skills · {role.mode}
              </p>
            </button>
          )
        })}
      </div>
    </section>

    {/* Selected Internship Readiness Overview */}
    <section className={`${card} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-start gap-2 text-sm font-bold leading-6">
            <Terminal size={20} className="mt-0.5 shrink-0 text-[#3525cd]" />
            <span>{targetRole.title} · {targetRole.term} · Role ID {targetRole.reqId}</span>
          </p>
          <p className="mt-1 text-xs text-[#464555]">
            {targetRole.company} • {targetRole.locationDetail || targetRole.location} • {requiredNames.length} Required Role Skills · Verified via Job Spec
          </p>
        </div>
        <button
          onClick={() => {
            setSelected(requiredSkillsList.filter((s) => s.verified).map((s) => s.name))
            setRerun((n) => n + 1)
          }}
          className="sp-btn-secondary px-3 py-2.5 text-xs"
        >
          <RefreshCw size={16} className="shrink-0" />Re-run Analysis{rerun > 0 ? ` (${rerun})` : ''}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-6">
        <MatchRing value={percent} size={120} stroke={9} label="Match Affinity" />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-base font-extrabold text-[#131b2e]">
            Skill Coverage Readiness: {percent}% ({matched.length} of {requiredNames.length} Required Skills Met)
          </p>
          <p className="text-xs leading-5 text-[#464555]">
            {missing.length === 0
              ? 'Great news! Your verified profile covers every required skill for this internship role.'
              : `You currently match ${matched.length} required skills and have ${missing.length} skill gap${missing.length > 1 ? 's' : ''} remaining to reach 100% eligibility.`}
          </p>
          <div className="pt-1">
            <MatchBar value={percent} />
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#ecfdf5] p-3 text-xs leading-5 text-[#065f46]">
        <BadgeCheck size={16} className="mt-0.5 shrink-0" />
        Deterministic Coverage Notice — “This score reflects required-skill coverage based on your verified skills.”
      </p>
    </section>

    {/* Interactive Skill Checklist */}
    <section className={card}>
      <h2 className="font-bold text-[#131b2e]">Required skills — select the skills you currently have to update your match score</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {requiredSkillsList.map((skillObj) => {
          const skill = skillObj.name
          const isChecked = selected.includes(skill)
          return (
            <label
              key={skill}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm font-semibold ${
                isChecked ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]' : 'border-[#e2e8f0] bg-white text-[#464555]'
              }`}
            >
              <input type="checkbox" checked={isChecked} onChange={() => toggle(skill)} className="accent-[#4f46e5]" />
              <span>{skill}</span>
              {isChecked ? (
                <CheckCircle2 size={16} className="ml-auto shrink-0 text-[#10b981]" />
              ) : (
                <span className="ml-auto shrink-0 text-xs font-bold text-[#92400e]">Missing</span>
              )}
            </label>
          )
        })}
      </div>
    </section>

    {/* Matched vs Missing Columns */}
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={card}>
        <h2 className="flex items-center gap-2 font-bold text-[#131b2e]"><CheckCircle2 size={18} className="text-[#10b981]" />Matched Skills ({matched.length})</h2>
        <p className="mt-1 text-xs text-[#464555]">Validated through verified artifacts and syllabus mappings · {percent}% Met</p>
        <div className="mt-4 space-y-3">{matched.map((skill) => {
          const info = requiredSkillsList.find((s) => s.name === skill)
          return (
            <div key={skill} className="rounded-2xl border border-[#e2e8f0] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">{skill}</p>
                <span className="chip chip-matched">Verified Artifact · +{requiredNames.length ? Math.round(100 / requiredNames.length) : 0}% Score</span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[#464555]">
                {info?.detail || 'Verified via connected GitHub repositories and coursework audit.'}
              </p>
            </div>
          )
        })}</div>
        <p className="mt-4 text-xs text-[#464555]">All {matched.length} skills backed by immutable repository hashes · <Link to="/student/projects" className="font-bold text-[#3525cd]">View Evidence Log →</Link></p>
      </section>

      <section className={card}>
        <h2 className="flex items-center gap-2 font-bold text-[#131b2e]"><AlertTriangle size={18} className="shrink-0 text-[#f59e0b]" />Missing Skills ({missing.length})</h2>
        <p className="mt-1 text-xs text-[#464555]">Identified delta for 100% role readiness · {100 - percent}% Delta</p>
        {missing.length ? <div className="mt-4 space-y-3">{missing.map((skill) => {
          const info = requiredSkillsList.find((s) => s.name === skill)
          return (
            <div key={skill} className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">{skill}</p><span className="chip chip-progress">Missing from verified profile</span></div>
              <p className="mt-1.5 text-xs leading-5 text-[#464555]">
                {info?.detail || `Required competency for ${targetRole.title} at ${targetRole.company}.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => handleAddSingleSkill(skill)} className="sp-btn-primary px-3 py-2.5 text-xs">
                  <Route size={16} className="shrink-0" />+ Add {skill} to Roadmap
                </button>
                <Link to="/student/projects" className="sp-btn-secondary px-3 py-2.5 text-xs">+ Add {skill} to Profile Proof</Link>
              </div>
              <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#92400e]"><Lightbulb size={16} className="mt-0.5 shrink-0" />Did you complete a {skill} assignment? Link the GitHub repo directly to satisfy this rubric key immediately.</p>
            </div>
          )
        })}</div> : <p className="mt-4 rounded-2xl bg-[#ecfdf5] p-4 text-sm font-bold text-[#065f46]">You cover all {requiredNames.length} required skills — 100% readiness.</p>}

        <div className="mt-4 rounded-2xl bg-[#f2f3ff] p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><Flag size={20} className="shrink-0 text-[#3525cd]" />Recommended Next Action</p>
          <p className="mt-1.5 text-xs leading-5 text-[#464555]">
            {missing.length > 0 ? (
              <>You are only <strong className="text-[#131b2e]">{missing.length} skill{missing.length > 1 ? 's' : ''} away</strong> from 100% required coverage for this role. Add the missing skill{missing.length > 1 ? 's' : ''} to your Learning Roadmap or proceed directly to apply.</>
            ) : (
              <>You are 100% ready for <strong className="text-[#131b2e]">{targetRole.title}</strong>. Submit your verified profile directly to the hiring team.</>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {missing.length > 0 && (
              <button type="button" onClick={handleAddAllMissing} className="sp-btn-primary px-3 py-2.5 text-xs">
                <Route size={16} className="shrink-0" />Add Missing Skills to Roadmap
              </button>
            )}
            <Link to="/student/projects" className="sp-btn-secondary px-3 py-2.5 text-xs"><FolderKanban size={16} className="shrink-0" />Upload Project Proof</Link>
            <button type="button" onClick={handleProceedToApply} className="sp-btn-primary px-3 py-2.5 text-xs">
              Proceed to Application ({percent}% Match) <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
}