import { expect, test, type Page } from '@playwright/test'

type NewAccount = {
  name: string
  pseudonym: string
  role: 'client' | 'intervenant'
  email: string
  password: string
}

async function register(page: Page, who: NewAccount) {
  await page.goto('/login')
  await page.getByRole('button', { name: /Pas encore de compte/i }).click()
  await page.getByLabel('Nom complet').fill(who.name)
  await page.getByLabel('Pseudonyme').fill(who.pseudonym)
  await page.getByLabel('Votre profil').selectOption(who.role)
  await page.getByLabel('Téléphone').fill('90000000')
  await page.getByLabel('Adresse e-mail').fill(who.email)
  await page.getByLabel('Mot de passe').fill(who.password)
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await page.waitForTimeout(1500)
  const alerts = await page.getByRole('alert').allTextContents()
  if (alerts.length) console.log('ERREUR UI:', alerts)
}

test('un visiteur non connecté est renvoyé vers la connexion', async ({ page }) => {
  await page.goto('/requests')
  await expect(page).toHaveURL(/\/login/)
  await expect(page.getByRole('heading', { name: 'Bienvenue !' })).toBeVisible()
})

test('un client s’inscrit puis publie une demande', async ({ page }) => {
  const stamp = Date.now()
  const titre = `Livraison e2e ${stamp}`

  await register(page, {
    name: 'Client E2E',
    pseudonym: `client${stamp}`,
    role: 'client',
    email: `e2e-client-${stamp}@example.com`,
    password: 'password123',
  })

  await expect(page).toHaveURL(/\/client/)

  await page.goto('/requests/new')
  await page.getByLabel('Titre').fill(titre)
  await page.getByLabel('Description').fill('Livrer un colis à Lomé')
  await page.getByLabel('Budget plafond (FCFA)').fill('20000')
  await page.getByLabel('Lieu approximatif').fill('Lomé')
  await page.getByRole('button', { name: 'Publier' }).click()

  await expect(page).toHaveURL(/\/requests/)
  await expect(page.getByText(titre).first()).toBeVisible()
})

test.fixme('un intervenant validé envoie une offre sur la demande d’un client', async () => {
  // Nécessite un intervenant validé côté backend (statut_compte = active)
})

test.fixme('le responsable ouvre la modération', async () => {
  // Nécessite un compte responsable créé côté backend
})