import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/lib/auth'

export function RequireAuth() {
  const { token, sesiHabis } = useAuth()
  const lokasi = useLocation()
  if (!token) return <Navigate to="/admin/login" replace state={{ dari: lokasi.pathname, sesiHabis }} />
  return <Outlet />
}
