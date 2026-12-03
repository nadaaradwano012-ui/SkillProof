import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, CalendarDays, CheckCircle2, Circle, Settings, Sparkles, Trash2 } from 'lucide-react'
import { SAVED_KEY, readSaved } from '../../../../components/common/skillproof-ui'
import { useAuth } from '../../../auth/context/AuthContext'
import {
  getCandidates,
  getCompanyJobs,
  getRoadmapTasks,
  RECRUITER_UPDATED_EVENT,
  saveRoadmapTasks,
} from '../../../recruiter/data/recruiterStore'

const card = 'sp-card p-5'

export function LearningRoadmapPage() {
  const [tasks, setTasks] = useState(() => getRoadmapTasks())

  useEffect(() => {
    const sync = () => setTasks(getRoadmapTasks())
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggle = (id) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    setTasks(next)
    saveRoadmapTasks(next)
  }

  const removeTask = (id) => {
    const next = tasks.filter((t) => t.id !== id)
    setTasks(next)
    saveRoadmapTasks(next)
  }

  const completedCount = tasks.filter((t) => t.done).length
  const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your growth plan</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Learning Roadmap</h1><p className="mt-2 text-sm text-[#464555]">A practical path to close your skill gaps and become internship-ready.</p></div>
    <section className={`${card} bg-gradient-to-r from-[#e2e7ff] to-white`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-bold text-[#3525cd]">Personalized Career Path · Active Sprint</p><h2 className="mt-1 text-xl font-extrabold">Your next learning sprint</h2><p className="mt-2 text-xs text-[#464555]">{completedCount} of {tasks.length} milestones completed · Target Readiness: 100%</p></div>
        <div className="flex size-20 items-center justify-center rounded-full border-[7px] border-[#dae2fd] bg-white text-lg font-extrabold text-[#3525cd]">{pct}%</div>
      </div>
      <div className="match-bar mt-5"><span style={{ width: `${pct}%` }} /></div>
    </section>
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-extrabold">Recommended milestones ({tasks.length})</h2>
        <Link to="/student/skill-gap-matcher" className="text-xs font-bold text-[#3525cd] hover:underline">
          + Audit another role for skill gaps
        </Link>
      </div>
      <div className="mt-4 space-y-3">{tasks.map((task) => <div key={task.id} className="flex items-start gap-3 rounded-2xl bg-[#faf8ff] p-4 hover:bg-[#f2f3ff]">
        <button type="button" onClick={() => toggle(task.id)} className="flex flex-1 items-start gap-3 text-left">
          <span className={`mt-0.5 ${task.done ? 'text-[#10b981]' : 'text-[#c7c4d8]'}`}>{task.done ? <CheckCircle2 size={19} /> : <Circle size={19} />}</span>
          <span className="flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className={`text-sm font-semibold ${task.done ? 'text-[#464555] line-through' : 'text-[#131b2e]'}`}>{task.title}</span>
              {task.isCustom && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e2e7ff] px-2 py-0.5 text-[10px] font-bold text-[#3323cc]">
                  <Sparkles size={11} /> Added from Skill Gap
                </span>
              )}
            </span>
            <span className="mt-1 block text-[11px] text-[#777587]">{task.detail}</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <span className="chip chip-progress">{task.sprint}</span>
          {task.isCustom && (
            <button
              type="button"
              onClick={() => removeTask(task.id)}
              aria-label={`Remove ${task.title}`}
              className="rounded-lg p-1.5 text-[#ba1a1a] hover:bg-[#ffdad6]/50"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>)}</div>
    </section>
    <p className="text-[11px] text-[#777587]">Progress is saved in this browser, so you can pick up where you left off.</p>
  </div>
}

export function ApplicationsTrackerPage() {
  const { user } = useAuth()
  const [candidates, setCandidates] = useState(() => getCandidates())

  useEffect(() => {
    const sync = () => setCandidates(getCandidates())
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const studentEmail = (user?.email || 'student@skillproof.edu').toLowerCase()
  const liveSubmitted = candidates
    .filter((c) => c.email.toLowerCase() === studentEmail || c.isStudentSubmission)
    .map((c) => ({
      id: c.id,
      role: c.roleTitle,
      company: c.company || 'Partner Company',
      status: c.stage === 'New' ? 'Submitted · Under Review' : c.stage,
      date: c.appliedAt || 'Recently',
      detail: `Verified Match: ${c.match}% · ${c.notes || 'Application synced with Recruiter pipeline'}`,
      tone:
        c.stage === 'Rejected'
          ? 'chip chip-missing'
          : c.stage === 'Interview' || c.stage === 'Offer' || c.stage === 'Shortlisted'
          ? 'chip chip-matched'
          : 'chip chip-progress',
      rawStage: c.stage,
    }))

  const defaultRows = [
    { id: 'def-1', role: 'Software Intern, Cloud', company: 'Microsoft', status: 'Technical Screen', date: 'Nov 25, 2026', detail: 'Next: 45m Coding Interview · Tomorrow, 2:00 PM', tone: 'chip chip-matched', rawStage: 'Interview' },
    { id: 'def-2', role: 'Backend Intern', company: 'Spotify Labs', status: 'Under Review', date: 'Nov 21, 2026', detail: 'Portfolio Reviewed · Match affinity score: 81%', tone: 'chip chip-progress', rawStage: 'New' },
    { id: 'def-3', role: 'Platform Engineer Co-op', company: 'Datadog', status: 'Assessment Passed', date: 'Nov 17, 2026', detail: 'Score: 98/100 automated rubric · Awaiting schedule link', tone: 'chip chip-matched', rawStage: 'Shortlisted' },
  ]

  const rows = [...liveSubmitted, ...defaultRows]
  const interviewCount = rows.filter((r) => r.rawStage === 'Interview' || r.rawStage === 'Offer').length
  const passedCount = rows.filter((r) => r.rawStage === 'Shortlisted' || r.rawStage === 'Offer').length

  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your career pipeline</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Applications Tracker</h1><p className="mt-2 text-sm text-[#464555]">Keep track of the internships you are pursuing. Statuses update live as recruiters review your verified profile.</p></div>
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        ['Active applications', String(rows.length)],
        ['Interviews & Offers', String(interviewCount)],
        ['Shortlisted / Passed', String(passedCount)],
      ].map(([label, value]) => <div className={card} key={label}><p className="text-xs font-semibold text-[#464555]">{label}</p><p className="mt-2 text-3xl font-extrabold text-[#131b2e]">{value}</p></div>)}
    </div>
    <section className={card}>
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold">Applications in flight</h2>
        <Link to="/student/internships" className="text-xs font-bold text-[#3525cd] hover:underline">+ Apply to more roles</Link>
      </div>
      <div className="mt-4 divide-y divide-[#e2e8f0]">{rows.map((row) => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0">
        <div><p className="text-sm font-bold">{row.role}</p><p className="mt-1 text-xs text-[#464555]">{row.company} · Applied {row.date}</p><p className="mt-1 text-xs text-[#464555]">{row.detail}</p></div>
        <span className={row.tone}>{row.status}</span>
      </div>)}</div>
    </section>
  </div>
}

export function SavedInternshipsPage() {
  const [saved, setSaved] = useState(() => readSaved())
  const [jobs, setJobs] = useState(() => getCompanyJobs())

  useEffect(() => { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)) }, [saved])
  useEffect(() => {
    const sync = () => setJobs(getCompanyJobs())
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    return () => window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
  }, [])

  const items = jobs.filter((item) => saved.includes(item.id))
  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your shortlist</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Saved Internships</h1><p className="mt-2 text-sm text-[#464555]">Opportunities you bookmarked to review later. Use the bookmark button on any internship card to save it here.</p></div>
    {items.length ? <div className="grid gap-4 lg:grid-cols-2">{items.map((item) => <article className={card} key={item.id}>
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-sm font-extrabold">{item.title}</p><p className="mt-1 text-xs text-[#464555]">{item.company} · {item.location} · {item.term}</p></div>
        <span className="rounded-lg bg-[#ecfdf5] px-3 py-2 text-xs font-extrabold text-[#065f46]">{item.match || 80}% match</span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-[#464555]"><CalendarDays size={14} />Deadline: {item.deadline}</p>
      <div className="mt-3 flex flex-wrap gap-2">{(item.skills || []).slice(0, 4).map((s) => <span key={s} className="rounded-full bg-[#f2f3ff] px-3 py-1 text-xs font-semibold text-[#3323cc]">{s}</span>)}</div>
      <div className="mt-5 flex items-center justify-between">
        <Link to={`/student/internships/${item.id}`} className="inline-flex items-center gap-2 text-xs font-bold text-[#3525cd]">View opportunity <ArrowRight size={14} /></Link>
        <button onClick={() => setSaved((cur) => cur.filter((id) => id !== item.id))} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]"><Trash2 size={14} />Remove</button>
      </div>
    </article>)}</div> : <div className={`${card} py-14 text-center`}>
      <Bookmark className="mx-auto text-[#c7c4d8]" size={28} />
      <p className="mt-3 font-bold">No saved internships yet</p>
      <p className="mt-1 text-sm text-[#464555]">Bookmark internships from the list to build your shortlist.</p>
      <Link to="/student/internships" className="sp-btn-primary mt-4 inline-flex px-4 py-2.5 text-xs">Explore internships</Link>
    </div>}
  </div>
}

export function SettingsPage() {
  const [prefs, setPrefs] = useState(() => { try { return JSON.parse(localStorage.getItem('skillproof-settings') || '{"email":true,"visibility":true,"updates":false}') } catch { return { email: true, visibility: true, updates: false } } })
  const update = (key) => setPrefs((cur) => { const next = { ...cur, [key]: !cur[key] }; localStorage.setItem('skillproof-settings', JSON.stringify(next)); return next })
  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Workspace preferences</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Settings</h1><p className="mt-2 text-sm text-[#464555]">Manage your student workspace preferences.</p></div>
    <section className={card}>
      <h2 className="flex items-center gap-2 font-extrabold"><Settings size={20} className="shrink-0 text-[#3525cd]" />Preferences</h2>
      <div className="mt-4 divide-y divide-[#e2e8f0]">{[['email', 'Email notifications', 'Receive updates about your internship activity.'], ['visibility', 'Recruiter profile visibility', 'Allow recruiters to discover your student profile.'], ['updates', 'Product updates', 'Receive occasional SkillProof product news.']].map(([key, title, desc]) => <div key={key} className="flex items-center justify-between gap-4 py-4">
        <div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs text-[#464555]">{desc}</p></div>
        <button role="switch" aria-checked={prefs[key]} onClick={() => update(key)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${prefs[key] ? 'bg-[#4f46e5]' : 'bg-[#c7c4d8]'}`}><span className={`absolute top-1 size-4 rounded-full bg-white transition ${prefs[key] ? 'left-6' : 'left-1'}`} /></button>
      </div>)}</div>
    </section>
    <section className={card}>
      <h2 className="font-extrabold">Account</h2>
      <p className="mt-2 text-sm text-[#464555]">Your sign-in email and password are managed from the account pages.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/student/profile" className="sp-btn-secondary px-4 py-2.5 text-xs">Edit profile</Link>
        <Link to="/forgot-password" className="sp-btn-secondary px-4 py-2.5 text-xs">Change password</Link>
      </div>
    </section>
    <p className="text-[11px] text-[#777587]">Preferences are saved in this browser.</p>
  </div>
}