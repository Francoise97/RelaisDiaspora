
import { useMemo, useState } from 'react'
import {
  PAYMENT_LABELS,
  type Payment,
  type PaymentStatus,
} from '../lib/types'

type AdminPayment = Payment & {
  client: string
  intervenant: string
  date: string
}

type StatusFilter = 'all' | PaymentStatus

const demoPayments: AdminPayment[] = [
  {
    id: 801,
    reference: 'RD-PAY-2026-0801',
    mission_id: 241,
    amount: 12500,
    currency: 'XOF',
    status: 'sequestre',
    client: 'Ama Johnson',
    intervenant: 'Kossi Services',
    date: '09/12/2026',
  },
  {
    id: 802,
    reference: 'RD-PAY-2026-0802',
    mission_id: 242,
    amount: 8500,
    currency: 'XOF',
    status: 'attente_fonds',
    client: 'Paul Mensah',
    intervenant: 'Togo Express',
    date: '09/12/2026',
  },
  {
    id: 803,
    reference: 'RD-PAY-2026-0803',
    mission_id: 243,
    amount: 15000,
    currency: 'XOF',
    status: 'cloture',
    client: 'Sena Lawson',
    intervenant: 'Eyram Assistance',
    date: '08/12/2026',
  },
  {
    id: 804,
    reference: 'RD-PAY-2026-0804',
    mission_id: 244,
    amount: 6000,
    currency: 'XOF',
    status: 'initie',
    client: 'Koffi Afi',
    intervenant: 'Ama Livraison',
    date: '08/12/2026',
  },
  {
    id: 805,
    reference: 'RD-PAY-2026-0805',
    mission_id: 245,
    amount: 22000,
    currency: 'XOF',
    status: 'contestation',
    client: 'Mawuli Agbeko',
    intervenant: 'Togo Services',
    date: '07/12/2026',
  },
  {
    id: 806,
    reference: 'RD-PAY-2026-0806',
    mission_id: 246,
    amount: 4500,
    currency: 'XOF',
    status: 'versement_envoye',
    client: 'Akouvi Dossou',
    intervenant: 'Koffi Rapide',
    date: '07/12/2026',
  },
  {
    id: 807,
    reference: 'RD-PAY-2026-0807',
    mission_id: 247,
    amount: 9500,
    currency: 'XOF',
    status: 'attente_confirmation',
    client: 'Kodjo Mensah',
    intervenant: 'Food Express',
    date: '06/12/2026',
  },
  {
    id: 808,
    reference: 'RD-PAY-2026-0808',
    mission_id: 248,
    amount: 7000,
    currency: 'XOF',
    status: 'rembourse',
    client: 'Esi Amouzou',
    intervenant: 'Maison Services',
    date: '05/12/2026',
  },
  {
    id: 809,
    reference: 'RD-PAY-2026-0809',
    mission_id: 249,
    amount: 5500,
    currency: 'XOF',
    status: 'echec',
    client: 'Yao Adje',
    intervenant: 'Rapide Livraison',
    date: '04/12/2026',
  },
  {
    id: 810,
    reference: 'RD-PAY-2026-0810',
    mission_id: 250,
    amount: 18000,
    currency: 'XOF',
    status: 'litige',
    client: 'Merveille Tchalla',
    intervenant: 'Services Plus',
    date: '03/12/2026',
  },
]

const statusStyles: Record<PaymentStatus, string> = {
  initie: 'bg-slate-100 text-slate-700',
  attente_fonds: 'bg-amber-100 text-amber-800',
  sequestre: 'bg-blue-100 text-blue-800',
  versement_envoye: 'bg-violet-100 text-violet-800',
  attente_confirmation: 'bg-orange-100 text-orange-800',
  cloture: 'bg-emerald-100 text-emerald-800',
  echec: 'bg-red-100 text-red-700',
  contestation: 'bg-rose-100 text-rose-800',
  litige: 'bg-red-100 text-red-800',
  rembourse: 'bg-slate-200 text-slate-700',
}

const formatPrice = (amount: number) =>
  `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`

export default function Payments() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const filteredPayments = useMemo(() => {
    const query = search.toLowerCase().trim()

    return demoPayments.filter((payment) => {
      const matchesSearch =
        payment.reference.toLowerCase().includes(query) ||
        payment.client.toLowerCase().includes(query) ||
        payment.intervenant.toLowerCase().includes(query) ||
        String(payment.mission_id).includes(query)

      const matchesStatus =
        statusFilter === 'all' || payment.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [search, statusFilter])

  const securedPayments = demoPayments.filter(
    (payment) => payment.status === 'sequestre',
  )

  const closedPayments = demoPayments.filter(
    (payment) => payment.status === 'cloture',
  )

  const disputedPayments = demoPayments.filter(
    (payment) =>
      payment.status === 'contestation' || payment.status === 'litige',
  )

  const securedAmount = securedPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  )

  const closedAmount = closedPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  )

  const stats = [
    {
      label: 'Transactions suivies',
      value: demoPayments.length,
      detail: 'Tous les paiements',
      icon: '💳',
    },
    {
      label: 'Fonds sécurisés',
      value: formatPrice(securedAmount),
      detail: `${securedPayments.length} transaction(s)`,
      icon: '🔒',
    },
    {
      label: 'Paiements clôturés',
      value: formatPrice(closedAmount),
      detail: `${closedPayments.length} transaction(s)`,
      icon: '✓',
    },
    {
      label: 'Contestations et litiges',
      value: disputedPayments.length,
      detail: 'Dossiers à surveiller',
      icon: '⚠️',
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
            Gestion des paiements
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Suivez les transactions et contrôlez leur état.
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
            <p className="mt-4 text-xl font-extrabold text-[#14243A] sm:text-2xl">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Historique des transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consultez les paiements par référence, client ou statut.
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
              placeholder="Rechercher une référence, un client ou une mission..."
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
            {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-600">
            {filteredPayments.length} transaction(s) affichée(s)
          </p>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Données fictives
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-4 font-bold">Référence</th>
                <th className="px-4 py-4 font-bold">Mission</th>
                <th className="px-4 py-4 font-bold">Client</th>
                <th className="px-4 py-4 font-bold">Intervenant</th>
                <th className="px-4 py-4 font-bold">Montant</th>
                <th className="px-4 py-4 font-bold">Date</th>
                <th className="px-4 py-4 font-bold">Statut</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="px-4 py-4">
                    <p className="text-sm font-bold text-[#14243A]">
                      {payment.reference}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Paiement #{payment.id}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold text-slate-600">
                    #{payment.mission_id}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600">
                    {payment.client}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600">
                    {payment.intervenant}
                  </td>

                  <td className="px-4 py-4 text-sm font-extrabold text-[#14243A]">
                    {formatPrice(payment.amount)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-500">
                    {payment.date}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[payment.status]}`}
                    >
                      {PAYMENT_LABELS[payment.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredPayments.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-3xl">🔎</p>
              <p className="mt-3 font-bold text-[#14243A]">
                Aucune transaction trouvée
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
              Cette page présente des transactions fictives pour illustrer le
              suivi administratif. Elles ne proviennent pas encore de la base
              de données. Le backend permet déjà certaines opérations sur les
              paiements, mais une route permettant de récupérer toutes les
              transactions devra être ajoutée pour connecter ce tableau.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
