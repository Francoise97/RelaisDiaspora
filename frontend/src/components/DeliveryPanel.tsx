import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { errorMessage } from '../api/client'
import { confirmDelivery } from '../api/endpoints'
import { cleanCode, deliveryView, isValidCode } from '../lib/delivery'
import { Alert, Button, Card } from './ui'

type Props = { missionId: string; status?: string; role?: string; code?: string }

// Côté client uniquement : il garde son code de remise, puis le saisit pour confirmer la réception.
export default function DeliveryPanel({ missionId, status, role, code }: Props) {
  const queryClient = useQueryClient()
  const [value, setValue] = useState('')
  const confirm = useMutation({
    mutationFn: (c: string) => confirmDelivery(missionId, c),
    onSuccess: () => {
      setValue('')
      queryClient.invalidateQueries({ queryKey: ['mission', missionId] })
    },
  })
  const view = deliveryView(status, role)
  if (!view) return null

  if (view === 'show-code') {
    return (
      <Card>
        <h2 className="text-lg font-bold">Code de remise</h2>
        <p className="mt-1 text-sm text-ink/70">
          Gardez ce code : il vous servira à confirmer la réception quand l’intervenant aura déclaré la livraison.
        </p>
        {code ? (
          <p aria-label={`Code de remise : ${code.split('').join(' ')}`} className="mt-4 rounded-xl bg-brand-50 py-4 text-center font-mono text-3xl font-extrabold tracking-[0.25em] text-brand-700">
            {code}
          </p>
        ) : (
          <p className="mt-4 text-sm text-ink/60">Le code n’est pas encore disponible.</p>
        )}
      </Card>
    )
  }

  const valid = isValidCode(value)
  return (
    <Card>
      <h2 className="text-lg font-bold">Confirmer la réception</h2>
      <p className="mt-1 text-sm text-ink/70">
        L’intervenant a déclaré la livraison. Saisissez votre code de remise (8 caractères) pour confirmer que vous avez bien tout reçu.
      </p>
      {confirm.error && <div className="mt-3"><Alert>{errorMessage(confirm.error)}</Alert></div>}
      {confirm.isSuccess && <p role="status" className="mt-3 font-semibold text-brand-700">Réception confirmée ✔</p>}
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) confirm.mutate(value)
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(cleanCode(e.target.value))}
          autoComplete="off"
          aria-label="Code de remise à 8 caractères"
          placeholder="XXXXXXXX"
          className="w-full rounded-xl border border-brand-100 px-3 py-2 text-center font-mono text-xl tracking-[0.25em]"
        />
        <Button type="submit" disabled={!valid || confirm.isPending}>Confirmer la réception</Button>
      </form>
    </Card>
  )
}
