import { describe, expect, it } from 'vitest'
import { cleanCode, deliveryView, isValidCode } from './delivery'

describe('code de livraison', () => {
  it('accepte exactement 6 chiffres', () => {
    expect(isValidCode('123456')).toBe(true)
    expect(isValidCode('12345')).toBe(false)
    expect(isValidCode('1234567')).toBe(false)
    expect(isValidCode('12a456')).toBe(false)
  })

  it('nettoie un code collé avec des espaces ou des lettres', () => {
    expect(cleanCode('123 456')).toBe('123456')
    expect(cleanCode('ab12-34cd56')).toBe('123456')
    expect(cleanCode('12345678')).toBe('123456')
  })

  it("le client voit le code, l'intervenant le saisit seulement en route", () => {
    expect(deliveryView('en_route', 'client')).toBe('show-code')
    expect(deliveryView('en_route', 'intervenant')).toBe('enter-code')
    expect(deliveryView('en_cours', 'intervenant')).toBeNull()
  })

  it('plus de code une fois la mission livrée ou confirmée', () => {
    expect(deliveryView('livree', 'client')).toBeNull()
    expect(deliveryView('confirme', 'client')).toBeNull()
    expect(deliveryView('livree', 'intervenant')).toBeNull()
  })

  it('le responsable ne voit jamais le code', () => {
    expect(deliveryView('en_route', 'responsable')).toBeNull()
    expect(deliveryView(undefined, 'client')).toBeNull()
  })
})
