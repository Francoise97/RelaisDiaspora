// @ts-expect-error Vitest is provided by the test runner but is not declared in this workspace.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from './client'
import { createRequest, fetchOffers, fetchRequest, fetchRequests, login, register, sendOffer } from './endpoints'

const requests: { url?: string; data: unknown; params?: unknown }[] = []
const apiUser = {
  id: 7,
  pseudo: 'ClientTest',
  role: 'client' as const,
  statut_compte: 'valide',
}
const apiRequest = {
  id: 42,
  type_demande: 'course' as const,
  titre: 'Courses de la semaine',
  description: 'Acheter des provisions',
  budget_plafond: 50000,
  lieu: 'Lomé',
  delai_souhaite: null,
  statut_demande: 'publiee',
  client: { id: 7 },
  offres: [{
    id: 91,
    prix_propose: 12000,
    delai_propose: '2026-12-10T12:00:00.000Z',
    message: 'Je peux m’en occuper.',
    statut_offre: 'proposee',
    intervenant: { id: 9, pseudo: 'KoffiLivreur' },
  }],
}
const originalAdapter = api.defaults.adapter

describe('endpoints d’authentification', () => {
  beforeEach(() => {
    requests.length = 0
    api.defaults.adapter = async (config) => {
      requests.push({
        url: config.url,
        data: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
        ...(config.params ? { params: config.params } : {}),
      })

      const isPost = config.method === 'post'
      const data = config.url === '/requests' && config.method === 'get'
        ? { data: [apiRequest], meta: { total: 1 } }
        : config.url === '/requests/42' || (config.url === '/requests' && isPost)
          ? { data: apiRequest }
          : { data: apiUser, token: 'test-token' }

      return {
        data,
        status: isPost ? 201 : 200,
        statusText: isPost ? 'Created' : 'OK',
        headers: config.headers,
        config,
      }
    }
  })

  afterEach(() => {
    api.defaults.adapter = originalAdapter
  })

  it('envoie les champs de création de compte attendus par Laravel', async () => {
    const result = await register({
      email: 'client@example.test',
      password: 'password123',
      passwordConfirmation: 'password123',
      pseudonym: 'ClientTest',
      role: 'client',
      phone: '90000000',
    })

    expect(requests[0]).toEqual({
      url: '/auth/register',
      data: {
        email: 'client@example.test',
        mot_de_passe: 'password123',
        mot_de_passe_confirmation: 'password123',
        pseudo: 'ClientTest',
        role: 'client',
        telephone: '90000000',
      },
    })
    expect(result.user).toMatchObject({ id: 7, pseudonym: 'ClientTest', status: 'active' })
    expect(result.token).toBe('test-token')
  })

  it('traduit le mot de passe lors de la connexion', async () => {
    await login({ email: 'client@example.test', password: 'password123' })

    expect(requests[0]).toEqual({
      url: '/auth/login',
      data: { email: 'client@example.test', mot_de_passe: 'password123' },
    })
  })

  it('adapte la liste et le détail des demandes au format de la réponse Laravel', async () => {
    const list = await fetchRequests('course')
    const detail = await fetchRequest('42')

    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({
      id: 42,
      type: 'course',
      title: 'Courses de la semaine',
      location: 'Lomé',
      client_id: 7,
    })
    expect(detail).toEqual(list[0])
    expect(requests[0]).toMatchObject({ params: { type_demande: 'course' } })
  })

  it('récupère les offres incluses dans le détail de la demande', async () => {
    const offers = await fetchOffers('42')

    expect(offers).toEqual([{
      id: 91,
      request_id: 42,
      intervenant_id: 9,
      price: 12000,
      deadline: '2026-12-10T12:00:00.000Z',
      message: 'Je peux m’en occuper.',
      status: 'proposed',
      intervenant: { pseudonym: 'KoffiLivreur' },
    }])
    expect(requests[0]).toMatchObject({ url: '/requests/42' })
  })

  it('traduit la création de demande vers les champs attendus par Laravel', async () => {
    const deadline = new Date(Date.now() + 60 * 60 * 1000).toISOString()
    await createRequest({
      type: 'course',
      title: 'Courses de la semaine',
      description: 'Acheter des provisions',
      budget_cap: 50000,
      location: 'Lomé',
      deadline,
    })

    expect(requests[0]).toEqual({
      url: '/requests',
      data: {
        type_demande: 'course',
        titre: 'Courses de la semaine',
        description: 'Acheter des provisions',
        budget_plafond: 50000,
        lieu: 'Lomé',
        delai_souhaite: deadline,
      },
    })
  })

  it('envoie une offre avec les noms et le type de délai attendus par Laravel', async () => {
    await sendOffer('42', { price: 12000, delay_hours: 24 })

    const data = requests[0].data as { prix_propose: number; delai_propose: string }
    expect(data.prix_propose).toBe(12000)
    expect(new Date(data.delai_propose).getTime()).toBeGreaterThan(Date.now())
  })
})
