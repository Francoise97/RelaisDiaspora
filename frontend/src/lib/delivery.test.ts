import { describe, expect, it } from 'vitest'
import { cleanCode, deliveryView, isValidCode } from './delivery'

describe('code de remise', () => {
  it('accepte exactement 8 lettres majuscules ou chiffres', () => {
    expect(isValidCode('AB12CD34')).toBe(true)
    expect(isValidCode('AB12CD3')).toBe(false)
    expect(isValidCode('AB12CD345')).toBe(false)
    expect(isValidCode('ab12cd34')).toBe(false)
    expect(isValidCode('AB12CD3!')).toBe(false)
  })

  it('nettoie un code collé avec des espaces, des tirets ou des minuscules', () => {
    expect(cleanCode('ab12 cd-34xx')).toBe('AB12CD34')
    expect(cleanCode('')).toBe('')
  })
})

describe('qui voit quoi', () => {
  it('le client voit son code avant la livraison', () => {
    for (const status of ['attribuee', 'en_cours', 'preuve_deposee', 'en_route']) {
      expect(deliveryView(status, 'client')).toBe('show-code')
    }
  })
  it('le client saisit son code quand la mission est livrée', () => {
    expect(deliveryView('livree', 'client')).toBe('confirm-code')
  })
  it('plus rien une fois la réception confirmée', () => {
    expect(deliveryView('confirme', 'client')).toBeNull()
  })
  it('l’intervenant n’a pas de code à saisir', () => {
    expect(deliveryView('en_route', 'intervenant')).toBeNull()
    expect(deliveryView('livree', 'intervenant')).toBeNull()
  })
  it('sans statut, rien n’est affiché', () => {
    expect(deliveryView(undefined, 'client')).toBeNull()
  })
})
