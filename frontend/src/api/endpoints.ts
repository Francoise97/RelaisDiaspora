import { api } from './client'
import { adaptMission, adaptRequest, adaptRequestList } from '../lib/adapt'
import { adaptPayment } from '../lib/adaptPayment'
import { adaptUser } from '../lib/adaptUser'
import { adaptAlertList, adaptDisputeList, type DisputeDecision } from '../lib/adaptModeration'
import type { Message, Mission, PaymentStatus, ServiceRequest, User } from '../lib/types'

export type AuthResponse = { user: User; token: string }

// Le backend attend « mot_de_passe » et « pseudo », et répond { data: utilisateur, token }
export const login = (p: { email: string; password: string }): Promise<AuthResponse> =>
  api
    .post('/auth/login', { email: p.email, mot_de_passe: p.password })
    .then((r) => ({ user: adaptUser(r.data.data), token: r.data.token as string }))

export const register = (p: Record<string, string>): Promise<AuthResponse> =>
  api
    .post('/auth/register', {
      name: p.name,
      nom: p.name,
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

// ---- Paiement (flux du backend) ----
import type { Payment } from '../lib/types'

// Cree le paiement de la mission (le montant est celui de l'offre acceptee). Rappeler la route renvoie le paiement existant.
export const createPayment = (missionId: number) =>
  api.post(`/missions/${missionId}/payments`).then((r) => adaptPayment(r.data.data, missionId))

// Le client debloque le paiement avec son code de remise : le serveur renvoie le code de confirmation a 6 chiffres
export const requestPayout = (paymentId: number, codeRemise: string) =>
  api
    .post(`/payments/${paymentId}/confirm`, { code_remise: codeRemise })
    .then((r) => ({ status: r.data.data.statut_paiement as PaymentStatus, confirmationCode: (r.data.data.code_confirmation ?? null) as string | null }))

// L'intervenant cloture avec le code a 6 chiffres recu du client
export const confirmReceipt = (paymentId: number, codeConfirmation: string) =>
  api
    .post(`/payments/${paymentId}/confirm`, { code_confirmation: codeConfirmation })
    .then((r) => ({ status: r.data.data.statut_paiement as PaymentStatus }))

// NECESSITE une route backend GET /missions/{id}/payment (a demander au binome) : sans elle, le statut
// n'est connu qu'apres une action faite sur cet ecran. Reponse attendue : { data: paiement | null }.
export const fetchMissionPayment = (missionId: string): Promise<Payment | null> =>
  api.get(`/missions/${missionId}/payment`).then((r) => (r.data.data ? adaptPayment(r.data.data, Number(missionId)) : null))

// Le client ouvre un litige sur la mission (pendant le sequestre ou l'attente de cloture)
export const openDispute = (missionId: string | number, motif: string) =>
  api.post(`/missions/${missionId}/disputes`, { motif }).then((r) => r.data.data)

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

// ---- Moderation (routes /moderation du backend, premiere page de 25 resultats) ----
export const fetchAlerts = () => api.get('/moderation/alerts').then((r) => adaptAlertList(r.data.data))

// « traitee » ou « ignoree » : le backend n'enregistre pas de motif pour les alertes
export const decideAlert = (id: number, status: 'resolved' | 'rejected') =>
  api.patch(`/moderation/alerts/${id}`, { statut: status === 'resolved' ? 'traitee' : 'ignoree' }).then((r) => r.data.data)

export const fetchDisputes = () => api.get('/moderation/disputes').then((r) => adaptDisputeList(r.data.data))

// Decision du responsable : versement a l'intervenant ou remboursement du client (definitive)
export const resolveDispute = (id: number, decision: DisputeDecision, comment?: string) =>
  api.patch(`/moderation/disputes/${id}`, { decision, commentaire: comment || undefined }).then((r) => r.data.data)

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

// ---- Appel audio LiveKit (F11) ----
// Le backend renvoie { data: { token, url } } : jeton court + URL du serveur LiveKit.
export type CallToken = { token: string; url: string }

export const getCallToken = (missionId: string): Promise<CallToken> =>
  api.post(`/missions/${missionId}/call-token`).then((r) => ({
    token: r.data.data.token as string,
    url: r.data.data.url as string,
  }))