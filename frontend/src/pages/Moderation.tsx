import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { decideAlert, fetchAlerts, fetchDisputes, fetchPendingIntervenants, resolveDispute, validateIntervenant } from '../api/endpoints'
import { Alert, Button, Card, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import {
  ALERT_LEVEL_LABELS,
  ALERT_TYPE_LABELS,
  DECISION_LABELS,
  DECISION_RESULTS,
  isOpenDispute,
  type Dispute,
  type DisputeDecision,
  type ModerationAlert,
} from '../lib/adaptModeration'
import { formatDate } from '../lib/history'

function AlertCard({ alert }: { alert: ModerationAlert }) {
  const queryClient = useQueryClient()
  const decide = useMutation({
    mutationFn: (status: 'resolved' | 'rejected') => decideAlert(alert.id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  })
  const open = alert.status === 'open'

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{ALERT_TYPE_LABELS[alert.type] ?? alert.type}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${open ? 'bg-red-100 text-red-800' : 'bg-brand-100 text-brand-700'}`}>
          {open ? 'Alerte' : alert.status === 'resolved' ? 'Traitée' : 'Ignorée'}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink/70">
        {alert.user_name ?? 'Utilisateur inconnu'}
        {alert.mission_id ? ` · mission #${alert.mission_id}` : ''} · {ALERT_LEVEL_LABELS[alert.level] ?? alert.level}
      </p>
      {alert.created_at && <p className="text-xs text-ink/60">{formatDate(alert.created_at)}</p>}
      {alert.mission_id && (
        <Link to={`/missions/${alert.mission_id}`} className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">Voir la mission et le paiement</Link>
      )}
      {open && (
        <div className="mt-3 space-y-3">
          {decide.error && <Alert>{errorMessage(decide.error)}</Alert>}
          <div className="grid grid-cols-2 gap-3">
            <Button disabled={decide.isPending} onClick={() => decide.mutate('resolved')}>Traiter</Button>
            <button
              type="button"
              disabled={decide.isPending}
              onClick={() => decide.mutate('rejected')}
              className="rounded-xl border-2 border-brand-600 px-5 py-2.5 font-semibold text-brand-700 disabled:opacity-50"
            >
              Ignorer
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

// Un litige se tranche une seule fois et l'argent bouge : la décision demande une confirmation.
function DisputeCard({ dispute }: { dispute: Dispute }) {
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')
  const [choice, setChoice] = useState<DisputeDecision | null>(null)
  const resolve = useMutation({
    mutationFn: (decision: DisputeDecision) => resolveDispute(dispute.id, decision, comment.trim() || undefined),
    onSuccess: () => {
      setChoice(null)
      queryClient.invalidateQueries({ queryKey: ['disputes'] })
    },
  })
  const open = isOpenDispute(dispute)

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">Litige #{dispute.id} · mission #{dispute.mission_id}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${open ? 'bg-amber-100 text-amber-900' : 'bg-brand-100 text-brand-700'}`}>
          {open ? 'Ouvert' : 'Tranché'}
        </span>
      </div>
      <p className="mt-2 text-sm"><strong>Motif du client :</strong> {dispute.reason}</p>
      {dispute.created_at && <p className="text-xs text-ink/60">{formatDate(dispute.created_at)}</p>}
      <Link to={`/missions/${dispute.mission_id}`} className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">Voir la mission et le paiement</Link>

      {open ? (
        <div className="mt-3 space-y-3">
          {resolve.error && <Alert>{errorMessage(resolve.error)}</Alert>}
          <Field label="Commentaire de la décision (facultatif)">
            <textarea rows={2} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
          </Field>
          {choice === null ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {(Object.keys(DECISION_LABELS) as DisputeDecision[]).map((d) => (
                <Button key={d} type="button" onClick={() => setChoice(d)}>{DECISION_LABELS[d]}</Button>
              ))}
            </div>
          ) : (
            <div role="group" aria-label="Confirmation" className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
              <p className="text-sm font-semibold">Confirmer : {DECISION_LABELS[choice]} ? Cette décision est définitive.</p>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" disabled={resolve.isPending} onClick={() => resolve.mutate(choice)}>Confirmer</Button>
                <button type="button" onClick={() => setChoice(null)} className="rounded-xl border-2 border-brand-600 px-5 py-2.5 font-semibold text-brand-700">Annuler</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2 text-sm">
          {dispute.decision && <p><strong>Décision :</strong> {DECISION_RESULTS[dispute.decision]}</p>}
          {dispute.comment && <p className="text-ink/70">{dispute.comment}</p>}
        </div>
      )}
    </Card>
  )
}

function PendingList() {
  const queryClient = useQueryClient()
  const pending = useQuery({ queryKey: ['pending-intervenants'], queryFn: fetchPendingIntervenants, retry: false })
  const validate = useMutation({
    mutationFn: (id: number) => validateIntervenant(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pending-intervenants'] }),
  })

  return (
    <Card>
      <h2 className="text-lg font-bold">Intervenants en attente</h2>
      <p className="text-xs text-ink/60">Vérifiez le profil, puis validez : l’intervenant pourra alors envoyer des offres.</p>
      {pending.isLoading && <p role="status" className="mt-3 text-sm">Chargement…</p>}
      {pending.error && (
        <p className="mt-3 text-xs text-ink/60">Liste indisponible : le backend doit fournir GET /back-office/intervenants. Utilisez la validation par numéro ci-dessous.</p>
      )}
      {validate.error && <div className="mt-3"><Alert>{errorMessage(validate.error)}</Alert></div>}
      {pending.data && !pending.data.length && <p className="mt-3 text-sm text-ink/60">Aucun intervenant en attente.</p>}
      <ul className="mt-3 divide-y divide-brand-100">
        {pending.data?.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.pseudonym}</p>
              <p className="truncate text-xs text-ink/60">{p.name} · n° {p.id}</p>
            </div>
            <Button disabled={validate.isPending} onClick={() => validate.mutate(p.id)} aria-label={`Valider ${p.pseudonym}`}>Valider</Button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function Moderation() {
  const { user } = useAuth()
  const alerts = useQuery({ queryKey: ['alerts'], queryFn: fetchAlerts })
  const disputes = useQuery({ queryKey: ['disputes'], queryFn: fetchDisputes })
  const validate = useMutation({ mutationFn: (id: number) => validateIntervenant(id) })

  if (user?.role !== 'responsable' && user?.role !== 'administrateur') {
    return <Alert>Cet espace est réservé aux responsables.</Alert>
  }
  const openAlerts = alerts.data?.filter((a) => a.status === 'open').length ?? 0
  const openDisputes = disputes.data?.filter(isOpenDispute).length ?? 0

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">Espace responsable</p>
        <h1 className="text-3xl font-extrabold">Alertes et litiges</h1>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <Card><p className="text-2xl font-extrabold">{openDisputes}</p><p className="text-xs text-ink/60">litiges ouverts</p></Card>
        <Card><p className="text-2xl font-extrabold">{openAlerts}</p><p className="text-xs text-ink/60">alertes ouvertes</p></Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold">Litiges</h2>
        {disputes.error && <Alert>{errorMessage(disputes.error)}</Alert>}
        {disputes.isLoading && <p role="status">Chargement des litiges…</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {disputes.data?.map((d) => <DisputeCard key={d.id} dispute={d} />)}
        </div>
        {disputes.data && !disputes.data.length && <p className="text-ink/60">Aucun litige.</p>}
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold">Alertes</h2>
        {alerts.error && <Alert>{errorMessage(alerts.error)}</Alert>}
        {alerts.isLoading && <p role="status">Chargement des alertes…</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {alerts.data?.map((a) => <AlertCard key={a.id} alert={a} />)}
        </div>
        {alerts.data && !alerts.data.length && <p className="text-ink/60">Aucune alerte.</p>}
      </div>

      <PendingList />

      <Card className="max-w-md">
        <h2 className="text-lg font-bold">Valider par numéro</h2>
        <p className="text-xs text-ink/60">Un nouvel intervenant est « en attente » tant que vous ne l’avez pas validé.</p>
        {validate.error && <div className="mt-2"><Alert>{errorMessage(validate.error)}</Alert></div>}
        {validate.isSuccess && <p role="status" className="mt-2 text-sm font-semibold text-brand-700">Intervenant validé ✔</p>}
        <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); validate.mutate(Number(new FormData(e.currentTarget).get('uid'))) }}>
          <div className="flex-1"><Field label="Numéro (ID) de l’intervenant"><input name="uid" type="number" min="1" required /></Field></div>
          <Button type="submit" disabled={validate.isPending}>Valider</Button>
        </form>
      </Card>
    </section>
  )
}
