import { describe, expect, it } from 'vitest'
import { adaptMission, adaptOffer, adaptRequest, adaptRequestList } from './adapt'
import { requestStatusLabel } from './requestStatus'

describe('adaptation des offres du backend', () => {
  it('traduit les champs francais', () => {
    expect(
      adaptOffer({ id: 3, prix_propose: 15000, delai_propose: '2027-01-05T10:00:00Z', message: 'Ok', statut_offre: 'proposee', intervenant: { id: 8, pseudo: 'Koffi' } }),
    ).toMatchObject({ id: 3, price: 15000, deadline: '2027-01-05T10:00:00Z', message: 'Ok', status: 'proposed', intervenant_id: 8, intervenant: { pseudonym: 'Koffi' } })
  })
  it('traduit acceptee et refusee', () => {
    expect(adaptOffer({ id: 1, statut_offre: 'acceptee' }).status).toBe('accepted')
    expect(adaptOffer({ id: 2, statut_offre: 'refusee' }).status).toBe('rejected')
  })
  it('accepte une offre sans delai', () => {
    expect(adaptOffer({ id: 4, prix_propose: 100, delai_propose: null }).deadline).toBeNull()
  })
})

describe('adaptation des demandes du backend', () => {
  it('traduit les champs et les offres imbriquees', () => {
    const r = adaptRequest({
      id: 5, type_demande: 'course', titre: 'Colis a Lome', description: 'Un colis', budget_plafond: 20000, lieu: 'Lome',
      delai_souhaite: null, statut_demande: 'publiee', client: { id: 2, pseudo: 'Akouvi' }, created_at: '2026-12-01',
      offres: [{ id: 9, prix_propose: 15000, statut_offre: 'proposee', intervenant: { id: 8, pseudo: 'Koffi' } }],
    })
    expect(r).toMatchObject({ id: 5, type: 'course', title: 'Colis a Lome', budget_cap: 20000, location: 'Lome', status: 'publiee', client_id: 2 })
    expect(r.offers).toHaveLength(1)
  })
  it('sans offres visibles, la liste est vide', () => {
    expect(adaptRequest({ id: 6, titre: 'x' }).offers).toEqual([])
  })
  it('lit une liste paginee', () => {
    expect(adaptRequestList({ data: [{ id: 1 }, { id: 2 }] })).toHaveLength(2)
    expect(adaptRequestList(null)).toEqual([])
  })
})

describe('adaptation de la mission', () => {
  it('confirmee devient confirme et le code de remise est lu', () => {
    const m = adaptMission({ id: 1, statut_mission: 'confirmee', code_remise: 'ABCD1234', etapes: [{ id: 1, type_etape: 'livree', description: 'ok' }] })
    expect(m.status).toBe('confirme')
    expect(m.delivery_code).toBe('ABCD1234')
    expect(m.steps).toHaveLength(1)
  })
})

describe('libelle du statut d une demande', () => {
  it('traduit les statuts connus et garde les inconnus', () => {
    expect(requestStatusLabel('publiee')).toBe('Publiée')
    expect(requestStatusLabel('attribuee')).toBe('Attribuée')
    expect(requestStatusLabel('autre')).toBe('autre')
  })
})
