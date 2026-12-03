import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, CalendarDays, CheckCircle2, Circle, Settings, Trash2 } from 'lucide-react'
import { INTERNSHIPS } from '../../../../constants/internships'
import { SAVED_KEY, readSaved } from '../../../../components/common/skillproof-ui'

const card = 'sp-card p-5'

export function LearningRoadmapPage() {
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('skillproof-roadmap-done') || '[true,false,false]') } catch { return [true, false, false] } })
  const tasks = [
    { title: 'Redis Caching & Key Store', detail: 'Week 1 · Core skills · 45 min left · Target: Stripe Full-Stack Intern (+11% boost)', sprint: 'Sprint #3' },
    { title: 'GitHub Actions CI/CD Script', detail: 'Week 2 · Portfolio · Est. 1.5 hrs · Deploy an automated unit testing pipeline', sprint: 'Sprint #3' },
    { title: 'Re-Score & Automatic Verification', detail: 'Week 3 · Job readiness · Auto-generate recruiter verification badge once tasks pass', sprint: 'Sprint #3' },
  ]
  const toggle = (index) => setDone((cur) => { const next = cur.map((v, i) => i === index ? !v : v); localStorage.setItem('skillproof-roadmap-done', JSON.stringify(next)); return next })
  const pct = Math.round((done.filter(Boolean).length / tasks.length) * 100)
  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your growth plan</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Learning Roadmap</h1><p className="mt-2 text-sm text-[#464555]">A practical path to close your skill gaps and become internship-ready.</p></div>
    <section className={`${card} bg-gradient-to-r from-[#e2e7ff] to-white`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-bold text-[#3525cd]">Frontend Developer Path · Sprint #3</p><h2 className="mt-1 text-xl font-extrabold">Your next learning sprint</h2><p className="mt-2 text-xs text-[#464555]">{done.filter(Boolean).length} of {tasks.length} milestones completed · Target Role: Stripe Full-Stack Intern · Target: 96%</p></div>
        <div className="flex size-20 items-center justify-center rounded-full border-[7px] border-[#dae2fd] bg-white text-lg font-extrabold text-[#3525cd]">{pct}%</div>
      </div>
      <div className="match-bar mt-5"><span style={{ width: `${pct}%` }} /></div>
    </section>
    <section className={card}>
      <h2 className="font-extrabold">Recommended milestones</h2>
      <div className="mt-4 space-y-3">{tasks.map((task, i) => <button key={task.title} onClick={() => toggle(i)} className="flex w-full items-start gap-3 rounded-2xl bg-[#faf8ff] p-4 text-left hover:bg-[#f2f3ff]">
        <span className={`mt-0.5 ${done[i] ? 'text-[#10b981]' : 'text-[#c7c4d8]'}`}>{done[i] ? <CheckCircle2 size={19} /> : <Circle size={19} />}</span>
        <span className="flex-1"><span className={`block text-sm font-semibold ${done[i] ? 'text-[#464555] line-through' : 'text-[#131b2e]'}`}>{task.title}</span><span className="mt-1 block text-[11px] text-[#777587]">{task.detail}</span></span>
        <span className="chip chip-progress">{task.sprint}</span>
      </button>)}</div>
    </section>
    <p className="text-[11px] text-[#777587]">Progress is saved in this browser, so you can pick up where you left off.</p>
  </div>
}

export function ApplicationsTrackerPage() {
  const rows = [
    { role: 'Software Intern, Cloud', company: 'Microsoft', status: 'Technical Screen', date: 'Nov 25, 2026', detail: 'Next: 45m Coding Interview · Tomorrow, 2:00 PM', tone: 'chip chip-matched' },
    { role: 'Backend Intern', company: 'Spotify Labs', status: 'Under Review', date: 'Nov 21, 2026', detail: 'Portfolio Reviewed · Match affinity score: 81%', tone: 'chip chip-progress' },
    { role: 'Platform Engineer Co-op', company: 'Datadog', status: 'Assessment Passed', date: 'Nov 17, 2026', detail: 'Score: 98/100 automated rubric · Awaiting schedule link', tone: 'chip chip-matched' },
  ]
  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your career pipeline</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Applications Tracker</h1><p className="mt-2 text-sm text-[#464555]">Keep track of the internships you are pursuing.</p></div>
    <div className="grid gap-3 sm:grid-cols-3">{[['Active applications', '3'], ['Interviews', '1'], ['Assessments passed', '1']].map(([label, value]) => <div className={card} key={label}><p className="text-xs font-semibold text-[#464555]">{label}</p><p className="mt-2 text-3xl font-extrabold text-[#131b2e]">{value}</p></div>)}</div>
    <section className={card}>
      <h2 className="font-extrabold">Applications in flight</h2>
      <div className="mt-4 divide-y divide-[#e2e8f0]">{rows.map((row) => <div key={row.role} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0">
        <div><p className="text-sm font-bold">{row.role}</p><p className="mt-1 text-xs text-[#464555]">{row.company} · Applied {row.date}</p><p className="mt-1 text-xs text-[#464555]">{row.detail}</p></div>
        <span className={row.tone}>{row.status}</span>
      </div>)}</div>
    </section>
  </div>
}

export function SavedInternshipsPage() {
  const [saved, setSaved] = useState(() => readSaved())
  useEffect(() => { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)) }, [saved])
  const items = INTERNSHIPS.filter((item) => saved.includes(item.id))
  return <div className="space-y-6">
    <div><p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#3525cd]">Your shortlist</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#131b2e]">Saved Internships</h1><p className="mt-2 text-sm text-[#464555]">Opportunities you bookmarked to review later. Use the bookmark button on any internship card to save it here.</p></div>
    {items.length ? <div className="grid gap-4 lg:grid-cols-2">{items.map((item) => <article className={card} key={item.id}>
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-sm font-extrabold">{item.title}</p><p className="mt-1 text-xs text-[#464555]">{item.company} · {item.location} · {item.term}</p></div>
        <span className="rounded-lg bg-[#ecfdf5] px-3 py-2 text-xs font-extrabold text-[#065f46]">{item.match}% match</span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-[#464555]"><CalendarDays size={14} />Deadline: {item.deadline}</p>
      <div className="mt-3 flex flex-wrap gap-2">{item.skills.slice(0, 4).map((s) => <span key={s} className="rounded-full bg-[#f2f3ff] px-3 py-1 text-xs font-semibold text-[#3323cc]">{s}</span>)}</div>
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
