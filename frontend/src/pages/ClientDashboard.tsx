
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const demoActivities = [
  {
    id: 101,
    title: 'Achat de provisions au marché de Lomé',
    category: 'Courses',
    status: 'En attente',
    date: '09 décembre 2026',
    color: 'bg-amber-100 text-amber-800',
  },
  {
    id: 102,
    title: 'Visite et surveillance d’une maison',
    category: 'Maison',
    status: 'En cours',
    date: '08 décembre 2026',
    color: 'bg-blue-100 text-blue-800',
  },
  {
    id: 103,
    title: 'Réparation d’une installation électrique',
    category: 'Service',
    status: 'Terminée',
    date: '06 décembre 2026',
    color: 'bg-emerald-100 text-emerald-800',
  },
]

const shortcuts = [
  {
    title: 'Publier une demande',
    description: 'Expliquez ce dont vous avez besoin au Togo.',
    icon: '＋',
    to: '/requests/new',
    primary: true,
  },
  {
    title: 'Mes demandes',
    description: 'Consultez les demandes disponibles.',
    icon: '📋',
    to: '/requests',
    primary: false,
  },
  {
    title: 'Mon historique',
    description: 'Retrouvez le suivi de vos activités.',
    icon: '🕘',
    to: '/history',
    primary: false,
  },
]

export default function ClientDashboard() {
  const { user, isDemo } = useAuth()

  return (
    <div className="space-y-7">
      {isDemo && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Mode démonstration : les exemples présentés sont fictifs et ne viennent pas du serveur.
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl bg-[#14243A] p-6 text-white shadow-lg sm:p-9">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6AD60]">
            RELAIS DIASPORA · ESPACE CLIENT
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Bonjour {user?.name?.split(' ')[0] || 'Bienvenue'} !
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Retrouvez vos services, publiez vos besoins et gardez le lien avec
            vos proches au Togo. Nous vous accompagnons dans vos démarches à distance.
          </p>

          <Link
            to="/requests/new"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6AD60] px-5 py-3 text-sm font-extrabold text-[#14243A] transition hover:-translate-y-0.5 hover:bg-[#E6BE75]"
          >
            <span className="text-xl">＋</span>
            Publier une demande
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-[#D6AD60]/10 blur-2xl" />
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Mon espace personnel
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Accédez rapidement aux fonctionnalités de votre compte.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {shortcuts.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className={`group rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg ${
                item.primary
                  ? 'border-[#14243A] bg-[#14243A] text-white'
                  : 'border-slate-200 bg-white text-[#14243A]'
              }`}
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${
                  item.primary
                    ? 'bg-[#D6AD60] text-[#14243A]'
                    : 'bg-[#F4EAD5] text-[#14243A]'
                }`}
              >
                {item.icon}
              </span>

              <h3 className="mt-4 font-extrabold">{item.title}</h3>

              <p
                className={`mt-2 text-sm leading-6 ${
                  item.primary ? 'text-white/70' : 'text-slate-500'
                }`}
              >
                {item.description}
              </p>

              <p
                className={`mt-4 text-sm font-bold ${
                  item.primary ? 'text-[#D6AD60]' : 'text-[#14243A]'
                }`}
              >
                Accéder →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {isDemo ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#14243A]">
                Mes dernières activités
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Exemples fictifs de suivi des demandes.
              </p>
            </div>

            <Link
              to="/requests"
              className="text-sm font-bold text-[#9A7134] hover:underline"
            >
              Voir les demandes →
            </Link>
          </div>

          <div className="space-y-3">
            {demoActivities.map((activity) => (
              <article
                key={activity.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-semibold text-[#B38A43]">
                    {activity.category} · Demande #{activity.id}
                  </p>

                  <h3 className="mt-1 font-bold text-[#14243A]">
                    {activity.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {activity.date}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${activity.color}`}
                >
                  {activity.status}
                </span>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Suivi de mes demandes
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Le chargement des demandes personnelles, des offres reçues et des
            paiements sera raccordé aux données du compte connecté lorsque les
            routes backend correspondantes seront disponibles.
          </p>

          <Link
            to="/requests"
            className="mt-4 inline-flex rounded-xl bg-[#14243A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#203A59]"
          >
            Consulter les demandes
          </Link>
        </section>
      )}

      <section className="rounded-2xl border border-[#E9D8B7] bg-[#FBF7EE] p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤝</span>

          <div>
            <h3 className="font-extrabold text-[#14243A]">
              Votre confiance, notre priorité
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              RelaisDiaspora facilite vos échanges avec les intervenants
              présents au Togo afin de vous aider à réaliser vos projets à distance.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
