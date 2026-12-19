import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Offers from './Offers'

// Va chercher la valeur d'une carte statistique à partir de son libellé
// (filtre par <p> pour éviter les doublons avec les <option> du select)
function statValue(label: string) {
  const candidates = screen
    .getAllByText(label)
    .filter((el) => el.tagName === 'P')
  const el = candidates[0]
  return el?.parentElement?.nextElementSibling?.textContent?.trim()
}

describe('page Gestion des offres', () => {
  it('affiche le titre, le bandeau démo, les statistiques et les offres', () => {
    render(<Offers />)

    expect(
      screen.getByRole('heading', { name: 'Gestion des offres' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Mode démonstration')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Toutes les offres' }),
    ).toBeInTheDocument()

    expect(statValue('Total des offres')).toBe('7')
    expect(statValue('En attente')).toBe('3')
    expect(statValue('Acceptées')).toBe('3')
    expect(statValue('Prix moyen')).toMatch(/5\s?500\s?FCFA/)

    expect(screen.getByText('Kossi Services')).toBeInTheDocument()
    expect(screen.getByText('Ama Livraison')).toBeInTheDocument()
    expect(screen.getByText('Togo Express')).toBeInTheDocument()
    expect(screen.getByText('Eyram Assistance')).toBeInTheDocument()
    expect(screen.getByText('Koffi Rapide')).toBeInTheDocument()
    expect(screen.getByText('Maison Services')).toBeInTheDocument()
    expect(screen.getByText('Food Express')).toBeInTheDocument()

    expect(screen.getByText('7 offre(s) affichée(s)')).toBeInTheDocument()
    expect(
      screen.getByText('À propos des données affichées'),
    ).toBeInTheDocument()
  })

  it('filtre les offres par recherche texte', async () => {
    const user = userEvent.setup()
    render(<Offers />)

    await user.type(
      screen.getByPlaceholderText(/rechercher une demande/i),
      'Kossi',
    )

    expect(screen.getByText('Kossi Services')).toBeInTheDocument()
    expect(screen.queryByText('Ama Livraison')).not.toBeInTheDocument()
    expect(screen.getByText('1 offre(s) affichée(s)')).toBeInTheDocument()
  })

  it('filtre les offres par statut', async () => {
    const user = userEvent.setup()
    render(<Offers />)

    await user.selectOptions(screen.getByRole('combobox'), 'pending')

    expect(screen.getByText('3 offre(s) affichée(s)')).toBeInTheDocument()
    expect(screen.getByText('Kossi Services')).toBeInTheDocument()
    expect(screen.getByText('Togo Express')).toBeInTheDocument()
    expect(screen.getByText('Maison Services')).toBeInTheDocument()
    expect(screen.queryByText('Ama Livraison')).not.toBeInTheDocument()
  })

  it('affiche un état vide quand aucune offre ne correspond', async () => {
    const user = userEvent.setup()
    render(<Offers />)

    await user.type(
      screen.getByPlaceholderText(/rechercher une demande/i),
      'zzzz',
    )

    expect(screen.getByText('Aucune offre trouvée')).toBeInTheDocument()
    expect(screen.getByText('0 offre(s) affichée(s)')).toBeInTheDocument()
  })
})