import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    useAuth: vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
    useAuth: mocks.useAuth,
}))

import Home from './Home'

function setup(user: { id: number; name: string; role: string } | null) {
    mocks.useAuth.mockReturnValue({ user })
    render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>,
    )
}

describe('page d’accueil', () => {
    beforeEach(() => {
        mocks.useAuth.mockReset()
    })

    it('présente le titre, les sections et les appels à l’action pour un visiteur', () => {
        setup(null)

        expect(
            screen.getByRole('heading', { name: /organisez une mission en toute confiance/i }),
        ).toBeInTheDocument()

        expect(screen.getByText(/depuis l['’]étranger, agir au pays/i)).toBeInTheDocument()
        expect(screen.getByText('405,8 Mds')).toBeInTheDocument()

        expect(screen.getByRole('heading', { name: 'Comment ça marche' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Quatre types de missions' })).toBeInTheDocument()
        expect(
            screen.getByRole('heading', { name: 'Ce qui change avec Relais Diaspora' }),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', { name: 'La confiance par défaut' }),
        ).toBeInTheDocument()
        expect(
            screen.getByRole('heading', { name: 'Des phrases concrètes, par rôle' }),
        ).toBeInTheDocument()

        // Deux CTA « Commencer » (hero + bloc final), tous vers /login
        const commence = screen.getAllByRole('link', { name: /commencer/i })
        expect(commence).toHaveLength(2)
        commence.forEach((lien) => expect(lien).toHaveAttribute('href', '/login'))

        const connexion = screen.getByRole('link', { name: /se connecter/i })
        expect(connexion).toHaveAttribute('href', '/login')
    })

    it('adapte les appels à l’action quand un utilisateur est connecté', () => {
        setup({ id: 1, name: 'Akouvi', role: 'client' })

        const publier = screen.getAllByRole('link', { name: /publier une demande/i })
        expect(publier).toHaveLength(2)
        publier.forEach((lien) => expect(lien).toHaveAttribute('href', '/requests/new'))

        const demandes = screen.getByRole('link', { name: /voir les demandes/i })
        expect(demandes).toHaveAttribute('href', '/requests')

        expect(screen.queryByRole('link', { name: /se connecter/i })).not.toBeInTheDocument()
    })

    it('affiche les quatre types de missions et les personas', () => {
        setup(null)

        for (const titre of ['Courses', 'Services', 'Maison vide', 'Construction']) {
            expect(screen.getByRole('heading', { name: titre })).toBeInTheDocument()
        }

        expect(screen.getByText(/Akouvi, Montréal/i)).toBeInTheDocument()
        expect(screen.getByText(/Koffi, livreur à Lomé/i)).toBeInTheDocument()
    })
})