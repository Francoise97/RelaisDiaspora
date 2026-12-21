import CallPanel from '../components/CallPanel'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { addStep, fetchMessages, fetchMission, postMessage } from '../api/endpoints'
import DeliveryPanel from '../components/DeliveryPanel'
import MissionHistory from '../components/MissionHistory'
import PaymentPanel from '../components/PaymentPanel'
import { Alert, Button, Card, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { nextStepFor, photoRequired, validatePhoto } from '../lib/mission'
import { STEP_LABELS, type Message, type Mission as MissionType } from '../lib/types'

const TIMELINE = ['attribuee', 'en_cours', 'preuve_deposee', 'en_route', 'livree', 'confirme']

const DEMO_MISSION = {
  status: 'en_cours',
  delivery_code: 'DEMO1234',
  steps: [],
} as unknown as MissionType

const DEMO_MESSAGES = [
  { id: 1, sender_id: 1, display_body: 'Bonjour, où en est ma commande ?', blocked: false },
  { id: 2, sender_id: 2, display_body: 'Bonjour, je suis en route vers le marché.', blocked: false },
] as unknown as Message[]

export default function Mission() {
  const { id = '' } = useParams()
  const { user, isDemo } = useAuth()
  const queryClient = useQueryClient()
  const [messageBody, setMessageBody] = useState('')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0)
  const [formError, setFormError] = useState<string | null>(null)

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
    mutationFn: (v: { status: string; description?: string; photo?: File }) =>
      addStep(id, v.status, { description: v.description, photo: v.photo }),
    onSuccess: () => {
      setDescription('')
      setPhoto(null)
      setFileKey((k) => k + 1)
      queryClient.invalidateQueries({ queryKey: ['mission', id] })
    },
  })

  const effective = mission.data ?? (isDemo ? DEMO_MISSION : undefined)
  const effectiveMessages = messages.data ?? (isDemo ? DEMO_MESSAGES : undefined)

  const current = effective ? TIMELINE.indexOf(effective.status) : -1

  const next = effective && !isDemo ? nextStepFor(user?.role, effective.status) : null

  function submitStep(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!next) return

    if (photo) {
      const problem = validatePhoto(photo)
      if (problem) {
        setFormError(problem)
        return
      }
    } else if (photoRequired(next)) {
      setFormError('Une photo de preuve est obligatoire pour cette étape.')
      return
    }

    setFormError(null)
    step.mutate({ status: next, description: description.trim() || undefined, photo: photo ?? undefined })
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const body = messageBody.trim()

    if (body && !send.isPending) {
      send.mutate(body)
    }
  }

  return (
    <>
      {isDemo && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          Mode démonstration : les données affichées sont fictives et ne viennent pas du serveur.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <h1 className="text-2xl font-extrabold">
              Suivi de mission #{id}
            </h1>

            {mission.isPending && !isDemo && (
              <p className="mt-3 text-sm text-ink/60" role="status">
                Chargement de la mission...
              </p>
            )}

            {mission.isError && !isDemo && (
              <div className="mt-3">
                <Alert>
                  Impossible de charger la mission : {errorMessage(mission.error)}
                </Alert>
              </div>
            )}

            {effective && (
              <ol className="mt-4 space-y-1">
                {TIMELINE.map((code, index) => {
                  const done = current >= 0 && index < current
                  const now = index === current

                  return (
                    <li key={code} className="flex items-center gap-3 py-1.5">
                      <span
                        aria-hidden
                        className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${done
                            ? 'bg-brand-600 text-white'
                            : now
                              ? 'border-4 border-brand-600 bg-white'
                              : 'border-2 border-ink/30'
                          }`}
                      >
                        {done ? '✓' : ''}
                      </span>

                      <span className={now ? 'font-bold' : done ? '' : 'text-ink/60'}>
                        {STEP_LABELS[code]}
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

            {next && (
              <form onSubmit={submitStep} className="mt-4 space-y-3">
                <Field label="Commentaire (facultatif)">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={2000}
                    rows={2}
                  />
                </Field>

                <Field label={photoRequired(next) ? 'Photo de preuve (jpg ou png, 5 Mo max)' : 'Photo (facultatif, jpg ou png, 5 Mo max)'}>
                  <input
                    key={fileKey}
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) => {
                      setPhoto(e.target.files?.[0] ?? null)
                      setFormError(null)
                    }}
                  />
                </Field>

                {formError && <Alert>{formError}</Alert>}

                <Button type="submit" disabled={step.isPending} className="w-full">
                  {`Déclarer : ${STEP_LABELS[next]}`}
                </Button>
              </form>
            )}
          </Card>

          {effective && (
            <>
              <MissionHistory steps={effective.steps} />

              <DeliveryPanel
                missionId={id}
                status={effective.status}
                role={user?.role}
                code={effective.delivery_code}
              />
            </>
          )}

          <PaymentPanel missionId={id} missionStatus={effective?.status} />
        </div>

        <Card>
          <CallPanel missionId={id} />
          <h2 className="text-lg font-bold">Messages</h2>

          <p className="text-xs text-ink/60">
            Les numéros et e-mails sont bloqués automatiquement.
          </p>

          {messages.isPending && !isDemo && (
            <p className="mt-3 text-sm text-ink/60" role="status">
              Chargement des messages...
            </p>
          )}

          {messages.isError && !isDemo && (
            <div className="mt-3">
              <Alert>
                Impossible de charger les messages : {errorMessage(messages.error)}
              </Alert>
            </div>
          )}

          {effectiveMessages && effectiveMessages.length === 0 && (
            <p className="mt-3 text-sm text-ink/60">
              Aucun message pour le moment. Commencez la conversation.
            </p>
          )}

          <ul
            className="mt-3 max-h-80 space-y-2 overflow-y-auto"
            aria-live="polite"
          >
            {effectiveMessages?.slice().reverse().map((message) => (
              <li
                key={message.id}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.sender_id === user?.id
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
    </>
  )
}