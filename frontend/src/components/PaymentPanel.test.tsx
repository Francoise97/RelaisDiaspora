import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PaymentPanel from './PaymentPanel'

const mocks = vi.hoisted(() => ({
  fetchMissionPayment: vi.fn(),
  createPayment: vi.fn(),
  requestPayout: vi.fn(),
  confirmReceipt: vi.fn(),
  openDispute: vi.fn(),
  auth: { role: 'client' },
}))

vi.mock('../api/endpoints', () => ({
  fetchMissionPayment: mocks.fetchMissionPayment,
  createPayment: mocks.createPayment,
  requestPayout: mocks.requestPayout,
  confirmReceipt: mocks.confirmReceipt,
  openDispute: mocks.openDispute,
}))

vi.mock('../api/client', () => ({
  errorMessage: (error: unknown) => (error instanceof Error ? error.message : 'Une erreur est survenue'),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, name: 'Test', role: mocks.auth.role } }),
}))

const payment = (status: string) => ({ id: 5, reference: 'SIM-1', mission_id: 123, amount: 15000, currency: 'XOF', status })

function setup(missionStatus = 'attribuee') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <PaymentPanel missionId="123" missionStatus={missionStatus} />
    </QueryClientProvider>,
  )
}

describe('panneau de paiement', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mocks.auth.role = 'client'
    mocks.fetchMissionPayment.mockResolvedValue(null)
  })

  it('le client initie le paiement et voit le statut renvoyé par le serveur', async () => {
    const user = userEvent.setup()
    mocks.createPayment.mockResolvedValue(payment('attente_fonds'))
    setup('attribuee')

    await user.click(await screen.findByRole('button', { name: 'Initier le paiement' }))

    await waitFor(() => expect(mocks.createPayment).toHaveBeenCalledWith(123))
    expect(await screen.findByText(/confirmation des fonds par la banque/)).toBeInTheDocument()
  })

  it('n’enregistre aucune copie du paiement dans le navigateur', async () => {
    const user = userEvent.setup()
    mocks.createPayment.mockResolvedValue(payment('attente_fonds'))
    setup('attribuee')

    await user.click(await screen.findByRole('button', { name: 'Initier le paiement' }))
    await screen.findByText(/confirmation des fonds/)

    expect(Object.keys(localStorage).filter((k) => k.startsWith('rd-payment'))).toEqual([])
  })

  it('signale que le statut est indisponible si le serveur ne fournit pas la route', async () => {
    mocks.fetchMissionPayment.mockRejectedValue(new Error('404'))
    mocks.auth.role = 'intervenant'
    setup('en_cours')

    expect(await screen.findByText(/Statut du paiement indisponible/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Initier/ })).not.toBeInTheDocument()
  })

  it('l’intervenant n’a rien à faire s’il n’y a pas de paiement', async () => {
    mocks.auth.role = 'intervenant'
    setup('attribuee')

    expect(await screen.findByText('Aucun paiement initié pour cette mission.')).toBeInTheDocument()
  })

  it('le client débloque le paiement avec son code de remise et reçoit le code de confirmation', async () => {
    const user = userEvent.setup()
    mocks.fetchMissionPayment.mockResolvedValue(payment('sequestre'))
    mocks.requestPayout.mockResolvedValue({ status: 'attente_confirmation', confirmationCode: '123456' })
    setup('confirme')

    const input = await screen.findByPlaceholderText('XXXXXXXX')
    await user.type(input, 'ab12 cd34')
    await user.click(screen.getByRole('button', { name: 'Débloquer le paiement' }))

    await waitFor(() => expect(mocks.requestPayout).toHaveBeenCalledWith(5, 'AB12CD34'))
    expect(await screen.findByLabelText('Code de confirmation : 1 2 3 4 5 6')).toBeInTheDocument()
  })

  it('le client ne peut pas débloquer tant que la remise n’est pas confirmée', async () => {
    mocks.fetchMissionPayment.mockResolvedValue(payment('sequestre'))
    setup('livree')

    expect(await screen.findByText(/Confirmez la réception/)).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('XXXXXXXX')).not.toBeInTheDocument()
  })

  it('l’intervenant clôture le paiement avec le code à 6 chiffres', async () => {
    const user = userEvent.setup()
    mocks.auth.role = 'intervenant'
    mocks.fetchMissionPayment.mockResolvedValue(payment('attente_confirmation'))
    mocks.confirmReceipt.mockResolvedValue({ status: 'cloture' })
    setup('confirme')

    const input = await screen.findByPlaceholderText('000000')
    await user.type(input, '12a345 6')
    expect(input).toHaveValue('123456')
    await user.click(screen.getByRole('button', { name: 'Confirmer et clôturer' }))

    await waitFor(() => expect(mocks.confirmReceipt).toHaveBeenCalledWith(5, '123456'))
    expect(await screen.findByRole('status')).toHaveTextContent(/Paiement cl.tur/)
  })

  it('le client ouvre un litige avec son motif', async () => {
    const user = userEvent.setup()
    mocks.fetchMissionPayment.mockResolvedValue(payment('sequestre'))
    mocks.openDispute.mockResolvedValue({})
    setup('livree')

    await user.click(await screen.findByRole('button', { name: /Contester/ }))
    await user.type(screen.getByLabelText('Pourquoi contestez-vous ?'), 'Colis incomplet')
    await user.click(screen.getByRole('button', { name: 'Ouvrir le litige' }))

    await waitFor(() => expect(mocks.openDispute).toHaveBeenCalledWith('123', 'Colis incomplet'))
    expect(await screen.findByText(/Litige en cours/)).toBeInTheDocument()
  })

  it('affiche l’erreur du serveur', async () => {
    const user = userEvent.setup()
    mocks.createPayment.mockRejectedValue(new Error('Cette transition de paiement n’est pas autorisée.'))
    setup('attribuee')

    await user.click(await screen.findByRole('button', { name: 'Initier le paiement' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Cette transition de paiement n’est pas autorisée.')
  })
})
