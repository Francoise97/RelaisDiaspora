import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ClientDashboard from './ClientDashboard'

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: mocks.useAuth,
}))

function setup() {
  render(
    <MemoryRouter>
      <ClientDashboard />
    </MemoryRouter>,
  )
}

describe('page Espace client', () => {
  beforeEach(() => {
    mocks.useAuth.mockReset()
  })

  it('affiche le prénom, les raccourcis et les liens attendus', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Akouvi Kossi', role: 'client' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByRole('heading', { name: /bonjour akouvi/i }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Mon espace personnel' }),
    ).toBeInTheDocument()

    const publier = screen.getAllByRole('link', { name: /publier une demande/i })
    expect(publier).toHaveLength(2)
    publier.forEach((lien) => {
      expect(lien).toHaveAttribute('href', '/requests/new')
    })

    expect(
      screen.getByRole('link', { name: /mes demandes/i }),
    ).toHaveAttribute('href', '/requests')

    expect(
      screen.getByRole('link', { name: /mon historique/i }),
    ).toHaveAttribute('href', '/history')

    expect(
      screen.getByRole('heading', { name: 'Suivi de mes demandes' }),
    ).toBeInTheDocument()

    expect(screen.queryByText(/mode démonstration/i)).not.toBeInTheDocument()
  })

  it('affiche « Bienvenue » quand le nom est absent', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, role: 'client' },
      isDemo: false,
    })
    setup()

    expect(
      screen.getByRole('heading', { name: /bonjour bienvenue/i }),
    ).toBeInTheDocument()
  })

  it('en mode démo, affiche le bandeau et les activités fictives', () => {
    mocks.useAuth.mockReturnValue({
      user: { id: 1, name: 'Akouvi', role: 'client' },
      isDemo: true,
    })
    setup()

    expect(screen.getByText(/mode démonstration/i)).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Mes dernières activités' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Achat de provisions au marché de Lomé'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Visite et surveillance d’une maison'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Réparation d’une installation électrique'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /voir les demandes/i }),
    ).toHaveAttribute('href', '/requests')

    expect(
      screen.queryByRole('heading', { name: 'Suivi de mes demandes' }),
    ).not.toBeInTheDocument()
  })
})