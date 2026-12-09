
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const demoMissions = [
  {
    id: 241,
    title: 'Livraison de provisions à domicile',
    client: 'Ama Johnson',
    location: 'Agoè, Lomé',
    status: 'En cours',
    color: 'bg-blue-100 text-blue-800',
  },
  {
    id: 242,
    title: 'Visite et surveillance d’une maison',
    client: 'Paul Mensah',
    location: 'Tokoin, Lomé',
    status: 'À démarrer',
    color: 'bg-amber-100 text-amber-800',
  },
  {
    id: 243,
    title: 'Livraison de documents',
    client: 'Sena Lawson',
    location: 'Bè, Lomé',
    status: 'Terminée',
    color: 'bg-emerald-100 text-emerald-800',
  },
]

const shortcuts = [
  {
    title: 'Demandes disponibles',
    description: 'Découvrez les besoins publiés et proposez vos services.',
    icon: '📋',
    to: '/requests',
    primary: true,
  },
  {
    title: 'Mes missions',
    description: 'Consultez les missions et suivez leur avancement.',
    icon: '🚚',
    to: '/history',
    primary: false,
  },
  {
    title: 'Mon historique',
    description: 'Retrouvez vos activités et prestations passées.',
    icon: '🕘',
    to: '/history',
    primary: false,
  },
]

export default function IntervenantDashboard() {
  const { user, isDemo } = useAuth()

  return (
    <div className="space-y-7">
      {isDemo && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Mode démonstration : les missions et chiffres présentés sont fictifs.
        </div>
      )}

      {user?.status !== 'active' && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          Votre compte doit être validé avant de pouvoir envoyer des offres.
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl bg-[#14243A] p-6 text-white shadow-lg sm:p-9">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6AD60]">
            RELAIS DIASPORA · ESPACE INTERVENANT
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Bienvenue {user?.name?.split(' ')[0] || 'Intervenant'} !
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Découvrez les opportunités, proposez vos services et développez
            votre activité grâce aux demandes de la diaspora.
          </p>

          <Link
            to="/requests"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6AD60] px-5 py-3 text-sm font-extrabold text-[#14243A] transition hover:-translate-y-0.5 hover:bg-[#E6BE75]"
          >
            <span className="text-xl">⌕</span>
            Découvrir les demandes
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-[#D6AD60]/10 blur-2xl" />
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Mon activité
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Retrouvez les fonctionnalités principales de votre espace.
          </p>
        </div>

        {isDemo ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EAD5] text-xl">
                📋
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-500">
                Demandes disponibles
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#14243A]">24</p>
              <p className="mt-1 text-xs text-slate-400">Exemple fictif</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EAD5] text-xl">
                📩
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-500">
                Offres envoyées
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#14243A]">8</p>
              <p className="mt-1 text-xs text-slate-400">Exemple fictif</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EAD5] text-xl">
                🚚
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-500">
                Missions en cours
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#14243A]">3</p>
              <p className="mt-1 text-xs text-slate-400">Exemple fictif</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="font-bold text-[#14243A]">
              Vos indicateurs d'activité
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Les demandes disponibles sont consultables dès maintenant.
              Les compteurs personnels seront connectés lorsque les routes
              backend pour vos offres et missions seront disponibles.
            </p>
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Accès rapide
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Retrouvez les outils nécessaires à votre activité.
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Missions récentes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isDemo
              ? 'Exemples fictifs de missions.'
              : 'Vos missions seront affichées ici lorsque les données personnelles seront disponibles.'}
          </p>
        </div>

        {isDemo ? (
          <div className="space-y-3">
            {demoMissions.map((mission) => (
              <article
                key={mission.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-semibold text-[#B38A43]">
                    Mission #{mission.id} · {mission.location}
                  </p>
                  <h3 className="mt-1 font-bold text-[#14243A]">
                    {mission.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Client : {mission.client}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${mission.color}`}
                >
                  {mission.status}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm text-slate-500">
              Vos missions personnelles apparaîtront ici après connexion des
              données du serveur.
            </p>
            <Link
              to="/history"
              className="mt-3 inline-flex text-sm font-bold text-[#9A7134] hover:underline"
            >
              Consulter mon historique →
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#E9D8B7] bg-[#FBF7EE] p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤝</span>
          <div>
            <h3 className="font-extrabold text-[#14243A]">
              Votre travail crée des opportunités
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              En réalisant les missions avec sérieux, vous contribuez à
              rapprocher les familles et les communautés de la diaspora.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
