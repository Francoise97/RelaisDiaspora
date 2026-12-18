import { useEffect, useRef, useState } from 'react'
import type { Room as RoomType } from 'livekit-client'
import { errorMessage } from '../api/client'
import { getCallToken } from '../api/endpoints'
import { Alert, Button, Card } from './ui'

type CallState = 'idle' | 'connecting' | 'connected' | 'error'

export default function CallPanel({ missionId }: { missionId: string }) {
    const [state, setState] = useState<CallState>('idle')
    const [error, setError] = useState<string | null>(null)
    const roomRef = useRef<RoomType | null>(null)
    const audioHostRef = useRef<HTMLDivElement | null>(null)

    async function cleanupRoom() {
        try {
            await roomRef.current?.disconnect()
        } catch {
            // on ignore : on est en train de raccrocher
        }
        roomRef.current = null
        if (audioHostRef.current) audioHostRef.current.innerHTML = ''
    }

    async function start() {
        setError(null)
        setState('connecting')
        try {
            const { token, url } = await getCallToken(missionId)
            const { Room, RoomEvent } = await import('livekit-client')

            const room = new Room({ adaptiveStream: true, dynacast: true })
            roomRef.current = room

            room.on(RoomEvent.TrackSubscribed, (track) => {
                if (track.kind === 'audio' && audioHostRef.current) {
                    const el = track.attach()
                    audioHostRef.current.appendChild(el)
                }
            })
            room.on(RoomEvent.TrackUnsubscribed, (track) => {
                track.detach().forEach((el) => el.remove())
            })
            room.on(RoomEvent.Disconnected, () => {
                setState((s) => (s === 'connected' || s === 'connecting' ? 'idle' : s))
            })

            await room.connect(url, token)
            await room.localParticipant.setMicrophoneEnabled(true)
            setState('connected')
        } catch (err) {
            setState('error')
            setError(errorMessage(err))
            await cleanupRoom()
        }
    }

    async function hangup() {
        await cleanupRoom()
        setState('idle')
    }

    useEffect(() => {
        return () => {
            void roomRef.current?.disconnect()
            roomRef.current = null
        }
    }, [])

    return (
        <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h2 className="text-lg font-bold">Appel audio</h2>
                    <p className="text-sm text-ink/70">
                        Appel intégré, sans échanger de numéro. Aucun enregistrement.
                    </p>
                </div>
                <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${state === 'connected'
                        ? 'bg-emerald-50 text-emerald-700'
                        : state === 'connecting'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                >
                    <span
                        className={`h-2 w-2 rounded-full ${state === 'connected'
                            ? 'bg-emerald-500'
                            : state === 'connecting'
                                ? 'bg-amber-500 animate-pulse'
                                : 'bg-slate-400'
                            }`}
                    />
                    {state === 'connected'
                        ? 'En communication'
                        : state === 'connecting'
                            ? 'Connexion…'
                            : state === 'error'
                                ? 'Indisponible'
                                : 'Prêt'}
                </span>
            </div>

            {error && <Alert>{error}</Alert>}

            <div ref={audioHostRef} className="hidden" />

            <div className="flex flex-wrap gap-2">
                {state === 'connected' || state === 'connecting' ? (
                    <Button type="button" onClick={hangup} className="bg-red-600 hover:bg-red-700">
                        Raccrocher
                    </Button>
                ) : (
                    <Button type="button" onClick={start}>
                        Démarrer l’appel
                    </Button>
                )}
            </div>
        </Card>
    )
}