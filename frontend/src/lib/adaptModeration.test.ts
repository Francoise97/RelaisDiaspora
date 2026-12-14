import { describe, expect, it } from 'vitest'
import { adaptAlert, adaptAlertList, adaptDispute, adaptDisputeList, isOpenDispute } from './adaptModeration'

describe('adaptation des alertes', () => {
  it('traduit une alerte ouverte', () => {
    expect(
      adaptAlert({ id: 1, utilisateur: { id: 4, pseudo: 'Koffi' }, mission_id: 9, type_alerte: 'contact_detecte', niveau: 'warning', statut: 'ouverte', created_at: '2026-12-01', traite_at: null }),
    ).toEqual({ id: 1, user_id: 4, user_name: 'Koffi', mission_id: 9, type: 'contact_detecte', level: 'warning', status: 'open', created_at: '2026-12-01', handled_at: null })
  })
  it('traitee devient resolved, ignoree devient rejected', () => {
    expect(adaptAlert({ id: 2, statut: 'traitee' }).status).toBe('resolved')
    expect(adaptAlert({ id: 3, statut: 'ignoree' }).status).toBe('rejected')
  })
  it('accepte une alerte sans utilisateur ni mission', () => {
    expect(adaptAlert({ id: 5, utilisateur: null, mission_id: null })).toMatchObject({ user_id: null, user_name: null, mission_id: null })
  })
  it('lit la liste directe ou imbriquee', () => {
    expect(adaptAlertList([{ id: 1 }, { id: 2 }])).toHaveLength(2)
    expect(adaptAlertList({ data: [{ id: 1 }] })).toHaveLength(1)
    expect(adaptAlertList(undefined)).toEqual([])
  })
})

describe('adaptation des litiges', () => {
  it('traduit un litige ouvert', () => {
    const d = adaptDispute({ id: 7, mission_id: 3, paiement_id: 5, motif: 'Colis incomplet', decision: null, commentaire: null, resolu_at: null, created_at: '2026-12-02' })
    expect(d).toMatchObject({ id: 7, mission_id: 3, payment_id: 5, reason: 'Colis incomplet', decision: null })
    expect(isOpenDispute(d)).toBe(true)
  })
  it('un litige tranche a une decision et n est plus ouvert', () => {
    const d = adaptDispute({ id: 8, decision: 'remboursement', commentaire: 'Preuve manquante', resolu_at: '2026-12-03' })
    expect(d.decision).toBe('remboursement')
    expect(isOpenDispute(d)).toBe(false)
  })
  it('ignore une decision inconnue', () => {
    expect(adaptDispute({ id: 9, decision: 'autre' }).decision).toBeNull()
    expect(adaptDisputeList({ data: [{ id: 1 }] })).toHaveLength(1)
  })
})
