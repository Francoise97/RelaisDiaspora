// Progression d'une mission : seul l'intervenant fait avancer les étapes (règle du backend).
// Le client, lui, confirme la réception avec son code de remise (voir delivery.ts).
const NEXT: Record<string, string> = {
  attribuee: 'en_cours',
  en_cours: 'preuve_deposee',
  preuve_deposee: 'en_route',
  en_route: 'livree',
}

export function nextStepFor(role: string | undefined, status: string | undefined): string | null {
  if (role !== 'intervenant' || !status) return null
  return NEXT[status] ?? null
}

// La preuve photo est exigée à l'étape « preuve déposée »
export const photoRequired = (step: string): boolean => step === 'preuve_deposee'

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024

// Même contrôle que le backend : jpg ou png, 5 Mo maximum
export function validatePhoto(file: { type: string; size: number }): string | null {
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Format non accepté : choisissez une photo jpg ou png.'
  if (file.size > PHOTO_MAX_BYTES) return 'Photo trop lourde : 5 Mo maximum.'
  return null
}
