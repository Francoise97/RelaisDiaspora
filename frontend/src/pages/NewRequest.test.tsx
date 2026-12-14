import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NewRequest from './NewRequest'

const mocks = vi.hoisted(() => ({ createRequest: vi.fn(), role: 'client' }))

vi.mock('../api/endpoints', () => ({ createRequest: mocks.createRequest }))
vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) => (error instanceof Error ? error.message : 'Une erreur est survenue'),
}))
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { id: 1, role: mocks.role } }) }))

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/requests/new']}>
        <Routes>
          <Route path="/requests/new" element={<NewRequest />} />
          <Route path="/requests" element={<p>Liste des demandes</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('publier une demande', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.role = 'client'
    mocks.createRequest.mockResolvedValue({ id: 1 })
  })

  it('reserve la page aux clients', () => {
    mocks.role = 'intervenant'
    setup()
    expect(screen.getByText('Seuls les clients peuvent publier une demande.')).toBeInTheDocument()
  })

  it('envoie les champs attendus par le backend', async () => {
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Titre'), '  Colis pour Kara  ')
    await user.type(screen.getByLabelText('Budget plafond (FCFA)'), '20000')
    await user.type(screen.getByLabelText('Lieu approximatif'), 'Lomé')
    await user.click(screen.getByRole('button', { name: 'Publier' }))

    await waitFor(() => expect(mocks.createRequest).toHaveBeenCalled())
    expect(mocks.createRequest.mock.calls[0][0]).toEqual({
      type_demande: 'course',
      titre: 'Colis pour Kara',
      description: null,
      budget_plafond: 20000,
      lieu: 'Lomé',
      delai_souhaite: null,
    })
    expect(await screen.findByText('Liste des demandes')).toBeInTheDocument()
  })

  it('affiche l erreur du serveur', async () => {
    const user = userEvent.setup()
    mocks.createRequest.mockRejectedValue(new Error('La demande contient un contact interdit.'))
    setup()
    await user.type(screen.getByLabelText('Titre'), 'Appelle-moi')
    await user.type(screen.getByLabelText('Lieu approximatif'), 'Lomé')
    await user.click(screen.getByRole('button', { name: 'Publier' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('contact interdit')
  })
})
