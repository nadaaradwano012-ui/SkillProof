import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

/* Single centred card (Stitch sign-in / create-account): logo + tagline on top,
   then the form. No side panel. */
export default function AuthShell({ children, wide = false }) {
  return <main className="auth-background flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
    <div className={`w-full ${wide ? 'max-w-2xl' : 'max-w-[480px]'} rounded-xl border border-[#e2e8f0] bg-white p-8 shadow-xl sm:p-10`}>
      <Link to="/welcome" className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#4f46e5] text-white shadow-md"><GraduationCap size={24} /></span>
        <span className="text-2xl font-extrabold tracking-tight text-[#131b2e]">SkillProof</span>
      </Link>
      <p className="mt-2 text-sm text-[#464555]">Know your skills. Build your readiness.</p>
      <div className="mt-6">{children}</div>
    </div>
  </main>
}
