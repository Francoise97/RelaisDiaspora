import { expect, test, type Page } from '@playwright/test'

// Comptes de démonstration créés avec artisan tinker / seeder
const CLIENT = { email: 'test@example.com', password: 'password' }
const INTERVENANT = { email: 'interv@demo.fr', password: 'password123' }
const RESPONSABLE = { email: 'resp@demo.fr', password: 'password123' }

async function login(page: Page, who: { email: string; password: string }) {
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(who.email)
  await page.getByLabel('Mot de passe').fill(who.password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
}

test('un visiteur non connecté est renvoyé vers la connexion', async ({ page }) => {
  await page.goto('/requests')
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible()
})

test('le responsable arrive sur la modération', async ({ page }) => {
  await login(page, RESPONSABLE)
  await expect(page).toHaveURL(/\/moderation/)
  await expect(page.getByRole('heading', { name: 'Alertes et litiges' })).toBeVisible()
})

test('le client publie une demande puis l’intervenant envoie une offre', async ({ page, browser }) => {
  const titre = `Livraison e2e ${Date.now()}`

  // 1. Le client publie
  await login(page, CLIENT)
  await expect(page).toHaveURL(/\/requests/)
  await page.goto('/requests/new')
  await page.getByLabel('Titre').fill(titre)
  await page.getByLabel('Description').fill('Livrer un colis à Lomé')
  await page.getByLabel('Budget plafond (FCFA)').fill('20000')
  await page.getByLabel('Lieu approximatif').fill('Lomé')
  await page.getByRole('button', { name: 'Publier' }).click()
  await expect(page.getByText(titre).first()).toBeVisible()

  // 2. L'intervenant (autre session) voit la demande et fait une offre
  const ctx = await browser.newContext()
  const p2 = await ctx.newPage()
  await login(p2, INTERVENANT)
  await expect(p2).toHaveURL(/\/requests/)
  await p2.getByText(titre).first().click()
  await p2.getByLabel('Prix (FCFA)').fill('15000')
  await p2.getByLabel('Délai (heures)').fill('24')
  await p2.getByLabel('Message').fill('Je peux le faire demain')
  await p2.getByRole('button', { name: 'Envoyer l’offre' }).click()
  await expect(p2.getByText('Offre envoyée')).toBeVisible()
  await ctx.close()
})

// Suite du parcours : nécessite les routes backend GET /requests/{id}/offers, GET /missions/{id}
// et GET /missions/{id}/payment. À activer (retirer .fixme) quand le binôme les a ajoutées.
test.fixme('acceptation de l’offre, suivi, double confirmation du paiement, clôture', async () => {
  // client : "Choisir cette offre" -> mission -> "Initier le paiement"
  // intervenant : "Confirmer la réception des fonds"
  // client : "Confirmer la livraison"
  // intervenant : "Confirmer et clôturer" -> "Paiement clôturé ✔"
})
