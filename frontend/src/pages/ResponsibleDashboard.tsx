
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchAlerts, fetchPendingIntervenants } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'

export default function ResponsibleDashboard() {
  const { user, isDemo } = useAuth()

  const alerts = useQuery({
    queryKey: ['alerts'],
    queryFn: fetchAlerts,
    enabled: !isDemo,
    retry: false,
  })

  const pending = useQuery({
    queryKey: ['pending-intervenants'],
    queryFn: fetchPendingIntervenants,
    enabled: !isDemo,
    retry: false,
  })

  const openAlerts =
    alerts.data?.filter((alert) => alert.status === 'open').length

  const stats = [
    {
      label: 'Signalements ouverts',
      value: isDemo ? '2' : openAlerts ?? '—',
      description: 'Alertes nécessitant une décision',
      icon: '⚠️',
    },
    {
      label: 'Signalements traités',
      value: isDemo
        ? '4'
        : alerts.data?.filter((alert) => alert.status !== 'open').length ?? '—',
      description: 'Décisions déjà enregistrées',
      icon: '✓',
    },
    {
      label: 'Intervenants en attente',
      value: isDemo ? '3' : pending.data?.length ?? '—',
      description: 'Profils à vérifier et valider',
      icon: '👥',
    },
  ]

  const shortcuts = [
    {
      title: 'Modération et signalements',
      description: 'Consulter les alertes, traiter les dossiers et enregistrer les décisions.',
      icon: '⚖️',
      to: '/moderation',
      primary: true,
    },
    {
      title: 'Validation des intervenants',
      description: 'Vérifier les profils et autoriser les intervenants à proposer leurs services.',
      icon: '👤',
      to: '/moderation',
      primary: false,
    },
    {
      title: 'Historique des missions',
      description: 'Consulter les activités et les missions de la plateforme.',
      icon: '📋',
      to: '/history',
      primary: false,
    },
  ]

  return (
    <div className="space-y-7">
      {isDemo && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Mode démonstration : les indicateurs présentés sont fictifs. Les opérations réelles nécessitent une connexion au serveur.
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl bg-[#14243A] p-6 text-white shadow-lg sm:p-9">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6AD60]">
            RELAIS DIASPORA · ESPACE RESPONSABLE
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Bonjour {user?.name?.split(' ')[0] || 'Responsable'} !
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Veillez au bon fonctionnement de RelaisDiaspora, accompagnez
            les intervenants et assurez le suivi des signalements.
          </p>

          <Link
            to="/moderation"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6AD60] px-5 py-3 text-sm font-extrabold text-[#14243A] transition hover:-translate-y-0.5 hover:bg-[#E6BE75]"
          >
            Ouvrir la modération →
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-[#D6AD60]/10 blur-2xl" />
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Vue d'ensemble
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Indicateurs de suivi de la plateforme.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">
                  {stat.label}
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EAD5] text-lg">
                  {stat.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-[#14243A]">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        {!isDemo && (alerts.isError || pending.isError) && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Certains indicateurs sont indisponibles. Vérifiez la connexion au serveur et les routes de modération.
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#14243A]">
            Mes responsabilités
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Accédez rapidement aux outils de gestion.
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

      <section className="rounded-2xl border border-[#E9D8B7] bg-[#FBF7EE] p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤝</span>
          <div>
            <h3 className="font-extrabold text-[#14243A]">
              Ensemble, protégeons la confiance
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Votre rôle est essentiel pour garantir des échanges responsables,
              transparents et fiables entre la diaspora et les intervenants au Togo.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
