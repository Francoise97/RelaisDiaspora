import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Users from './Users'

// Récupère la valeur d'une carte statistique à partir de son libellé
function statValue(label: string) {
  return screen.getByText(label).parentElement?.nextElementSibling?.textContent?.trim()
}

describe('page Gestion des utilisateurs', () => {
  it('affiche le titre, le bandeau démo, les statistiques et les utilisateurs', () => {
    render(<Users />)

    expect(
      screen.getByRole('heading', { name: 'Gestion des utilisateurs' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Mode démonstration')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Liste des comptes' })).toBeInTheDocument()

    expect(statValue('Utilisateurs affichés')).toBe('7')
    expect(statValue('Comptes actifs')).toBe('6')
    expect(statValue('Comptes suspendus')).toBe('1')
    expect(statValue('Intervenants')).toBe('2')

    expect(screen.getByText('Ama K.')).toBeInTheDocument()
    expect(screen.getByText('Koffi A.')).toBeInTheDocument()
    expect(screen.getByText('Mawuli D.')).toBeInTheDocument()
    expect(screen.getByText('Administrateur Démo')).toBeInTheDocument()

    expect(
      screen.getByText(/7 résultat\(s\) sur 7 compte\(s\) de démonstration\./),
    ).toBeInTheDocument()
  })

  it('filtre les utilisateurs par recherche texte', async () => {
    const user = userEvent.setup()
    render(<Users />)

    await user.type(screen.getByLabelText('Recherche'), 'Koffi')

    expect(screen.getByText('Koffi A.')).toBeInTheDocument()
    expect(screen.queryByText('Ama K.')).not.toBeInTheDocument()
    expect(
      screen.getByText(/1 résultat\(s\) sur 7 compte\(s\) de démonstration\./),
    ).toBeInTheDocument()
  })

  it('filtre les utilisateurs par rôle', async () => {
    const user = userEvent.setup()
    render(<Users />)

    await user.selectOptions(screen.getByLabelText('Rôle'), 'intervenant')

    expect(screen.getByText('Koffi A.')).toBeInTheDocument()
    expect(screen.getByText('Komlan B.')).toBeInTheDocument()
    expect(screen.queryByText('Ama K.')).not.toBeInTheDocument()
    expect(
      screen.getByText(/2 résultat\(s\) sur 7 compte\(s\) de démonstration\./),
    ).toBeInTheDocument()
  })

  it('filtre les utilisateurs par statut', async () => {
    const user = userEvent.setup()
    render(<Users />)

    await user.selectOptions(screen.getByLabelText('Statut'), 'suspended')

    expect(screen.getByText('Mawuli D.')).toBeInTheDocument()
    expect(screen.queryByText('Ama K.')).not.toBeInTheDocument()
    expect(
      screen.getByText(/1 résultat\(s\) sur 7 compte\(s\) de démonstration\./),
    ).toBeInTheDocument()
  })

  it('suspend puis réactive un utilisateur actif et met à jour les compteurs', async () => {
    const user = userEvent.setup()
    render(<Users />)

    const row = screen.getByText('Ama K.').closest('tr') as HTMLElement
    await user.click(within(row).getByRole('button', { name: 'Suspendre' }))

    expect(within(row).getByRole('button', { name: 'Réactiver' })).toBeInTheDocument()
    expect(within(row).getByText('Suspendu')).toBeInTheDocument()
    expect(statValue('Comptes actifs')).toBe('5')
    expect(statValue('Comptes suspendus')).toBe('2')

    await user.click(within(row).getByRole('button', { name: 'Réactiver' }))

    expect(within(row).getByRole('button', { name: 'Suspendre' })).toBeInTheDocument()
    expect(within(row).getByText('Actif')).toBeInTheDocument()
    expect(statValue('Comptes actifs')).toBe('6')
    expect(statValue('Comptes suspendus')).toBe('1')
  })

  it('désactive le bouton de suspension pour l’administrateur', () => {
    render(<Users />)

    const row = screen.getByText('Administrateur Démo').closest('tr') as HTMLElement
    expect(within(row).getByRole('button', { name: 'Suspendre' })).toBeDisabled()
  })

  it('affiche un état vide quand aucun utilisateur ne correspond', async () => {
    const user = userEvent.setup()
    render(<Users />)

    await user.type(screen.getByLabelText('Recherche'), 'zzzz')

    expect(screen.getByText('Aucun utilisateur trouvé')).toBeInTheDocument()
    expect(
      screen.getByText(/0 résultat\(s\) sur 7 compte\(s\) de démonstration\./),
    ).toBeInTheDocument()
  })
})