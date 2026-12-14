import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { acceptOffer, fetchOffers } from '../api/endpoints'
import { Alert, Button, Card } from './ui'

export default function OffersPanel({ requestId }: { requestId: string }) {
  const navigate = useNavigate()

  const offers = useQuery({
    queryKey: ['offers', requestId],
    queryFn: () => fetchOffers(requestId),
    retry: false,
  })

  const accept = useMutation({
    mutationFn: acceptOffer,
    onSuccess: (result) => {
      navigate(`/missions/${result.mission_id}`)
    },
  })

  return (
    <section className="mt-8">
      <h2 className="text-xl font-extrabold">Offres reçues</h2>

      {offers.isLoading && (
        <p role="status" className="mt-2 text-sm">
          Chargement…
        </p>
      )}

      {offers.error && (
        <div className="mt-3">
          <Alert>
            Impossible de charger les offres : {errorMessage(offers.error)}
          </Alert>
        </div>
      )}

      {accept.error && (
        <div className="mt-3">
          <Alert>{errorMessage(accept.error)}</Alert>
        </div>
      )}

      <div className="mt-3 space-y-3">
        {offers.data?.map((offer) => {
          const deadline = offer.deadline
            ? new Date(offer.deadline)
            : null

          const formattedDeadline =
            deadline && !Number.isNaN(deadline.getTime())
              ? deadline.toLocaleString('fr-FR')
              : 'Non précisé'

          const statusLabel =
            offer.status === 'accepted'
              ? 'Choisie'
              : offer.status === 'rejected'
                ? 'Refusée'
                : 'En attente'

          return (
            <Card key={offer.id}>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {offer.intervenant?.pseudonym ??
                    `Intervenant #${offer.intervenant_id}`}
                </span>

                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                  {statusLabel}
                </span>
              </div>

              <p className="mt-2 text-2xl font-extrabold">
                {offer.price.toLocaleString('fr-FR')} FCFA
              </p>

              <p className="text-sm text-ink/60">
                Réalisation prévue : {formattedDeadline}
              </p>

              {offer.message && (
                <p className="mt-2 text-sm">{offer.message}</p>
              )}

              {offer.status === 'proposed' && (
                <Button
                  className="mt-3 w-full"
                  disabled={accept.isPending}
                  onClick={() => accept.mutate(offer.id)}
                >
                  {accept.isPending
                    ? 'Validation…'
                    : 'Choisir cette offre'}
                </Button>
              )}
            </Card>
          )
        })}

        {offers.data && offers.data.length === 0 && (
          <p className="text-ink/60">
            Aucune offre pour le moment.
          </p>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-ink/60">
        Les intervenants apparaissent sous pseudonyme.
      </p>
    </section>
  )
}
