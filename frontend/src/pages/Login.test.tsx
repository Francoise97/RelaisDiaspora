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
    expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
    expect(screen.queryByLabelText(/Pseudonyme/)).not.toBeInTheDocument()
  })

  it("ajoute le pseudonyme et le rôle quand on crée un compte", async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Créer un compte' }))
    expect(screen.getByRole('heading', { name: 'Créer un compte' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Pseudonyme/)).toBeInTheDocument()
    expect(screen.getByLabelText('Rôle')).toBeInTheDocument()
  })
})
