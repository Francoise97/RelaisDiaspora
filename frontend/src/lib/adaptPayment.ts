import type { Payment, PaymentStatus } from './types'

// Le backend nomme les champs en francais : montant, devise, statut_paiement, reference_simulateur...
type Raw = Record<string, unknown>
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v ?? 0))

export function adaptPayment(raw: unknown, missionId: number): Payment {
  const p = obj(raw)
  return {
    id: num(p.id),
    reference: str(p.reference_simulateur) ?? str(p.reference_externe) ?? str(p.reference_versement) ?? str(p.reference) ?? '',
    mission_id: missionId,
    amount: num(p.montant ?? p.amount),
    currency: str(p.devise) ?? str(p.currency) ?? 'XOF',
    status: (str(p.statut_paiement) ?? str(p.status) ?? 'initie') as PaymentStatus,
  }
}
