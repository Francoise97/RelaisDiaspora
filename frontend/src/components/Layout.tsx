
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BackgroundCarousel from './BackgroundCarousel'
import { useOnlineStatus } from './useOnlineStatus'

const icon = (d: string) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-5 w-5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
)

const icons = {
  dashboard: icon('M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z'),
  requests: icon('M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'),
  missions: icon('M3 7h18v13H3zM3 7l2-4h14l2 4M9 12h6'),
  jobs: icon('M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2'),
  users: icon('M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6'),
  payments: icon('M3 5h18v14H3zM3 10h18M7 15h4'),
  reports: icon('M12 3v10M12 17h.01M5 21h14l-7-18z'),
  stats: icon('M3 3v18h18M8 16v-4M13 16V6M18 16v-7'),
  settings: icon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1z'),
  logout: icon('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'),
  bell: icon('M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4'),
}
const adminLinks: {
  label: string
  to: string
  icon: typeof icons.dashboard
  badge?: string
  soon?: boolean
}[] = [
  { label: 'Tableau de bord', to: '/admin', icon: icons.dashboard },
  { label: 'Demandes', to: '/requests', icon: icons.requests, badge: '6' },
  { label: 'Missions', to: '/history', icon: icons.missions },
  { label: "Offres d'emploi", to: '/admin/offres', icon: icons.jobs },
  { label: 'Utilisateurs', to: '/admin/utilisateurs', icon: icons.users },
  { label: 'Paiements', to: '/admin/paiements', icon: icons.payments },
  { label: 'Signalements', to: '/moderation', icon: icons.reports, badge: '2' },
  { label: 'Statistiques', to: '/admin/statistiques', icon: icons.stats },
  { label: 'Paramètres', to: '/admin/parametres', icon: icons.settings },
]
function AdminLayout({
  children,
  name,
  onSignOut,
}: {
  children: React.ReactNode
  name: string
  onSignOut: () => void
}) {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-[#14243A] md:flex">
      <aside className="flex w-full flex-col bg-[#14243A] text-white md:fixed md:inset-y-0 md:left-0 md:z-30 md:w-64">
        <Link
          to="/admin"
          className="flex items-center gap-3 border-b border-white/10 px-5 py-5 transition hover:bg-white/5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6AD60] text-2xl">
            🤝
          </span>
          <span>
            <span className="block text-lg font-extrabold leading-tight">Relais</span>
            <span className="block text-sm font-semibold text-[#D6AD60]">Diaspora</span>
          </span>
        </Link>

        <nav aria-label="Administration" className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-y-auto">
          {adminLinks.map((item) => {
            const active = pathname === item.to

            return item.soon ? (
              <span
                key={item.label}
                title="Cette rubrique sera bientôt disponible"
                className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/45 md:w-full"
              >
                {item.icon}
                <span>{item.label}</span>
                <span className="ml-auto hidden text-[10px] md:inline">Bientôt</span>
              </span>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                className={`group flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 hover:translate-x-1 hover:bg-white/10 md:w-full ${
                  active
                    ? 'bg-[#D6AD60] text-[#14243A] shadow-lg shadow-black/20 hover:bg-[#E6BE75]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-[#14243A] text-white' : 'bg-red-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {item.soon && (
                  <span className="ml-auto rounded bg-[#D6AD60] px-1.5 py-0.5 text-[9px] text-[#14243A]">
                    Nouveau
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="hidden p-4 md:block">
          <div className="rounded-2xl border border-[#D6AD60]/50 bg-white/5 p-4 text-center">
            <div className="text-3xl">🤝</div>
            <p className="mt-2 text-sm font-bold">Ensemble, connectons les opportunités !</p>
            <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#D6AD60]" />
          </div>
          <button
            onClick={onSignOut}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 transition hover:bg-red-500/15 hover:text-red-300"
          >
            {icons.logout}
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 md:ml-64">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B38A43]">
              Espace administration
            </p>
            <p className="text-sm font-bold text-[#14243A]">Gestion de la plateforme</p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl p-2 text-slate-500 transition hover:bg-[#F4EAD5] hover:text-[#14243A]"
            >
              {icons.bell}
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4EAD5] font-bold text-[#14243A]">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="max-w-40 truncate text-xs font-bold">{name}</p>
                <p className="text-[11px] text-slate-500">Administrateur</p>
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-76px)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

function BottomNav({
  role,
  demandesActive,
  onSignOut,
}: {
  role: string
  demandesActive: boolean
  onSignOut: () => void
}) {
  const item = 'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-2 text-xs font-medium transition'
  const tone = (active: boolean) =>
    active ? 'bg-brand-100 text-brand-700' : 'text-ink/70 hover:bg-brand-50'

  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-100 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-md items-stretch gap-1 py-1.5">
        <NavLink to="/requests" end className={() => `${item} ${tone(demandesActive)}`}>{icons.requests}<span>Demandes</span></NavLink>
        <NavLink to="/history" className={({ isActive }) => `${item} ${tone(isActive)}`}>{icons.missions}<span>Historique</span></NavLink>
        {role === 'client' && (
          <NavLink to="/requests/new" className={({ isActive }) => `${item} ${tone(isActive)}`}>{icons.jobs}<span>Publier</span></NavLink>
        )}
        {(role === 'responsable' || role === 'administrateur') && (
          <NavLink to="/moderation" className={({ isActive }) => `${item} ${tone(isActive)}`}>{icons.reports}<span>Modération</span></NavLink>
        )}
        <button type="button" onClick={onSignOut} className={`${item} ${tone(false)}`}>
          {icons.logout}<span>Déconnexion</span>
        </button>
      </div>
    </nav>
  )
}

export default function Layout() {
  const { user, signOut } = useAuth()
  const online = useOnlineStatus()
  const { pathname } = useLocation()
  const demandesActive = pathname.startsWith('/requests') && pathname !== '/requests/new'

  if (user?.role === 'administrateur' && pathname.startsWith('/admin')) {
    return (
      <AdminLayout name={user.name} onSignOut={signOut}>
        <Outlet />
      </AdminLayout>
    )
  }

  return (
    <div className="relative min-h-screen">
      <BackgroundCarousel variant={pathname === '/' ? 'home' : 'page'} />

      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-extrabold text-brand-700">
            Relais Diaspora
          </Link>

          <nav className={`${user ? 'hidden md:flex' : 'flex'} items-center gap-1`} aria-label="Navigation principale">
            {user ? (
              <>
                <NavLink to="/requests" className={`rounded-lg px-3 py-1.5 text-sm font-medium ${demandesActive ? 'bg-brand-100 text-brand-700' : 'hover:bg-brand-50'}`}>Demandes</NavLink>
                <NavLink to="/history" className={({ isActive }) => `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-brand-100 text-brand-700' : 'hover:bg-brand-50'}`}>Historique</NavLink>
                {user.role === 'client' && <NavLink to="/requests/new" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-brand-50">Publier</NavLink>}
                {(user.role === 'responsable' || user.role === 'administrateur') && <NavLink to="/moderation" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-brand-50">Modération</NavLink>}
                <button onClick={signOut} className="rounded-lg px-3 py-1.5 text-sm hover:bg-brand-50">Déconnexion</button>
              </>
            ) : (
              <NavLink to="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-brand-50">Connexion</NavLink>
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
            ? `relative z-10 mx-auto max-w-5xl px-4 py-8 ${user ? 'pb-28 md:pb-8' : ''}`
            : `relative z-10 mx-3 my-5 rounded-3xl border border-white/60 bg-white/75 p-5 shadow-lg backdrop-blur-md sm:p-8 md:mx-auto md:max-w-5xl ${user ? 'mb-28 md:mb-8' : ''}`
        }
      >
        <Outlet />
      </main>

      {user && <BottomNav role={user.role} demandesActive={demandesActive} onSignOut={signOut} />}
    </div>
  )
}

