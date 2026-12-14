import { useMutation, useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { fetchRequest, sendOffer } from '../api/endpoints'
import { Alert, Button, Card, Field } from '../components/ui'
import OffersPanel from '../components/OffersPanel'
import { useAuth } from '../context/AuthContext'
import { requestStatusLabel } from '../lib/requestStatus'
import { TYPE_LABELS } from '../lib/types'

export default function RequestDetail() {
  const { id = '' } = useParams()
  const { user } = useAuth()

  const { data: request, error, isLoading } = useQuery({
    queryKey: ['request', id],
    queryFn: () => fetchRequest(id),
  })

  const offer = useMutation({
    mutationFn: (payload: {
      price: number
      deadline: string
      message?: string
    }) => sendOffer(id, payload),
  })

  if (isLoading) return <p role="status">Chargement…</p>
  if (error || !request) return <Alert>{errorMessage(error)}</Alert>

  function submitOffer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const f = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>

    offer.mutate({
      price: Number(f.price),
      deadline: new Date(f.deadline).toISOString(),
      message: f.message?.trim() || undefined,
    })
  }

  return (
    <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
      <Card>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
          {TYPE_LABELS[request.type]}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold">{request.title}</h1>
        <p className="mt-3 whitespace-pre-line">{request.description}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-ink/60">Lieu</dt>
          <dd>{request.location ?? '—'}</dd>

          <dt className="text-ink/60">Budget max</dt>
          <dd>
            {request.budget_cap != null
              ? `${request.budget_cap.toLocaleString('fr-FR')} FCFA`
              : '—'}
          </dd>

          <dt className="text-ink/60">Statut</dt>
          <dd>{requestStatusLabel(request.status)}</dd>
        </dl>
      </Card>

      {user?.role === 'intervenant' && (
        <Card>
          <form onSubmit={submitOffer} className="space-y-3">
            <h2 className="text-lg font-bold">Faire une offre</h2>

            {user.status !== 'active' && (
              <Alert>
                Votre compte doit être validé avant de proposer une offre.
              </Alert>
            )}

            {offer.error && <Alert>{errorMessage(offer.error)}</Alert>}

            {offer.isSuccess && (
              <p role="status" className="text-sm font-semibold text-brand-700">
                Offre envoyée ✔
              </p>
            )}

            <Field label="Prix (FCFA)">
              <input name="price" type="number" min="100" required />
            </Field>

            <Field label="Date et heure de réalisation">
              <input
                name="deadline"
                type="datetime-local"
                required
              />
            </Field>

            <Field label="Message">
              <textarea name="message" maxLength={2000} rows={3} />
            </Field>

            <Button
              type="submit"
              disabled={offer.isPending || user.status !== 'active'}
              className="w-full"
            >
              {offer.isPending ? 'Envoi…' : 'Envoyer l’offre'}
            </Button>
          </form>
        </Card>
      )}

      {user?.id === request.client_id && (
        <div className="md:col-span-2">
          <OffersPanel requestId={id} />
        </div>
      )}
    </div>
  )
}
