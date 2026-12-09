
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

type Preferences = {
  visualNotifications: boolean
  compactTables: boolean
  confirmActions: boolean
}

const STORAGE_KEY = 'rd-admin-preferences'

const defaultPreferences: Preferences = {
  visualNotifications: true,
  compactTables: false,
  confirmActions: true,
}

function loadPreferences(): Preferences {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (!stored) return defaultPreferences

    const parsed = JSON.parse(stored) as Partial<Preferences>

    return {
      ...defaultPreferences,
      ...parsed,
    }
  } catch {
    return defaultPreferences
  }
}

export default function Settings() {
  const { user, isDemo } = useAuth()

  const [preferences, setPreferences] =
    useState<Preferences>(loadPreferences)

  const [feedback, setFeedback] = useState('')

  const [feedbackError, setFeedbackError] = useState(false)

  function updatePreference(
    key: keyof Preferences,
    value: boolean,
  ) {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }))

    setFeedback('')
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences),
      )

      setFeedback('Tes préférences ont été enregistrées sur cet appareil.')
      setFeedbackError(false)
    } catch {
      setFeedback('Impossible d’enregistrer les préférences dans ce navigateur.')
      setFeedbackError(true)
    }
  }

  function resetPreferences() {
    setPreferences(defaultPreferences)

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(defaultPreferences),
      )

      setFeedback('Les préférences par défaut ont été restaurées.')
      setFeedbackError(false)
    } catch {
      setFeedback('Impossible de restaurer les préférences.')
      setFeedbackError(true)
    }
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')
    : 'AD'

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B38A43]">
          Administration
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[#14243A] sm:text-3xl">
          Paramètres
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Gérez votre profil et les préférences de votre espace administratif.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedbackError
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Mon profil administrateur
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Informations du compte actuellement connecté.
          </p>
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#14243A] text-2xl font-extrabold text-[#D6AD60]">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-extrabold text-[#14243A]">
              {user?.name || 'Administrateur'}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              @{user?.pseudonym || 'administrateur'}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#F4EAD5] px-3 py-1 text-xs font-bold text-[#14243A]">
                Administrateur
              </span>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Compte {user?.status === 'active' ? 'actif' : user?.status || 'inconnu'}
              </span>

              {isDemo && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  Démonstration
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Nom complet
            </p>
            <p className="mt-1 font-semibold text-[#14243A]">
              {user?.name || 'Non renseigné'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Pseudonyme
            </p>
            <p className="mt-1 font-semibold text-[#14243A]">
              {user?.pseudonym || 'Non renseigné'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Rôle
            </p>
            <p className="mt-1 font-semibold text-[#14243A]">
              {user?.role || 'Non renseigné'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Identifiant du compte
            </p>
            <p className="mt-1 font-semibold text-[#14243A]">
              {user?.id ?? 'Non disponible'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-extrabold text-[#14243A]">
            Préférences de l'interface
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Personnalisez quelques options de votre espace administrateur.
          </p>
        </div>

        <div className="space-y-5">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50">
            <div>
              <p className="font-bold text-[#14243A]">
                Notifications visuelles
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Préférence pour l'affichage des alertes visuelles dans l'interface.
              </p>
            </div>

            <input
              type="checkbox"
              checked={preferences.visualNotifications}
              onChange={(event) =>
                updatePreference('visualNotifications', event.target.checked)
              }
              className="mt-1 h-5 w-5 shrink-0 accent-[#14243A]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50">
            <div>
              <p className="font-bold text-[#14243A]">
                Affichage compact des tableaux
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Préférence pour afficher davantage d'informations dans les tableaux.
              </p>
            </div>

            <input
              type="checkbox"
              checked={preferences.compactTables}
              onChange={(event) =>
                updatePreference('compactTables', event.target.checked)
              }
              className="mt-1 h-5 w-5 shrink-0 accent-[#14243A]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50">
            <div>
              <p className="font-bold text-[#14243A]">
                Confirmation avant les actions importantes
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Préférence pour demander une confirmation avant certaines actions.
              </p>
            </div>

            <input
              type="checkbox"
              checked={preferences.confirmActions}
              onChange={(event) =>
                updatePreference('confirmActions', event.target.checked)
              }
              className="mt-1 h-5 w-5 shrink-0 accent-[#14243A]"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={resetPreferences}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Restaurer les valeurs par défaut
          </button>

          <button
            type="button"
            onClick={savePreferences}
            className="rounded-xl bg-[#14243A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#203A59]"
          >
            Enregistrer les préférences
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4EAD5] text-xl">
            🔐
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#14243A]">
              Sécurité du compte
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Ton espace est accessible selon le rôle associé à ton compte.
              Les options de modification du mot de passe, de gestion des
              rôles et de sécurité avancée nécessitent des fonctions dédiées
              côté serveur.
            </p>

            <p className="mt-3 text-xs font-semibold text-amber-700">
              Aucun mot de passe n'est modifié depuis cette page.
            </p>
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <span className="text-xl">ℹ️</span>

          <div>
            <h3 className="font-bold text-amber-900">
              Enregistrement des préférences
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              Les préférences de cette page sont conservées dans le stockage
              local de ce navigateur. Elles ne sont pas encore synchronisées
              avec le serveur et ne modifient pas automatiquement les autres
              pages de la plateforme.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
