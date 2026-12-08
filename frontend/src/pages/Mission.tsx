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
// Étapes que chaque rôle a le droit de déclarer (maquettes 5 et 8)
const ACTIONS: Record<string, string[]> = {
  // « livree » ne se déclare plus d'un clic : l'intervenant saisit le code donné par le client
  intervenant: ['en_cours', 'preuve_deposee', 'en_route'],
  client: ['confirme'],
}

export default function Mission() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const mission = useQuery({ queryKey: ['mission', id], queryFn: () => fetchMission(id), retry: false })
  const messages = useQuery({ queryKey: ['messages', id], queryFn: () => fetchMessages(id), refetchInterval: 5000 })
  const send = useMutation({ mutationFn: (b: string) => postMessage(id, b), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['messages', id] }) })
  const step = useMutation({ mutationFn: (s: string) => addStep(id, s), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mission', id] }) })

  const current = mission.data ? TIMELINE.indexOf(mission.data.status) : -1
  const actions = ACTIONS[user?.role ?? ''] ?? []

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const body = String(new FormData(form).get('body') ?? '').trim()
    if (body) { send.mutate(body); form.reset() }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <h1 className="text-2xl font-extrabold">Suivi de mission #{id}</h1>
          {mission.error && <p className="mt-2 text-xs text-ink/60">Statut indisponible : le backend doit fournir GET /missions/{'{id}'}.</p>}
          <ol className="mt-4 space-y-1">
            {TIMELINE.map((s, i) => {
              const done = current >= 0 && i < current
              const now = i === current
              return (
                <li key={s} className="flex items-center gap-3 py-1.5">
                  <span aria-hidden className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${done ? 'bg-brand-600 text-white' : now ? 'border-4 border-brand-600 bg-white' : 'border-2 border-ink/30'}`}>{done ? '✓' : ''}</span>
                  <span className={now ? 'font-bold' : done ? '' : 'text-ink/60'}>{STEP_LABELS[s]}</span>
                  {now && <span className="ml-auto text-xs font-semibold text-brand-600">en cours</span>}
                </li>
              )
            })}
          </ol>
          {step.error && <div className="mt-3"><Alert>{errorMessage(step.error)}</Alert></div>}
          {actions.length > 0 && (
            <div className="mt-4 grid gap-2">
              {actions.map((s) => (
                <Button key={s} disabled={step.isPending} onClick={() => step.mutate(s)}>
                  {user?.role === 'client' ? 'Confirmer la réception' : `Déclarer : ${STEP_LABELS[s]}`}
                </Button>
              ))}
            </div>
          )}
        </Card>
        <MissionHistory steps={mission.data?.steps} />
        <DeliveryPanel missionId={id} status={mission.data?.status} role={user?.role} code={mission.data?.delivery_code} />
        <PaymentPanel missionId={id} />
      </div>

      <Card>
        <h2 className="text-lg font-bold">Messages</h2>
        <p className="text-xs text-ink/60">Les numéros et e-mails sont bloqués automatiquement.</p>
        <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto" aria-live="polite">
          {messages.data?.slice().reverse().map((m) => (
            <li key={m.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.sender_id === user?.id ? 'ml-auto bg-brand-600 text-white' : 'bg-brand-50'}`}>
              {m.blocked ? <em>Message bloqué : il contenait des coordonnées.</em> : m.display_body}
            </li>
          ))}
        </ul>
        {send.error && <div className="mt-2"><Alert>{errorMessage(send.error)}</Alert></div>}
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input name="body" required maxLength={2000} aria-label="Votre message" className="flex-1 rounded-xl border border-brand-100 px-3 py-2" />
          <Button type="submit" disabled={send.isPending}>Envoyer</Button>
        </form>
      </Card>
    </div>
  )
}
