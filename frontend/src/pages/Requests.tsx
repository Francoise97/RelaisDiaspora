
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchRequests } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { Alert } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import {
  TYPE_LABELS,
  type RequestType,
  type ServiceRequest,
} from '../lib/types'

const demoRequests: ServiceRequest[] = [
  {
    id: 101,
    type: 'course',
    title: 'Achat de provisions au marché de Lomé',
    description: 'Acheter du riz, de l’huile, des tomates et des produits alimentaires pour la famille.',
    budget_cap: 45000,
    location: 'Grand marché de Lomé',
    deadline: '2026-12-15',
    status: 'ouverte',
    client_id: 999,
    created_at: '2026-12-07',
  },
  {
    id: 102,
    type: 'maison',
    title: 'Visite et surveillance d’une maison',
    description: 'Vérifier l’état de la maison, les portes, les fenêtres et envoyer des photos.',
    budget_cap: 25000,
    location: 'Agoè, Lomé',
    deadline: '2026-12-12',
    status: 'en_cours',
    client_id: 999,
    created_at: '2026-12-06',
  },
  {
    id: 103,
    type: 'service',
    title: 'Réparation d’une installation électrique',
    description: 'Faire vérifier une installation électrique et remplacer les éléments défectueux.',
    budget_cap: 35000,
    location: 'Tokoin, Lomé',
    deadline: '2026-12-18',
    status: 'ouverte',
    client_id: 999,
    created_at: '2026-12-05',
  },
  {
    id: 104,
    type: 'construction',
    title: 'Suivi des travaux de construction',
    description: 'Visiter un chantier, vérifier l’avancement des travaux et transmettre un compte rendu illustré.',
    budget_cap: 100000,
    location: 'Adidogomé, Lomé',
    deadline: '2026-12-20',
    status: 'attribuee',
    client_id: 999,
    created_at: '2026-12-04',
  },
  {
    id: 105,
    type: 'course',
    title: 'Livraison de médicaments à domicile',
    description: 'Récupérer une commande à la pharmacie et la livrer à une adresse indiquée.',
    budget_cap: 15000,
    location: 'Bè, Lomé',
    deadline: '2026-12-10',
    status: 'ouverte',
    client_id: 999,
    created_at: '2026-12-03',
  },
  {
    id: 106,
    type: 'service',
    title: 'Démarches administratives',
    description: 'Effectuer une démarche administrative et transmettre les informations nécessaires.',
    budget_cap: null,
    location: 'Centre-ville, Lomé',
    deadline: null,
    status: 'terminee',
    client_id: 999,
    created_at: '2026-12-02',
  },
]

const formatMoney = (amount: number) =>
  `${amount.toLocaleString('fr-FR')} FCFA`

const formatDate = (date: string | null | undefined) => {
  if (!date) return 'Non précisé'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Non précisé'

  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const statusLabel = (status: string) => {
  const labels: Record<string, string> = {
    ouverte: 'Ouverte',
    en_attente: 'En attente',
    attribuee: 'Attribuée',
    en_cours: 'En cours',
    terminee: 'Terminée',
    annulee: 'Annulée',
  }

  return labels[status.toLowerCase()] ?? status.replaceAll('_', ' ')
}

export default function Requests() {
  const { user, isDemo } = useAuth()
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')

  const { data, error, isLoading } = useQuery({
    queryKey: ['requests', type],
    queryFn: () => fetchRequests(type || undefined),
    enabled: !isDemo,
  })

  const requests = useMemo(
    () => {
      const source = isDemo ? demoRequests : data ?? []

      return source.filter((request) => !type || request.type === type)
    },
    [isDemo, data, type],
  )

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase()

    return requests.filter((request) =>
      !term ||
      request.title.toLowerCase().includes(term) ||
      request.description.toLowerCase().includes(term) ||
      (request.location ?? '').toLowerCase().includes(term),
    )
  }, [requests, search])

  const total = requests.length
  const withBudget = requests.filter((r) => r.budget_cap != null).length
  const typesCount = new Set(requests.map((r) => r.type)).size

  return (
    <section className="space-y-7">
      {isDemo && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          Mode démonstration : ces demandes sont fictives et ne viennent pas du serveur.
        </div>
      )}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            RELAIS DIASPORA · ESPACE MISSIONS
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#14243A] sm:text-4xl">
            Gestion des demandes
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Retrouvez, recherchez et consultez les demandes de missions en un seul endroit.
          </p>
        </div>

        {user?.role === 'client' && !isDemo && (
          <Link
            to="/requests/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#203a59]"
          >
            <span className="text-lg">+</span>
            Nouvelle demande
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Demandes affichées</p>
          <p className="mt-2 text-3xl font-extrabold text-[#14243A]">
            {isLoading ? '—' : total}
          </p>
          <p className="mt-1 text-xs text-slate-500">Selon le filtre sélectionné</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Types de missions</p>
          <p className="mt-2 text-3xl font-extrabold text-[#14243A]">
            {isLoading ? '—' : typesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Catégories présentes</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Avec budget défini</p>
          <p className="mt-2 text-3xl font-extrabold text-[#14243A]">
            {isLoading ? '—' : withBudget}
          </p>
          <p className="mt-1 text-xs text-slate-500">Budget maximum renseigné</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_230px]">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#14243A]">
              Rechercher une demande
            </span>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F8F7F3] px-4">
              <span className="text-lg text-slate-400">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Titre, description ou lieu..."
                className="w-full bg-transparent py-3 text-sm outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#14243A]">
              Catégorie
            </span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8F7F3] px-3 py-3 text-sm"
            >
              <option value="">Toutes les catégories</option>
              {Object.entries(TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

     {!isDemo && error && <Alert>{errorMessage(error)}</Alert>}

      {isLoading && (
        <div role="status" className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          Chargement des demandes...
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div>
            <h2 className="text-xl font-bold text-[#14243A]">Toutes les demandes</h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredRequests.length} résultat(s)
            </p>
          </div>

          {filteredRequests.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredRequests.map((request) => {
                const content = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-full bg-[#F4EAD5] px-3 py-1.5 text-xs font-bold text-[#79551E]">
                        {TYPE_LABELS[request.type as RequestType] ?? request.type}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {statusLabel(request.status)}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#14243A]">
                      {request.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                      {request.description}
                    </p>

                    <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-medium text-slate-400">Localisation</p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {request.location || 'Non précisée'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-400">Budget maximum</p>
                        <p className="mt-1 text-sm font-bold text-[#14243A]">
                          {request.budget_cap != null
                            ? formatMoney(request.budget_cap)
                            : 'Non précisé'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-400">Délai souhaité</p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {formatDate(request.deadline)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-slate-400">Publication</p>
                        <p className="mt-1 text-sm font-semibold text-slate-700">
                          {formatDate(request.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs font-semibold text-slate-500">
                        Demande n° {request.id}
                      </span>
                      <span className="text-sm font-bold text-[#14243A]">
                        {isDemo ? 'Exemple de demande' : 'Consulter →'}
                      </span>
                    </div>
                  </>
                )

                return isDemo ? (
                  <article
                    key={request.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    {content}
                  </article>
                ) : (
                  <Link
                    key={request.id}
                    to={`/requests/${request.id}`}
                    className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg"
                  >
                    {content}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <p className="text-lg font-bold text-[#14243A]">
                Aucune demande trouvée
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Modifiez votre recherche ou choisissez une autre catégorie.
              </p>
              <button
                type="button"
                onClick={() => { setSearch(''); setType('') }}
                className="mt-5 rounded-xl bg-[#14243A] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
