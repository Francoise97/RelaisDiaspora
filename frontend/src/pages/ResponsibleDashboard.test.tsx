import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ResponsibleDashboard from './ResponsibleDashboard'

const mocks = vi.hoisted(() => ({
  fetchAlerts: vi.fn(),
  fetchPendingIntervenants: vi.fn(),
  useAuth: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
  fetchAlerts: mocks.fetchAlerts,
  fetchPendingIntervenants: mocks.fetchPendingIntervenants,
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
        <ResponsibleDashboard />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('page Espace responsable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.fetchAlerts.mockResolvedValue([])
    mocks.fetchPendingIntervenants.mockResolvedValue([])
  })

  it('affiche l’accueil, les raccourcis et les liens pour un responsable', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 3, name: 'Ama Responsable', role: 'responsable' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByRole('heading', { name: /bonjour ama/i }),
    ).toBeInTheDocument()

    expect(screen.queryByText(/mode démonstration/i)).not.toBeInTheDocument()
    expect(
      screen.queryByText(/certains indicateurs sont indisponibles/i),
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /ouvrir la modération/i }),
    ).toHaveAttribute('href', '/moderation')

    expect(
      screen.getByRole('heading', { name: "Vue d'ensemble" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Mes responsabilités' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Ensemble, protégeons la confiance' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /modération et signalements.*accéder/i }),
    ).toHaveAttribute('href', '/moderation')
    expect(
      screen.getByRole('link', { name: /validation des intervenants.*accéder/i }),
    ).toHaveAttribute('href', '/moderation')
    expect(
      screen.getByRole('link', { name: /historique des missions.*accéder/i }),
    ).toHaveAttribute('href', '/history')
  })

  it('affiche les indicateurs calculés à partir des données serveur', async () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 3, name: 'Ama Responsable', role: 'responsable' },
      isDemo: false,
    })
    mocks.fetchAlerts.mockResolvedValue([
      { id: 1, status: 'open' },
      { id: 2, status: 'open' },
      { id: 3, status: 'resolved' },
    ])
    mocks.fetchPendingIntervenants.mockResolvedValue([
      { id: 10, name: 'Koffi' },
      { id: 11, name: 'Sena' },
    ])
    setup()

    // 1 signalement traité
    expect(await screen.findByText('1')).toBeInTheDocument()

    // 2 signalements ouverts + 2 intervenants en attente
    expect(screen.getAllByText('2')).toHaveLength(2)

    expect(screen.getByText('Signalements ouverts')).toBeInTheDocument()
    expect(screen.getByText('Signalements traités')).toBeInTheDocument()
    expect(screen.getByText('Intervenants en attente')).toBeInTheDocument()
  })

  it('en mode démo, affiche le bandeau et les valeurs fictives', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 3, name: 'Ama', role: 'responsable' },
      isDemo: true,
    })
    setup()

    expect(screen.getByText(/mode démonstration/i)).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(mocks.fetchAlerts).not.toHaveBeenCalled()
    expect(mocks.fetchPendingIntervenants).not.toHaveBeenCalled()
  })

  it('affiche un avertissement si les indicateurs échouent', async () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 3, name: 'Ama Responsable', role: 'responsable' },
      isDemo: false,
    })
    mocks.fetchAlerts.mockRejectedValue(new Error('boom'))
    mocks.fetchPendingIntervenants.mockResolvedValue([])
    setup()

    expect(
      await screen.findByText(/certains indicateurs sont indisponibles/i),
    ).toBeInTheDocument()
  })
})