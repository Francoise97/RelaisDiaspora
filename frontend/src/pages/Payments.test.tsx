import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Payments from './Payments'

// Va chercher la valeur d'une carte statistique à partir de son libellé
// (filtre par <p> pour éviter les doublons éventuels avec les <option>)
function statValue(label: string) {
  const el = screen.getAllByText(label).find((n) => n.tagName === 'P')
  return el?.parentElement?.nextElementSibling?.textContent?.trim()
}

describe('page Gestion des paiements', () => {
  it('affiche le titre, les statistiques et les transactions', () => {
    render(<Payments />)

    expect(
      screen.getByRole('heading', { name: 'Gestion des paiements' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Mode démonstration')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Historique des transactions' }),
    ).toBeInTheDocument()

    expect(statValue('Transactions suivies')).toBe('10')
    expect(statValue('Fonds sécurisés')).toMatch(/12\s?500\s?FCFA/)
    expect(statValue('Paiements clôturés')).toMatch(/15\s?000\s?FCFA/)
    expect(statValue('Contestations et litiges')).toBe('2')

    expect(screen.getByText('RD-PAY-2026-0801')).toBeInTheDocument()
    expect(screen.getByText('RD-PAY-2026-0810')).toBeInTheDocument()
    expect(screen.getByText('Ama Johnson')).toBeInTheDocument()
    expect(screen.getByText('Merveille Tchalla')).toBeInTheDocument()

    expect(
      screen.getByText('10 transaction(s) affichée(s)'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'À propos des données affichées' }),
    ).toBeInTheDocument()
  })

  it('filtre les transactions par recherche texte', async () => {
    const user = userEvent.setup()
    render(<Payments />)

    await user.type(
      screen.getByPlaceholderText(/rechercher une référence/i),
      'Kossi',
    )

    expect(screen.getByText('Kossi Services')).toBeInTheDocument()
    expect(screen.queryByText('Paul Mensah')).not.toBeInTheDocument()
    expect(screen.getByText('1 transaction(s) affichée(s)')).toBeInTheDocument()
  })

  it('filtre les transactions par statut', async () => {
    const user = userEvent.setup()
    render(<Payments />)

    await user.selectOptions(screen.getByRole('combobox'), 'sequestre')

    expect(screen.getByText('RD-PAY-2026-0801')).toBeInTheDocument()
    expect(screen.queryByText('RD-PAY-2026-0802')).not.toBeInTheDocument()
    expect(screen.getByText('1 transaction(s) affichée(s)')).toBeInTheDocument()
  })

  it('affiche un état vide quand aucune transaction ne correspond', async () => {
    const user = userEvent.setup()
    render(<Payments />)

    await user.type(
      screen.getByPlaceholderText(/rechercher une référence/i),
      'zzzz',
    )

    expect(screen.getByText('Aucune transaction trouvée')).toBeInTheDocument()
    expect(screen.getByText('0 transaction(s) affichée(s)')).toBeInTheDocument()
  })
})