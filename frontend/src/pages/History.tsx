import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { fetchRequests } from '../api/endpoints'
import { Alert, Card } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { FILTER_LABELS, REQUEST_STATUS_LABELS, formatDate, requestHistory, type HistoryFilter } from '../lib/history'
import { TYPE_LABELS, type RequestType } from '../lib/types'

export default function History() {
  const { user } = useAuth()
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const { data, error, isLoading } = useQuery({ queryKey: ['requests', ''], queryFn: () => fetchRequests() })
  const items = data && user ? requestHistory(data, user, filter) : []

  return (
    <section>
      <h1 className="text-3xl font-extrabold">Historique</h1>
      <p className="mt-1 text-sm text-ink/70">
        {user?.role === 'client' ? 'Toutes vos demandes, de la plus récente à la plus ancienne.' : 'Les demandes de la plateforme, de la plus récente à la plus ancienne.'}
      </p>

      <div role="group" aria-label="Filtrer par statut" className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(FILTER_LABELS) as HistoryFilter[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${filter === f ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-100 bg-white hover:border-brand-500'}`}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>

      {error && <div className="mt-4"><Alert>{errorMessage(error)}</Alert></div>}
      {isLoading && <p role="status" className="mt-4">Chargement…</p>}
      {user?.role === 'intervenant' && (
        <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm">
          Vos missions passées apparaîtront ici dès que le backend fournira la liste des missions de l’intervenant.
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {items.map((r) => (
          <li key={r.id}>
            <Link to={`/requests/${r.id}`} className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600">
              <Card className="transition duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">{TYPE_LABELS[r.type as RequestType] ?? r.type}</span>
                  <span className="text-xs font-semibold">{REQUEST_STATUS_LABELS[r.status] ?? r.status}</span>
                </div>
                <h2 className="mt-2 text-lg font-bold">{r.title}</h2>
                <p className="mt-1 text-xs text-ink/60">{formatDate(r.created_at ?? null)}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      {data && !isLoading && items.length === 0 && <p className="mt-4 text-ink/60">Aucune demande dans cette catégorie.</p>}
    </section>
  )
}
