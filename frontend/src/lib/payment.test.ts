import { describe, expect, it } from 'vitest'
import { nextAction } from './payment'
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
