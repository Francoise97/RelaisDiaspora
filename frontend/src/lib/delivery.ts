// Le code de livraison est un code à 6 chiffres que le client donne à l'intervenant à la remise.
export const CODE_LENGTH = 6

// Garde uniquement les chiffres et coupe à 6 (utile quand on colle « 123 456 »)
export function cleanCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, CODE_LENGTH)
}

export function isValidCode(code: string): boolean {
  return new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code)
}

// Qui voit quoi : le client voit le code tant que la livraison n'est pas terminée,
// l'intervenant saisit le code seulement quand il est en route.
export type DeliveryView = 'show-code' | 'enter-code' | null

export function deliveryView(status: string | undefined, role: string | undefined): DeliveryView {
  if (!status) return null
  if (role === 'client' && ['attribuee', 'en_cours', 'preuve_deposee', 'en_route'].includes(status)) return 'show-code'
  if (role === 'intervenant' && status === 'en_route') return 'enter-code'
  return null
}
