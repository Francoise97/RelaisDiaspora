import { describe, expect, it } from 'vitest'
import { canDispute, isDisputed, nextAction, waitingMessage } from './payment'

describe('qui peut agir sur le paiement', () => {
  it('le client lance le paiement quand la mission vient d’être attribuée', () => {
    expect(nextAction(null, 'client', 'attribuee')).toBe('initiate')
    expect(nextAction(null, 'client', 'en_cours')).toBeNull()
    expect(nextAction(null, 'intervenant', 'attribuee')).toBeNull()
  })
  it('un paiement en échec peut être relancé par le client', () => {
    expect(nextAction('echec', 'client', 'attribuee')).toBe('initiate')
  })
  it('le client débloque les fonds seulement après avoir confirmé la remise', () => {
    expect(nextAction('sequestre', 'client', 'livree')).toBeNull()
    expect(nextAction('sequestre', 'client', 'confirme')).toBe('release')
    expect(nextAction('sequestre', 'intervenant', 'confirme')).toBeNull()
  })
  it('l’intervenant clôture avec le code reçu du client', () => {
    expect(nextAction('attente_confirmation', 'intervenant', 'confirme')).toBe('confirm-receipt')
    expect(nextAction('attente_confirmation', 'client', 'confirme')).toBeNull()
  })
  it('un paiement clôturé ou en litige n’a plus d’action', () => {
    for (const s of ['cloture', 'litige', 'rembourse'] as const) {
      expect(nextAction(s, 'client', 'confirme')).toBeNull()
      expect(nextAction(s, 'intervenant', 'confirme')).toBeNull()
    }
  })
})

describe('messages d’attente', () => {
  it('dit ce qu’on attend', () => {
    expect(waitingMessage('attente_fonds', 'client')).toMatch(/banque/)
    expect(waitingMessage('sequestre', 'intervenant', 'en_cours')).toMatch(/faire avancer/)
    expect(waitingMessage('sequestre', 'intervenant', 'confirme')).toMatch(/débloquer/)
    expect(waitingMessage('attente_confirmation', 'client')).toMatch(/code de confirmation/)
    expect(waitingMessage('litige', 'client')).toMatch(/Litige en cours/)
  })
  it('ne dit rien quand la personne doit agir', () => {
    expect(waitingMessage('sequestre', 'client', 'confirme')).toBeNull()
    expect(waitingMessage('attente_confirmation', 'intervenant')).toBeNull()
  })
})

describe('litige', () => {
  it('le client conteste pendant le séquestre ou l’attente de clôture', () => {
    expect(canDispute('sequestre', 'client')).toBe(true)
    expect(canDispute('attente_confirmation', 'client')).toBe(true)
    expect(canDispute('cloture', 'client')).toBe(false)
    expect(canDispute('sequestre', 'intervenant')).toBe(false)
  })
  it('reconnaît un paiement contesté', () => {
    expect(isDisputed('litige')).toBe(true)
    expect(isDisputed('sequestre')).toBe(false)
  })
})
