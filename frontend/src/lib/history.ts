import { PAYMENT_LABELS, STEP_LABELS, type MissionStep, type PaymentStatus, type ServiceRequest } from './types'

// ---------- 1. Historique d'une mission : le journal de ses étapes, de la plus ancienne à la plus récente ----------
export type HistoryEvent = { key: string; label: string; date: string | null; note: string | null }

export function missionHistory(steps: MissionStep[] = []): HistoryEvent[] {
  return steps
    .map((s, i) => ({ s, i }))
    .sort((a, b) => {
      const da = a.s.created_at ? Date.parse(a.s.created_at) : Infinity
      const db = b.s.created_at ? Date.parse(b.s.created_at) : Infinity
      return da - db || a.i - b.i
    })
    .map(({ s }) => ({
      key: String(s.id),
      label: STEP_LABELS[s.type] ?? s.type,
      date: s.created_at,
      note: s.description?.trim() ? s.description : null,
    }))
}

export function formatDate(date: string | null): string {
  if (!date) return ''
  const d = new Date(date)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// ---------- 2. Historique des demandes ----------
export type HistoryFilter = 'all' | 'active' | 'done' | 'cancelled'

export const FILTER_LABELS: Record<HistoryFilter, string> = {
  all: 'Toutes',
  active: 'En cours',
  done: 'Terminées',
  cancelled: 'Annulées',
}

export const REQUEST_STATUS_LABELS: Record<string, string> = {
  publiee: 'Publiée',
  en_attente_offres: 'En attente d’offres',
  attribuee: 'Attribuée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée',
}

export function requestGroup(status: string): Exclude<HistoryFilter, 'all'> {
  if (status === 'terminee') return 'done'
  if (status === 'annulee') return 'cancelled'
  return 'active'
}

// Un client voit ses propres demandes ; le responsable et l'administrateur les voient toutes.
export function requestHistory(requests: ServiceRequest[], user: { id: number; role: string }, filter: HistoryFilter): ServiceRequest[] {
  const mine = user.role === 'client' ? requests.filter((r) => r.client_id === user.id) : requests
  return mine
    .filter((r) => filter === 'all' || requestGroup(r.status) === filter)
    .sort((a, b) => Date.parse(b.created_at ?? '') - Date.parse(a.created_at ?? '') || b.id - a.id)
}

// ---------- 3. Historique d'un paiement : le chemin parcouru dans la machine à états ----------
export type PathStep = { status: PaymentStatus; label: string; state: 'done' | 'current' | 'todo' }

const MAIN: PaymentStatus[] = ['initie', 'attente_fonds', 'sequestre', 'versement_envoye', 'attente_confirmation', 'cloture']

export function paymentPath(status: PaymentStatus): PathStep[] {
  const step = (s: PaymentStatus, state: PathStep['state']): PathStep => ({ status: s, label: PAYMENT_LABELS[s], state })
  const idx = MAIN.indexOf(status)
  if (idx >= 0) {
    // « clôturé » est la fin du parcours : tout est fait
    return MAIN.map((s, i) => step(s, status === 'cloture' || i < idx ? 'done' : i === idx ? 'current' : 'todo'))
  }
  if (status === 'echec') return [step('initie', 'done'), step('attente_fonds', 'done'), step('echec', 'current')]
  if (status === 'contestation' || status === 'litige') {
    return [...MAIN.slice(0, 3).map((s) => step(s, 'done')), step(status, 'current')]
  }
  // rembourse : litige tranché en faveur du client
  return [...MAIN.slice(0, 3).map((s) => step(s, 'done')), step('litige', 'done'), step('rembourse', 'done')]
}
