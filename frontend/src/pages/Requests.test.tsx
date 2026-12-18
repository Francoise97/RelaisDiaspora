import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Requests from './Requests'

const mocks = vi.hoisted(() => ({
    fetchRequests: vi.fn(),
    useAuth: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({ fetchRequests: mocks.fetchRequests }))
vi.mock('../api/client', () => ({
    errorMessage: (e: unknown) => (e instanceof Error ? e.message : 'Erreur'),
}))
vi.mock('../context/AuthContext', () => ({ useAuth: mocks.useAuth }))

const makeRequest = (over: Record<string, unknown> = {}) => ({
    id: 1,
    type: 'course',
    title: 'Achat de provisions',
    description: 'Acheter du riz au marché',
    budget_cap: 15000,
    location: 'Lomé',
    deadline: '2026-12-15',
    status: 'ouverte',
    client_id: 5,
    created_at: '2026-12-07',
    ...over,
})

function setup() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    })
    render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <Requests />
            </MemoryRouter>
        </QueryClientProvider>,
    )
}

describe('page Demandes', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mocks.useAuth.mockReturnValue({
            user: { id: 5, role: 'client', status: 'active' },
            isDemo: false,
        })
        mocks.fetchRequests.mockResolvedValue([makeRequest()])
    })

    it('affiche les demandes du serveur et le bouton Nouvelle demande pour un client', async () => {
        setup()

        expect(await screen.findByText('Achat de provisions')).toBeInTheDocument()
        expect(screen.getByText(/acheter du riz au marché/i)).toBeInTheDocument()
        expect(screen.getByText('Lomé')).toBeInTheDocument()
        expect(screen.getByText(/15.000 FCFA/)).toBeInTheDocument()

        const link = screen.getByRole('link', { name: /nouvelle demande/i })
        expect(link).toHaveAttribute('href', '/requests/new')
    })

    it('filtre la liste via la recherche texte', async () => {
        mocks.fetchRequests.mockResolvedValue([
            makeRequest({ id: 1, title: 'Achat de provisions', description: 'Acheter du riz au marché' }),
            makeRequest({ id: 2, title: 'Réparation électrique', description: 'Remplacer une prise' }),
        ])
        const user = userEvent.setup()
        setup()

        expect(await screen.findByText('Achat de provisions')).toBeInTheDocument()
        expect(screen.getByText('Réparation électrique')).toBeInTheDocument()

        await user.type(screen.getByPlaceholderText(/titre, description/i), 'riz')

        expect(screen.getByText('Achat de provisions')).toBeInTheDocument()
        expect(screen.queryByText('Réparation électrique')).not.toBeInTheDocument()
    })

    it('affiche l’état vide quand rien ne correspond', async () => {
        const user = userEvent.setup()
        setup()

        expect(await screen.findByText('Achat de provisions')).toBeInTheDocument()

        await user.type(screen.getByPlaceholderText(/titre, description/i), 'inexistant')

        expect(screen.getByText('Aucune demande trouvée')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /réinitialiser/i })).toBeInTheDocument()
    })
})