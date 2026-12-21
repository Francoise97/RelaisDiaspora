import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Mission from './Mission'

const mocks = vi.hoisted(() => ({
  fetchMission: vi.fn(),
  fetchMessages: vi.fn(),
  postMessage: vi.fn(),
  addStep: vi.fn(),
  auth: { role: 'client' },
}))

vi.mock('../api/endpoints', () => ({
  fetchMission: mocks.fetchMission,
  fetchMessages: mocks.fetchMessages,
  postMessage: mocks.postMessage,
  addStep: mocks.addStep,
}))

vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) =>
    error instanceof Error ? error.message : 'Une erreur est survenue',
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      name: 'Utilisateur test',
      role: mocks.auth.role,
    },
    isDemo: mocks.auth.isDemo,
  }),
}))

vi.mock('../components/DeliveryPanel', () => ({
  default: () => null,
}))

vi.mock('../components/MissionHistory', () => ({
  default: () => null,
}))

vi.mock('../components/PaymentPanel', () => ({
  default: () => null,
}))

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/missions/123']}>
        <Routes>
          <Route path="/missions/:id" element={<Mission />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function createDeferred<T>() {
  let resolve!: (value: T) => void

  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise
  })

  return { promise, resolve }
}

const missionWith = (status: string) => ({
  id: 123,
  request_id: 10,
  client_id: 1,
  intervenant_id: 2,
  status,
  steps: [],
})

describe('messagerie de la page Mission', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.role = 'client'

    mocks.fetchMission.mockResolvedValue(missionWith('en_cours'))
    mocks.fetchMessages.mockResolvedValue([])
    mocks.postMessage.mockResolvedValue({})
    mocks.addStep.mockResolvedValue({})
  })

  it('affiche le chargement des messages', async () => {
    const deferred = createDeferred<never[]>()
    mocks.fetchMessages.mockReturnValue(deferred.promise)

    setup()

    expect(screen.getByText('Chargement des messages...')).toBeInTheDocument()

    deferred.resolve([])
    expect(
      await screen.findByText('Aucun message pour le moment. Commencez la conversation.'),
    ).toBeInTheDocument()
  })

  it('affiche une erreur lorsque le chargement échoue', async () => {
    mocks.fetchMessages.mockRejectedValue(new Error('Erreur de connexion'))

    setup()

    expect(
      await screen.findByText(/Impossible de charger les messages : Erreur de connexion/),
    ).toBeInTheDocument()
  })

  it('affiche un message lorsque la conversation est vide', async () => {
    setup()

    expect(
      await screen.findByText('Aucun message pour le moment. Commencez la conversation.'),
    ).toBeInTheDocument()
  })

  it('vide le champ après un envoi réussi', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByRole('textbox', { name: 'Votre message' })

    await user.type(input, 'Bonjour, ma commande avance ?')
    await user.click(screen.getByRole('button', { name: 'Envoyer' }))

    await waitFor(() => {
      expect(mocks.postMessage).toHaveBeenCalledWith('123', 'Bonjour, ma commande avance ?')
      expect(input).toHaveValue('')
    })
  })

  it('conserve le texte lorsque l’envoi échoue', async () => {
    const user = userEvent.setup()

    mocks.postMessage.mockRejectedValue(new Error('Impossible d’envoyer le message'))

    setup()

    const input = screen.getByRole('textbox', { name: 'Votre message' })

    await user.type(input, 'Je souhaite réessayer')
    await user.click(screen.getByRole('button', { name: 'Envoyer' }))

    expect(await screen.findByText('Impossible d’envoyer le message')).toBeInTheDocument()
    expect(input).toHaveValue('Je souhaite réessayer')
  })

  it('affiche le chargement de la mission puis ses étapes', async () => {
    const deferred = createDeferred<never>()
    mocks.fetchMission.mockReturnValue(deferred.promise)

    setup()

    expect(screen.getByText('Chargement de la mission...')).toBeInTheDocument()
    expect(screen.queryByText('Livrée')).not.toBeInTheDocument()

    deferred.resolve(missionWith('en_cours') as never)

    expect(await screen.findByText('Livrée')).toBeInTheDocument()
  })

  it('affiche une erreur lorsque le chargement de la mission echoue', async () => {
    mocks.fetchMission.mockRejectedValue(new Error('Erreur mission'))

    setup()

    expect(
      await screen.findByText(/Impossible de charger la mission : Erreur mission/),
    ).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: /Déclarer|Confirmer/ })).not.toBeInTheDocument()
  })
})

