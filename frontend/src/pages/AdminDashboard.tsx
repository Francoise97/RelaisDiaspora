
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { errorMessage } from '../api/client'
import { fetchRequests } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import { TYPE_LABELS, type ServiceRequest } from '../lib/types'
import { Alert } from '../components/ui'

const stats = [
  {
    label: 'Utilisateurs inscrits',
    value: '1 248',
    evolution: '+12 %',
    icon: '👥',
    color: 'bg-[#173B62]',
  },
  {
    label: 'Demandes totales',
    value: '356',
    evolution: '+8 %',
    icon: '📋',
    color: 'bg-[#E8A817]',
  },
  {
    label: 'Missions en cours',
    value: '124',
    evolution: '+10 %',
    icon: '✓',
    color: 'bg-[#173B62]',
  },
  {
    label: 'Paiements traités',
    value: '8 720 000',
    evolution: '+15 %',
    icon: '💳',
    color: 'bg-[#E8A817]',
  },
]

const demoRequests: ServiceRequest[] = [
  {
    id: 1024,
    type: 'service',
    title: 'Kit scolaire pour mes enfants',
    description: 'Demande de fournitures scolaires.',
    budget_cap: null,
    location: 'Lome',
    deadline: null,
    status: 'en_attente',
    client_id: 1001,
    created_at: '2026-12-10T08:00:00',
  },
  {
    id: 1023,
    type: 'service',
    title: 'Medicaments pour ma mere',
    description: 'Aide pour acheter des medicaments.',
    budget_cap: null,
    location: 'Tokoin',
    deadline: null,
    status: 'en_attente',
    client_id: 1002,
    created_at: '2026-12-10T07:00:00',
  },
  {
    id: 1022,
    type: 'service',
    title: "Transport vers l'hopital",
    description: 'Besoin de transport.',
    budget_cap: null,
    location: 'Lome',
    deadline: null,
    status: 'en_attente',
    client_id: 1003,
    created_at: '2026-12-10T06:00:00',
  },
  {
    id: 1021,
    type: 'course',
    title: 'Alimentation pour ma famille',
    description: 'Achat de produits alimentaires.',
    budget_cap: null,
    location: 'Agoe',
    deadline: null,
    status: 'en_attente',
    client_id: 1004,
    created_at: '2026-12-10T05:00:00',
  },
]
const offres = [
  { title: 'Livreur moto – Quartier Bé', location: 'Lomé', salary: '50 000 - 80 000 FCFA', applications: 18 },
  { title: 'Livreur vélo – Tokoin', location: 'Lomé', salary: '40 000 - 60 000 FCFA', applications: 12 },
  { title: 'Coursier indépendant', location: 'Agoè', salary: 'Selon les missions', applications: 9 },
]

const chartDays = ['1/12', '5/12', '9/12', '13/12', '17/12', '21/12', '25/12', '29/12']

