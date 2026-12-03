import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, ExternalLink, Filter, Github, Search, ShieldCheck, X } from 'lucide-react'
import { MatchBar, MatchRing, SkillChip } from '../../../components/common/skillproof-ui'
import EmptyState from '../../../components/common/EmptyState'
import {
  getCandidates,
  getCompanyJobs,
  RECRUITER_UPDATED_EVENT,
  updateCandidateStage,
} from '../data/recruiterStore'

const STAGES = ['All', 'New', 'Shortlisted', 'Interview', 'Offer', 'Rejected']

export default function CandidatePipelinePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [candidates, setCandidates] = useState(() => getCandidates())
  const [jobs] = useState(() => getCompanyJobs())

  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [stageFilter, setStageFilter] = useState('All')
  const [minMatch, setMinMatch] = useState(0)
  const [selectedId, setSelectedId] = useState(() => searchParams.get('candidate') || null)
  const [noteDraft, setNoteDraft] = useState('')

  useEffect(() => {
    const sync = () => setCandidates(getCandidates())
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    return () => window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
  }, [])

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedId) || null,
    [candidates, selectedId]
  )

  useEffect(() => {
    if (selectedCandidate) {
      setNoteDraft(selectedCandidate.notes || '')
    }
  }, [selectedCandidate])

  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      if (roleFilter !== 'all' && c.roleId !== roleFilter) return false
      if (stageFilter !== 'All' && c.stage !== stageFilter) return false
      if (c.match < minMatch) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const hay = `${c.name} ${c.university} ${c.major} ${c.roleTitle} ${c.verifiedSkills.map((s) => s.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [candidates, roleFilter, stageFilter, minMatch, query])

  function openCandidate(cand) {
    setSelectedId(cand.id)
    setSearchParams({ candidate: cand.id })
  }

  function closeCandidate() {
    setSelectedId(null)
    setSearchParams({})
  }

  function handleStageChange(candId, nextStage) {
    const updated = updateCandidateStage(candId, nextStage, noteDraft)
    setCandidates(updated)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#131b2e]">Verified Candidate Pipeline</h1>
        <p className="mt-1 text-sm text-[#464555]">
          Filter applicants by verified skill coverage, inspect cryptographic &amp; GitHub proofs, and advance top matches.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="relative md:col-span-2">
            <Search size={16} className="pointer-events-none absolute left-3 top-3 text-[#777587]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by student name, university, or verified skill..."
              className="auth-input pl-9 text-xs"
            />
          </label>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
            className="auth-input text-xs font-semibold"
          >
            <option value="all">All Internship Roles</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            aria-label="Minimum skill match"
            className="auth-input text-xs font-semibold"
          >
            <option value={0}>Any Match Score</option>
            <option value={75}>75%+ Readiness</option>
            <option value={80}>80%+ High Match</option>
            <option value={90}>90%+ Exceptional Fit</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#777587]">
            <Filter size={13} /> Stage:
          </span>
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                stageFilter === stage
                  ? 'bg-[#4f46e5] text-white'
                  : 'bg-[#f2f3ff] text-[#464555] hover:bg-[#e2e7ff]'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No candidates match these filters"
          description="Try lowering the minimum match threshold or clearing your search query."
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((cand) => (
            <div
              key={cand.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm transition hover:border-[#c3c0ff] lg:flex-row lg:items-center"
            >
              <div className="flex items-start gap-4">
                <MatchRing value={cand.match} size={72} stroke={6} label="Match" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#131b2e]">{cand.name}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        cand.stage === 'Offer'
                          ? 'bg-[#ecfdf5] text-[#065f46]'
                          : cand.stage === 'Rejected'
                          ? 'bg-[#ffdad6] text-[#ba1a1a]'
                          : 'bg-[#e2e7ff] text-[#3323cc]'
                      }`}
                    >
                      {cand.stage}
                    </span>
                    <span className="text-xs text-[#777587]">· Applied {cand.appliedAt}</span>
                  </div>

                  <p className="text-xs text-[#464555]">
                    {cand.university} — {cand.major} (Class of {cand.graduationYear})
                  </p>
                  <p className="text-xs font-semibold text-[#3525cd]">Target Role: {cand.roleTitle}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cand.verifiedSkills.map((sk) => (
                      <SkillChip key={sk.name} name={`✓ ${sk.name}`} status="matched" />
                    ))}
                    {cand.missingSkills.map((ms) => (
                      <SkillChip key={ms} name={`Gap: ${ms}`} status="missing" />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#e2e8f0] pt-3 lg:border-t-0 lg:pt-0">
                <button
                  type="button"
                  onClick={() => openCandidate(cand)}
                  className="sp-btn-primary px-4 py-2 text-xs"
                >
                  Review Skill Evidence
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Evidence & Evaluation Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#131b2e]/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#e2e8f0] pb-4">
              <div className="flex items-center gap-4">
                <MatchRing value={selectedCandidate.match} size={76} stroke={7} />
                <div>
                  <h2 className="text-xl font-extrabold text-[#131b2e]">{selectedCandidate.name}</h2>
                  <p className="text-xs text-[#464555]">
                    {selectedCandidate.university} · {selectedCandidate.major} (&apos;{selectedCandidate.graduationYear.slice(-2)})
                  </p>
                  <a
                    href={`https://${selectedCandidate.githubHandle}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#3525cd] hover:underline"
                  >
                    <Github size={14} /> {selectedCandidate.githubHandle} <ExternalLink size={12} />
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCandidate}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#464555] hover:bg-[#f2f3ff]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#131b2e]">
                <span>Role Skill Readiness ({selectedCandidate.roleTitle})</span>
                <span>{selectedCandidate.match}% Verified</span>
              </div>
              <MatchBar value={selectedCandidate.match} className="mt-2" />
            </div>

            {/* Verified Evidence List */}
            <div className="mt-5">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#131b2e]">
                <ShieldCheck size={16} className="text-[#10b981]" />
                Verified Skill Evidence ({selectedCandidate.verifiedSkills.length})
              </h3>
              <div className="mt-2.5 space-y-2">
                {selectedCandidate.verifiedSkills.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-xl border border-[#a7f3d0] bg-[#ecfdf5]/60 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#131b2e]">{item.name}</p>
                      <p className="text-[11px] text-[#464555]">{item.source}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#065f46] shadow-2xs">
                      <CheckCircle2 size={12} /> {item.verifiedAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {selectedCandidate.missingSkills.length > 0 && (
              <div className="mt-4 rounded-xl border border-[#ffdad6] bg-[#ffdad6]/30 p-3">
                <p className="text-xs font-bold text-[#ba1a1a]">
                  Skill Gaps Identified: {selectedCandidate.missingSkills.join(', ')}
                </p>
                <p className="mt-0.5 text-[11px] text-[#464555]">
                  Candidate has an active SkillProof learning roadmap generated for this gap.
                </p>
              </div>
            )}

            {/* Recruiter Notes & Pipeline Decision */}
            <div className="mt-5 border-t border-[#e2e8f0] pt-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#131b2e]">Recruiter Evaluation Notes</span>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="auth-input text-xs"
                  placeholder="Add interview feedback or verification notes..."
                />
              </label>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#464555]">
                  Current Stage: <strong className="text-[#131b2e]">{selectedCandidate.stage}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Shortlisted', 'Interview', 'Offer', 'Rejected'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStageChange(selectedCandidate.id, st)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        selectedCandidate.stage === st
                          ? 'bg-[#4f46e5] text-white'
                          : st === 'Rejected'
                          ? 'border border-[#ffdad6] bg-white text-[#ba1a1a] hover:bg-[#ffdad6]/40'
                          : 'border border-[#e2e8f0] bg-white text-[#131b2e] hover:bg-[#f2f3ff]'
                      }`}
                    >
                      Move to {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}