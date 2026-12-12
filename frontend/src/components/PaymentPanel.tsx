import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { confirmReceipt, createPayment, fetchMissionPayment, openDispute, requestPayout } from '../api/endpoints'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { cleanCode, isValidCode } from '../lib/delivery'
import { canDispute, nextAction, waitingMessage } from '../lib/payment'
import { PAYMENT_LABELS, type Payment, type PaymentStatus } from '../lib/types'
import PaymentHistory from './PaymentHistory'
import { Alert, Button, Card, Field } from './ui'

type Props = { missionId: string; missionStatus?: string }

// L'état officiel du paiement vient toujours du serveur : rien n'est copié dans le navigateur.
export default function PaymentPanel({ missionId, missionStatus }: Props) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = ['payment', missionId]
  const remote = useQuery({ queryKey: key, queryFn: () => fetchMissionPayment(missionId), retry: false })
  const payment = remote.data ?? null
  const role = user?.role ?? ''

  const [remiseCode, setRemiseCode] = useState('')
  const [otp, setOtp] = useState('')
  const [payoutCode, setPayoutCode] = useState<string | null>(null)
  const [contesting, setContesting] = useState(false)
  const [motif, setMotif] = useState('')

  // Après une réponse du serveur, on met à jour le statut affiché avec celui que le serveur vient de renvoyer
  const applyStatus = (status: PaymentStatus) => {
    if (payment) queryClient.setQueryData<Payment>(key, { ...payment, status })
  }

  const create = useMutation({
    mutationFn: () => createPayment(Number(missionId)),
    onSuccess: (p) => queryClient.setQueryData<Payment>(key, p),
  })
  const release = useMutation({
    mutationFn: (code: string) => requestPayout(payment!.id, code),
    onSuccess: (r) => {
      setRemiseCode('')
      setPayoutCode(r.confirmationCode)
      applyStatus(r.status)
    },
  })
  const receive = useMutation({
    mutationFn: (code: string) => confirmReceipt(payment!.id, code),
    onSuccess: (r) => {
      setOtp('')
      applyStatus(r.status)
    },
  })
  const dispute = useMutation({
    mutationFn: (text: string) => openDispute(missionId, text),
    onSuccess: () => {
      setContesting(false)
      setMotif('')
      applyStatus('litige')
    },
  })

  const action = nextAction(payment ? payment.status : null, role, missionStatus)
  const waiting = payment ? waitingMessage(payment.status, role, missionStatus) : null
  const mayDispute = payment ? canDispute(payment.status, role) : false
  const failure = create.error ?? release.error ?? receive.error ?? dispute.error

  return (
    <Card>
      <h2 className="text-lg font-bold">Paiement sécurisé</h2>
      <p className="text-xs text-ink/60">
        Les fonds sont bloqués en séquestre, puis versés après la confirmation du client et celle de l’intervenant.
      </p>
      {failure && <div className="mt-3"><Alert>{errorMessage(failure)}</Alert></div>}

      {!payment && (
        <div className="mt-4 space-y-3">
          {remote.isPending && <p role="status" className="text-sm text-ink/60">Chargement du paiement…</p>}
          {remote.isError && (
            <p className="text-xs text-ink/60">
              Statut du paiement indisponible pour le moment : le serveur doit fournir GET /missions/{'{id}'}/payment.
            </p>
          )}
          {action === 'initiate' ? (
            <Button type="button" disabled={create.isPending} onClick={() => create.mutate()}>
              Initier le paiement
            </Button>
          ) : (
            !remote.isPending && <p className="text-sm text-ink/60">Aucun paiement initié pour cette mission.</p>
          )}
        </div>
      )}

      {payment && (
        <div className="mt-4 space-y-3">
          <dl className="grid grid-cols-2 gap-1 text-sm">
            <dt className="text-ink/60">Référence</dt><dd>{payment.reference || '—'}</dd>
            <dt className="text-ink/60">Montant</dt><dd>{payment.amount.toLocaleString('fr-FR')} {payment.currency}</dd>
            <dt className="text-ink/60">État</dt><dd className="font-semibold text-brand-700">{PAYMENT_LABELS[payment.status]}</dd>
          </dl>
          <PaymentHistory status={payment.status} />

          {action === 'initiate' && (
            <Button type="button" disabled={create.isPending} onClick={() => create.mutate()}>Relancer le paiement</Button>
          )}

          {action === 'release' && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (isValidCode(remiseCode)) release.mutate(remiseCode)
              }}
            >
              <Field label="Code de remise (8 caractères)">
                <input value={remiseCode} onChange={(e) => setRemiseCode(cleanCode(e.target.value))} placeholder="XXXXXXXX" autoComplete="off" />
              </Field>
              <Button type="submit" disabled={!isValidCode(remiseCode) || release.isPending}>Débloquer le paiement</Button>
            </form>
          )}

          {action === 'confirm-receipt' && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (/^\d{6}$/.test(otp)) receive.mutate(otp)
              }}
            >
              <Field label="Code de confirmation (6 chiffres)">
                <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="000000" autoComplete="off" />
              </Field>
              <Button type="submit" disabled={!/^\d{6}$/.test(otp) || receive.isPending}>Confirmer et clôturer</Button>
            </form>
          )}

          {role === 'client' && payoutCode && (
            <div className="rounded-xl bg-brand-50 p-3 text-center">
              <p className="text-sm font-semibold">Code de confirmation à donner à l’intervenant</p>
              <p aria-label={`Code de confirmation : ${payoutCode.split('').join(' ')}`} className="mt-2 font-mono text-3xl font-extrabold tracking-[0.25em] text-brand-700">{payoutCode}</p>
              <p className="mt-2 text-xs text-ink/60">Notez-le : il n’est affiché qu’une fois sur cet écran.</p>
            </div>
          )}

          {waiting && (
            <p role="status" className={`text-sm ${payment.status === 'litige' || payment.status === 'contestation' ? 'rounded-xl bg-amber-100 px-3 py-2 text-amber-900' : 'font-semibold text-brand-700'}`}>
              {waiting}
            </p>
          )}

          {mayDispute && (
            contesting ? (
              <form
                className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (motif.trim().length >= 5) dispute.mutate(motif.trim())
                }}
              >
                <Field label="Pourquoi contestez-vous ?">
                  <textarea value={motif} onChange={(e) => setMotif(e.target.value)} rows={3} required minLength={5} maxLength={2000} />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button type="submit" disabled={dispute.isPending}>Ouvrir le litige</Button>
                  <button type="button" onClick={() => setContesting(false)} className="rounded-xl border-2 border-brand-600 px-5 py-2.5 font-semibold text-brand-700">Annuler</button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={() => setContesting(true)} className="text-sm font-semibold text-red-700 underline">Un problème ? Contester</button>
            )
          )}
        </div>
      )}
    </Card>
  )
}