export default function AdminDashboard() {
  const { user, isDemo } = useAuth()
  const {
    data,
    error,
    isLoading,
  } = useQuery({
    queryKey: ['admin-recent-requests'],
    queryFn: () => fetchRequests(),
    enabled: !isDemo,
  })

  const demandes = useMemo(() => {
    const source = isDemo ? demoRequests : data ?? []

    return [...source]
      .sort((a, b) => {
        const dateA = a.created_at
          ? new Date(a.created_at).getTime()
          : 0

        const dateB = b.created_at
          ? new Date(b.created_at).getTime()
          : 0

        return dateB - dateA
      })
      .slice(0, 4)
  }, [isDemo, data])

  if (user?.role !== 'administrateur') {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        Cet espace est réservé aux administrateurs.
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5 pb-8">

      {/* En-tête et bienvenue */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#14243A] via-[#1D4165] to-[#416B86] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#EAC36F]">
            Espace administration
          </p>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            Bienvenue sur votre espace RelaisDiaspora !
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/80">
            Ensemble, construisons des ponts entre la diaspora et le Togo.
            Gérez vos demandes, vos missions et les opportunités.
          </p>

          {isDemo && (
            <span className="mt-5 inline-flex rounded-full bg-[#D6AD60] px-4 py-2 text-xs font-bold text-[#14243A]">
              Mode démonstration
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute -right-5 -top-12 text-[180px] opacity-10">
          🤝
        </div>
        <div className="pointer-events-none absolute -bottom-16 right-16 h-48 w-48 rounded-full border-[25px] border-white/10" />
        <div className="pointer-events-none absolute right-28 top-8 hidden text-6xl opacity-80 lg:block">
          🌍
        </div>
      </section>

      {/* Cartes statistiques */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className={`${stat.color} group rounded-2xl p-5 text-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white/85">
                {stat.label}
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                {stat.icon}
              </span>
            </div>

            <p className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {stat.value}
              {stat.label === 'Paiements traités' && (
                <span className="ml-1 text-xs">FCFA</span>
              )}
            </p>

            <p className="mt-2 text-xs font-semibold text-white/75">
              ↗ {stat.evolution} ce mois-ci
            </p>
          </article>
        ))}
      </section>

      {/* Graphique et offres */}
      <section className="grid gap-5 xl:grid-cols-5">

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD60] hover:shadow-lg xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-[#14243A]">
                Évolution des activités
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Suivi des 30 derniers jours
              </p>
            </div>

            <div className="flex gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#173B62]" />
                Demandes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E8A817]" />
                Missions
              </span>
            </div>
          </div>

          <div className="mt-5 overflow-hidden">
            <svg viewBox="0 0 620 230" className="h-auto w-full" role="img" aria-label="Graphique illustratif de l'évolution des demandes et missions">
              {[35, 75, 115, 155, 195].map((y) => (
                <line key={y} x1="45" y1={y} x2="600" y2={y} stroke="#E8EDF3" strokeWidth="1" />
              ))}

              {[0, 50, 100, 150].map((value, index) => (
                <text key={value} x="8" y={199 - index * 40} fill="#8491A3" fontSize="11">
                  {value}
                </text>
              ))}

              <polyline
                points="45,150 120,125 195,140 270,95 345,105 420,65 495,80 570,45 600,55"
                fill="none"
                stroke="#173B62"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <polyline
                points="45,180 120,165 195,170 270,145 345,155 420,120 495,135 570,105 600,115"
                fill="none"
                stroke="#E8A817"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {[45, 120, 195, 270, 345, 420, 495, 570, 600].map((x, i) => (
                <circle key={x} cx={x} cy={[150, 125, 140, 95, 105, 65, 80, 45, 55][i]} r="3.5" fill="#173B62" />
              ))}

              {chartDays.map((day, index) => (
                <text key={day} x={45 + index * 78} y="220" fill="#8491A3" fontSize="10" textAnchor="middle">
                  {day}
                </text>
              ))}
            </svg>
          </div>

          <p className="mt-2 text-center text-[10px] text-slate-400">
            Données fictives de démonstration
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD60] hover:shadow-lg xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-extrabold text-[#14243A]">
                Offres d'emploi pour livreurs
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Opportunités disponibles
              </p>
            </div>
            <span className="rounded-full bg-[#F4EAD5] px-3 py-1 text-[10px] font-bold text-[#9B702A]">
              3 offres
            </span>
          </div>

          <div className="mt-4 rounded-xl bg-[#FFF7E5] p-4 transition-all duration-300 hover:bg-[#FCECCB]">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F3D88F] text-2xl">
                🛵
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-extrabold text-[#14243A]">
                  Livreurs recherchés à Lomé
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Livraison de repas et colis dans la ville.
                </p>
              </div>
              <span className="rounded-lg bg-[#E8A817] px-3 py-2 text-xs font-bold text-white">
                Recrutement
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {offres.map((offre) => (
              <div
                key={offre.title}
                className="group flex flex-col gap-2 rounded-xl border border-slate-100 p-3 transition-all duration-200 hover:border-[#D6AD60] hover:bg-[#FFFCF5] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14243A]">
                    <span className="mr-2 text-emerald-500">●</span>
                    {offre.title}
                  </p>
                  <p className="mt-1 pl-4 text-[10px] text-slate-500">
                    {offre.location} · {offre.salary}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                  {offre.applications} candidatures
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Demandes et carte */}
      <section className="grid gap-5 xl:grid-cols-3">

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#D6AD60] hover:shadow-lg xl:col-span-1">
  <div className="flex items-center justify-between">
    <div>
      <h2 className="font-extrabold text-[#14243A]">
        Demandes recentes
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Dernieres demandes recues
      </p>
    </div>

    <Link
      to="/requests"
      className="text-xs font-bold text-blue-700 transition hover:text-[#B38A43]"
    >
      Voir tout →
    </Link>
  </div>

  {isDemo && (
    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
      Donnees fictives de demonstration.
    </p>
  )}

  <div className="mt-4 space-y-3">
    {isLoading && (
      <p className="text-sm text-slate-500">
        Chargement des demandes...
      </p>
    )}

    {error && !isDemo && (
      <Alert>
        Impossible de charger les demandes : {errorMessage(error)}
      </Alert>
    )}

    {!isLoading && !error && demandes.length === 0 && (
      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
        Aucune demande recente disponible.
      </p>
    )}

    {!isLoading && !error && demandes.map((demande) => (
      <Link
        key={demande.id}
        to={isDemo ? '/requests' : `/requests/${demande.id}`}
        className="block rounded-xl p-3 transition-all duration-200 hover:translate-x-1 hover:bg-slate-50"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 rounded-md bg-blue-100 px-2 py-1 text-[10px] font-bold text-blue-700">
            {TYPE_LABELS[demande.type]}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#14243A]">
              {demande.title}
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
              {demande.location || 'Lieu non precise'}
              {' · '}
              Client #{demande.client_id}
            </p>

            <p className="mt-1 text-[10px] font-medium text-slate-500">
              Statut : {demande.status.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      </Link>
    ))}
  </div>
</article>
{/* Carte schématique illustrative */}
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#D6AD60] hover:shadow-lg xl:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-extrabold text-[#14243A]">Carte des demandes</h2>
              <p className="mt-1 text-xs text-slate-500">Vue illustrative de Lomé</p>
            </div>
            <span className="text-xs font-bold text-blue-700">Lomé</span>
          </div>

          <div className="relative mt-4 h-64 overflow-hidden rounded-xl border border-slate-100 bg-[#E9F0E9]">
            <div className="absolute inset-0 opacity-70">
              <div className="absolute left-[-10%] top-[25%] h-5 w-[130%] rotate-12 rounded-full bg-white" />
              <div className="absolute left-[-10%] top-[65%] h-4 w-[130%] -rotate-12 rounded-full bg-white" />
              <div className="absolute left-[25%] top-[-20%] h-[140%] w-4 rotate-12 rounded-full bg-white" />
              <div className="absolute left-[65%] top-[-20%] h-[140%] w-5 -rotate-12 rounded-full bg-white" />
              <div className="absolute left-[5%] top-[45%] h-3 w-[90%] rotate-45 rounded-full bg-white" />
              <div className="absolute left-[5%] top-[10%] h-12 w-20 rounded-full bg-[#D3E5CE]" />
              <div className="absolute bottom-[8%] right-[5%] h-16 w-24 rounded-full bg-[#D3E5CE]" />
            </div>

            <span className="absolute left-[47%] top-[42%] rounded-full bg-red-500 p-2 text-xs text-white shadow-lg transition hover:scale-125">!</span>
            <span className="absolute left-[23%] top-[65%] rounded-full bg-blue-600 p-2 text-xs text-white shadow-lg transition hover:scale-125">+</span>
            <span className="absolute right-[25%] top-[24%] rounded-full bg-amber-500 p-2 text-xs text-white shadow-lg transition hover:scale-125">●</span>
            <span className="absolute right-[20%] bottom-[20%] rounded-full bg-emerald-600 p-2 text-xs text-white shadow-lg transition hover:scale-125">✓</span>

            <span className="absolute left-[39%] top-[55%] rounded-lg bg-white/90 px-3 py-1 text-sm font-extrabold text-[#14243A] shadow">
              Lomé
            </span>

            <div className="absolute bottom-3 right-3 rounded-lg bg-white/95 p-2 shadow">
              <p className="mb-1 text-[10px] font-bold text-[#14243A]">Légende</p>
              <p className="text-[9px] text-red-600">● Urgence</p>
              <p className="text-[9px] text-blue-600">● Santé</p>
              <p className="text-[9px] text-amber-600">● Aide</p>
              <p className="text-[9px] text-emerald-600">● Autre</p>
            </div>
          </div>

          <p className="mt-2 text-[10px] text-slate-400">
            Illustration fictive, non géolocalisée.
          </p>
        </article>

        {/* Actions rapides */}
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-[#D6AD60] hover:shadow-lg xl:col-span-1">
          <h2 className="font-extrabold text-[#14243A]">Actions rapides</h2>
          <p className="mt-1 text-xs text-slate-500">
            Accédez rapidement aux fonctionnalités
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              to="/requests"
              className="flex min-h-24 flex-col items-center justify-center rounded-xl bg-[#173B62] p-3 text-center text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#24547F] hover:shadow-lg"
            >
              <span className="text-2xl">✚</span>
              <span className="mt-2 text-xs font-bold">Voir les demandes</span>
            </Link>

            <Link
              to="/moderation"
              className="flex min-h-24 flex-col items-center justify-center rounded-xl bg-[#E8A817] p-3 text-center text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#D99A0C] hover:shadow-lg"
            >
              <span className="text-2xl">🛡️</span>
              <span className="mt-2 text-xs font-bold">Modération</span>
            </Link>

            <Link
              to="/history"
              className="flex min-h-24 flex-col items-center justify-center rounded-xl bg-[#173B62] p-3 text-center text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#24547F] hover:shadow-lg"
            >
              <span className="text-2xl">👥</span>
              <span className="mt-2 text-xs font-bold">Voir l'activité</span>
            </Link>

            <Link
              to="/admin/statistiques"
              className="flex min-h-24 flex-col items-center justify-center rounded-xl bg-[#E8A817] p-3 text-center text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#D99A0C] hover:shadow-lg"
            >
              <span className="text-2xl">📊</span>
              <span className="mt-2 text-xs font-bold">Statistiques</span>
            </Link>
          </div>
        </article>
      </section>

      <p className="text-center text-[10px] text-slate-400">
        RelaisDiaspora · Les statistiques, offres et demandes affichées sont des données fictives de démonstration.
      </p>
    </div>
  )
}
