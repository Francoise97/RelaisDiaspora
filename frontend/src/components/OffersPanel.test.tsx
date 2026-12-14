import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OffersPanel from './OffersPanel'

const mocks = vi.hoisted(() => ({ fetchOffers: vi.fn(), acceptOffer: vi.fn() }))

vi.mock('../api/endpoints', () => ({ fetchOffers: mocks.fetchOffers, acceptOffer: mocks.acceptOffer }))
vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) => (error instanceof Error ? error.message : 'Une erreur est survenue'),
}))

const offer = (over = {}) => ({
  id: 9, request_id: 5, intervenant_id: 8, price: 15000, deadline: null, message: 'Je peux le faire',
  status: 'proposed', intervenant: { pseudonym: 'Koffi' }, ...over,
})

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/requests/5']}>
        <Routes>
          <Route path="/requests/5" element={<OffersPanel requestId="5" />} />
          <Route path="/missions/:id" element={<p>Page mission</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('offres recues', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.fetchOffers.mockResolvedValue([])
  })

  it('affiche un message quand il n y a pas d offre', async () => {
    setup()
    expect(await screen.findByText('Aucune offre pour le moment.')).toBeInTheDocument()
  })

  it('affiche le pseudonyme, le prix et le message', async () => {
    mocks.fetchOffers.mockResolvedValue([offer()])
    setup()
    expect(await screen.findByText('Koffi')).toBeInTheDocument()
    expect(screen.getByText(/15.000 FCFA/)).toBeInTheDocument()
    expect(screen.getByText('Je peux le faire')).toBeInTheDocument()
    expect(screen.getByText(/Réalisation prévue : Non précisé/)).toBeInTheDocument()
  })

  it('choisir une offre ouvre la mission', async () => {
    const user = userEvent.setup()
    mocks.fetchOffers.mockResolvedValue([offer()])
    mocks.acceptOffer.mockResolvedValue({ mission_id: 12 })
    setup()
    await user.click(await screen.findByRole('button', { name: 'Choisir cette offre' }))
    expect(await screen.findByText('Page mission')).toBeInTheDocument()
    expect(mocks.acceptOffer.mock.calls[0][0]).toBe(9)
  })

  it('une offre deja choisie ou refusee n a pas de bouton', async () => {
    mocks.fetchOffers.mockResolvedValue([offer({ id: 1, status: 'accepted' }), offer({ id: 2, status: 'rejected', intervenant: { pseudonym: 'Ama' } })])
    setup()
    expect(await screen.findByText('Choisie')).toBeInTheDocument()
    expect(screen.getByText('Refusée')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Choisir cette offre' })).not.toBeInTheDocument()
  })

  it('affiche l erreur du serveur si le choix echoue', async () => {
    const user = userEvent.setup()
    mocks.fetchOffers.mockResolvedValue([offer()])
    mocks.acceptOffer.mockRejectedValue(new Error('Cette demande ou cette offre a déjà été traitée.'))
    setup()
    await user.click(await screen.findByRole('button', { name: 'Choisir cette offre' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('déjà été traitée'))
  })
})
