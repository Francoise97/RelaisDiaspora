import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeliveryPanel from './DeliveryPanel'

const mocks = vi.hoisted(() => ({
  confirmDelivery: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
  confirmDelivery: mocks.confirmDelivery,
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

  return render(
    <QueryClientProvider client={queryClient}>
      <DeliveryPanel
        missionId={props.missionId ?? '123'}
        status={props.status ?? 'livree'}
        role={props.role ?? 'client'}
        code={props.code}
      />
    </QueryClientProvider>,
  )
}

describe('composant DeliveryPanel (confirmation de la remise)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.confirmDelivery.mockResolvedValue({})
  })

  it('affiche le code de remise au client pendant la mission', () => {
    setup({ status: 'en_route', code: 'AB12CD34' })

    expect(screen.getByText('Code de remise')).toBeInTheDocument()
    expect(screen.getByLabelText('Code de remise : A B 1 2 C D 3 4')).toBeInTheDocument()
  })

  it('indique que le code est indisponible lorsqu’il manque', () => {
    setup({ status: 'en_route' })

    expect(screen.getByText(/code n.est pas encore disponible/i)).toBeInTheDocument()
  })

  it('n’affiche rien à l’intervenant', () => {
    const { container } = setup({ role: 'intervenant', status: 'en_route' })

    expect(container).toBeEmptyDOMElement()
  })

  it('désactive le bouton si le code est incomplet', async () => {
    const user = userEvent.setup()
    setup()

    await user.type(screen.getByPlaceholderText('XXXXXXXX'), 'AB12CD3')

    expect(screen.getByRole('button', { name: 'Confirmer la réception' })).toBeDisabled()
    expect(mocks.confirmDelivery).not.toHaveBeenCalled()
  })

  it('nettoie la saisie et envoie les huit caractères', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByPlaceholderText('XXXXXXXX')
    await user.type(input, 'ab12 cd-34')

    expect(input).toHaveValue('AB12CD34')

    await user.click(screen.getByRole('button', { name: 'Confirmer la réception' }))

    await waitFor(() => {
      expect(mocks.confirmDelivery).toHaveBeenCalledWith('123', 'AB12CD34')
    })
  })

  it('affiche une erreur si le code est refusé', async () => {
    const user = userEvent.setup()
    mocks.confirmDelivery.mockRejectedValue(new Error('Le code de remise est incorrect.'))
    setup()

    await user.type(screen.getByPlaceholderText('XXXXXXXX'), 'AB12CD34')
    await user.click(screen.getByRole('button', { name: 'Confirmer la réception' }))

    expect(await screen.findByText('Le code de remise est incorrect.')).toBeInTheDocument()
  })

  it('confirme la réception et vide le champ après succès', async () => {
    const user = userEvent.setup()
    setup()

    const input = screen.getByPlaceholderText('XXXXXXXX')
    await user.type(input, 'ZZ99YY88')
    await user.click(screen.getByRole('button', { name: 'Confirmer la réception' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Réception confirmée')
    expect(input).toHaveValue('')
  })
})
