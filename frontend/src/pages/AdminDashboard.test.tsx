import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminDashboard from './AdminDashboard'

const mocks = vi.hoisted(() => ({
  fetchRequests: vi.fn(),
  useAuth: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
  fetchRequests: mocks.fetchRequests,
}))
vi.mock('../api/client', () => ({
  errorMessage: (e: unknown) => (e instanceof Error ? e.message : 'Erreur'),
}))
vi.mock('../context/AuthContext', () => ({
  useAuth: mocks.useAuth,
}))

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const makeRequest = (over: Record<string, unknown> = {}) => ({
  id: 1,
  type: 'course',
  title: 'Demande test',
  description: 'Description',
  budget_cap: 10000,
  location: 'Lomé',
  deadline: null,
  status: 'en_attente',
  client_id: 10,
  created_at: '2026-12-10T08:00:00',
  ...over,
})

describe('page Administration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.fetchRequests.mockResolvedValue([])
  })

  it('refuse l’accès aux non-administrateurs', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Client', role: 'client' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByText(/cet espace est réservé aux administrateurs/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', {
        name: /bienvenue sur votre espace relaisdiaspora/i,
      }),
    ).not.toBeInTheDocument()
  })

  it('affiche le tableau de bord et les demandes récentes triées', async () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Admin User', role: 'administrateur' },
      isDemo: false,
    })
    mocks.fetchRequests.mockResolvedValue([
      makeRequest({ id: 1, title: 'Ancienne demande', created_at: '2026-12-01T08:00:00' }),
      makeRequest({ id: 2, title: 'Récente 2', created_at: '2026-12-10T08:00:00' }),
      makeRequest({ id: 3, title: 'Récente 3', created_at: '2026-12-09T08:00:00' }),
      makeRequest({ id: 4, title: 'Récente 4', created_at: '2026-12-08T08:00:00' }),
      makeRequest({ id: 5, title: 'Récente 5', created_at: '2026-12-07T08:00:00' }),
    ])
    setup()

    await waitFor(() => expect(mocks.fetchRequests).toHaveBeenCalled())

    expect(
      screen.getByRole('heading', {
        name: /bienvenue sur votre espace relaisdiaspora/i,
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Mode démonstration')).not.toBeInTheDocument()

    expect(screen.getByText('Utilisateurs inscrits')).toBeInTheDocument()
    expect(screen.getByText('Demandes totales')).toBeInTheDocument()
    expect(screen.getByText('Missions en cours')).toBeInTheDocument()
    expect(screen.getByText('Paiements traités')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Évolution des activités' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: "Offres d'emploi pour livreurs" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Demandes recentes' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Carte des demandes' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Actions rapides' }),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /voir tout/i })).toHaveAttribute(
      'href',
      '/requests',
    )
    expect(
      screen.getByRole('link', { name: /voir les demandes/i }),
    ).toHaveAttribute('href', '/requests')
    expect(
      screen.getByRole('link', { name: /modération/i }),
    ).toHaveAttribute('href', '/moderation')
    expect(
      screen.getByRole('link', { name: /voir l'activité/i }),
    ).toHaveAttribute('href', '/history')
    expect(
      screen.getByRole('link', { name: /statistiques/i }),
    ).toHaveAttribute('href', '/admin/statistiques')

    expect(await screen.findByText('Récente 2')).toBeInTheDocument()
    expect(screen.getByText('Récente 3')).toBeInTheDocument()
    expect(screen.getByText('Récente 4')).toBeInTheDocument()
    expect(screen.getByText('Récente 5')).toBeInTheDocument()
    expect(screen.queryByText('Ancienne demande')).not.toBeInTheDocument()
  })

  it('en mode démo, affiche les données fictives sans appeler le serveur', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Admin', role: 'administrateur' },
      isDemo: true,
    })
    setup()

    expect(mocks.fetchRequests).not.toHaveBeenCalled()
    expect(screen.getByText('Mode démonstration')).toBeInTheDocument()
    expect(
      screen.getByText(/donnees fictives de demonstration/i),
    ).toBeInTheDocument()

    expect(screen.getByText('Kit scolaire pour mes enfants')).toBeInTheDocument()
    expect(screen.getByText('Medicaments pour ma mere')).toBeInTheDocument()
    expect(screen.getByText("Transport vers l'hopital")).toBeInTheDocument()
    expect(
      screen.getByText('Alimentation pour ma famille'),
    ).toBeInTheDocument()

    const premierLien = screen
      .getByText('Kit scolaire pour mes enfants')
      .closest('a')
    expect(premierLien).toHaveAttribute('href', '/requests')
  })

  it('affiche un message vide quand aucune demande récente n’est disponible', async () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Admin', role: 'administrateur' },
      isDemo: false,
    })
    mocks.fetchRequests.mockResolvedValue([])
    setup()

    expect(
      await screen.findByText(/aucune demande recente disponible/i),
    ).toBeInTheDocument()
  })

  it('affiche une alerte si les demandes ne peuvent pas être chargées', async () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Admin', role: 'administrateur' },
      isDemo: false,
    })
    mocks.fetchRequests.mockRejectedValue(new Error('boom'))
    setup()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /impossible de charger les demandes : boom/i,
    )
  })
})