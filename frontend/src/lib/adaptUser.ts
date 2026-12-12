import type { Role, User } from './types'

// Le backend envoie { id, pseudo, role, statut_compte } ; "admin" s'appelle "administrateur" cote ecran.
type Raw = Record<string, unknown>
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v ?? 0))

const ROLES: Record<string, Role> = {
  client: 'client',
  intervenant: 'intervenant',
  responsable: 'responsable',
  admin: 'administrateur',
  administrateur: 'administrateur',
}
const ACCOUNT: Record<string, string> = { valide: 'active', en_attente: 'pending', restreint: 'restricted', bloque: 'blocked' }

export function adaptUser(raw: unknown): User {
  const u = obj(raw)
  const pseudo = str(u.pseudo) ?? str(u.pseudonym) ?? str(u.name) ?? ''
  const account = str(u.statut_compte) ?? str(u.status) ?? ''
  return {
    id: num(u.id),
    name: pseudo,
    pseudonym: pseudo,
    role: ROLES[str(u.role) ?? ''] ?? 'client',
    status: ACCOUNT[account] ?? account,
  }
}
