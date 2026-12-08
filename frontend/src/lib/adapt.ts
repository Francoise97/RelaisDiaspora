import type { Mission, MissionStep, ServiceRequest } from './types'

// Le backend (Laravel) nomme les champs en français : titre, statut_demande, etapes…
// Ces fonctions les traduisent vers les types du frontend, une seule fois, à l'arrivée des données.
type Raw = Record<string, unknown>
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v ?? 0))

// Le backend écrit « confirmee », le frontend « confirme » (même étape)
export const normalizeStep = (code: string): string => (code === 'confirmee' ? 'confirme' : code)

export function adaptRequest(raw: unknown): ServiceRequest {
  const r = obj(raw)
  return {
    id: num(r.id),
    type: (str(r.type_demande) ?? str(r.type) ?? 'service') as ServiceRequest['type'],
    title: str(r.titre) ?? str(r.title) ?? '',
    description: str(r.description) ?? '',
    budget_cap: (r.budget_plafond ?? r.budget_cap ?? null) as number | null,
    location: str(r.lieu) ?? str(r.location),
    deadline: str(r.delai_souhaite) ?? str(r.deadline),
    status: str(r.statut_demande) ?? str(r.status) ?? '',
    client_id: num(obj(r.client).id ?? r.client_id),
    created_at: str(r.created_at),
  }
}

// La liste arrive soit en { data: [...] } (backend actuel), soit en { data: { data: [...] } } (pagination imbriquée)
export function adaptRequestList(payload: unknown): ServiceRequest[] {
  const list = Array.isArray(payload) ? payload : obj(payload).data
  return Array.isArray(list) ? list.map(adaptRequest) : []
}

export function adaptMission(raw: unknown): Mission {
  const m = obj(raw)
  const steps: MissionStep[] = (Array.isArray(m.etapes) ? m.etapes : Array.isArray(m.steps) ? m.steps : []).map((e: unknown) => {
    const s = obj(e)
    return {
      id: num(s.id),
      type: normalizeStep(str(s.type_etape) ?? str(s.status) ?? ''),
      description: str(s.description) ?? str(s.comment),
      created_at: str(s.created_at),
    }
  })
  return {
    id: num(m.id),
    request_id: num(obj(m.demande).id ?? m.request_id),
    client_id: num(obj(m.client).id ?? m.client_id),
    intervenant_id: num(obj(m.intervenant).id ?? m.intervenant_id),
    status: normalizeStep(str(m.statut_mission) ?? str(m.status) ?? ''),
    delivery_code: str(m.code_remise) ?? str(m.delivery_code) ?? undefined,
    steps,
  }
}
