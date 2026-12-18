import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    getCallToken: vi.fn(),
}))

vi.mock('../api/endpoints', () => ({
    getCallToken: mocks.getCallToken,
}))

vi.mock('livekit-client', () => {
    class FakeRoom {
        listeners: Record<string, (...args: unknown[]) => void> = {}
        localParticipant = { setMicrophoneEnabled: vi.fn().mockResolvedValue(undefined) }
        connect = vi.fn().mockResolvedValue(undefined)
        disconnect = vi.fn().mockResolvedValue(undefined)
        on = vi.fn((event: string, cb: (...args: unknown[]) => void) => {
            this.listeners[event] = cb
        })
    }
    return {
        Room: FakeRoom,
        RoomEvent: {
            TrackSubscribed: 'trackSubscribed',
            TrackUnsubscribed: 'trackUnsubscribed',
            Disconnected: 'disconnected',
        },
    }
})

import CallPanel from './CallPanel'

describe('CallPanel', () => {
    beforeEach(() => {
        mocks.getCallToken.mockReset()
    })

    it('affiche le bouton et le badge « Prêt » au départ', () => {
        render(<CallPanel missionId="42" />)
        expect(screen.getByRole('button', { name: /démarrer l’appel/i })).toBeInTheDocument()
        expect(screen.getByText(/prêt/i)).toBeInTheDocument()
    })

    it('demande un jeton puis passe en communication', async () => {
        mocks.getCallToken.mockResolvedValue({ token: 'abc', url: 'ws://livekit.test' })
        const user = userEvent.setup()
        render(<CallPanel missionId="42" />)

        await user.click(screen.getByRole('button', { name: /démarrer l’appel/i }))

        await waitFor(() =>
            expect(mocks.getCallToken).toHaveBeenCalledWith('42'),
        )
        expect(await screen.findByText(/en communication/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /raccrocher/i })).toBeInTheDocument()
    })

    it('affiche un message clair si la route appel est indisponible', async () => {
        mocks.getCallToken.mockRejectedValue({
            isAxiosError: true,
            response: { data: { message: 'Not Found' } },
        })
        const user = userEvent.setup()
        render(<CallPanel missionId="42" />)

        await user.click(screen.getByRole('button', { name: /démarrer l’appel/i }))

        expect(await screen.findByRole('alert')).toHaveTextContent(/not found/i)
        expect(screen.getByText(/indisponible/i)).toBeInTheDocument()
    })
})