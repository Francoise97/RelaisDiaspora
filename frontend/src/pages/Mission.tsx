import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { addStep, fetchMessages, fetchMission, postMessage } from '../api/endpoints'
import DeliveryPanel from '../components/DeliveryPanel'
import MissionHistory from '../components/MissionHistory'
import PaymentPanel from '../components/PaymentPanel'
import { Alert, Button, Card } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { STEP_LABELS } from '../lib/types'

const TIMELINE = ['attribuee', 'en_cours', 'preuve_deposee', 'en_route', 'livree', 'confirme']


export default function Mission() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [messageBody, setMessageBody] = useState('')

  const mission = useQuery({
    queryKey: ['mission', id],
    queryFn: () => fetchMission(id),
    retry: false,
  })

  const messages = useQuery({
    queryKey: ['messages', id],
    queryFn: () => fetchMessages(id),
    refetchInterval: 5000,
  })

  const send = useMutation({
    mutationFn: (body: string) => postMessage(id, body),
    onSuccess: () => {
      setMessageBody('')
      queryClient.invalidateQueries({ queryKey: ['messages', id] })
    },
  })

  const step = useMutation({
    mutationFn: (status: string) => addStep(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mission', id] }),
  })

  const current = mission.data ? TIMELINE.indexOf(mission.data.status) : -1
  const status = mission.data?.status

  const actions =
    user?.role === 'intervenant'
      ? status === 'attribuee'
        ? ['en_cours']
        : status === 'en_cours'
          ? ['preuve_deposee']
          : status === 'preuve_deposee'
            ? ['en_route']
            : []
      : user?.role === 'client' && ['en_cours', 'livree'].includes(status ?? '')
        ? ['confirme']
        : []

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const body = messageBody.trim()

    if (body && !send.isPending) {
      send.mutate(body)
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <h1 className="text-2xl font-extrabold">
            Suivi de mission #{id}
          </h1>

          {mission.isPending && (
            <p className="mt-3 text-sm text-ink/60" role="status">
              Chargement de la mission...
            </p>
          )}

          {mission.isError && (
            <div className="mt-3">
              <Alert>
                Impossible de charger la mission : {errorMessage(mission.error)}
              </Alert>
            </div>
          )}

          {mission.isSuccess && (
          <ol className="mt-4 space-y-1">
            {TIMELINE.map((status, index) => {
              const done = current >= 0 && index < current
              const now = index === current

              return (
                <li key={status} className="flex items-center gap-3 py-1.5">
                  <span
                    aria-hidden
                    className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                      done
                        ? 'bg-brand-600 text-white'
                        : now
                          ? 'border-4 border-brand-600 bg-white'
                          : 'border-2 border-ink/30'
                    }`}
                  >
                    {done ? '✓' : ''}
                  </span>

                  <span className={now ? 'font-bold' : done ? '' : 'text-ink/60'}>
                    {STEP_LABELS[status]}
                  </span>

                  {now && (
                    <span className="ml-auto text-xs font-semibold text-brand-600">
                      En cours
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
          )}

          {step.error && (
            <div className="mt-3">
              <Alert>{errorMessage(step.error)}</Alert>
            </div>
          )}

          {mission.isSuccess && actions.length > 0 && (
            <div className="mt-4 grid gap-2">
              {actions.map((status) => (
                <Button
                  key={status}
                  disabled={step.isPending}
                  onClick={() => step.mutate(status)}
                >
                  {user?.role === 'client'
                    ? 'Confirmer la réception'
                    : `Déclarer : ${STEP_LABELS[status]}`}
                </Button>
              ))}
            </div>
          )}
        </Card>

        {mission.isSuccess && (
          <>
            <MissionHistory steps={mission.data.steps} />

            <DeliveryPanel
              missionId={id}
              status={mission.data.status}
              role={user?.role}
              code={mission.data.delivery_code}
            />
          </>
        )}

        <PaymentPanel missionId={id} />
      </div>

      <Card>
        <h2 className="text-lg font-bold">Messages</h2>

        <p className="text-xs text-ink/60">
          Les numéros et e-mails sont bloqués automatiquement.
        </p>

        {messages.isPending && (
          <p className="mt-3 text-sm text-ink/60" role="status">
            Chargement des messages...
          </p>
        )}

        {messages.isError && (
          <div className="mt-3">
            <Alert>
              Impossible de charger les messages : {errorMessage(messages.error)}
            </Alert>
          </div>
        )}

        {messages.isSuccess && messages.data.length === 0 && (
          <p className="mt-3 text-sm text-ink/60">
            Aucun message pour le moment. Commencez la conversation.
          </p>
        )}

        <ul
          className="mt-3 max-h-80 space-y-2 overflow-y-auto"
          aria-live="polite"
        >
          {messages.data?.slice().reverse().map((message) => (
            <li
              key={message.id}
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                message.sender_id === user?.id
                  ? 'ml-auto bg-brand-600 text-white'
                  : 'bg-brand-50'
              }`}
            >
              {message.blocked ? (
                <em>Message bloqué : il contenait des coordonnées.</em>
              ) : (
                message.display_body
              )}
            </li>
          ))}
        </ul>

        {send.error && (
          <div className="mt-2">
            <Alert>{errorMessage(send.error)}</Alert>
          </div>
        )}

        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            name="body"
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            required
            maxLength={2000}
            aria-label="Votre message"
            placeholder="Écrivez votre message..."
            className="min-w-0 flex-1 rounded-xl border border-brand-100 px-3 py-2"
          />

          <Button
            type="submit"
            disabled={send.isPending || !messageBody.trim()}
          >
            {send.isPending ? 'Envoi...' : 'Envoyer'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
