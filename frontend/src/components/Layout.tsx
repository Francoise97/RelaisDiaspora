import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BackgroundCarousel from './BackgroundCarousel'
import { useOnlineStatus } from './useOnlineStatus'

const icon = (d: string) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)
const ICONS = {
  list: icon('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'),
  plus: icon('M12 5v14M5 12h14'),
  shield: icon('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z'),
  clock: icon('M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'),
  out: icon('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'),
}

// Barre de navigation en bas de l'écran, visible seulement sur téléphone (cachée dès md)
function BottomNav({ role, demandesActive, onSignOut }: { role: string; demandesActive: boolean; onSignOut: () => void }) {
  const item = 'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium'
  const tone = (active: boolean) => (active ? 'bg-brand-100 text-brand-700' : 'text-ink/70 hover:bg-brand-50')
  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-100 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md items-stretch gap-1 py-1.5">
        <NavLink to="/requests" end className={() => `${item} ${tone(demandesActive)}`}>{ICONS.list}<span>Demandes</span></NavLink>
        <NavLink to="/history" className={({ isActive }) => `${item} ${tone(isActive)}`}>{ICONS.clock}<span>Historique</span></NavLink>
        {role === 'client' && (
          <NavLink to="/requests/new" className={({ isActive }) => `${item} ${tone(isActive)}`}>{ICONS.plus}<span>Publier</span></NavLink>
        )}
        {(role === 'responsable' || role === 'administrateur') && (
          <NavLink to="/moderation" className={({ isActive }) => `${item} ${tone(isActive)}`}>{ICONS.shield}<span>Modération</span></NavLink>
        )}
        <button type="button" onClick={onSignOut} className={`${item} ${tone(false)}`}>{ICONS.out}<span>Déconnexion</span></button>
      </div>
    </nav>
  )
}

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
      <BackgroundCarousel variant={pathname === '/' ? 'home' : 'page'} />
      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-extrabold text-brand-700">Relais Diaspora</Link>
          <nav className={`${user ? 'hidden md:flex' : 'flex'} items-center gap-1`} aria-label="Navigation principale">
            {user ? (
              <>
                <NavLink to="/requests" className={`${base} ${demandesActive ? on : 'hover:bg-brand-50'}`}>Demandes</NavLink>
                <NavLink to="/history" className={link}>Historique</NavLink>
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
      <main
        className={
          pathname === '/'
            ? `mx-auto max-w-5xl px-4 py-8 ${user ? 'pb-28 md:pb-8' : ''}`
            : `mx-3 my-5 rounded-3xl border border-white/60 bg-white/75 p-5 shadow-lg backdrop-blur-md sm:p-8 md:mx-auto md:max-w-5xl ${user ? 'mb-28 md:mb-8' : ''}`
        }
      >
        <Outlet />
      </main>
      {user && <BottomNav role={user.role} demandesActive={demandesActive} onSignOut={signOut} />}
    </div>
  )
}
