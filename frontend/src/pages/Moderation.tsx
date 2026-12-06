import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { decideAlert, fetchAlerts, fetchPendingIntervenants, validateIntervenant } from '../api/endpoints'
import { Alert, Button, Card, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import type { Alert as AlertType } from '../lib/types'

function AlertCard({ alert }: { alert: AlertType }) {
  const queryClient = useQueryClient()
  const [decision, setDecision] = useState('')
  const decide = useMutation({
    mutationFn: (status: 'resolved' | 'rejected') => decideAlert(alert.id, decision, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  })
  const open = alert.status === 'open'

  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="font-semibold">{alert.type === 'contact' ? 'Contournement détecté' : alert.type}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${open ? 'bg-red-100 text-red-800' : 'bg-brand-100 text-brand-700'}`}>
          {open ? 'Alerte' : alert.status === 'resolved' ? 'Traitée' : 'Rejetée'}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink/70">Utilisateur #{alert.user_id}{alert.mission_id ? ` · mission #${alert.mission_id}` : ''} · {alert.reason}</p>
      {alert.mission_id && (
        <Link to={`/missions/${alert.mission_id}`} className="mt-2 inline-block text-sm font-semibold text-brand-700 underline">Voir la mission et le paiement</Link>
      )}
      {open ? (
        <div className="mt-3 space-y-3">
          {decide.error && <Alert>{errorMessage(decide.error)}</Alert>}
          <Field label="Motif de la décision">
            <textarea rows={2} value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="Ex. avertissement envoyé, restriction décidée…" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Button disabled={!decision.trim() || decide.isPending} onClick={() => decide.mutate('resolved')}>Traiter</Button>
            <button disabled={!decision.trim() || decide.isPending} onClick={() => decide.mutate('rejected')}
              className="rounded-xl border-2 border-brand-600 px-5 py-2.5 font-semibold text-brand-700 disabled:opacity-50">Rejeter</button>
          </div>
        </div>
      ) : (
        alert.decision && <p className="mt-2 text-sm"><strong>Décision :</strong> {alert.decision}</p>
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
  const validate = useMutation({ mutationFn: (id: number) => validateIntervenant(id) })

  if (user?.role !== 'responsable' && user?.role !== 'administrateur') {
    return <Alert>Cet espace est réservé aux responsables.</Alert>
  }
  const openCount = alerts.data?.filter((a) => a.status === 'open').length ?? 0

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">Espace responsable</p>
        <h1 className="text-3xl font-extrabold">Alertes et litiges</h1>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
        <Card><p className="text-2xl font-extrabold">{openCount}</p><p className="text-xs text-ink/60">alertes ouvertes</p></Card>
        <Card><p className="text-2xl font-extrabold">{alerts.data?.length ?? 0}</p><p className="text-xs text-ink/60">au total</p></Card>
      </div>

      {alerts.error && <Alert>{errorMessage(alerts.error)}</Alert>}
      {alerts.isLoading && <p role="status">Chargement…</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {alerts.data?.map((a) => <AlertCard key={a.id} alert={a} />)}
      </div>
      {alerts.data && !alerts.data.length && <p className="text-ink/60">Aucune alerte.</p>}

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
