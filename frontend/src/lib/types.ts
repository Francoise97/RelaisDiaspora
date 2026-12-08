export type Role = 'client' | 'intervenant' | 'responsable' | 'administrateur'

export type User = { id: number; name: string; pseudonym: string; role: Role; status: string }

export type RequestType = 'course' | 'service' | 'maison' | 'construction'

export type ServiceRequest = {
  id: number
  type: RequestType
  title: string
  description: string
  budget_cap: number | null
  location: string | null
  deadline: string | null
  status: string
  client_id: number
  created_at?: string | null
}

export type Message = {
  id: number
  mission_id: number
  sender_id: number
  display_body: string
  blocked: boolean
  created_at: string
}

export const TYPE_LABELS: Record<RequestType, string> = {
  course: 'Course',
  service: 'Service',
  maison: 'Maison vide',
  construction: 'Construction',
}

export const STEP_LABELS: Record<string, string> = {
  attribuee: 'Attribuée',
  en_cours: 'En cours',
  preuve_deposee: 'Preuve déposée',
  en_route: 'En route',
  livree: 'Livrée',
  confirme: 'Confirmée',
  confirmee: 'Confirmée',
  annulee: 'Annulée',
}

export type PaymentStatus =
  | 'initie' | 'attente_fonds' | 'sequestre' | 'versement_envoye'
  | 'attente_confirmation' | 'cloture' | 'echec' | 'contestation' | 'litige' | 'rembourse'

export type Payment = {
  id: number
  reference: string
  mission_id: number
  amount: number
  currency: string
  status: PaymentStatus
}

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  initie: 'Initié',
  attente_fonds: 'En attente des fonds',
  sequestre: 'Fonds sécurisés',
  versement_envoye: 'Versement envoyé',
  attente_confirmation: 'En attente de confirmation',
  cloture: 'Paiement clôturé',
  echec: 'Échec',
  contestation: 'Contestation',
  litige: 'Litige',
  rembourse: 'Remboursé',
}

export type Offer = {
  id: number
  request_id: number
  intervenant_id: number
  price: number
  delay_hours: number
  message: string | null
  status: string
  intervenant?: { pseudonym: string; status?: string }
}

export type MissionStep = { id: number; type: string; description: string | null; created_at: string | null }

export type Mission = {
  id: number
  request_id: number
  client_id: number
  intervenant_id: number
  status: string
  // Fourni par le backend au client uniquement, une fois (voir GET /missions/{id})
  delivery_code?: string
  steps?: MissionStep[]
}

export type Alert = {
  id: number
  user_id: number
  mission_id: number | null
  type: string
  reason: string
  status: string
  decision: string | null
  created_at: string
}
