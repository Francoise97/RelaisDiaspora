import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { confirmPayment, createPayment, fetchMissionPayment } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { nextAction } from '../lib/payment'
import { PAYMENT_LABELS, type Payment } from '../lib/types'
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

  const action = payment && user ? nextAction(payment.status, user.role) : null

  return (
    <Card>
      <h2 className="text-lg font-bold">Paiement sécurisé</h2>
      <p className="text-xs text-ink/60">Les fonds ne sont versés qu’après la confirmation du client, puis celle de l’intervenant.</p>
      {(create.error || confirm.error) && <div className="mt-3"><Alert>{errorMessage(create.error ?? confirm.error)}</Alert></div>}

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
          {action ? (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); confirm.mutate({ actor: action.actor, otp: String(new FormData(e.currentTarget).get('otp')) }) }}>
              <Field label="Code de confirmation (6 chiffres)"><input name="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></Field>
              <Button type="submit" disabled={confirm.isPending}>{action.label}</Button>
            </form>
          ) : payment.status === 'cloture' ? (
            <p role="status" className="font-semibold text-brand-700">Paiement clôturé ✔</p>
          ) : (
            <p className="text-sm text-ink/60">En attente de l’autre partie…</p>
          )}
        </div>
      )}
    </Card>
  )
}
