import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Settings from './Settings'

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: mocks.useAuth,
}))

const STORAGE_KEY = 'rd-admin-preferences'

function setup() {
  render(<Settings />)
}

describe('page Paramètres', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mocks.useAuth.mockReturnValue({
      user: {
        id: 7,
        name: 'Ama Kossi',
        pseudonym: 'AmaAdmin',
        role: 'administrateur',
        status: 'active',
      },
      isDemo: false,
    })
  })

  it('affiche le profil de l’administrateur connecté et les préférences par défaut', () => {
    setup()

    expect(
      screen.getByRole('heading', { name: 'Paramètres' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Mon profil administrateur' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Ama Kossi').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('@AmaAdmin')).toBeInTheDocument()
    expect(screen.getByText('AK')).toBeInTheDocument()
    expect(screen.getAllByText('Administrateur').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Compte actif')).toBeInTheDocument()

    expect(
      screen.getByLabelText(/notifications visuelles/i),
    ).toBeChecked()
    expect(
      screen.getByLabelText(/affichage compact des tableaux/i),
    ).not.toBeChecked()
    expect(
      screen.getByLabelText(/confirmation avant les actions importantes/i),
    ).toBeChecked()
  })

  it('affiche les valeurs de repli quand aucun utilisateur n’est fourni', () => {
    mocks.useAuth.mockReturnValue({ user: null, isDemo: true })
    setup()

    expect(screen.getAllByText('Administrateur').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('@administrateur')).toBeInTheDocument()
    expect(screen.getByText('AD')).toBeInTheDocument()
    expect(screen.getByText('Démonstration')).toBeInTheDocument()
    expect(screen.getByText('Compte inconnu')).toBeInTheDocument()
  })

  it('enregistre les préférences dans localStorage', async () => {
    const user = userEvent.setup()
    setup()

    const compact = screen.getByLabelText(/affichage compact des tableaux/i)
    await user.click(compact)

    await user.click(
      screen.getByRole('button', { name: 'Enregistrer les préférences' }),
    )

    expect(
      screen.getByText(/préférences ont été enregistrées/i),
    ).toBeInTheDocument()

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    expect(stored).toEqual({
      visualNotifications: true,
      compactTables: true,
      confirmActions: true,
    })
  })

  it('restaure les valeurs par défaut et met à jour localStorage', async () => {
    const user = userEvent.setup()
    setup()

    // On modifie les préférences
    await user.click(screen.getByLabelText(/notifications visuelles/i))
    await user.click(
      screen.getByLabelText(/confirmation avant les actions importantes/i),
    )

    await user.click(
      screen.getByRole('button', { name: 'Restaurer les valeurs par défaut' }),
    )

    expect(
      screen.getByText(/préférences par défaut ont été restaurées/i),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/notifications visuelles/i)).toBeChecked()
    expect(
      screen.getByLabelText(/confirmation avant les actions importantes/i),
    ).toBeChecked()
    expect(
      screen.getByLabelText(/affichage compact des tableaux/i),
    ).not.toBeChecked()

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    expect(stored).toEqual({
      visualNotifications: true,
      compactTables: false,
      confirmActions: true,
    })
  })

  it('charge les préférences existantes depuis localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        visualNotifications: false,
        compactTables: true,
        confirmActions: false,
      }),
    )

    setup()

    expect(
      screen.getByLabelText(/notifications visuelles/i),
    ).not.toBeChecked()
    expect(
      screen.getByLabelText(/affichage compact des tableaux/i),
    ).toBeChecked()
    expect(
      screen.getByLabelText(/confirmation avant les actions importantes/i),
    ).not.toBeChecked()
  })

  it('affiche une erreur si l’enregistrement dans localStorage échoue', async () => {
    const user = userEvent.setup()
    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementationOnce(() => {
        throw new Error('quota exceeded')
      })

    setup()

    await user.click(
      screen.getByRole('button', { name: 'Enregistrer les préférences' }),
    )

    expect(
      screen.getByText(/impossible d’enregistrer les préférences/i),
    ).toBeInTheDocument()

    setItemSpy.mockRestore()
  })
})