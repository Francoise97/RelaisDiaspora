
import { useState } from 'react'

type Period = '7 jours' | '30 jours' | '12 mois'

type ChartEntry = {
  label: string
  requests: number
  missions: number
}

type PeriodData = {
  users: number
  requests: number
  missions: number
  revenue: number
  chart: ChartEntry[]
}

const periodData: Record<Period, PeriodData> = {
  '7 jours': {
    users: 1248,
    requests: 48,
    missions: 31,
    revenue: 485000,
    chart: [
      { label: 'Lun', requests: 8, missions: 5 },
      { label: 'Mar', requests: 12, missions: 7 },
      { label: 'Mer', requests: 6, missions: 4 },
      { label: 'Jeu', requests: 10, missions: 6 },
      { label: 'Ven', requests: 15, missions: 9 },
      { label: 'Sam', requests: 9, missions: 6 },
      { label: 'Dim', requests: 5, missions: 3 },
    ],
  },
  '30 jours': {
    users: 1248,
    requests: 186,
    missions: 124,
    revenue: 2180000,
    chart: [
      { label: 'Semaine 1', requests: 28, missions: 18 },
      { label: 'Semaine 2', requests: 35, missions: 23 },
      { label: 'Semaine 3', requests: 42, missions: 28 },
      { label: 'Semaine 4', requests: 51, missions: 34 },
      { label: 'Semaine 5', requests: 30, missions: 21 },
    ],
  },
  '12 mois': {
    users: 1248,
    requests: 356,
    missions: 124,
    revenue: 8720000,
    chart: [
      { label: 'Jan', requests: 18, missions: 10 },
      { label: 'Fév', requests: 22, missions: 14 },
      { label: 'Mar', requests: 25, missions: 16 },
      { label: 'Avr', requests: 20, missions: 13 },
      { label: 'Mai', requests: 30, missions: 19 },
      { label: 'Juin', requests: 27, missions: 17 },
      { label: 'Juil', requests: 35, missions: 23 },
      { label: 'Août', requests: 32, missions: 20 },
      { label: 'Sep', requests: 40, missions: 25 },
      { label: 'Oct', requests: 36, missions: 24 },
      { label: 'Nov', requests: 42, missions: 28 },
      { label: 'Déc', requests: 29, missions: 19 },
    ],
  },
}

const requestCategories = [
  { label: 'Courses', count: 142, percent: 40 },
  { label: 'Services', count: 107, percent: 30 },
  { label: 'Maison vide', count: 71, percent: 20 },
  { label: 'Construction', count: 36, percent: 10 },
]

const missionStatuses = [
  { label: 'Terminées', count: 72, percent: 58, color: 'bg-emerald-500' },
  { label: 'En cours', count: 38, percent: 31, color: 'bg-blue-500' },
  { label: 'Annulées', count: 14, percent: 11, color: 'bg-red-400' },
]

const formatNumber = (value: number) =>
  new Intl.NumberFormat('fr-FR').format(value)

const formatPrice = (value: number) =>
  `${formatNumber(value)} FCFA`

export default function Statistics() {
  const [period, setPeriod] = useState<Period>('12 mois')

  const data = periodData[period]
  const maxRequests = Math.max(...data.chart.map((item) => item.requests))

  const stats = [
    {
      label: 'Utilisateurs inscrits',
      value: formatNumber(data.users),
      description: 'Comptes enregistrés',
      icon: '👥',
      trend: '+12%',
    },
    {
      label: 'Demandes reçues',
      value: formatNumber(data.requests),
      description: `Sur les ${period.toLowerCase()}`,
      icon: '📋',
      trend: '+8%',
    },
    {
      label: 'Missions réalisées',
      value: formatNumber(data.missions),
      description: 'Missions suivies',
      icon: '🚚',
      trend: '+10%',
    },
    {
      label: 'Volume des paiements',
      value: formatPrice(data.revenue),
      description: 'Montant indicatif',
      icon: '💰',
      trend: '+15%',
    },
  ]

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B38A43]">
            Administration
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#14243A] sm:text-3xl">
            Statistiques et analyses
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Visualisez les performances globales de RelaisDiaspora.
          </p>
        </div>

        <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
          Mode démonstration
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div>
          <p className="font-bold text-[#14243A]">Période d'analyse</p>
          <p className="mt-1 text-xs text-slate-500">
            Choisissez la période à afficher.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['7 jours', '30 jours', '12 mois'] as Period[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                period === item
                  ? 'bg-[#14243A] text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-[#F4EAD5] hover:text-[#14243A]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

            <p className="mt-4 text-xl font-extrabold text-[#14243A] sm:text-2xl">
              {stat.value}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400">{stat.description}</p>
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#14243A]">
                Activité de la plateforme
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Évolution des demandes et des missions.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-[#14243A]" />
                Demandes
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-[#D6AD60]" />
                Missions
              </span>
            </div>
          </div>

          <div className="mt-7 flex h-64 items-end justify-between gap-2 border-b border-slate-100 pb-2">
            {data.chart.map((item) => (
              <div
                key={item.label}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex h-[88%] w-full items-end justify-center gap-1">
                  <div
                    title={`${item.requests} demandes`}
                    className="w-3/5 max-w-7 rounded-t-md bg-[#14243A] transition-all duration-300"
                    style={{
                      height: `${Math.max(5, (item.requests / maxRequests) * 100)}%`,
                    }}
                  />
                  <div
                    title={`${item.missions} missions`}
                    className="w-3/5 max-w-7 rounded-t-md bg-[#D6AD60] transition-all duration-300"
                    style={{
                      height: `${Math.max(5, (item.missions / maxRequests) * 100)}%`,
                    }}
                  />
                </div>
                <span className="max-w-full truncate text-[10px] font-medium text-slate-500 sm:text-xs">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Les barres représentent les volumes indicatifs pour la période sélectionnée.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Types de demandes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Répartition des demandes enregistrées.
          </p>

          <div className="mt-7 space-y-6">
            {requestCategories.map((category, index) => (
              <div key={category.label}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-700">
                    {category.label}
                  </span>
                  <span className="text-sm font-bold text-[#14243A]">
                    {category.count}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      index === 0
                        ? 'bg-[#14243A]'
                        : index === 1
                          ? 'bg-[#D6AD60]'
                          : index === 2
                            ? 'bg-blue-400'
                            : 'bg-emerald-400'
                    }`}
                    style={{ width: `${category.percent}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-xs text-slate-400">
                  {category.percent} %
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            État des missions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Répartition illustrative des différentes missions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {missionStatuses.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-600">
                  {item.label}
                </span>
                <span className="text-xl font-extrabold text-[#14243A]">
                  {item.count}
                </span>
              </div>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {item.percent} % des missions
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <span className="text-xl">ℹ️</span>
          <div>
            <h3 className="font-bold text-amber-900">
              À propos de ces statistiques
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              Les chiffres et graphiques présentés sont fictifs et servent
              uniquement à illustrer l'interface. Ils ne représentent pas
              encore les données réelles de RelaisDiaspora. Une future
              connexion à une API de statistiques sera nécessaire pour
              afficher les données réelles de la plateforme.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
