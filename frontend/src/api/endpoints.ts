import { api } from './client'
import { adaptMission, adaptRequest, adaptRequestList } from '../lib/adapt'
import { adaptUser } from '../lib/adaptUser'
import type { Alert, Message, Mission, ServiceRequest, User } from '../lib/types'

export type AuthResponse = { user: User; token: string }

// Le backend attend « mot_de_passe » et « pseudo », et répond { data: utilisateur, token }
export const login = (p: { email: string; password: string }): Promise<AuthResponse> =>
  api
    .post('/auth/login', { email: p.email, mot_de_passe: p.password })
    .then((r) => ({ user: adaptUser(r.data.data), token: r.data.token as string }))

export const register = (p: Record<string, string>): Promise<AuthResponse> =>
  api
    .post('/auth/register', {
      email: p.email,
      mot_de_passe: p.password,
      mot_de_passe_confirmation: p.password,
      pseudo: p.pseudonym,
      role: p.role,
      telephone: p.phone || undefined,
    })
    .then((r) => ({ user: adaptUser(r.data.data), token: r.data.token as string }))

export const fetchMe = () => api.get('/auth/me').then((r) => adaptUser(r.data.data))
export const logout = () => api.post('/auth/logout')

// Laravel renvoie { data: [...], meta } (liste directe) ; adaptRequestList accepte aussi la forme imbriquée
export const fetchRequests = (type?: string) =>
  api
    .get('/requests', { params: type ? { type_demande: type } : {} })
    .then((r) => adaptRequestList(r.data.data))

export const fetchRequest = (id: string) =>
  api.get(`/requests/${id}`).then((r) => adaptRequest(r.data.data))

export const createRequest = (payload: Record<string, unknown>) =>
  api.post<{ data: ServiceRequest }>('/requests', payload).then((r) => r.data.data)

export const sendOffer = (requestId: string, payload: { price: number; deadline: string; message?: string }) =>
  api.post(`/requests/${requestId}/offers`, {
    prix_propose: payload.price,
    delai_propose: payload.deadline,
    message: payload.message,
  }).then((r) => r.data.data)

export const fetchMessages = (missionId: string) =>
  api.get<{ data: Message[] }>(`/missions/${missionId}/messages`).then((r) => r.data.data)

export const postMessage = (missionId: string, body: string) =>
  api.post(`/missions/${missionId}/messages`, { body }).then((r) => r.data.data)

// Étape de mission (intervenant) : le backend attend type_etape, description et photo (jpg/png, 5 Mo max),
// en multipart/form-data. Le paiement doit être au statut « sequestre », sinon le serveur répond 409.
export const addStep = (missionId: string, type: string, opts: { description?: string; photo?: File } = {}) => {
  const form = new FormData()
  form.append('type_etape', type)
  if (opts.description) form.append('description', opts.description)
  if (opts.photo) form.append('photo', opts.photo)
  return api.post(`/missions/${missionId}/steps`, form).then((r) => r.data.data)
}

// ---- Paiement (double confirmation) ----
import type { Payment } from '../lib/types'

export const createPayment = (missionId: number, amount: number) =>
  api
    .post<{ data: Payment }>('/payments', { mission_id: missionId, amount }, { headers: { 'Idempotency-Key': crypto.randomUUID() } })
    .then((r) => r.data.data)

export const confirmPayment = (paymentId: number, actor: 'client' | 'intervenant', otp: string) =>
  api.post<{ data: Payment }>(`/payments/${paymentId}/confirm`, { actor, otp }).then((r) => r.data.data)

// NÉCESSITE une route backend GET /missions/{id}/payment (à demander au binôme)
export const fetchMissionPayment = (missionId: string) =>
  api.get<{ data: Payment | null }>(`/missions/${missionId}/payment`).then((r) => r.data.data)

// ---- Offres, missions, modération ----
// NÉCESSITE GET /requests/{id}/offers côté backend (à demander au binôme)
export const fetchOffers = (requestId: string) =>
  fetchRequest(requestId).then((request) => request.offers ?? [])

export type AcceptOfferResponse = {
  offer_id: number
  mission_id: number
  statut_mission: string
  code_remise?: string
}

export const acceptOffer = (offerId: number) =>
  api.post<{ data: AcceptOfferResponse }>(`/offers/${offerId}/accept`).then((r) => r.data.data)

// NÉCESSITE GET /missions/{id} côté backend
export const fetchMission = (id: string): Promise<Mission> =>
  api.get(`/missions/${id}`).then((r) => adaptMission(r.data.data))

export const fetchAlerts = () =>
  api.get<{ data: { data: Alert[] } }>('/back-office/alerts').then((r) => r.data.data.data)

export const decideAlert = (id: number, decision: string, status: 'resolved' | 'rejected') =>
  api.post(`/back-office/alerts/${id}/decide`, { decision, status }).then((r) => r.data.data)

export const validateIntervenant = (userId: number) =>
  api.post(`/back-office/intervenants/${userId}/validate`).then((r) => r.data.data)

// NÉCESSITE GET /back-office/intervenants?status=pending côté backend
export type PendingIntervenant = { id: number; name: string; pseudonym: string; created_at?: string }
export const fetchPendingIntervenants = () =>
  api.get<{ data: PendingIntervenant[] }>('/back-office/intervenants', { params: { status: 'pending' } }).then((r) => r.data.data)

// Confirmation de la réception par le CLIENT : POST /missions/{id}/confirm-delivery avec le code de remise (8 caractères).
// Possible seulement quand la mission est « livrée » et le paiement sous séquestre.
export const confirmDelivery = (missionId: string, code: string) =>
  api.post(`/missions/${missionId}/confirm-delivery`, { code_remise: code }).then((r) => r.data.data)

// NÉCESSITE POST /payments/{id}/dispute côté backend (corps : { reason }) : sequestre -> contestation,
// attente_confirmation -> litige. La machine d'états du backend les prévoit déjà, mais aucune route ne les déclenche.
export const openDispute = (paymentId: number, reason: string) =>
  api.post<{ data: Payment }>(`/payments/${paymentId}/dispute`, { reason }).then((r) => r.data.data)

// Décision du responsable : route existante, acteur « responsable » (OTP simulé comme les autres confirmations)
export const decideDispute = (paymentId: number, decision: 'cloture' | 'rembourse', otp: string) =>
  api.post<{ data: Payment }>(`/payments/${paymentId}/confirm`, { actor: 'responsable', otp, decision }).then((r) => r.data.data)
