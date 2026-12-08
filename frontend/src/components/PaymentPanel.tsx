import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { confirmPayment, createPayment, decideDispute, fetchMissionPayment, openDispute } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { canDecide, canDispute, DECISION_LABELS, isDisputed, nextAction, type Decision } from '../lib/payment'
import { PAYMENT_LABELS, type Payment } from '../lib/types'
import PaymentHistory from './PaymentHistory'
import { Alert, Button, Card, Field } from './ui'

const stored = (missionId: string): Payment | null => {
  try { return JSON.parse(localStorage.getItem(`rd-payment-${missionId}`) ?? 'null') } catch { return null }
}
const store = (missionId: string, p: Payment) => {
  try { localStorage.setItem(`rd-payment-${missionId}`, JSON.stringify(p)) } catch { /* ignoré */ }
}

export default function PaymentPanel({ missionId }: { missionId: string }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [local, setLocal] = useState<Payment | null>(() => stored(missionId))

  // Si le backend n'a pas encore la route GET, on retombe sur la copie locale
  const remote = useQuery({ queryKey: ['payment', missionId], queryFn: () => fetchMissionPayment(missionId), retry: false })
  const payment = remote.data ?? local

  function update(p: Payment) {
    store(missionId, p)
    setLocal(p)
    queryClient.invalidateQueries({ queryKey: ['payment', missionId] })
  }

  const create = useMutation({ mutationFn: (amount: number) => createPayment(Number(missionId), amount), onSuccess: update })
  const confirm = useMutation({
    mutationFn: (v: { actor: 'client' | 'intervenant'; otp: string }) => confirmPayment(payment!.id, v.actor, v.otp),
    onSuccess: update,
  })

  const dispute = useMutation({ mutationFn: (reason: string) => openDispute(payment!.id, reason), onSuccess: update })
  const decide = useMutation({ mutationFn: (v: { decision: Decision; otp: string }) => decideDispute(payment!.id, v.decision, v.otp), onSuccess: update })
  const [contesting, setContesting] = useState(false)

  const action = payment && user ? nextAction(payment.status, user.role) : null
  const mayDispute = payment && user ? canDispute(payment.status, user.role) : false
  const mayDecide = payment && user ? canDecide(payment.status, user.role) : false

  return (
    <Card>
      <h2 className="text-lg font-bold">Paiement sécurisé</h2>
      <p className="text-xs text-ink/60">Les fonds ne sont versés qu’après la confirmation du client, puis celle de l’intervenant.</p>
      {(create.error || confirm.error || dispute.error || decide.error) && <div className="mt-3"><Alert>{errorMessage(create.error ?? confirm.error ?? dispute.error ?? decide.error)}</Alert></div>}

      {!payment && user?.role === 'client' && (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(Number(new FormData(e.currentTarget).get('amount'))) }}>
          <Field label="Montant (FCFA)"><input name="amount" type="number" min="1" required /></Field>
          <Button type="submit" disabled={create.isPending}>Initier le paiement</Button>
        </form>
      )}
      {!payment && user?.role !== 'client' && <p className="mt-4 text-sm text-ink/60">Aucun paiement initié pour cette mission.</p>}

      {payment && (
        <div className="mt-4 space-y-3">
          <dl className="grid grid-cols-2 gap-1 text-sm">
            <dt className="text-ink/60">Référence</dt><dd>{payment.reference}</dd>
            <dt className="text-ink/60">Montant</dt><dd>{payment.amount.toLocaleString('fr-FR')} {payment.currency}</dd>
            <dt className="text-ink/60">État</dt><dd className="font-semibold text-brand-700">{PAYMENT_LABELS[payment.status]}</dd>
          </dl>
          <PaymentHistory status={payment.status} />
          {action ? (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); confirm.mutate({ actor: action.actor, otp: String(new FormData(e.currentTarget).get('otp')) }) }}>
              <Field label="Code de confirmation (6 chiffres)"><input name="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></Field>
              <Button type="submit" disabled={confirm.isPending}>{action.label}</Button>
            </form>
          ) : payment.status === 'cloture' ? (
            <p role="status" className="font-semibold text-brand-700">Paiement clôturé ✔</p>
          ) : payment.status === 'rembourse' ? (
            <p role="status" className="font-semibold text-brand-700">Client remboursé ✔</p>
          ) : isDisputed(payment.status) ? (
            <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900">
              Litige en cours : les fonds restent bloqués jusqu’à la décision du responsable.
            </p>
          ) : (
            <p className="text-sm text-ink/60">En attente de l’autre partie…</p>
          )}

          {mayDispute && (
            contesting ? (
              <form className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-3" onSubmit={(e) => { e.preventDefault(); dispute.mutate(String(new FormData(e.currentTarget).get('reason') ?? '').trim()) }}>
                <Field label="Pourquoi contestez-vous ?"><textarea name="reason" rows={3} required minLength={10} maxLength={1000} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button type="submit" disabled={dispute.isPending}>Ouvrir le litige</Button>
                  <button type="button" onClick={() => setContesting(false)} className="rounded-xl border-2 border-brand-600 px-5 py-2.5 font-semibold text-brand-700">Annuler</button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={() => setContesting(true)} className="text-sm font-semibold text-red-700 underline">Un problème ? Contester</button>
            )
          )}

          {mayDecide && (
            <form className="space-y-3 rounded-xl border border-brand-100 bg-brand-50 p-3" onSubmit={(e) => e.preventDefault()}>
              <p className="text-sm font-semibold">Décision du responsable</p>
              <Field label="Code de confirmation (6 chiffres)"><input name="otp" id="decision-otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></Field>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(DECISION_LABELS) as Decision[]).map((d) => (
                  <Button key={d} type="button" disabled={decide.isPending} onClick={() => {
                    const otp = (document.getElementById('decision-otp') as HTMLInputElement | null)?.value ?? ''
                    if (/^\d{6}$/.test(otp)) decide.mutate({ decision: d, otp })
                  }}>{DECISION_LABELS[d]}</Button>
                ))}
              </div>
            </form>
          )}
        </div>
      )}
    </Card>
  )
}
