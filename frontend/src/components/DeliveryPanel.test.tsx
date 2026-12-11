import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeliveryPanel from './DeliveryPanel'

const mocks = vi.hoisted(() => ({
  deliverMission: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
  deliverMission: mocks.deliverMission,
}))

vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) =>
    error instanceof Error ? error.message : 'Une erreur est survenue',
}))

function setup(props: {
  missionId?: string
  status?: string
  role?: string
  code?: string
} = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <DeliveryPanel
        missionId={props.missionId ?? '123'}
        status={props.status ?? 'en_route'}
        role={props.role ?? 'intervenant'}
        code={props.code}
      />
    </QueryClientProvider>,
  )
}

describe('composant DeliveryPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.deliverMission.mockResolvedValue({})
  })

  it('affiche le code au client', () => {
    setup({
      role: 'client',
      status: 'en_route',
      code: '123456',
    })

    expect(screen.getByText('Code de livraison')).toBeInTheDocument()
    expect(
      screen.getByLabelText('Code de livraison : 1 2 3 4 5 6'),
    ).toBeInTheDocument()
  })

  it('indique que le code est indisponible lorsqu’il manque', () => {
    setup({
      role: 'client',
      status: 'en_route',
    })

    expect(
      screen.getByText(/code n.est pas encore disponible/i),
    ).toBeInTheDocument()
  })

  it('désactive le bouton si le code est incomplet', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByPlaceholderText('000000')
    const button = screen.getByRole('button', { name: 'Valider' })

    await user.type(input, '12345')

    expect(button).toBeDisabled()
    expect(mocks.deliverMission).not.toHaveBeenCalled()
  })

  it('nettoie la saisie et envoie les six chiffres', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByPlaceholderText('000000')

    await user.type(input, '12a 34-56')

    expect(input).toHaveValue('123456')

    await user.click(screen.getByRole('button', { name: 'Valider' }))

    await waitFor(() => {
      expect(mocks.deliverMission).toHaveBeenCalledWith('123', '123456')
    })
  })

  it('affiche une erreur si la validation échoue', async () => {
    const user = userEvent.setup()

    mocks.deliverMission.mockRejectedValue(
      new Error('Code incorrect'),
    )

    setup()

    await user.type(
      screen.getByPlaceholderText('000000'),
      '123456',
    )

    await user.click(screen.getByRole('button', { name: 'Valider' }))

    expect(
      await screen.findByText('Code incorrect'),
    ).toBeInTheDocument()
  })

  it('confirme la livraison et vide le champ après succès', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByPlaceholderText('000000')

    await user.type(input, '654321')
    await user.click(screen.getByRole('button', { name: 'Valider' }))

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Livraison validée')

    expect(input).toHaveValue('')
  })
})
