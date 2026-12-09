
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../lib/types'

type ProtectedRouteProps = {
  allowedRoles?: Role[]
}

const roleHome: Record<Role, string> = {
  client: '/requests',
  intervenant: '/requests',
  responsable: '/moderation',
  administrateur: '/admin',
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return <p role="status">Chargement...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome[user.role]} replace />
  }

  return <Outlet />
}
