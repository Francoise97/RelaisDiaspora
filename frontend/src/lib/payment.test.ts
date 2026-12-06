import { describe, expect, it } from 'vitest'
import { canDecide, canDispute, isDisputed, nextAction } from './payment'
import type { PaymentStatus } from './types'

describe('double confirmation du paiement', () => {
  it("l'intervenant confirme la réception des fonds, pas le client", () => {
    expect(nextAction('attente_fonds', 'intervenant')?.actor).toBe('intervenant')
    expect(nextAction('attente_fonds', 'client')).toBeNull()
  })

  it('le client confirme la livraison, pas l’intervenant', () => {
    expect(nextAction('sequestre', 'client')?.actor).toBe('client')
    expect(nextAction('sequestre', 'intervenant')).toBeNull()
  })

  it("l'intervenant clôture seulement après la confirmation du client", () => {
    expect(nextAction('attente_confirmation', 'intervenant')?.label).toBe('Confirmer et clôturer')
    expect(nextAction('attente_confirmation', 'client')).toBeNull()
  })

  it('un paiement clôturé ou en échec ne propose plus aucune action', () => {
    const final: PaymentStatus[] = ['cloture', 'echec', 'rembourse']
    for (const status of final) {
      expect(nextAction(status, 'client')).toBeNull()
      expect(nextAction(status, 'intervenant')).toBeNull()
    }
  })

  it('un responsable ou un visiteur ne peut pas confirmer à la place des parties', () => {
    expect(nextAction('sequestre', 'responsable')).toBeNull()
    expect(nextAction('attente_fonds', '')).toBeNull()
  })
})

describe('litige', () => {
  it('seul le client peut contester, et seulement avant la clôture', () => {
    expect(canDispute('sequestre', 'client')).toBe(true)
    expect(canDispute('attente_confirmation', 'client')).toBe(true)
    expect(canDispute('sequestre', 'intervenant')).toBe(false)
    expect(canDispute('cloture', 'client')).toBe(false)
    expect(canDispute('attente_fonds', 'client')).toBe(false)
  })

  it('un paiement contesté ou en litige est repéré', () => {
    expect(isDisputed('contestation')).toBe(true)
    expect(isDisputed('litige')).toBe(true)
    expect(isDisputed('sequestre')).toBe(false)
  })

  it('seul le responsable tranche un litige', () => {
    expect(canDecide('litige', 'responsable')).toBe(true)
    expect(canDecide('contestation', 'administrateur')).toBe(true)
    expect(canDecide('litige', 'client')).toBe(false)
    expect(canDecide('litige', 'intervenant')).toBe(false)
    expect(canDecide('sequestre', 'responsable')).toBe(false)
  })
})
