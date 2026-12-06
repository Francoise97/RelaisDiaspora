import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { errorMessage } from '../api/client'
import { deliverMission } from '../api/endpoints'
import { cleanCode, deliveryView, isValidCode } from '../lib/delivery'
import { Alert, Button, Card } from './ui'

type Props = { missionId: string; status?: string; role?: string; code?: string }

export default function DeliveryPanel({ missionId, status, role, code }: Props) {
  const queryClient = useQueryClient()
  const [value, setValue] = useState('')
  const deliver = useMutation({
    mutationFn: (c: string) => deliverMission(missionId, c),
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
        <h2 className="text-lg font-bold">Code de livraison</h2>
        <p className="mt-1 text-sm text-ink/70">
          Donnez ce code à l’intervenant uniquement quand vous avez bien reçu l’objet ou le service.
        </p>
        {code ? (
          <p aria-label={`Code de livraison : ${code.split('').join(' ')}`} className="mt-4 rounded-xl bg-brand-50 py-4 text-center font-mono text-4xl font-extrabold tracking-[0.3em] text-brand-700">
            {code}
          </p>
        ) : (
          <p className="mt-4 text-sm text-ink/60">Le code n’est pas encore disponible : le backend doit le fournir au client.</p>
        )}
      </Card>
    )
  }

  const valid = isValidCode(value)
  return (
    <Card>
      <h2 className="text-lg font-bold">Valider la livraison</h2>
      <p className="mt-1 text-sm text-ink/70">Demandez au client son code à 6 chiffres, puis saisissez-le ici.</p>
      {deliver.error && <div className="mt-3"><Alert>{errorMessage(deliver.error)}</Alert></div>}
      {deliver.isSuccess && <p role="status" className="mt-3 font-semibold text-brand-700">Livraison validée ✔</p>}
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) deliver.mutate(value)
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(cleanCode(e.target.value))}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Code de livraison à 6 chiffres"
          placeholder="000000"
          className="w-full rounded-xl border border-brand-100 px-3 py-2 text-center font-mono text-xl tracking-[0.3em]"
        />
        <Button type="submit" disabled={!valid || deliver.isPending}>Valider</Button>
      </form>
    </Card>
  )
}
