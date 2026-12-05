import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useOnlineStatus } from './useOnlineStatus'

export default function Layout() {
  const { user, signOut } = useAuth()
  const online = useOnlineStatus()
  const { pathname } = useLocation()
  // « Demandes » reste allumé sur la liste et le détail, mais pas sur « Publier »
  const demandesActive = pathname.startsWith('/requests') && pathname !== '/requests/new'
  const base = 'rounded-lg px-3 py-1.5 text-sm font-medium'
  const on = 'bg-brand-100 text-brand-700'
  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-brand-100 text-brand-700' : 'hover:bg-brand-50'}`

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-extrabold text-brand-700">Relais Diaspora</Link>
          <nav className="flex items-center gap-1" aria-label="Navigation principale">
            {user ? (
              <>
                <NavLink to="/requests" className={`${base} ${demandesActive ? on : 'hover:bg-brand-50'}`}>Demandes</NavLink>
                {user.role === 'client' && <NavLink to="/requests/new" className={link}>Publier</NavLink>}
                {(user.role === 'responsable' || user.role === 'administrateur') && <NavLink to="/moderation" className={link}>Modération</NavLink>}
                <button onClick={signOut} className="rounded-lg px-3 py-1.5 text-sm hover:bg-brand-50">Déconnexion</button>
              </>
            ) : (
              <NavLink to="/login" className={link}>Connexion</NavLink>
            )}
          </nav>
        </div>
        {!online && (
          <p role="status" className="bg-amber-100 px-4 py-1 text-center text-sm text-amber-900">
            Vous êtes hors connexion : les données affichées peuvent ne pas être à jour.
          </p>
        )}
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8"><Outlet /></main>
    </div>
  )
}
