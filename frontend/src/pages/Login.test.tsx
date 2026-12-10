import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import Login from './Login'

function setup() {
  localStorage.clear()

  render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('page de connexion', () => {
  it('affiche le formulaire de connexion par défaut', () => {
    setup()

    expect(screen.getByRole('heading', { name: 'RelaisDiaspora' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bienvenue !' })).toBeInTheDocument()
    expect(screen.getByLabelText('Adresse e-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
    expect(screen.queryByLabelText('Pseudonyme')).not.toBeInTheDocument()
  })

  it("ajoute le pseudonyme et le profil quand on crée un compte", async () => {
    const user = userEvent.setup()
    setup()

    await user.click(
      screen.getByRole('button', { name: /Pas encore de compte/ }),
    )

    expect(
      screen.getByRole('heading', { name: 'Créer votre compte' }),
    ).toBeInTheDocument()

    expect(screen.getByLabelText('Pseudonyme')).toBeInTheDocument()
    expect(screen.getByLabelText('Votre profil')).toBeInTheDocument()
    expect(screen.getByLabelText('Nom complet')).toBeInTheDocument()
    expect(screen.getByLabelText('Téléphone')).toBeInTheDocument()
  })

  it('permet de revenir au formulaire de connexion', async () => {
    const user = userEvent.setup()
    setup()

    await user.click(
      screen.getByRole('button', { name: /Pas encore de compte/ }),
    )

    await user.click(
      screen.getByRole('button', { name: "J'ai déjà un compte" }),
    )

    expect(
      screen.getByRole('heading', { name: 'Bienvenue !' }),
    ).toBeInTheDocument()

    expect(screen.queryByLabelText('Pseudonyme')).not.toBeInTheDocument()
  })
})
