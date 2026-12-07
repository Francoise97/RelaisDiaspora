import axios from 'axios'

export const TOKEN_KEY = 'rd-token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Transforme les erreurs Laravel (message ou erreurs de validation) en texte lisible
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; errors?: Record<string, string[]> } | undefined
    const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined
    return first || data?.message || (error.response ? 'Erreur du serveur' : 'Serveur injoignable')
  }
  return 'Une erreur est survenue'
}
