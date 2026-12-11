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
      name: 'Client test',
      role: 'client',
    },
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

describe('messagerie de la page Mission', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mocks.fetchMission.mockResolvedValue({
      id: 123,
      request_id: 10,
      client_id: 1,
      intervenant_id: 2,
      status: 'en_cours',
      steps: [],
    })

    mocks.fetchMessages.mockResolvedValue([])
    mocks.postMessage.mockResolvedValue({})
    mocks.addStep.mockResolvedValue({})
  })

  it('affiche le chargement des messages', async () => {
    const deferred = createDeferred<never[]>()
    mocks.fetchMessages.mockReturnValue(deferred.promise)

    setup()

    expect(
      screen.getByText('Chargement des messages...'),
    ).toBeInTheDocument()

    deferred.resolve([])
    expect(
      await screen.findByText(
        'Aucun message pour le moment. Commencez la conversation.',
      ),
    ).toBeInTheDocument()
  })

  it('affiche une erreur lorsque le chargement échoue', async () => {
    mocks.fetchMessages.mockRejectedValue(
      new Error('Erreur de connexion'),
    )

    setup()

    expect(
      await screen.findByText(
        /Impossible de charger les messages : Erreur de connexion/,
      ),
    ).toBeInTheDocument()
  })

  it('affiche un message lorsque la conversation est vide', async () => {
    setup()

    expect(
      await screen.findByText(
        'Aucun message pour le moment. Commencez la conversation.',
      ),
    ).toBeInTheDocument()
  })

  it('vide le champ après un envoi réussi', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByRole('textbox', {
      name: 'Votre message',
    })

    await user.type(input, 'Bonjour, ma commande avance ?')
    await user.click(screen.getByRole('button', { name: 'Envoyer' }))

    await waitFor(() => {
      expect(mocks.postMessage).toHaveBeenCalledWith(
        '123',
        'Bonjour, ma commande avance ?',
      )
      expect(input).toHaveValue('')
    })
  })

  it('conserve le texte lorsque l’envoi échoue', async () => {
    const user = userEvent.setup()

    mocks.postMessage.mockRejectedValue(
      new Error('Impossible d’envoyer le message'),
    )

    setup()

    const input = screen.getByRole('textbox', {
      name: 'Votre message',
    })

    await user.type(input, 'Je souhaite réessayer')
    await user.click(screen.getByRole('button', { name: 'Envoyer' }))

    expect(
      await screen.findByText('Impossible d’envoyer le message'),
    ).toBeInTheDocument()

    expect(input).toHaveValue('Je souhaite réessayer')
  })
  it('affiche le chargement de la mission', async () => {
    const deferred = createDeferred<never>()
    mocks.fetchMission.mockReturnValue(deferred.promise)

    setup()

    expect(screen.getByText('Chargement de la mission...')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Confirmer/ })).not.toBeInTheDocument()

    deferred.resolve({
      id: 123,
      request_id: 10,
      client_id: 1,
      intervenant_id: 2,
      status: 'en_cours',
      steps: [],
    } as never)

    expect(await screen.findByRole('button', { name: /Confirmer/ })).toBeInTheDocument()
  })

  it('affiche une erreur lorsque le chargement de la mission echoue', async () => {
    mocks.fetchMission.mockRejectedValue(new Error('Erreur mission'))

    setup()

    expect(
      await screen.findByText(/Impossible de charger la mission : Erreur mission/),
    ).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: /Confirmer/ })).not.toBeInTheDocument()
  })
})
