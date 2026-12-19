import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Statistics from './Statistics'

function statValue(label: string) {
  const el = screen.getAllByText(label).find((n) => n.tagName === 'P')
  return el?.parentElement?.nextElementSibling?.textContent?.trim()
}

describe('page Statistiques et analyses', () => {
  it('affiche le titre, les sections et les statistiques par défaut (12 mois)', () => {
    render(<Statistics />)

    expect(
      screen.getByRole('heading', { name: 'Statistiques et analyses' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Mode démonstration')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Activité de la plateforme' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Types de demandes' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'État des missions' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'À propos de ces statistiques' }),
    ).toBeInTheDocument()

    expect(statValue('Utilisateurs inscrits')).toMatch(/1\s?248/)
    expect(statValue('Demandes reçues')).toBe('356')
    expect(statValue('Missions réalisées')).toBe('124')
    expect(statValue('Volume des paiements')).toMatch(/8\s?720\s?000\s?FCFA/)

    expect(screen.getByText('Jan')).toBeInTheDocument()
    expect(screen.queryByText('Lun')).not.toBeInTheDocument()
  })

  it('met à jour les statistiques et le graphique au changement de période', async () => {
    const user = userEvent.setup()
    render(<Statistics />)

    expect(statValue('Demandes reçues')).toBe('356')

    await user.click(screen.getByRole('button', { name: '7 jours' }))
    expect(statValue('Demandes reçues')).toBe('48')
    expect(statValue('Missions réalisées')).toBe('31')
    expect(statValue('Volume des paiements')).toMatch(/485\s?000\s?FCFA/)
    expect(screen.getByText('Lun')).toBeInTheDocument()
    expect(screen.queryByText('Jan')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '30 jours' }))
    expect(statValue('Demandes reçues')).toBe('186')
    expect(statValue('Volume des paiements')).toMatch(/2\s?180\s?000\s?FCFA/)
    expect(screen.getByText('Semaine 1')).toBeInTheDocument()
    expect(screen.queryByText('Lun')).not.toBeInTheDocument()
  })

  it('affiche la répartition des demandes et l’état des missions', () => {
    render(<Statistics />)

    expect(screen.getByText('Courses')).toBeInTheDocument()
    expect(screen.getByText('Services')).toBeInTheDocument()
    expect(screen.getByText('Maison vide')).toBeInTheDocument()
    expect(screen.getByText('Construction')).toBeInTheDocument()
    expect(screen.getByText('142')).toBeInTheDocument()
    expect(screen.getByText('107')).toBeInTheDocument()
    expect(screen.getByText('71')).toBeInTheDocument()
    expect(screen.getByText('36')).toBeInTheDocument()

    expect(screen.getByText('Terminées')).toBeInTheDocument()
    expect(screen.getByText('En cours')).toBeInTheDocument()
    expect(screen.getByText('Annulées')).toBeInTheDocument()
    expect(screen.getByText('72')).toBeInTheDocument()
    expect(screen.getByText('38')).toBeInTheDocument()
    expect(screen.getByText('14')).toBeInTheDocument()
  })
})