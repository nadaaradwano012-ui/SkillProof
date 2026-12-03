import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../features/auth/context/AuthContext'
import { getAvatarUrl, AVATAR_CHANGED_EVENT } from '../../lib/avatar'
import { clearActiveRole, getActiveRole } from '../../lib/roleMode'
import { getCompanyProfile } from '../../features/recruiter/data/recruiterStore'

const recruiterLinks = [
  { label: 'Recruiter Overview', to: '/recruiter/dashboard', Icon: LayoutDashboard },
  { label: 'Candidate Pipeline', to: '/recruiter/candidates', Icon: Users },
  { label: 'Internship Postings', to: '/recruiter/internships', Icon: FilePlus2 },
  { label: 'Company & Team', to: '/company/dashboard', Icon: Building2 },
]

export default function RecruiterLayout({ children }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [avatarUrl, setAvatarUrl] = useState(() => getAvatarUrl(user))

  const company = getCompanyProfile()

  useEffect(() => {
    setAvatarUrl(getAvatarUrl(user))
  }, [user])

  useEffect(() => {
    const refresh = () => setAvatarUrl(getAvatarUrl(user))
    window.addEventListener(AVATAR_CHANGED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(AVATAR_CHANGED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [user])

  const activeRole = getActiveRole(user)
  if (user && activeRole === 'student') {
    return <Navigate to="/" replace />
  }

  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Nadia Mansour'
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
      clearActiveRole()
      navigate('/login', { replace: true })
    } catch (error) {
      setSignOutError(error.message || 'Unable to sign out.')
    }
  }

  const homePath = activeRole === 'company_admin' ? '/company/dashboard' : '/recruiter/dashboard'

  const SidebarContent = () => (
    <>
      <div className="flex h-16 items-center gap-2 border-b border-[#e2e8f0] px-5">
        <Link to={homePath} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4f46e5] text-white shadow-md">
            <BriefcaseBusiness size={20} />
          </span>
          <div>
            <span className="block text-[17px] font-extrabold leading-none tracking-tight text-[#131b2e]">SkillProof</span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wider text-[#3525cd]">
              {activeRole === 'company_admin' ? 'Company Admin' : 'Recruiter Suite'}
            </span>
          </div>
        </Link>
      </div>

      <nav className="mt-5 flex-1 space-y-1 px-3" aria-label="Recruiter workspace">
        {recruiterLinks.map(({ label, to, Icon }) => {
          const LinkIcon = Icon
          return (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-xs font-semibold transition ${
                  isActive ? 'bg-[#4f46e5] text-white shadow-md' : 'text-[#464555] hover:bg-[#e2e7ff]'
                }`
              }
            >
              <LinkIcon size={18} className="shrink-0" />
              <span className="min-w-0 truncate">{label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mx-3 mb-5 rounded-2xl bg-[#f2f3ff] p-3.5">
        <div className="flex items-center gap-2 text-[#065f46]">
          <ShieldCheck size={16} className="shrink-0" />
          <p className="text-[11px] font-bold">Verified Employer</p>
        </div>
        <p className="mt-1.5 text-[11px] font-semibold text-[#131b2e]">{company.name}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#464555]">
          All candidate skill badges are backed by GitHub &amp; university course audits.
        </p>
      </div>

      <div className="border-t border-[#e2e8f0] px-3 py-3">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-left text-xs font-semibold text-[#131b2e] hover:bg-[#ffdad6] hover:text-[#ba1a1a]"
        >
          <LogOut size={16} className="shrink-0" />
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#131b2e]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-[#e2e8f0] bg-white lg:flex">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-[#131b2e]/30"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex justify-end p-2">
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-lg p-2 hover:bg-[#f2f3ff]">
                <X size={20} />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e2e8f0] bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[#464555] hover:bg-[#f2f3ff] lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden w-full max-w-[420px] sm:block">
              <Search size={18} className="pointer-events-none absolute left-3 top-2.5 shrink-0 text-[#777587]" />
              <Link
                to="/recruiter/candidates"
                className="flex h-9 w-full items-center rounded-lg border border-[#cbd5e1] bg-white pl-9 pr-3 text-xs text-[#94a3b8] hover:border-[#4f46e5]"
              >
                Search verified candidates, skills, or role IDs…
              </Link>
            </div>
          </div>

          <div className="relative ml-4 flex items-center gap-4">
            <button
              aria-label="Notifications"
              className="relative shrink-0 rounded-lg p-2 text-[#131b2e] hover:bg-[#f2f3ff]"
            >
              <Bell size={20} className="shrink-0" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
            </button>
            <span className="h-7 w-px bg-[#e2e8f0]" />
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 rounded-xl px-1 py-1 hover:bg-[#f2f3ff]"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Profile" className="h-8 w-8 shrink-0 rounded-full border-2 border-white object-cover shadow-sm" />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#dae2fd] text-[10px] font-extrabold text-[#3323cc] shadow-sm">
                  {initials}
                </span>
              )}
              <span className="hidden text-left sm:block">
                <span className="block max-w-36 truncate text-[11px] font-bold text-[#131b2e]">{fullName}</span>
                <span className="block text-[10px] text-[#464555]">
                  {company.name} · {activeRole === 'company_admin' ? 'Admin' : 'Recruiter'}
                </span>
              </span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-30 w-56 rounded-2xl border border-[#e2e8f0] bg-white p-2 shadow-xl">
                <p className="truncate px-3 py-2 text-[11px] text-[#777587]">{user?.email}</p>
                <Link
                  to="/company/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#131b2e] hover:bg-[#f2f3ff]"
                >
                  Company &amp; Team Settings
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]"
                >
                  <LogOut size={15} className="shrink-0" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        {signOutError && (
          <p role="alert" className="mx-4 mt-4 rounded-lg bg-[#ffdad6] p-3 text-sm text-[#ba1a1a] sm:mx-8">
            {signOutError}
          </p>
        )}

        <main className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  )
}