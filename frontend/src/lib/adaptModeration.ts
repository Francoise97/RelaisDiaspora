// Alertes et litiges : le backend (routes /moderation/...) nomme les champs en francais.
type Raw = Record<string, unknown>
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v ?? 0))
const list = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload
  const inner = obj(payload).data
  return Array.isArray(inner) ? inner : []
}

// ---------- Alertes ----------
export type AlertStatus = 'open' | 'resolved' | 'rejected'
export type ModerationAlert = {
  id: number
  user_id: number | null
  user_name: string | null
  mission_id: number | null
  type: string
  level: string
  status: AlertStatus
  created_at: string | null
  handled_at: string | null
}

export const ALERT_TYPE_LABELS: Record<string, string> = {
  contact_detecte: 'Coordonnées détectées',
  recidive: 'Récidive',
  contournement: 'Contournement détecté',
  litige: 'Litige ouvert',
  autre: 'Autre alerte',
}
export const ALERT_LEVEL_LABELS: Record<string, string> = { info: 'Info', warning: 'Attention', critique: 'Critique' }

const ALERT_STATUS: Record<string, AlertStatus> = { ouverte: 'open', traitee: 'resolved', ignoree: 'rejected' }

export function adaptAlert(raw: unknown): ModerationAlert {
  const a = obj(raw)
  const user = obj(a.utilisateur)
  return {
    id: num(a.id),
    user_id: a.utilisateur ? num(user.id) : null,
    user_name: str(user.pseudo),
    mission_id: a.mission_id == null ? null : num(a.mission_id),
    type: str(a.type_alerte) ?? 'autre',
    level: str(a.niveau) ?? 'info',
    status: ALERT_STATUS[str(a.statut) ?? ''] ?? 'open',
    created_at: str(a.created_at),
    handled_at: str(a.traite_at),
  }
}
export const adaptAlertList = (payload: unknown): ModerationAlert[] => list(payload).map(adaptAlert)

// ---------- Litiges ----------
export type DisputeDecision = 'versement' | 'remboursement'
export type Dispute = {
  id: number
  mission_id: number
  payment_id: number
  reason: string
  decision: DisputeDecision | null
  comment: string | null
  resolved_at: string | null
  created_at: string | null
}

export const DECISION_LABELS: Record<DisputeDecision, string> = {
  versement: 'Verser à l’intervenant',
  remboursement: 'Rembourser le client',
}
export const DECISION_RESULTS: Record<DisputeDecision, string> = {
  versement: 'Fonds versés à l’intervenant',
  remboursement: 'Client remboursé',
}

export function adaptDispute(raw: unknown): Dispute {
  const d = obj(raw)
  const decision = str(d.decision)
  return {
    id: num(d.id),
    mission_id: num(d.mission_id),
    payment_id: num(d.paiement_id),
    reason: str(d.motif) ?? '',
    decision: decision === 'versement' || decision === 'remboursement' ? decision : null,
    comment: str(d.commentaire),
    resolved_at: str(d.resolu_at),
    created_at: str(d.created_at),
  }
}
export const adaptDisputeList = (payload: unknown): Dispute[] => list(payload).map(adaptDispute)

export const isOpenDispute = (d: Dispute): boolean => d.resolved_at === null
