import type { PaymentStatus } from './types'

// Flux reel du backend (PaiementController) :
//  1. le client cree le paiement                              -> attente_fonds
//  2. la banque simulee confirme les fonds (webhook)          -> sequestre   (aucune action cote ecran)
//  3. l'intervenant avance la mission, le client confirme la remise (voir DeliveryPanel)
//  4. le client debloque le paiement avec son code de remise  -> attente_confirmation, il recoit un code a 6 chiffres
//  5. l'intervenant saisit ce code                            -> cloture
export type PaymentAction = 'initiate' | 'release' | 'confirm-receipt'

export function nextAction(status: PaymentStatus | null, role: string, missionStatus?: string): PaymentAction | null {
  // Pas encore de paiement (ou echec) : le client peut en lancer un tant que la mission vient d'etre attribuee
  if (status === null || status === 'echec') return role === 'client' && missionStatus === 'attribuee' ? 'initiate' : null
  // Remise confirmee par le client : il peut debloquer les fonds
  if (status === 'sequestre' && role === 'client' && missionStatus === 'confirme') return 'release'
  // Versement envoye : l'intervenant confirme avec le code donne par le client
  if (status === 'attente_confirmation' && role === 'intervenant') return 'confirm-receipt'
  return null
}

// Phrase affichee quand la personne n'a rien a faire : elle sait ce qu'on attend et de qui
export function waitingMessage(status: PaymentStatus, role: string, missionStatus?: string): string | null {
  switch (status) {
    case 'initie':
    case 'attente_fonds':
      return 'En attente de la confirmation des fonds par la banque (simulée).'
    case 'sequestre':
      if (role === 'client') return missionStatus === 'confirme' ? null : 'Fonds sécurisés. Confirmez la réception quand l’intervenant aura livré.'
      return missionStatus === 'confirme' ? 'Le client doit maintenant débloquer le paiement.' : 'Fonds sécurisés : vous pouvez faire avancer la mission.'
    case 'versement_envoye':
    case 'attente_confirmation':
      return role === 'client' ? 'Versement envoyé. Donnez le code de confirmation à l’intervenant.' : null
    case 'litige':
    case 'contestation':
      return 'Litige en cours : les fonds restent bloqués jusqu’à la décision du responsable.'
    case 'cloture':
      return 'Paiement clôturé ✔'
    case 'rembourse':
      return 'Client remboursé ✔'
    case 'echec':
      return 'Le paiement a échoué.'
    default:
      return null
  }
}

// ---- Litige ----
// Le client peut contester pendant le sequestre ou l'attente de cloture (regle du backend).
export function canDispute(status: PaymentStatus, role: string): boolean {
  return role === 'client' && (status === 'sequestre' || status === 'attente_confirmation')
}

export function isDisputed(status: PaymentStatus): boolean {
  return status === 'contestation' || status === 'litige'
}
