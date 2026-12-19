
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BackgroundCarousel from './BackgroundCarousel'
import { useOnlineStatus } from './useOnlineStatus'
import logo from '../assets/relais-diaspora-logo.png'

function GoogleIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string
  className?: string
}) {
  return (
    <span
      className={`material-symbols-rounded inline-flex shrink-0 items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}

const icons = {
  dashboard: 'dashboard',
  requests: 'assignment',
  missions: 'work_history',
  jobs: 'work',
  users: 'group',
  payments: 'payments',
  reports: 'report',
  stats: 'bar_chart',
  settings: 'settings',
  logout: 'logout',
  bell: 'notifications',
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
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Aller au contenu principal</a>
      <aside className="flex w-full flex-col bg-[#14243A] text-white md:fixed md:inset-y-0 md:left-0 md:z-30 md:w-64">
        <Link
          to="/admin"
          className="flex items-center gap-3 border-b border-white/10 px-5 py-5 transition hover:bg-white/5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6AD60] text-2xl">
            <GoogleIcon name="handshake" className="text-2xl" />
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
                <GoogleIcon name={item.icon} />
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
                <GoogleIcon name={item.icon} />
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
            <div className="text-3xl"><GoogleIcon name="handshake" className="text-2xl" /></div>
            <p className="mt-2 text-sm font-bold">Ensemble, connectons les opportunités !</p>
            <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#D6AD60]" />
          </div>
          <button
            onClick={onSignOut}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 transition hover:bg-red-500/15 hover:text-red-300"
          >
            <GoogleIcon name="logout" />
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
              <GoogleIcon name="notifications" />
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

        <main id="main-content" className="min-h-[calc(100vh-76px)] p-4 sm:p-6 lg:p-8">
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
        <NavLink to="/requests" end className={() => `${item} ${tone(demandesActive)}`}><GoogleIcon name="assignment" className="text-xl" /><span>Demandes</span></NavLink>
        <NavLink to="/history" className={({ isActive }) => `${item} ${tone(isActive)}`}><GoogleIcon name="work_history" className="text-xl" /><span>Historique</span></NavLink>
        {role === 'client' && (
          <NavLink to="/requests/new" className={({ isActive }) => `${item} ${tone(isActive)}`}><GoogleIcon name="work" className="text-xl" /><span>Publier</span></NavLink>
        )}
        {(role === 'responsable' || role === 'administrateur') && (
          <NavLink to="/moderation" className={({ isActive }) => `${item} ${tone(isActive)}`}><GoogleIcon name="report" className="text-xl" /><span>Modération</span></NavLink>
        )}
        <button type="button" onClick={onSignOut} className={`${item} ${tone(false)}`}>
          <GoogleIcon name="logout" /><span>Déconnexion</span>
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
            <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white">Aller au contenu principal</a>
      <BackgroundCarousel variant={pathname === '/' ? 'home' : 'page'} />

      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-brand-700">
            <img
              src={logo}
              alt="Logo Relais Diaspora"
              className="h-10 w-10 object-contain"
            />
            <span>Relais Diaspora</span>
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
        id="main-content"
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



