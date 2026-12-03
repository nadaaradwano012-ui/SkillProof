import { useAuth } from '../features/auth/context/AuthContext'
import LandingPage from './LandingPage'
import StudentLayout from '../components/layout/StudentLayout'
import StudentDashboardPage from '../features/student/dashboard/pages/StudentDashboardPage'
import LoadingState from '../components/common/LoadingState'

/* Root route: landing for logged-out visitors, dashboard for signed-in students. */
export default function HomePage() {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#faf8ff]"><LoadingState label="Loading SkillProof..." /></div>
  if (!user) return <LandingPage />
  return <StudentLayout><StudentDashboardPage /></StudentLayout>
}
