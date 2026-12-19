import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import IntervenantDashboard from './IntervenantDashboard'

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: mocks.useAuth,
}))

function setup() {
  render(
    <MemoryRouter>
      <IntervenantDashboard />
    </MemoryRouter>,
  )
}

describe('page Espace intervenant', () => {
  beforeEach(() => {
    mocks.useAuth.mockReset()
  })

  it('affiche l’accueil, les raccourcis et les liens pour un intervenant actif', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 2, name: 'Koffi Mensah', role: 'intervenant', status: 'active' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByRole('heading', { name: /bienvenue koffi/i }),
    ).toBeInTheDocument()

    expect(screen.queryByText(/mode démonstration/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/doit être validé avant/i)).not.toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /découvrir les demandes/i }),
    ).toHaveAttribute('href', '/requests')

    expect(
      screen.getByRole('heading', { name: 'Mon activité' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/vos indicateurs d'activité/i)).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Accès rapide' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /demandes disponibles/i }),
    ).toHaveAttribute('href', '/requests')
    expect(
      screen.getByRole('link', { name: /mes missions/i }),
    ).toHaveAttribute('href', '/history')
    expect(
      screen.getByRole('link', { name: /mon historique.*accéder/i }),
    ).toHaveAttribute('href', '/history')

    expect(
      screen.getByRole('link', { name: /consulter mon historique/i }),
    ).toHaveAttribute('href', '/history')
  })

  it('affiche une alerte pour un intervenant non validé et le nom de repli', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 2, role: 'intervenant', status: 'pending' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByRole('heading', { name: /bienvenue intervenant/i }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(/doit être validé avant de pouvoir envoyer des offres/i),
    ).toBeInTheDocument()
  })

  it('en mode démo, affiche les statistiques et les missions fictives', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 2, name: 'Koffi', role: 'intervenant', status: 'active' },
      isDemo: true,
    })
    setup()

    expect(screen.getByText(/mode démonstration/i)).toBeInTheDocument()

    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()

    expect(
      screen.getByText('Livraison de provisions à domicile'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Visite et surveillance d’une maison'),
    ).toBeInTheDocument()
    expect(screen.getByText('Livraison de documents')).toBeInTheDocument()

    expect(
      screen.queryByText(/vos missions personnelles apparaîtront ici/i),
    ).not.toBeInTheDocument()
  })
})