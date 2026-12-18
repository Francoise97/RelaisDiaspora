import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RequestDetail from './RequestDetail'

const mocks = vi.hoisted(() => ({
    fetchRequest: vi.fn(),
    sendOffer: vi.fn(),
    useAuth: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
    fetchRequest: mocks.fetchRequest,
    sendOffer: mocks.sendOffer,
}))
vi.mock('../api/client', () => ({
    errorMessage: (e: unknown) => (e instanceof Error ? e.message : 'Erreur'),
}))
vi.mock('../context/AuthContext', () => ({ useAuth: mocks.useAuth }))
vi.mock('../components/OffersPanel', () => ({
    default: () => <div data-testid="offers-panel">Offres reçues</div>,
}))

const request = {
    id: 5,
    type: 'course',
    title: 'Achat de provisions',
    description: 'Acheter du riz au marché',
    budget_cap: 15000,
    location: 'Lomé',
    deadline: '2026-12-15',
    status: 'ouverte',
    client_id: 99,
    created_at: '2026-12-07',
}

function setup() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    })
    render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={['/requests/5']}>
                <Routes>
                    <Route path="/requests/:id" element={<RequestDetail />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>,
    )
}

describe('page Détail demande', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mocks.fetchRequest.mockResolvedValue(request)
        mocks.useAuth.mockReturnValue({ user: { id: 5, role: 'client', status: 'active' } })
    })

    it('affiche le titre, la description et les métadonnées', async () => {
        setup()

        expect(
            await screen.findByRole('heading', { name: 'Achat de provisions' }),
        ).toBeInTheDocument()
        expect(screen.getByText(/acheter du riz au marché/i)).toBeInTheDocument()
        expect(screen.getByText('Lomé')).toBeInTheDocument()
        expect(screen.getByText(/15.000 FCFA/)).toBeInTheDocument()
    })

    it('affiche le formulaire d’offre pour un intervenant actif', async () => {
        mocks.useAuth.mockReturnValue({
            user: { id: 8, role: 'intervenant', status: 'active' },
        })
        setup()

        expect(
            await screen.findByRole('heading', { name: 'Faire une offre' }),
        ).toBeInTheDocument()
        expect(screen.getByLabelText(/prix/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /envoyer l’offre/i })).toBeInTheDocument()
    })

    it('affiche une alerte pour un intervenant non validé', async () => {
        mocks.useAuth.mockReturnValue({
            user: { id: 8, role: 'intervenant', status: 'pending' },
        })
        setup()

        expect(await screen.findByRole('alert')).toHaveTextContent(/doit être validé/i)
    })

    it('affiche OffersPanel pour le client propriétaire', async () => {
        mocks.useAuth.mockReturnValue({
            user: { id: 99, role: 'client', status: 'active' },
        })
        setup()

        expect(await screen.findByTestId('offers-panel')).toBeInTheDocument()
    })
})