import { useEffect, useState } from 'react'
import { BriefcaseBusiness, MapPin, PauseCircle, PlayCircle, Plus, Trash2, X } from 'lucide-react'
import { SkillChip } from '../../../components/common/skillproof-ui'
import {
  getCompanyJobs,
  getCompanyProfile,
  RECRUITER_UPDATED_EVENT,
  saveCompanyJobs,
} from '../data/recruiterStore'

const emptyForm = {
  title: '',
  reqId: '',
  location: 'Remote (Global)',
  mode: 'Remote',
  term: 'Summer 2026',
  pay: '$45 – $50 / hr',
  deadline: 'May 30, 2026',
  requiredSkillsText: 'React, TypeScript, Git, REST APIs',
  preferredSkillsText: 'Tailwind CSS, Testing',
  description: '',
}

export default function ManageInternshipsPage() {
  const [jobs, setJobs] = useState(() => getCompanyJobs())
  const [company] = useState(() => getCompanyProfile())
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    const sync = () => setJobs(getCompanyJobs())
    window.addEventListener(RECRUITER_UPDATED_EVENT, sync)
    return () => window.removeEventListener(RECRUITER_UPDATED_EVENT, sync)
  }, [])

  function handleCreateJob(e) {
    e.preventDefault()
    const reqSkills = form.requiredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const prefSkills = form.preferredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const newJob = {
      id: `${form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      company: company.name,
      shortCompany: company.name.split(' ')[0],
      title: form.title,
      match: 82,
      covered: `0 of ${reqSkills.length} Core Skills`,
      readiness: 'Open Rubric',
      location: form.location,
      locationDetail: form.location,
      mode: form.mode,
      term: form.term,
      deadline: form.deadline,
      deadlineShort: `Deadline: ${form.deadline}`,
      pay: form.pay,
      reqId: form.reqId || `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      posted: 'Posted just now',
      status: 'Active',
      skills: reqSkills,
      requiredSkills: reqSkills.map((name) => ({
        name,
        detail: `Verified practical proficiency and project evidence in ${name}.`,
        verified: false,
      })),
      preferredSkills: prefSkills,
      description:
        form.description ||
        `Join ${company.name} as a ${form.title} to build production features alongside senior engineers.`,
      responsibilities: [
        'Deliver clean, well-tested software features in an agile team.',
        'Participate in code reviews and architectural discussions.',
      ],
    }

    const updated = [newJob, ...jobs]
    saveCompanyJobs(updated)
    setJobs(updated)
    setForm(emptyForm)
    setModalOpen(false)
  }

  function toggleJobStatus(id) {
    const updated = jobs.map((j) =>
      j.id === id ? { ...j, status: j.status === 'Paused' ? 'Active' : 'Paused' } : j
    )
    saveCompanyJobs(updated)
    setJobs(updated)
  }

  function deleteJob(id) {
    const updated = jobs.filter((j) => j.id !== id)
    saveCompanyJobs(updated)
    setJobs(updated)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#131b2e]">Internship Skill Specifications</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Define verified skill rubrics for each internship role so SkillProof can score applicants automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs"
        >
          <Plus size={16} />
          Create Internship Role
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {jobs.map((job) => (
          <div key={job.id} className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#3525cd]">{job.reqId}</span>
                  <h2 className="mt-0.5 text-lg font-bold text-[#131b2e]">{job.title}</h2>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    job.status === 'Paused'
                      ? 'bg-[#f1f5f9] text-[#464555]'
                      : 'bg-[#ecfdf5] text-[#065f46]'
                  }`}
                >
                  {job.status || 'Active'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#464555]">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} /> {job.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BriefcaseBusiness size={13} /> {job.term}
                </span>
                <span className="font-semibold text-[#131b2e]">{job.pay}</span>
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#464555]">{job.description}</p>

              <div className="mt-4">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#777587]">Required Verified Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {(job.requiredSkills?.map((s) => s.name) || job.skills || []).map((skill) => (
                    <SkillChip key={skill} name={skill} status="matched" />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#e2e8f0] pt-3">
              <span className="text-xs text-[#777587]">{job.deadlineShort || job.deadline}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleJobStatus(job.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e2e8f0] px-2.5 py-1.5 text-xs font-semibold text-[#131b2e] hover:bg-[#f2f3ff]"
                >
                  {job.status === 'Paused' ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                  {job.status === 'Paused' ? 'Publish' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteJob(job.id)}
                  aria-label="Delete role"
                  className="rounded-lg border border-[#ffdad6] p-1.5 text-[#ba1a1a] hover:bg-[#ffdad6]/40"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Internship Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#131b2e]/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
              <h2 className="text-lg font-extrabold text-[#131b2e]">Publish New Internship Role</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 hover:bg-[#f2f3ff]">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Role Title</span>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. AI & Data Engineering Intern"
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Requisition ID</span>
                  <input
                    value={form.reqId}
                    onChange={(e) => setForm({ ...form, reqId: e.target.value })}
                    placeholder="e.g. VER-26-AI04"
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Work Mode</span>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="auth-input text-xs"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Location</span>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Compensation</span>
                  <input
                    required
                    value={form.pay}
                    onChange={(e) => setForm({ ...form, pay: e.target.value })}
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">
                    Required Verified Skills (comma-separated)
                  </span>
                  <input
                    required
                    value={form.requiredSkillsText}
                    onChange={(e) => setForm({ ...form, requiredSkillsText: e.target.value })}
                    placeholder="Python, SQL, PySpark, Git"
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">
                    Preferred Skills (comma-separated)
                  </span>
                  <input
                    value={form.preferredSkillsText}
                    onChange={(e) => setForm({ ...form, preferredSkillsText: e.target.value })}
                    className="auth-input text-xs"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Role Description</span>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe the internship project, mentorship, and impact..."
                    className="auth-input text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="sp-btn-secondary px-4 py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" className="sp-btn-primary px-4 py-2 text-xs">
                  Publish Internship
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}