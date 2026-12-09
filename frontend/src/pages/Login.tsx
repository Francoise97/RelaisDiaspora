
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { login, register } from '../api/endpoints'
import { Alert, Button, Card, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../lib/types'

const destinations: Record<Role, string> = {
  client: '/client',
  intervenant: '/intervenant',
  responsable: '/responsable',
  administrateur: '/admin',
}

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { signIn, signInDemo } = useAuth()
  const navigate = useNavigate()

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setBusy(true)

    const data = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>

    try {
      const res = isRegister
        ? await register(data)
        : await login({
            email: data.email,
            password: data.password,
          })

      signIn(res.user, res.token)
      navigate(destinations[res.user.role])
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function startDemo(role: Role) {
    signInDemo(role)
    navigate(destinations[role])
  }

  return (
    <Card className="mx-auto max-w-md">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="text-2xl font-extrabold">
          {isRegister ? 'Créer un compte' : 'Connexion'}
        </h1>

        {error && <Alert>{error}</Alert>}

        {isRegister && (
          <>
            <Field label="Nom complet">
              <input name="name" required />
            </Field>

            <Field label="Pseudonyme (affiché aux autres)">
              <input
                name="pseudonym"
                required
                pattern="[a-zA-Z0-9_\-]+"
              />
            </Field>

            <Field label="Rôle">
              <select name="role" defaultValue="client">
                <option value="client">Client (diaspora)</option>
                <option value="intervenant">Intervenant (au pays)</option>
              </select>
            </Field>

            <Field label="Téléphone">
              <input name="phone" type="tel" />
            </Field>
          </>
        )}

        <Field label="E-mail">
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </Field>

        <Field label="Mot de passe">
          <input
            name="password"
            type="password"
            minLength={8}
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </Field>

        <Button type="submit" disabled={busy} className="w-full">
          {busy
            ? 'Patientez...'
            : isRegister
              ? "S'inscrire"
              : 'Se connecter'}
        </Button>

        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister)
            setError('')
          }}
          className="w-full text-sm text-brand-700 underline"
        >
          {isRegister ? "J'ai déjà un compte" : 'Créer un compte'}
        </button>
      </form>

      {!isRegister && (
        <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
          <div className="text-center">
            <p className="font-bold text-[#14243A]">
              Découvrir RelaisDiaspora
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Choisissez un espace pour tester la plateforme.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startDemo('client')}
            className="w-full rounded-xl border-2 border-[#D6AD60] bg-[#F4EAD5] px-5 py-3 font-bold text-[#14243A] transition hover:bg-[#EBD9B5]"
          >
            Découvrir l'espace Client
          </button>

          <button
            type="button"
            onClick={() => startDemo('intervenant')}
            className="w-full rounded-xl bg-[#14243A] px-5 py-3 font-bold text-white transition hover:bg-[#203A59]"
          >
            Découvrir l'espace Intervenant
          </button>

          <button
            type="button"
            onClick={() => startDemo('responsable')}
            className="w-full rounded-xl bg-[#14243A] px-5 py-3 font-bold text-white transition hover:bg-[#203A59]"
          >
            Découvrir l'espace Responsable
          </button>

          <button
            type="button"
            onClick={() => startDemo('administrateur')}
            className="w-full rounded-xl bg-[#14243A] px-5 py-3 font-bold text-white transition hover:bg-[#203A59]"
          >
            Découvrir l'espace Administrateur
          </button>

          <p className="pt-1 text-center text-xs text-slate-500">
            Accès fictifs · Aucune connexion au serveur nécessaire.
          </p>
        </div>
      )}
    </Card>
  )
}
