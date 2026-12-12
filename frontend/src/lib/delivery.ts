// Le code de remise est un code de 8 caractères (lettres majuscules et chiffres) généré par le backend.
// Le client le conserve, puis le saisit pour confirmer la réception une fois la mission déclarée « livrée ».
export const CODE_LENGTH = 8

// Met en majuscules et garde uniquement lettres et chiffres, coupé à 8 (utile quand on colle « ab12 cd34 »)
export function cleanCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH)
}

export function isValidCode(code: string): boolean {
  return new RegExp(`^[A-Z0-9]{${CODE_LENGTH}}$`).test(code)
}

// Qui voit quoi (règle du backend : seul le client confirme la remise) :
//  - le client voit son code tant que l'intervenant n'a pas déclaré « livrée » ;
//  - à « livrée », le client saisit son code pour confirmer la réception ;
//  - l'intervenant n'a rien à saisir : il déclare la livraison depuis le suivi de mission.
export type DeliveryView = 'show-code' | 'confirm-code' | null

export function deliveryView(status: string | undefined, role: string | undefined): DeliveryView {
  if (!status || role !== 'client') return null
  if (['attribuee', 'en_cours', 'preuve_deposee', 'en_route'].includes(status)) return 'show-code'
  if (status === 'livree') return 'confirm-code'
  return null
}
