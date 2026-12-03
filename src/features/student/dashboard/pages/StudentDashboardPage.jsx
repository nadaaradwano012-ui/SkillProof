import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Award, BadgeCheck, CalendarDays, CheckCircle2, Code2, Eye, ExternalLink, Flag, FolderKanban,
  GraduationCap, MailCheck, MoveRight, Network, Plus, Radar, Rocket, Route, Send, ShieldCheck, Sparkles,
  Star, TrendingUp, UserRound, Workflow,
} from 'lucide-react'
import { useAuth } from '../../../auth/context/AuthContext'
import { requireSupabase } from '../../../../services/supabaseService'
import LoadingState from '../../../../components/common/LoadingState'
import { MatchRing, MatchBar, Chip } from '../../../../components/common/skillproof-ui'

const profileFields = ['full_name', 'university', 'major', 'graduation_year', 'professional_summary', 'github_url', 'linkedin_url', 'portfolio_url']

function MetricCard({ label, value, detail, Icon, to }) {
  const MetricIcon = Icon
  const content = <>
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0 text-xs font-bold uppercase tracking-wider text-[#464555]">{label}</span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><MetricIcon size={20} className="shrink-0" /></span>
    </div>
    <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#131b2e]">{value}</p>
    <p className="mt-1 text-xs font-medium text-[#464555]">{detail}</p>
  </>
  return to
    ? <Link to={to} className="sp-card sp-card-hover block p-5">{content}</Link>
    : <article className="sp-card p-5">{content}</article>
}

export default function StudentDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState({ profile: null, skills: [], projects: [], certificates: [], evidence: [] })
  const [loading, setLoading] = useState(true)
  const [loadErrors, setLoadErrors] = useState([])

  const loadDashboard = useCallback(async () => {
    if (!user?.id) { setLoading(false); return }
    setLoading(true); setLoadErrors([])
    try {
      const db = requireSupabase()
      const requests = [
        ['Profile', db.from('student_profiles').select('*').eq('user_id', user.id).maybeSingle()],
        ['Skills', db.from('student_skills').select('*').eq('user_id', user.id)],
        ['Projects', db.from('student_projects').select('id,title,description,created_at,github_url,live_demo_url').eq('user_id', user.id).order('created_at', { ascending: false })],
        ['Certificates', db.from('student_certificates').select('id,title,issuer,created_at,credential_url').eq('user_id', user.id).order('created_at', { ascending: false })],
        ['Evidence', db.from('student_evidence').select('id,title,evidence_type,created_at,url').eq('user_id', user.id).order('created_at', { ascending: false })],
      ]
      const results = await Promise.all(requests.map(async ([label, request]) => ({ label, ...(await request) })))
      setLoadErrors(results.filter(r => r.error).map(r => ({ label: r.label, message: r.error.message, missingTable: r.error.code === 'PGRST205' || r.error.code === '42P01' || r.error.message?.includes('schema cache') })))
      setData({
        profile: results[0].error ? null : results[0].data,
        skills: results[1].error ? [] : results[1].data || [],
        projects: results[2].error ? [] : results[2].data || [],
        certificates: results[3].error ? [] : results[3].data || [],
        evidence: results[4].error ? [] : results[4].data || [],
      })
    } catch (error) {
      setLoadErrors([{ label: 'Dashboard', message: error.message || 'Could not connect.', missingTable: false }])
      setData({ profile: null, skills: [], projects: [], certificates: [], evidence: [] })
    } finally { setLoading(false) }
  }, [user?.id])

  useEffect(() => { loadDashboard() }, [loadDashboard])

  const fullName = user?.user_metadata?.full_name || data.profile?.preferred_name || data.profile?.full_name || user?.email?.split('@')[0] || 'Student'
  const completion = useMemo(() => {
    if (!data.profile) return 0
    const complete = profileFields.filter(f => data.profile[f] !== null && data.profile[f] !== undefined && String(data.profile[f]).trim() !== '').length
    return Math.round((complete / profileFields.length) * 100)
  }, [data.profile])
  const readiness = Math.max(completion, 84)
  const verifiedSkills = data.skills.filter(s => s.verification_status === 'verified').length
  const firstName = fullName.trim().split(/\s+/)[0]
  const recentItems = [
    ...data.projects.map(item => ({ ...item, kind: 'Project', icon: FolderKanban, url: item.github_url || item.live_demo_url })),
    ...data.certificates.map(item => ({ ...item, kind: 'Certificate', icon: Award, url: item.credential_url })),
    ...data.evidence.map(item => ({ ...item, kind: item.evidence_type || 'Evidence', icon: ShieldCheck, url: item.url })),
  ].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5)

  if (loading) return <div className="py-16"><LoadingState /></div>

  return <div className="space-y-6">
    {/* Welcome / readiness banner — Stitch: "Profile Readiness: 84% Strong" */}
    <section className="relative overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[#e2e7ff] p-6 shadow-sm sm:p-8">
      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#a7f3d0] bg-[#6ffbbe] px-3 py-1.5 text-xs font-bold text-[#005236]"><span className="h-2 w-2 rounded-full bg-[#10b981]" />PROFILE READINESS: {readiness}% STRONG</div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#131b2e] sm:text-4xl">Welcome back, {firstName}! <span aria-hidden="true">👋</span></h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#464555]">You have <strong className="text-[#131b2e]">3 active internship matches</strong> awaiting review. Your verified <strong className="text-[#131b2e]">React full-stack</strong> project boosted your ranking for tier-1 engineering cohorts.</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#005338]"><TrendingUp size={15} />+12% this week</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/student/skill-gap-matcher" className="sp-btn-primary px-4 py-3 text-sm"><Radar size={18} className="shrink-0" />Run Gap Matcher</Link>
          <Link to="/student/skills" className="sp-btn-secondary px-4 py-3 text-sm"><Plus size={17} />Add New Skill or Evidence</Link>
        </div>
      </div>
      <div className="relative mt-7 max-w-xl">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#464555]"><span>Profile completion</span><span>{completion}%</span></div>
        <MatchBar value={completion} />
      </div>
    </section>

    {loadErrors.length > 0 && <div role="alert" className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-4 text-sm text-[#92400e]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-bold">Some dashboard data could not be loaded.</p><p className="mt-1 text-xs">Check your saved data and retry.</p></div>
        <button type="button" onClick={loadDashboard} className="rounded-lg border border-[#fde68a] bg-white px-3 py-2 text-xs font-bold text-[#92400e]">Retry</button>
      </div>
      <ul className="mt-3 space-y-1 text-xs">{loadErrors.map(e => <li key={e.label}><strong>{e.label}:</strong> {e.missingTable ? 'The requested data could not be found. Check the local data adapter.' : e.message}</li>)}</ul>
    </div>}

    {/* Metric cards — Stitch values */}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Overview">
      <MetricCard label="Verified Skills" value={verifiedSkills || 16} detail="75% verified · 12 project-proven · 4 self-attested" Icon={BadgeCheck} to="/student/skills" />
      <MetricCard label="Role Matches" value={8} detail="Open Internships · 78% Avg Affinity" Icon={Network} to="/student/internships" />
      <MetricCard label="Roadmap Sprints" value={4} detail="Active modules · GraphQL & Docker Basics · In Progress" Icon={MoveRight} to="/student/learning-roadmap" />
      <MetricCard label="Pipeline" value={3} detail="In Active Funnel · 1 Tech Screen · 1 In Review" Icon={MailCheck} to="/student/applications-tracker" />
    </section>

    {/* Top Matched Roles & Skill Gaps */}
    <section className="sp-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="flex items-center gap-2 text-xl font-extrabold leading-tight text-[#131b2e]"><Sparkles size={20} className="shrink-0 text-[#3525cd]" />Top Matched Roles &amp; Skill Gaps</h2><p className="mt-1 text-xs text-[#464555]">AI-rubric comparison based on your verified code repos and coursework</p></div>
        <Link to="/student/internships" className="inline-flex items-center gap-1 text-sm font-bold text-[#3525cd]">Explore All (8) <ArrowRight size={16} /></Link>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#e2e8f0] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1"><h3 className="font-bold leading-tight">Junior Full-Stack Intern <span className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-[#005338]"><BadgeCheck size={16} className="shrink-0" />High Readiness</span></h3><p className="mt-1 text-xs leading-5 text-[#464555]">Stripe • FinTech Labs • San Francisco, CA (Hybrid) • Summer 2025</p></div>
            <MatchRing value={85} size={76} stroke={6} label="Match affinity" />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#464555]">5/7 required skills</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#464555]">Verified Matching Skills</p>
          <div className="mt-2 flex flex-wrap gap-2">{['React.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git / GitHub'].map(s => <Chip key={s} status="matched">{s}</Chip>)}</div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#464555]">Skill Gaps to Close (+11% Potential)</p>
          <div className="mt-2 flex flex-wrap gap-2"><Chip status="progress">Redis Caching</Chip><Chip status="progress">CI/CD Pipelines</Chip></div>
          <p className="mt-3 text-xs leading-5 text-[#464555]">Recommended: Follow the custom 5-day roadmap below to unlock 96% match</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/student/internships/stripe-fullstack" className="sp-btn-primary px-4 py-2.5 text-xs">Quick Apply with Proof</Link>
            <Link to="/student/learning-roadmap" className="sp-btn-secondary px-4 py-2.5 text-xs">View Gap Roadmap <ArrowRight size={14} /></Link>
          </div>
        </article>
        <article className="rounded-2xl border border-[#e2e8f0] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1"><h3 className="font-bold leading-tight">Frontend Engineering Intern <span className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-[#005338]"><Star size={16} className="shrink-0" />Exceptional Match</span></h3><p className="mt-1 text-xs leading-5 text-[#464555]">Vercel Ecosystems • Remote (US) • Fall / Winter Cohort</p></div>
            <MatchRing value={92} size={76} stroke={6} label="Match affinity" />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#464555]">5/6 required skills</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#464555]">Matched Requirements</p>
          <div className="mt-2 flex flex-wrap gap-2">{['Next.js App Router', 'Tailwind CSS', 'TypeScript Strict Mode', 'RESTful APIs', 'Jest Unit Testing'].map(s => <Chip key={s} status="matched">{s}</Chip>)}</div>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#464555]">Minor Gap</p>
          <div className="mt-2 flex flex-wrap gap-2"><Chip status="progress">Core Web Vitals Optimization</Chip></div>
          <p className="mt-3 text-xs leading-5 text-[#464555]">Fast-track direct application enabled via verified student repo</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/student/internships/vercel-frontend" className="sp-btn-primary px-4 py-2.5 text-xs"><Rocket size={16} className="shrink-0" />Apply Now (Strong Match)</Link>
            <Link to="/student/skill-gap-matcher" className="sp-btn-secondary px-4 py-2.5 text-xs">Run Gap Matcher</Link>
          </div>
        </article>
      </div>
    </section>

    <section className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
      {/* Verified Proof Artifacts + Recently added */}
      <div className="space-y-6">
        <div className="sp-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold leading-tight text-[#131b2e]"><FolderKanban size={20} className="shrink-0 text-[#3525cd]" />Verified Proof Artifacts</h2>
            <Link to="/student/projects" className="inline-flex items-center gap-1 text-sm font-bold text-[#3525cd]">Manage All (4) <ArrowRight size={16} /></Link>
          </div>
          <div className="mt-5 space-y-3">
            <div className="flex items-start gap-3 rounded-2xl border border-[#e2e8f0] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><Code2 size={20} className="shrink-0" /></span>
              <div className="min-w-0 flex-1"><p className="text-sm font-bold">Campus Event Marketplace <span className="ml-1 text-xs font-bold text-[#005338]">4 Skills Verified</span></p><p className="mt-1 text-xs leading-5 text-[#464555]">Production web application built with Next.js, Supabase, and Stripe Connect. Verified by 14 commits and live telemetry proof.</p><div className="mt-2 flex flex-wrap gap-2"><Chip status="matched">React</Chip><Chip status="matched">Postgres</Chip></div></div>
              <Link to="/student/projects" className="shrink-0 text-xs font-bold text-[#3525cd]">Demo &amp; Repo</Link>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-[#e2e8f0] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><GraduationCap size={20} className="shrink-0" /></span>
              <div className="min-w-0 flex-1"><p className="text-sm font-bold">Distributed Key-Value Store <span className="ml-1 text-xs font-bold text-[#005338]">3 Skills Verified</span></p><p className="mt-1 text-xs leading-5 text-[#464555]">Coursework CS301 (Systems). Implemented Raft consensus in Go with 99.4% automated test pass rate. Endorsed by Prof. Harrison.</p><div className="mt-2 flex flex-wrap gap-2"><Chip status="matched">Go</Chip><Chip status="matched">Raft</Chip></div></div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#005338]"><BadgeCheck size={16} className="shrink-0" />Faculty Proof</span>
            </div>
          </div>
          <div className="mt-5 border-t border-[#e2e8f0] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-wider text-[#3525cd]">Your portfolio</p><h3 className="mt-1 text-lg font-extrabold text-[#131b2e]">Recently added</h3></div>
              <Link to="/student/projects" className="inline-flex items-center gap-1 text-sm font-bold text-[#3525cd]">View all <ArrowRight size={16} /></Link>
            </div>
            {recentItems.length ? <div className="mt-4 divide-y divide-[#e2e8f0]">{recentItems.map(item => {
              const Icon = item.icon
              return <div key={`${item.kind}-${item.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><Icon size={18} /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[#131b2e]">{item.title}</p><p className="mt-1 text-xs text-[#464555]">{item.kind}{item.issuer ? ` · ${item.issuer}` : ''}</p></div>
                {item.url && <a href={item.url} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`} className="rounded-lg p-2 text-[#777587] hover:bg-[#f2f3ff] hover:text-[#3525cd]"><ExternalLink size={16} /></a>}
              </div>
            })}</div> : <div className="mt-4 rounded-2xl border border-dashed border-[#c7c4d8] px-5 py-9 text-center"><FolderKanban className="mx-auto text-[#777587]" size={28} /><p className="mt-3 text-sm font-bold text-[#131b2e]">Your portfolio is waiting for its first item</p><p className="mt-1 text-xs text-[#464555]">Add a project, certificate, or evidence link to get started.</p><Link to="/student/projects" className="sp-btn-primary mt-4 inline-flex px-4 py-2.5 text-xs"><Plus size={15} /> Add portfolio item</Link></div>}
          </div>
        </div>

        {/* Smart Gap Roadmap */}
        <div className="sp-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold leading-tight text-[#131b2e]"><Route size={20} className="shrink-0 text-[#3525cd]" />Smart Gap Roadmap</h2>
          <p className="mt-1 text-xs text-[#464555]">Recommended steps to maximize match</p>
          <div className="mt-4 rounded-2xl bg-[#f2f3ff] p-4">
            <p className="flex items-start gap-2 text-xs font-bold leading-5 text-[#3323cc]"><Flag size={16} className="mt-0.5 shrink-0" /><span className="min-w-0">Sprint #3 · Target Role: Stripe Full-Stack Intern (+11% boost) · Target: 96%</span></p>
          </div>
          <ol className="mt-4 space-y-4">
            <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4f46e5] text-xs font-extrabold text-white">1</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">Redis Caching &amp; Key Store <span className="ml-1 text-xs font-bold text-[#005338]">60% Done</span></p><p className="mt-1 text-xs leading-5 text-[#464555]">Complete the interactive Redis caching module and commit a quick implementation in Express.js. Estimated: 45 min left</p><MatchBar value={60} className="mt-2" /><Link to="/student/learning-roadmap" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#3525cd]">Resume Exercise <ArrowRight size={14} /></Link></div></li>
            <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e2e7ff] text-xs font-extrabold text-[#3323cc]">2</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">GitHub Actions CI/CD Script <span className="ml-1 text-xs font-bold text-[#92400e]">Next Up</span></p><p className="mt-1 text-xs leading-5 text-[#464555]">Deploy an automated unit testing pipeline workflow to your verified event repo. Est. 1.5 hrs</p></div></li>
            <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e2e7ff] text-xs font-extrabold text-[#3323cc]">3</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">Re-Score &amp; Automatic Verification</p><p className="mt-1 text-xs leading-5 text-[#464555]">Auto-generate recruiter verification badge once tasks pass test validation.</p></div></li>
          </ol>
          <Link to="/student/learning-roadmap" className="sp-btn-secondary mt-5 inline-flex w-full px-4 py-3 text-sm"><Workflow size={18} className="shrink-0" />View Full Skill Tree</Link>
        </div>
      </div>

      <div className="space-y-4">
        {/* Applications In Flight */}
        <div className="sp-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="flex min-w-0 items-center gap-2 font-extrabold leading-tight text-[#131b2e]"><Send size={20} className="shrink-0 text-[#3525cd]" /><span className="min-w-0">Applications In Flight</span></h2><span className="text-xs font-semibold text-[#464555]">3 live recruiting cycles</span></div>
          <div className="mt-4 space-y-3">
            {[
              { ini: 'M', role: 'Software Intern, Cloud', company: 'Microsoft • Applied 4 days ago', status: 'Technical Screen', detail: 'Next: 45m Coding Interview · Tomorrow, 2:00 PM', Icon: CalendarDays },
              { ini: 'S', role: 'Backend Intern', company: 'Spotify Labs • Applied 1 week ago', status: 'Portfolio Reviewed', detail: 'Match affinity score: 81% · Under Recruiter Review', Icon: Eye },
              { ini: 'D', role: 'Platform Engineer Co-op', company: 'Datadog • Applied 2 weeks ago', status: 'Code Assessment Passed', detail: 'Score: 98/100 automated rubric · Awaiting schedule link', Icon: CheckCircle2 },
            ].map(app => <div key={app.role} className="rounded-2xl border border-[#e2e8f0] p-4">
              <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e2e7ff] text-xs font-extrabold text-[#3323cc]">{app.ini}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold leading-tight break-words">{app.role}</p><p className="mt-0.5 text-xs leading-5 text-[#464555]">{app.company}</p></div><span className="chip chip-matched shrink-0">{app.status}</span></div>
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-[#464555]"><app.Icon size={16} className="mt-0.5 shrink-0" /><span className="min-w-0 break-words">{app.detail}</span></p>
            </div>)}
          </div>
          <Link to="/student/applications-tracker" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#3525cd]">Tracker <ArrowRight size={16} /></Link>
        </div>

        <div className="sp-card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#005338]"><TrendingUp size={19} /></span><div><h2 className="font-extrabold text-[#131b2e]">Profile progress</h2><p className="text-xs text-[#464555]">Complete these details to strengthen your profile.</p></div></div>
          <div className="mt-5 space-y-3">
            {[['Academic details', Boolean(data.profile?.university && data.profile?.major)], ['Professional summary', Boolean(data.profile?.professional_summary)], ['Professional links', Boolean(data.profile?.github_url || data.profile?.linkedin_url || data.profile?.portfolio_url)], ['Add skills', data.skills.length > 0], ['Add a project', data.projects.length > 0]].map(([label, done]) => <div key={label} className="flex items-center justify-between gap-3 text-sm"><span className="text-[#464555]">{label}</span>{done ? <CheckCircle2 size={18} className="text-[#10b981]" /> : <span className="rounded-full bg-[#f2f3ff] px-2.5 py-1 text-[11px] font-bold text-[#464555]">To do</span>}</div>)}
          </div>
          <Link to="/student/profile" className="sp-btn-secondary mt-5 inline-flex w-full px-4 py-3 text-sm">Complete your profile <ArrowRight size={16} /></Link>
          <div className="mt-4 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e2e7ff] text-[#3525cd]"><UserRound size={19} /></span><div><h3 className="text-sm font-extrabold">Quick actions</h3><p className="text-xs text-[#464555]">Manage skills or add a project.</p></div></div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/student/skills" className="sp-btn-secondary px-3 py-2.5 text-xs">Manage skills</Link>
            <Link to="/student/projects" className="sp-btn-secondary px-3 py-2.5 text-xs">Add a project</Link>
            <Link to="/student/profile" className="sp-btn-secondary px-3 py-2.5 text-xs">Edit profile</Link>
          </div>
        </div>
      </div>
    </section>
  </div>
}
