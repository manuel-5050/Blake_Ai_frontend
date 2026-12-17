import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { USE_MOCK } from '@/lib/config'
import { useAuthStore } from '@/stores/auth'

export function RequireAuth() {
  const loggedIn = useAuthStore((s) => s.access !== null)
  const location = useLocation()
  if (USE_MOCK || loggedIn) return <Outlet />
  return <Navigate to="/login" replace state={{ from: location.pathname }} />
}
