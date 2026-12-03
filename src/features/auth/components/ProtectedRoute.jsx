import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, loading, isConfigured } = useAuth()
  const location = useLocation()
  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm font-semibold text-[#464555]">Restoring your session...</div>
  if (!isConfigured) return <Navigate to="/login" replace state={{ from: location }} />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
