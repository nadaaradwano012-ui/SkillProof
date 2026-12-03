import { useState } from 'react'
import { Building2, CheckCircle2, Globe, MapPin, ShieldCheck, Trash2, UserPlus } from 'lucide-react'
import {
  getCompanyJobs,
  getCompanyProfile,
  getTeamMembers,
  saveCompanyProfile,
  saveTeamMembers,
} from '../../recruiter/data/recruiterStore'

export default function CompanyAdminPage() {
  const [profile, setProfile] = useState(() => getCompanyProfile())
  const [team, setTeam] = useState(() => getTeamMembers())
  const [jobs] = useState(() => getCompanyJobs())
  const [savedNotice, setSavedNotice] = useState(false)
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Recruiter' })

  function handleSaveProfile(e) {
    e.preventDefault()
    saveCompanyProfile(profile)
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2500)
  }

  function handleInviteMember(e) {
    e.preventDefault()
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return
    const next = [
      ...team,
      {
        id: `tm-${Date.now()}`,
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        status: 'Active',
        activeRoles: 1,
      },
    ]
    saveTeamMembers(next)
    setTeam(next)
    setInviteForm({ name: '', email: '', role: 'Recruiter' })
  }

  function removeMember(id) {
    const next = team.filter((m) => m.id !== id)
    saveTeamMembers(next)
    setTeam(next)
  }

  const skillCounts = {}
  jobs.forEach((job) => {
    const list = job.requiredSkills?.map((s) => s.name) || job.skills || []
    list.forEach((sk) => {
      skillCounts[sk] = (skillCounts[sk] || 0) + 1
    })
  })
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#131b2e]">Company Admin &amp; Organization</h1>
          <p className="mt-1 text-sm text-[#464555]">
            Configure verified employer credentials, manage hiring team seats, and audit organization skill rubrics.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3 py-1.5 text-xs font-bold text-[#065f46]">
          <ShieldCheck size={15} />
          Verified Employer Account
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-[#4f46e5]" />
            <h2 className="text-lg font-bold text-[#131b2e]">Organization Profile</h2>
          </div>

          {savedNotice && (
            <div role="status" className="mt-3 flex items-center gap-2 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] px-3.5 py-2.5 text-xs font-bold text-[#065f46]">
              <CheckCircle2 size={15} /> Organization profile updated successfully.
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Company Legal Name</span>
              <input
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="auth-input text-xs"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Industry Sector</span>
              <input
                required
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                className="auth-input text-xs"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Official Website</span>
              <div className="relative">
                <Globe size={15} className="pointer-events-none absolute left-3 top-3 text-[#777587]" />
                <input
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  className="auth-input pl-9 text-xs"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Headquarters / Region</span>
              <div className="relative">
                <MapPin size={15} className="pointer-events-none absolute left-3 top-3 text-[#777587]" />
                <input
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="auth-input pl-9 text-xs"
                />
              </div>
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[#131b2e]">Employer Tagline</span>
              <input
                value={profile.tagline}
                onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                className="auth-input text-xs"
              />
            </label>

            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" className="sp-btn-primary px-5 py-2.5 text-xs">
                Save Organization Details
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#131b2e]">Top Requested Skills</h2>
          <p className="text-xs text-[#464555]">Across your active internship specifications</p>

          <div className="mt-4 space-y-3">
            {topSkills.map(([skill, count]) => (
              <div key={skill}>
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#131b2e]">{skill}</span>
                  <span className="text-[#3525cd]">{count} role(s)</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
                  <div
                    className="h-full rounded-full bg-[#4f46e5]"
                    style={{ width: `${Math.min(100, (count / Math.max(1, jobs.length)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2e8f0] pb-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#131b2e]">Hiring Team &amp; Role Permissions</h2>
            <p className="text-xs text-[#464555]">Invite recruiters and assign workspace access levels</p>
          </div>

          <form onSubmit={handleInviteMember} className="flex flex-wrap gap-2">
            <input
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              placeholder="Full name"
              className="auth-input w-40 text-xs"
            />
            <input
              required
              type="email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              placeholder="work@company.com"
              className="auth-input w-48 text-xs"
            />
            <select
              value={inviteForm.role}
              onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
              className="auth-input w-36 text-xs font-semibold"
            >
              <option value="Recruiter">Recruiter</option>
              <option value="Company Admin">Company Admin</option>
            </select>
            <button type="submit" className="sp-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
              <UserPlus size={14} /> Add Member
            </button>
          </form>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2e8f0] text-[11px] font-bold uppercase text-[#777587]">
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {team.map((member) => (
                <tr key={member.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#131b2e]">{member.name}</p>
                    <p className="text-[11px] text-[#777587]">{member.email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#e2e7ff] px-2.5 py-0.5 text-[11px] font-bold text-[#3323cc]">
                      {member.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-bold text-[#065f46]">
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {team.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMember(member.id)}
                        className="rounded-lg p-1.5 text-[#ba1a1a] hover:bg-[#ffdad6]/40"
                        aria-label={`Remove ${member.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}