import { describe, expect, it } from 'vitest'
import { adaptPayment } from './adaptPayment'

describe('adaptation du paiement', () => {
  it('traduit les champs du backend', () => {
    expect(
      adaptPayment({ id: 4, montant: 15000, devise: 'XOF', statut_paiement: 'attente_fonds', reference_simulateur: 'SIM-FUND-1' }, 9),
    ).toEqual({ id: 4, reference: 'SIM-FUND-1', mission_id: 9, amount: 15000, currency: 'XOF', status: 'attente_fonds' })
  })
  it('accepte aussi les noms du frontend et met XOF par defaut', () => {
    expect(adaptPayment({ id: 1, amount: 500, status: 'sequestre' }, 2)).toMatchObject({ amount: 500, status: 'sequestre', currency: 'XOF' })
  })
})
