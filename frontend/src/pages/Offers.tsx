
import { useMemo, useState } from 'react'

type OfferStatus = 'pending' | 'accepted' | 'rejected'
type StatusFilter = 'all' | OfferStatus

type AdminOffer = {
  id: number
  requestTitle: string
  requestType: string
  intervenant: string
  price: number
  delayHours: number
  status: OfferStatus
  date: string
  message: string
}

const demoOffers: AdminOffer[] = [
  {
    id: 1,
    requestTitle: 'Achat et livraison de médicaments',
    requestType: 'Santé',
    intervenant: 'Kossi Services',
    price: 5000,
    delayHours: 2,
    status: 'pending',
    date: '09/12/2026',
    message: 'Je peux effectuer les achats et livrer directement à domicile.',
  },
  {
    id: 2,
    requestTitle: 'Livraison de courses alimentaires',
    requestType: 'Courses',
    intervenant: 'Ama Livraison',
    price: 3500,
    delayHours: 1,
    status: 'accepted',
    date: '09/12/2026',
    message: 'Disponible rapidement pour réaliser cette livraison.',
  },
  {
    id: 3,
    requestTitle: 'Achat de fournitures scolaires',
    requestType: 'Achats',
    intervenant: 'Togo Express',
    price: 7000,
    delayHours: 4,
    status: 'pending',
    date: '08/12/2026',
    message: 'Je peux acheter les fournitures et les apporter à destination.',
  },
  {
    id: 4,
    requestTitle: 'Accompagnement pour une démarche',
    requestType: 'Assistance',
    intervenant: 'Eyram Assistance',
    price: 10000,
    delayHours: 24,
    status: 'rejected',
    date: '08/12/2026',
    message: 'Je propose un accompagnement personnalisé.',
  },
  {
    id: 5,
    requestTitle: 'Livraison de documents administratifs',
    requestType: 'Livraison',
    intervenant: 'Koffi Rapide',
    price: 2500,
    delayHours: 2,
    status: 'accepted',
    date: '07/12/2026',
    message: 'Je suis disponible pour récupérer et remettre les documents.',
  },
  {
    id: 6,
    requestTitle: "Achat d'un appareil électroménager",
    requestType: 'Achats',
    intervenant: 'Maison Services',
    price: 8500,
    delayHours: 6,
    status: 'pending',
    date: '07/12/2026',
    message: 'Je peux rechercher le produit et organiser sa livraison.',
  },
  {
    id: 7,
    requestTitle: 'Livraison de repas à domicile',
    requestType: 'Restauration',
    intervenant: 'Food Express',
    price: 2000,
    delayHours: 1,
    status: 'accepted',
    date: '06/12/2026',
    message: 'Livraison rapide dans la zone de Lomé.',
  },
]

const statusLabels: Record<OfferStatus, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  rejected: 'Refusée',
}

const statusStyles: Record<OfferStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
}

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('fr-FR').format(price)} FCFA`

export default function Offers() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const filteredOffers = useMemo(() => {
    const query = search.toLowerCase().trim()

    return demoOffers.filter((offer) => {
      const matchesSearch =
        offer.requestTitle.toLowerCase().includes(query) ||
        offer.intervenant.toLowerCase().includes(query) ||
        offer.requestType.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' || offer.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  const pendingCount = demoOffers.filter(
    (offer) => offer.status === 'pending',
  ).length

  const acceptedCount = demoOffers.filter(
    (offer) => offer.status === 'accepted',
  ).length

  const rejectedCount = demoOffers.filter(
    (offer) => offer.status === 'rejected',
  ).length

  const averagePrice =
    demoOffers.reduce((total, offer) => total + offer.price, 0) /
    demoOffers.length

  const stats = [
    {
      label: 'Total des offres',
      value: demoOffers.length,
      detail: 'Toutes les propositions',
      icon: '📋',
    },
    {
      label: 'En attente',
      value: pendingCount,
      detail: 'À suivre',
      icon: '⏳',
    },
    {
      label: 'Acceptées',
      value: acceptedCount,
      detail: 'Propositions retenues',
      icon: '✓',
    },
    {
      label: 'Prix moyen',
      value: formatPrice(Math.round(averagePrice)),
      detail: `${rejectedCount} offre(s) refusée(s)`,
      icon: '💰',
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
            Gestion des offres
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Suivez les propositions envoyées par les intervenants.
          </p>
        </div>

        <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
          Mode démonstration
        </span>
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
            <p className="mt-4 text-2xl font-extrabold text-[#14243A]">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Toutes les offres
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Recherchez et filtrez les propositions reçues.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              ⌕
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher une demande ou un intervenant..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#D6AD60] focus:ring-2 focus:ring-[#D6AD60]/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#D6AD60]"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="accepted">Acceptées</option>
            <option value="rejected">Refusées</option>
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-600">
            {filteredOffers.length} offre(s) affichée(s)
          </p>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Données fictives
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">Demande</th>
                <th className="px-4 py-4 font-bold">Intervenant</th>
                <th className="px-4 py-4 font-bold">Prix proposé</th>
                <th className="px-4 py-4 font-bold">Délai</th>
                <th className="px-4 py-4 font-bold">Date</th>
                <th className="px-4 py-4 font-bold">Statut</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredOffers.map((offer) => (
                <tr
                  key={offer.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="px-4 py-4">
                    <p className="max-w-64 text-sm font-bold text-[#14243A]">
                      {offer.requestTitle}
                    </p>
                    <span className="mt-1 inline-block text-xs text-slate-400">
                      {offer.requestType} · Offre #{offer.id}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4EAD5] text-sm font-bold text-[#14243A]">
                        {offer.intervenant.charAt(0)}
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {offer.intervenant}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm font-bold text-[#14243A]">
                    {formatPrice(offer.price)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600">
                    {offer.delayHours} h
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-500">
                    {offer.date}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[offer.status]}`}
                    >
                      {statusLabels[offer.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOffers.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-3xl">🔎</p>
              <p className="mt-3 font-bold text-[#14243A]">
                Aucune offre trouvée
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Modifiez votre recherche ou votre filtre.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <span className="text-xl">ℹ️</span>
          <div>
            <h3 className="font-bold text-amber-900">
              À propos des données affichées
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              Cette page utilise des exemples fictifs pour présenter le suivi
              des offres. Les informations ne proviennent pas encore de la
              base de données et aucune modification n'est envoyée au serveur.
              Une route permettant à l'administrateur de consulter toutes les
              offres devra être ajoutée côté backend.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
