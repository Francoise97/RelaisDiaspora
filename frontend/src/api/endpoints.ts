import { api } from './client'
import { adaptMission, adaptRequest, adaptRequestList } from '../lib/adapt'
import type { Alert, Message, Mission, ServiceRequest, User } from '../lib/types'

export type AuthResponse = { user: User; token: string }

export const login = (p: { email: string; password: string }) =>
  api.post<AuthResponse>('/auth/login', p).then((r) => r.data)

export const register = (p: Record<string, string>) =>
  api.post<AuthResponse>('/auth/register', p).then((r) => r.data)

export const fetchMe = () => api.get<{ user: User }>('/auth/me').then((r) => r.data.user)
export const logout = () => api.post('/auth/logout')

// Laravel renvoie { data: { data: [...], ...pagination } }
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

export const addStep = (missionId: string, status: string, comment?: string) =>
  api.post(`/missions/${missionId}/steps`, { status, comment }).then((r) => r.data.data)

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

// NÉCESSITE POST /missions/{id}/deliver côté backend (corps : { code })
export const deliverMission = (missionId: string, code: string) =>
  api.post(`/missions/${missionId}/deliver`, { code }).then((r) => r.data)

// NÉCESSITE POST /payments/{id}/dispute côté backend (corps : { reason }) : sequestre -> contestation,
// attente_confirmation -> litige. La machine d'états du backend les prévoit déjà, mais aucune route ne les déclenche.
export const openDispute = (paymentId: number, reason: string) =>
  api.post<{ data: Payment }>(`/payments/${paymentId}/dispute`, { reason }).then((r) => r.data.data)

// Décision du responsable : route existante, acteur « responsable » (OTP simulé comme les autres confirmations)
export const decideDispute = (paymentId: number, decision: 'cloture' | 'rembourse', otp: string) =>
  api.post<{ data: Payment }>(`/payments/${paymentId}/confirm`, { actor: 'responsable', otp, decision }).then((r) => r.data.data)


