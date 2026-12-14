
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
  const [showDemo, setShowDemo] = useState(false)
  const [demoRole, setDemoRole] = useState<Role>('client')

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
    setShowDemo(false)
    navigate(destinations[role])
  }

  return (
    <Card className="mx-auto max-w-md">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#14243A]">
          RelaisDiaspora
        </h1>

        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#B38A43]">
          Ensemble, plus proches du Togo
        </p>

        <h2 className="mt-6 text-xl font-bold text-[#14243A]">
          {isRegister ? 'Créer votre compte' : 'Bienvenue !'}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {isRegister
            ? 'Rejoignez la communauté RelaisDiaspora.'
            : 'Connectez-vous pour accéder à votre espace.'}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {error && <Alert>{error}</Alert>}

        {isRegister && (
          <>
            <Field label="Nom complet">
              <input name="name" required />
            </Field>

            <Field label="Pseudonyme">
              <input
                name="pseudonym"
                required
                pattern="[a-zA-Z0-9_\-]+"
              />
            </Field>

            <Field label="Votre profil">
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

        <Field label="Adresse e-mail">
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="exemple@email.com"
          />
        </Field>

        <Field label="Mot de passe">
          <input
            name="password"
            type="password"
            minLength={8}
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            placeholder="Votre mot de passe"
          />
        </Field>

        <Button
          type="submit"
          disabled={busy}
          className="w-full"
        >
          {busy
            ? 'Patientez...'
            : isRegister
              ? 'Créer mon compte'
              : 'Se connecter'}
        </Button>

        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister)
            setShowDemo(false)
            setError('')
          }}
          className="w-full py-2 text-sm font-semibold text-[#9A7134] underline underline-offset-4"
        >
          {isRegister
            ? "J'ai déjà un compte"
            : 'Pas encore de compte ? Créer un compte'}
        </button>
      </form>

      {!isRegister && (
        <div className="mt-6 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => setShowDemo(!showDemo)}
            aria-expanded={showDemo}
            className="flex w-full items-center justify-between rounded-xl p-3 text-left transition hover:bg-slate-50"
          >
            <span>
              <span className="block text-sm font-bold text-[#14243A]">
                Découvrir RelaisDiaspora
              </span>

              <span className="mt-1 block text-xs text-slate-500">
                Explorer la plateforme sans créer de compte
              </span>
            </span>

            <span className="text-xl font-bold text-[#B38A43]">
              {showDemo ? '−' : '+'}
            </span>
          </button>

          {showDemo && (
            <div className="mt-3 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Field label="Choisir un espace à découvrir">
                <select
                  value={demoRole}
                  onChange={(e) =>
                    setDemoRole(e.target.value as Role)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#D6AD60]"
                >
                  <option value="client">Espace Client</option>
                  <option value="intervenant">Espace Intervenant</option>
                  <option value="responsable">Espace Responsable</option>
                  <option value="administrateur">Espace Administrateur</option>
                </select>
              </Field>

              <button
                type="button"
                onClick={() => startDemo(demoRole)}
                className="w-full rounded-xl bg-[#14243A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#203A59]"
              >
                Ouvrir l'espace sélectionné →
              </button>

              <p className="text-center text-xs text-slate-500">
                Accès fictif · Aucune connexion au serveur nécessaire.
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
