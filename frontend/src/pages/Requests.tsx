import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchRequests } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { Alert, Card } from '../components/ui'
import { TYPE_LABELS, type RequestType } from '../lib/types'

export default function Requests() {
  const [type, setType] = useState('')
  const { data, error, isLoading } = useQuery({ queryKey: ['requests', type], queryFn: () => fetchRequests(type || undefined) })

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Demandes</h1>
        <label className="text-sm">Filtrer par type{' '}
          <select value={type} onChange={(e) => setType(e.target.value)} className="ml-2 rounded-xl border border-brand-100 bg-white px-3 py-2">
            <option value="">Tous</option>
            {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      {error && <Alert>{errorMessage(error)}</Alert>}
      {isLoading && <p role="status">Chargement…</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {data?.map((r) => (
          <Link key={r.id} to={`/requests/${r.id}`} className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600">
            <Card className="h-full transition duration-200 hover:-translate-y-1 hover:border-brand-500 hover:shadow-md">
              <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">{TYPE_LABELS[r.type as RequestType] ?? r.type}</span>
              <h2 className="mt-3 text-lg font-bold">{r.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-ink/70">{r.description}</p>
              <p className="mt-3 text-sm text-ink/60">{r.location}</p>
              {r.budget_cap != null && <p className="mt-1 font-semibold text-brand-700">{r.budget_cap.toLocaleString('fr-FR')} FCFA max</p>}
            </Card>
          </Link>
        ))}
      </div>
      {data && !data.length && <p className="text-ink/60">Aucune demande pour le moment.</p>}
    </section>
  )
}
