import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { createRequest } from '../api/endpoints'
import { Alert, Button, Card, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { TYPE_LABELS } from '../lib/types'

export default function NewRequest() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: createRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] })
      navigate('/requests')
    },
  })

  if (user?.role !== 'client') {
    return <Alert>Seuls les clients peuvent publier une demande.</Alert>
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const f = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>

    const payload = {
      type_demande: f.type,
      titre: f.title.trim(),
      description: f.description.trim() || null,
      budget_plafond: f.budget_cap ? Number(f.budget_cap) : null,
      lieu: f.location.trim(),
      delai_souhaite: f.deadline
        ? new Date(f.deadline).toISOString()
        : null,
    }

    mutation.mutate(payload)
  }

  return (
    <Card className="mx-auto max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="text-2xl font-extrabold">Publier une demande</h1>

        {mutation.error && <Alert>{errorMessage(mutation.error)}</Alert>}

        <Field label="Type">
          <select name="type" required>
            {Object.entries(TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </Field>

        <Field label="Titre">
          <input name="title" required maxLength={200} />
        </Field>

        <Field label="Description">
          <textarea name="description" maxLength={5000} rows={4} />
        </Field>

        <Field label="Budget plafond (FCFA)">
          <input name="budget_cap" type="number" min="100" />
        </Field>

        <Field label="Lieu approximatif">
          <input name="location" required maxLength={500} />
        </Field>

        <Field label="Délai souhaité">
          <input name="deadline" type="datetime-local" />
        </Field>

        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? 'Envoi…' : 'Publier'}
        </Button>
      </form>
    </Card>
  )
}