describe('progression de la mission', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.auth.role = 'client'
    mocks.fetchMission.mockResolvedValue(missionWith('en_cours'))
    mocks.fetchMessages.mockResolvedValue([])
    mocks.addStep.mockResolvedValue({})
  })

  it('le client n’a aucun bouton de progression, même à « en cours » ou « livrée »', async () => {
    for (const status of ['en_cours', 'livree']) {
      mocks.fetchMission.mockResolvedValue(missionWith(status))
      const { unmount } = renderAndKeep()
      expect(await screen.findByText('Livrée')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Déclarer|Confirmer/ })).not.toBeInTheDocument()
      unmount()
    }
  })

  it('l’intervenant déclare l’étape suivante : la preuve est obligatoire en photo', async () => {
    const user = userEvent.setup()
    mocks.auth.role = 'intervenant'
    setup()

    await user.click(await screen.findByRole('button', { name: 'Déclarer : Preuve déposée' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/photo de preuve est obligatoire/i)
    expect(mocks.addStep).not.toHaveBeenCalled()
  })

  it('envoie la photo de preuve avec l’étape', async () => {
    const user = userEvent.setup()
    mocks.auth.role = 'intervenant'
    setup()

    const file = new File(['x'], 'preuve.png', { type: 'image/png' })
    await user.upload(await screen.findByLabelText(/Photo de preuve/), file)
    await user.type(screen.getByLabelText('Commentaire (facultatif)'), 'Colis remis au portail')
    await user.click(screen.getByRole('button', { name: 'Déclarer : Preuve déposée' }))

    await waitFor(() => {
      expect(mocks.addStep).toHaveBeenCalledWith('123', 'preuve_deposee', {
        description: 'Colis remis au portail',
        photo: file,
      })
    })
  })

  it('l’intervenant peut déclarer « livrée » sans photo', async () => {
    const user = userEvent.setup()
    mocks.auth.role = 'intervenant'
    mocks.fetchMission.mockResolvedValue(missionWith('en_route'))
    setup()

    await user.click(await screen.findByRole('button', { name: 'Déclarer : Livrée' }))

    await waitFor(() => {
      expect(mocks.addStep).toHaveBeenCalledWith('123', 'livree', { description: undefined, photo: undefined })
    })
  })

  it('une fois « livrée », l’intervenant attend la confirmation du client', async () => {
    mocks.auth.role = 'intervenant'
    mocks.fetchMission.mockResolvedValue(missionWith('livree'))
    setup()

    expect(await screen.findByText('Livrée')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Déclarer/ })).not.toBeInTheDocument()
  })
})

// Variante de setup() qui renvoie aussi unmount (pour boucler sur plusieurs statuts)
function renderAndKeep() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/missions/123']}>
        <Routes>
          <Route path="/missions/:id" element={<Mission />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('mode démonstration', () => {
  it('affiche la mission fictive et le panneau d’appel même si l’API échoue', () => {
    mocks.auth.isDemo = true
    mocks.fetchMission.mockRejectedValue(new Error('boom'))
    mocks.fetchMessages.mockRejectedValue(new Error('boom'))
    setup()

    expect(screen.getByText(/mode démonstration/i)).toBeInTheDocument()
    expect(screen.getByText(/suivi de mission #123/i)).toBeInTheDocument()
    expect(screen.getByText(/appel audio/i)).toBeInTheDocument()
    expect(screen.queryByText(/impossible de charger la mission/i)).not.toBeInTheDocument()
    expect(screen.getByText('Bonjour, où en est ma commande ?')).toBeInTheDocument()
  })
})