import { describe, expect, it } from 'vitest'
import { adaptUser } from './adaptUser'

describe('adaptation de l utilisateur', () => {
  it('traduit pseudo, role et statut du compte', () => {
    expect(adaptUser({ id: 2, pseudo: 'Koffi', role: 'intervenant', statut_compte: 'en_attente' })).toMatchObject({
      id: 2, pseudonym: 'Koffi', role: 'intervenant', status: 'pending',
    })
  })
  it('admin devient administrateur', () => {
    expect(adaptUser({ id: 1, pseudo: 'Admin', role: 'admin', statut_compte: 'valide' })).toMatchObject({
      role: 'administrateur', status: 'active',
    })
  })
})
