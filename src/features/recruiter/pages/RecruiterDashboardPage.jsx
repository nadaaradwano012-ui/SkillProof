import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, FilePlus2, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { MatchRing, SkillChip } from '../../../components/common/skillproof-ui'
import {
  getCandidates,
  getCompanyJobs,
  getCompanyProfile,
  RECRUITER_UPDATED_EVENT,
} from '../data/recruiterStore'

export default function RecruiterDashboardPage() {
  const [jobs, setJobs] = useState(() => getCompanyJobs())
  const [candidates, setCandidates] = useState(() => getCandidates())
  const [company, setCompany] = useState(() => getCompanyProfile())

  useEffect(() => {
    const sync = () => {
      setJobs(getCompanyJobs())
      setCandidates(getCandidates())
      setCompany(getCompanyProfile())
    }
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    return () => window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
  }, [])

  const activeJobs = jobs.filter((j) => j.status !== 'Paused')
  const avgMatch = candidates.length
    ? Math.round(candidates.reduce((acc, c) => acc + c.match, 0) / candidates.length)
    : 0
  const interviewCount = candidates.filter((c) => c.stage === 'Interview' || c.stage === 'Offer').length
  const topCandidates = [...candidates].sort((a, b) => b.match - a.match).slice(0, 3)

  const stats = [
    { label: 'Active Internships', value: activeJobs.length, sub: `${jobs.length} total roles`, Icon: BriefcaseBusiness, tone: 'bg-[#e2e7ff] text-[#3323cc]' },
    { label: 'Verified Applicants', value: candidates.length, sub: '100% evidence-backed', Icon: Users, tone: 'bg-[#ecfdf5] text-[#065f46]' },
    { label: 'Avg. Skill Match', value: `${avgMatch}%`, sub: 'Above 80% benchmark', Icon: Sparkles, tone: 'bg-[#e2e7ff] text-[#3323cc]' },
    { label: 'Interviews & Offers', value: interviewCount, sub: 'Fast-tracked talent', Icon: CheckCircle2, tone: 'bg-[#ecfdf5] text-[#065f46]' },
  ]

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-bold text-[#065f46]">
            <ShieldCheck size={14} />
            {company.name} · Hiring Workspace
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#131b2e] sm:text-3xl">
            Talent &amp; Skill Verification Hub
          </h1>
          <p className="mt-1 text-sm text-[#464555]">
            Review candidates ranked by verified GitHub repositories, coursework audits, and role skill readiness.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/recruiter/candidates" className="sp-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs">
            <Users size={16} />
            Review Pipeline
          </Link>
          <Link to="/recruiter/internships" className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs">
            <FilePlus2 size={16} />
            Post Internship
          </Link>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, tone }) => {
          const StatIcon = Icon
          return (
            <div key={label} className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#464555]">{label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                  <StatIcon size={18} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#131b2e]">{value}</p>
              <p className="mt-1 text-xs text-[#777587]">{sub}</p>
            </div>
          )
        })}
      </section>

      {/* Main Two-Column Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top Verified Candidates */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#131b2e]">Top Skill-Verified Candidates</h2>
              <p className="text-xs text-[#464555]">Ranked automatically by verified skill match score</p>
            </div>
            <Link to="/recruiter/candidates" className="inline-flex items-center gap-1 text-xs font-bold text-[#3525cd] hover:underline">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {topCandidates.map((cand) => (
              <div
                key={cand.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#e2e8f0] bg-[#faf8ff] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <MatchRing value={cand.match} size={64} stroke={6} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-[#131b2e]">{cand.name}</h3>
                      <span className="rounded-full bg-[#e2e7ff] px-2.5 py-0.5 text-[11px] font-bold text-[#3323cc]">
                        {cand.stage}
                      </span>
                    </div>
                    <p className="text-xs text-[#464555]">
                      {cand.university} · {cand.major} (&apos;{cand.graduationYear.slice(-2)})
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#3525cd]">Applied for: {cand.roleTitle}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {cand.verifiedSkills.slice(0, 3).map((s) => (
                        <SkillChip key={s.name} name={s.name} status="matched" />
                      ))}
                      {cand.missingSkills.map((m) => (
                        <SkillChip key={m} name={m} status="missing" />
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to={`/recruiter/candidates?candidate=${cand.id}`}
                  className="sp-btn-secondary shrink-0 px-3.5 py-2 text-center text-xs"
                >
                  Inspect Evidence
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Active Internship Roles */}
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#131b2e]">Active Internships</h2>
            <Link to="/recruiter/internships" className="text-xs font-bold text-[#3525cd] hover:underline">
              Manage
            </Link>
          </div>
          <p className="text-xs text-[#464555]">Open requisitions &amp; skill rubrics</p>

          <div className="mt-5 space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-[#e2e8f0] p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#131b2e]">{job.title}</p>
                    <p className="text-[11px] text-[#777587]">
                      {job.reqId} · {job.mode}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      job.status === 'Paused'
                        ? 'bg-[#f1f5f9] text-[#464555]'
                        : 'bg-[#ecfdf5] text-[#065f46]'
                    }`}
                  >
                    {job.status || 'Active'}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#464555]">
                  <span>{job.requiredSkills?.length || job.skills?.length || 0} required skills</span>
                  <span className="font-bold text-[#3323cc]">
                    {candidates.filter((c) => c.roleId === job.id).length} verified applicants
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}