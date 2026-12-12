import { describe, expect, it } from 'vitest'
import { PHOTO_MAX_BYTES, nextStepFor, photoRequired, validatePhoto } from './mission'

describe('progression de la mission', () => {
  it('l’intervenant avance étape par étape jusqu’à « livrée »', () => {
    expect(nextStepFor('intervenant', 'attribuee')).toBe('en_cours')
    expect(nextStepFor('intervenant', 'en_cours')).toBe('preuve_deposee')
    expect(nextStepFor('intervenant', 'preuve_deposee')).toBe('en_route')
    expect(nextStepFor('intervenant', 'en_route')).toBe('livree')
  })
  it('après « livrée », c’est au client de confirmer : plus d’action pour l’intervenant', () => {
    expect(nextStepFor('intervenant', 'livree')).toBeNull()
    expect(nextStepFor('intervenant', 'confirme')).toBeNull()
  })
  it('le client n’a jamais d’étape à déclarer', () => {
    for (const s of ['attribuee', 'en_cours', 'preuve_deposee', 'en_route', 'livree']) {
      expect(nextStepFor('client', s)).toBeNull()
    }
  })
  it('la photo est obligatoire seulement pour la preuve', () => {
    expect(photoRequired('preuve_deposee')).toBe(true)
    expect(photoRequired('en_route')).toBe(false)
  })
})

describe('contrôle de la photo', () => {
  it('accepte jpg et png sous 5 Mo', () => {
    expect(validatePhoto({ type: 'image/png', size: 1000 })).toBeNull()
    expect(validatePhoto({ type: 'image/jpeg', size: PHOTO_MAX_BYTES })).toBeNull()
  })
  it('refuse un autre format', () => {
    expect(validatePhoto({ type: 'image/gif', size: 1000 })).toMatch(/jpg ou png/)
    expect(validatePhoto({ type: 'application/pdf', size: 1000 })).not.toBeNull()
  })
  it('refuse une photo trop lourde', () => {
    expect(validatePhoto({ type: 'image/png', size: PHOTO_MAX_BYTES + 1 })).toMatch(/5 Mo/)
  })
})
