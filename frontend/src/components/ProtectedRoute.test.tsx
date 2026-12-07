import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import ProtectedRoute from './ProtectedRoute'

describe('ProtectedRoute', () => {
  it('renvoie un visiteur non connecté vers la page de connexion', () => {
    localStorage.clear()
    render(
      <MemoryRouter initialEntries={['/requests']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<p>Page de connexion</p>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/requests" element={<p>Liste privée</p>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Page de connexion')).toBeInTheDocument()
    expect(screen.queryByText('Liste privée')).not.toBeInTheDocument()
  })
})
