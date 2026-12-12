import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Moderation from './Moderation'

const mocks = vi.hoisted(() => ({
  fetchAlerts: vi.fn(),
  decideAlert: vi.fn(),
  fetchDisputes: vi.fn(),
  resolveDispute: vi.fn(),
  fetchPendingIntervenants: vi.fn(),
  validateIntervenant: vi.fn(),
  auth: { role: 'responsable' },
}))

vi.mock('../api/endpoints', () => ({
  fetchAlerts: mocks.fetchAlerts,
  decideAlert: mocks.decideAlert,
  fetchDisputes: mocks.fetchDisputes,
  resolveDispute: mocks.resolveDispute,
  fetchPendingIntervenants: mocks.fetchPendingIntervenants,
  validateIntervenant: mocks.validateIntervenant,
}))

vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) => (error instanceof Error ? error.message : 'Une erreur est survenue'),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, name: 'Resp', role: mocks.auth.role } }),
}))

const alert = (over = {}) => ({
  id: 1, user_id: 4, user_name: 'Koffi', mission_id: 9, type: 'contact_detecte', level: 'warning',
  status: 'open', created_at: '2026-12-01T10:00:00Z', handled_at: null, ...over,
})
const dispute = (over = {}) => ({
  id: 7, mission_id: 3, payment_id: 5, reason: 'Colis incomplet', decision: null, comment: null,
  resolved_at: null, created_at: '2026-12-02T10:00:00Z', ...over,
})

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Moderation />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('page Modération', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.role = 'responsable'
    mocks.fetchAlerts.mockResolvedValue([])
    mocks.fetchDisputes.mockResolvedValue([])
    mocks.fetchPendingIntervenants.mockResolvedValue([])
    mocks.decideAlert.mockResolvedValue({})
    mocks.resolveDispute.mockResolvedValue({})
  })

  it('refuse l’accès aux autres rôles', () => {
    mocks.auth.role = 'client'
    setup()

    expect(screen.getByText('Cet espace est réservé aux responsables.')).toBeInTheDocument()
  })

  it('affiche un message quand il n’y a ni litige ni alerte', async () => {
    setup()

    expect(await screen.findByText('Aucun litige.')).toBeInTheDocument()
    expect(await screen.findByText('Aucune alerte.')).toBeInTheDocument()
  })

  it('traite une alerte', async () => {
    const user = userEvent.setup()
    mocks.fetchAlerts.mockResolvedValue([alert()])
    setup()

    expect(await screen.findByText('Coordonnées détectées')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Traiter' }))

    await waitFor(() => expect(mocks.decideAlert).toHaveBeenCalledWith(1, 'resolved'))
  })

  it('ignore une alerte', async () => {
    const user = userEvent.setup()
    mocks.fetchAlerts.mockResolvedValue([alert()])
    setup()

    await user.click(await screen.findByRole('button', { name: 'Ignorer' }))

    await waitFor(() => expect(mocks.decideAlert).toHaveBeenCalledWith(1, 'rejected'))
  })

  it('une alerte déjà traitée n’a plus de boutons', async () => {
    mocks.fetchAlerts.mockResolvedValue([alert({ status: 'resolved' })])
    setup()

    expect(await screen.findByText('Traitée')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Traiter' })).not.toBeInTheDocument()
  })

  it('demande une confirmation avant de verser les fonds', async () => {
    const user = userEvent.setup()
    mocks.fetchDisputes.mockResolvedValue([dispute()])
    setup()

    expect(await screen.findByText(/Colis incomplet/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Commentaire de la décision/), 'Preuve fournie')
    await user.click(screen.getByRole('button', { name: 'Verser à l’intervenant' }))

    expect(mocks.resolveDispute).not.toHaveBeenCalled()
    expect(screen.getByRole('group', { name: 'Confirmation' })).toHaveTextContent(/définitive/)

    await user.click(screen.getByRole('button', { name: 'Confirmer' }))

    await waitFor(() => expect(mocks.resolveDispute).toHaveBeenCalledWith(7, 'versement', 'Preuve fournie'))
  })

  it('rembourse le client sans commentaire', async () => {
    const user = userEvent.setup()
    mocks.fetchDisputes.mockResolvedValue([dispute()])
    setup()

    await user.click(await screen.findByRole('button', { name: 'Rembourser le client' }))
    await user.click(screen.getByRole('button', { name: 'Confirmer' }))

    await waitFor(() => expect(mocks.resolveDispute).toHaveBeenCalledWith(7, 'remboursement', undefined))
  })

  it('annuler la confirmation n’envoie rien', async () => {
    const user = userEvent.setup()
    mocks.fetchDisputes.mockResolvedValue([dispute()])
    setup()

    await user.click(await screen.findByRole('button', { name: 'Rembourser le client' }))
    await user.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(mocks.resolveDispute).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Rembourser le client' })).toBeInTheDocument()
  })

  it('un litige tranché affiche la décision et plus de boutons', async () => {
    mocks.fetchDisputes.mockResolvedValue([dispute({ decision: 'remboursement', comment: 'Preuve manquante', resolved_at: '2026-12-03T10:00:00Z' })])
    setup()

    expect(await screen.findByText(/Client remboursé/)).toBeInTheDocument()
    expect(screen.getByText('Preuve manquante')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rembourser le client' })).not.toBeInTheDocument()
  })

  it('affiche l’erreur du serveur lors d’une décision', async () => {
    const user = userEvent.setup()
    mocks.fetchDisputes.mockResolvedValue([dispute()])
    mocks.resolveDispute.mockRejectedValue(new Error('Le paiement de ce litige n’est plus contesté.'))
    setup()

    await user.click(await screen.findByRole('button', { name: 'Verser à l’intervenant' }))
    await user.click(screen.getByRole('button', { name: 'Confirmer' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('n’est plus contesté')
  })

  it('signale que la liste des intervenants en attente est indisponible', async () => {
    mocks.fetchPendingIntervenants.mockRejectedValue(new Error('404'))
    setup()

    expect(await screen.findByText(/Liste indisponible/)).toBeInTheDocument()
  })
})
