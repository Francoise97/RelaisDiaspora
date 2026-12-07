import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { fetchMe, logout as apiLogout } from '../api/endpoints'
import { TOKEN_KEY } from '../api/client'
import type { User } from '../lib/types'

type AuthState = {
  user: User | null
  loading: boolean
  signIn: (user: User, token: string) => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY))

  // Au chargement : si un jeton existe, on demande au serveur qui est connecté
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    fetchMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  const signIn = useCallback((u: User, token: string) => {
    localStorage.setItem(TOKEN_KEY, token)
    setUser(u)
  }, [])

  const signOut = useCallback(async () => {
    try { await apiLogout() } catch { /* hors connexion : on déconnecte quand même */ }
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
