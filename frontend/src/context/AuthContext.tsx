
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchMe, logout as apiLogout } from '../api/endpoints'
import { TOKEN_KEY } from '../api/client'
import type { User } from '../lib/types'

const DEMO_KEY = 'rd-demo-mode'
const DEMO_ROLE_KEY = 'rd-demo-role'

const DEMO_USER: User = {
  id: 999,
  name: 'Utilisateur Démonstration',
  pseudonym: 'DemoClient',
  role: 'client',
  status: 'active',
}

const DEMO_ADMIN: User = {
  id: 1000,
  name: 'Administrateur Démonstration',
  pseudonym: 'AdminDemo',
  role: 'administrateur',
  status: 'active',
}

const getDemoUser = () =>
  localStorage.getItem(DEMO_ROLE_KEY) === 'administrateur'
    ? DEMO_ADMIN
    : DEMO_USER

type AuthState = {
  user: User | null
  loading: boolean
  isDemo: boolean
  signIn: (user: User, token: string) => void
  signInDemo: () => void
  signInAdminDemo: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isDemo, setIsDemo] = useState(
    () => localStorage.getItem(DEMO_KEY) === 'true'
  )

  const [user, setUser] = useState<User | null>(() =>
    localStorage.getItem(DEMO_KEY) === 'true' ? getDemoUser() : null
  )

  const [loading, setLoading] = useState(
    () =>
      localStorage.getItem(DEMO_KEY) !== 'true' &&
      !!localStorage.getItem(TOKEN_KEY)
  )

  useEffect(() => {
    if (localStorage.getItem(DEMO_KEY) === 'true') return

    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false)
      return
    }

    fetchMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const signIn = useCallback((u: User, token: string) => {
    localStorage.removeItem(DEMO_KEY)
    localStorage.removeItem(DEMO_ROLE_KEY)
    localStorage.setItem(TOKEN_KEY, token)
    setIsDemo(false)
    setUser(u)
  }, [])

  const signInDemo = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.setItem(DEMO_KEY, 'true')
    localStorage.setItem(DEMO_ROLE_KEY, 'client')
    setIsDemo(true)
    setUser(DEMO_USER)
    setLoading(false)
  }, [])

  const signInAdminDemo = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.setItem(DEMO_KEY, 'true')
    localStorage.setItem(DEMO_ROLE_KEY, 'administrateur')
    setIsDemo(true)
    setUser(DEMO_ADMIN)
    setLoading(false)
  }, [])

  const signOut = useCallback(async () => {
    if (!isDemo) {
      try {
        await apiLogout()
      } catch {
        // Déconnexion locale même si le serveur est indisponible
      }
    }

    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(DEMO_KEY)
    localStorage.removeItem(DEMO_ROLE_KEY)
    setIsDemo(false)
    setUser(null)
  }, [isDemo])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemo,
        signIn,
        signInDemo,
        signInAdminDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans AuthProvider')
  }

  return ctx
}
