import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { acceptOffer, fetchOffers } from '../api/endpoints'
import { Alert, Button, Card } from './ui'

// Écran « Offres reçues » (maquette 4) : le client compare les offres et en choisit une
export default function OffersPanel({ requestId }: { requestId: string }) {
  const navigate = useNavigate()
  const offers = useQuery({ queryKey: ['offers', requestId], queryFn: () => fetchOffers(requestId), retry: false })
  const accept = useMutation({
    mutationFn: acceptOffer,
    onSuccess: (mission) => navigate(`/missions/${mission.id}`),
  })

  return (
    <section className="mt-8">
      <h2 className="text-xl font-extrabold">Offres reçues</h2>
      {offers.isLoading && <p role="status" className="mt-2 text-sm">Chargement…</p>}
      {offers.error && (
        <div className="mt-3"><Alert>Impossible de charger les offres ({errorMessage(offers.error)}). Le backend doit fournir GET /requests/{'{id}'}/offers.</Alert></div>
      )}
      {accept.error && <div className="mt-3"><Alert>{errorMessage(accept.error)}</Alert></div>}
      <div className="mt-3 space-y-3">
        {offers.data?.map((o) => (
          <Card key={o.id}>
            <div className="flex items-center justify-between">
              <span className="font-semibold">{o.intervenant?.pseudonym ?? `Intervenant #${o.intervenant_id}`}</span>
              <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">{o.status === 'accepted' ? 'Choisie' : 'Compte validé'}</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold">{o.price.toLocaleString('fr-FR')} FCFA</p>
            <p className="text-sm text-ink/60">Délai : {o.delay_hours} h</p>
            {o.message && <p className="mt-2 text-sm">{o.message}</p>}
            {o.status === 'proposed' && (
              <Button className="mt-3 w-full" disabled={accept.isPending} onClick={() => accept.mutate(o.id)}>Choisir cette offre</Button>
            )}
          </Card>
        ))}
        {offers.data && !offers.data.length && <p className="text-ink/60">Aucune offre pour le moment.</p>}
      </div>
      <p className="mt-4 text-center text-xs text-ink/60">Les intervenants apparaissent sous pseudonyme.</p>
    </section>
  )
}
