import { describe, expect, it } from 'vitest'
import { adaptMission, adaptRequest, adaptRequestList } from './adapt'
import { missionHistory, paymentPath, requestGroup, requestHistory } from './history'
import type { ServiceRequest } from './types'

const req = (id: number, status: string, client_id: number, created_at: string): ServiceRequest => ({
  id, type: 'service', title: `D${id}`, description: '', budget_cap: null, location: null, deadline: null, status, client_id, created_at,
})

describe('historique de mission', () => {
  it('trie les étapes de la plus ancienne à la plus récente', () => {
    const out = missionHistory([
      { id: 2, type: 'en_route', description: null, created_at: '2026-12-02T10:00:00Z' },
      { id: 1, type: 'en_cours', description: 'Départ', created_at: '2026-12-01T10:00:00Z' },
    ])
    expect(out.map((e) => e.label)).toEqual(['En cours', 'En route'])
    expect(out[0].note).toBe('Départ')
  })
  it('accepte une liste vide', () => {
    expect(missionHistory(undefined)).toEqual([])
  })
})

describe('historique des demandes', () => {
  const all = [req(1, 'terminee', 7, '2026-11-01'), req(2, 'publiee', 7, '2026-12-01'), req(3, 'annulee', 7, '2026-10-01'), req(4, 'terminee', 9, '2026-12-05')]
  it('classe les statuts en trois groupes', () => {
    expect(requestGroup('terminee')).toBe('done')
    expect(requestGroup('annulee')).toBe('cancelled')
    expect(requestGroup('attribuee')).toBe('active')
  })
  it('un client ne voit que ses demandes, les plus récentes d’abord', () => {
    expect(requestHistory(all, { id: 7, role: 'client' }, 'all').map((r) => r.id)).toEqual([2, 1, 3])
  })
  it('filtre par statut', () => {
    expect(requestHistory(all, { id: 7, role: 'client' }, 'done').map((r) => r.id)).toEqual([1])
  })
  it('le responsable voit toutes les demandes', () => {
    expect(requestHistory(all, { id: 1, role: 'responsable' }, 'done').map((r) => r.id)).toEqual([4, 1])
  })
})

describe('historique du paiement', () => {
  it('marque les étapes franchies, l’actuelle et celles à venir', () => {
    expect(paymentPath('sequestre').map((s) => s.state)).toEqual(['done', 'done', 'current', 'todo', 'todo', 'todo'])
  })
  it('un paiement clôturé est entièrement validé', () => {
    expect(paymentPath('cloture').every((s) => s.state === 'done')).toBe(true)
  })
  it('un litige s’arrête à l’étape litige', () => {
    const p = paymentPath('litige')
    expect(p[p.length - 1]).toMatchObject({ status: 'litige', state: 'current' })
  })
  it('un remboursement passe par le litige', () => {
    expect(paymentPath('rembourse').map((s) => s.status)).toEqual(['initie', 'attente_fonds', 'sequestre', 'litige', 'rembourse'])
  })
})

describe('adaptation des données du backend', () => {
  it('traduit une demande', () => {
    const r = adaptRequest({ id: 3, type_demande: 'course', titre: 'Acheter du pain', statut_demande: 'publiee', client: { id: 5, pseudo: 'x' }, budget_plafond: 5000 })
    expect(r).toMatchObject({ id: 3, type: 'course', title: 'Acheter du pain', status: 'publiee', client_id: 5, budget_cap: 5000 })
  })
  it('lit les deux formes de liste', () => {
    expect(adaptRequestList([{ id: 1 }])).toHaveLength(1)
    expect(adaptRequestList({ data: [{ id: 1 }, { id: 2 }] })).toHaveLength(2)
    expect(adaptRequestList(null)).toEqual([])
  })
  it('traduit une mission et ses étapes', () => {
    const m = adaptMission({ id: 1, statut_mission: 'confirmee', code_remise: 'AB12CD34', demande: { id: 2 }, client: { id: 3 }, intervenant: { id: 4 }, etapes: [{ id: 9, type_etape: 'confirmee', description: 'ok', created_at: '2026-12-01' }] })
    expect(m).toMatchObject({ status: 'confirme', delivery_code: 'AB12CD34', request_id: 2, client_id: 3, intervenant_id: 4 })
    expect(m.steps?.[0]).toMatchObject({ type: 'confirme', description: 'ok' })
  })
})
