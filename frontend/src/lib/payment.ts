import type { PaymentStatus } from './types'

export type PaymentActor = 'client' | 'intervenant'

// Règle de la double confirmation : à chaque état, UNE seule personne peut agir.
//  attente_fonds        -> l'intervenant confirme la réception des fonds
//  sequestre            -> le client confirme la livraison
//  attente_confirmation -> l'intervenant confirme et clôture
// Toute autre combinaison (ou un paiement clôturé) renvoie null : aucun bouton affiché.
export function nextAction(status: PaymentStatus, role: string): { actor: PaymentActor; label: string } | null {
  if (status === 'attente_fonds' && role === 'intervenant') return { actor: 'intervenant', label: 'Confirmer la réception des fonds' }
  if (status === 'sequestre' && role === 'client') return { actor: 'client', label: 'Confirmer la livraison' }
  if (status === 'attente_confirmation' && role === 'intervenant') return { actor: 'intervenant', label: 'Confirmer et clôturer' }
  return null
}
