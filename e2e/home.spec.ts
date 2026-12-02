import { expect, test } from '@playwright/test'
import { createNumberCalendar, createPaletteCalendar, gotoFresh } from './helpers'

test("l'accueil vide invite à créer un calendrier", async ({ page }) => {
  await gotoFresh(page)
  await expect(page).toHaveTitle("Aujourd'hui · JourAJour")
  await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeFocused()
  await expect(page.getByText("Aucun calendrier pour l'instant.")).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText('Version ')
  await page.getByRole('link', { name: 'Créer un calendrier' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Nouveau calendrier' })).toBeVisible()
  await page.getByRole('link', { name: 'Annuler' }).click()
  await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeVisible()
})

test('un calendrier chiffré se crée, se saisit et survit au rechargement', async ({ page }) => {
  await gotoFresh(page)
  await createNumberCalendar(page, { name: 'Eau', unit: 'verres', goal: '8' })
  const card = page.getByRole('listitem').filter({ hasText: 'Eau' })
  await expect(card).toContainText('—')
  await page.getByRole('button', { name: 'Ajouter 1 à Eau' }).click()
  await page.getByRole('button', { name: 'Ajouter 1 à Eau' }).click()
  await expect(card).toContainText('2')
  await page.getByRole('button', { name: 'Retirer 1 à Eau' }).click()
  await expect(card).toContainText('1')

  await page.getByRole('button', { name: 'Saisir Eau' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Valeur (verres)').fill('8')
  await dialog.getByLabel('Note (facultative)').fill('avec le sport')
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog).toBeHidden()
  await expect(card).toContainText('avec le sport')
  await expect(card).toContainText('atteint')

  await page.reload()
  await expect(page.getByRole('listitem').filter({ hasText: 'Eau' })).toContainText('avec le sport')
})

test('un calendrier en couleurs se crée avec sa légende', async ({ page }) => {
  await gotoFresh(page)
  await createPaletteCalendar(page, 'Humeur')
  const chips = page.getByRole('group', { name: 'Couleur du jour pour Humeur' })
  await chips.getByRole('button', { name: 'Bien' }).click()
  await expect(chips.getByRole('button', { name: 'Bien' })).toHaveAttribute('aria-pressed', 'true')
  await chips.getByRole('button', { name: 'Bien' }).click()
  await expect(chips.getByRole('button', { name: 'Bien' })).toHaveAttribute('aria-pressed', 'false')
})

test('une palette recolore la légende et chaque teinte se choisit sur son aperçu', async ({ page }) => {
  await gotoFresh(page)
  await page.getByRole('link', { name: 'Créer un calendrier' }).click()
  await page.getByLabel('Nom', { exact: true }).fill('Sport')
  await page.getByRole('radio', { name: /Couleurs/ }).check()
  await page.getByRole('button', { name: 'Retirer la couleur 4' }).click()
  await page.getByRole('button', { name: 'Retirer la couleur 3' }).click()
  await page.getByRole('button', { name: 'Feu tricolore' }).click()
  await expect(page.getByRole('button', { name: 'Feu tricolore' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('Nom de la couleur 1')).toHaveValue('Super')
  const toggle = page.getByRole('button', { name: 'Teinte de la couleur 2 : Rouge' })
  await toggle.click()
  const panel = page.getByRole('group', { name: 'Teinte de la couleur 2' })
  await panel.getByText('Ardoise').click()
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Teinte de la couleur 2 : Ardoise' })).toBeFocused()
  await page.getByRole('button', { name: 'Créer' }).click()
  const chips = page.getByRole('group', { name: 'Couleur du jour pour Sport' })
  await expect(chips.getByRole('button', { name: 'Super' }).locator('.swatch')).toHaveCSS('background-color', 'rgb(46, 125, 50)')
  await expect(chips.getByRole('button', { name: 'Bien' }).locator('.swatch')).toHaveCSS('background-color', 'rgb(55, 71, 79)')
})

test('au clavier, le choix de teinte se parcourt aux flèches et se ferme par Échap', async ({ page }) => {
  await gotoFresh(page)
  await page.goto('/#nouveau')
  await page.getByRole('radio', { name: /Couleurs/ }).check()
  const toggle = page.getByRole('button', { name: /^Teinte de la couleur 1 : / })
  await toggle.focus()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('group', { name: 'Teinte de la couleur 1' })
  await panel.getByRole('radio', { name: 'Vert', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('radio', { name: 'Menthe' })).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Teinte de la couleur 1 : Menthe' })).toBeFocused()
})

test('la création refuse un nom vide', async ({ page }) => {
  await gotoFresh(page)
  await page.getByRole('link', { name: 'Créer un calendrier' }).click()
  await page.getByRole('button', { name: 'Créer' }).click()
  await expect(page.getByRole('alert')).toHaveText('Donnez un nom au calendrier.')
})

test('la vue mois saisit un jour passé et fait le bilan', async ({ page }) => {
  await gotoFresh(page)
  await createNumberCalendar(page, { name: 'Eau', unit: 'verres', goal: '8' })
  await page.getByRole('link', { name: 'Eau', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Eau' })).toBeVisible()
  await page.getByRole('button', { name: 'Mois précédent' }).click()
  await page.getByRole('list').locator('button.cell').first().click()
  await page.getByRole('dialog').getByLabel('Valeur (verres)').fill('9')
  await page.getByRole('dialog').getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.locator('.stats')).toContainText('Total')
  await expect(page.locator('.stats')).toContainText('9')
  await expect(page.locator('.stats')).toContainText('1 j sur 1')
  await page.getByRole('link', { name: "‹ Aujourd'hui" }).click()
  await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeVisible()
})

test('la saisie détaillée se ferme au clavier et rend le focus', async ({ page }) => {
  await gotoFresh(page)
  await createNumberCalendar(page, { name: 'Eau' })
  const opener = page.getByRole('button', { name: 'Saisir Eau' })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
})

test('le manifeste est complet (PWA-01)', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest).toMatchObject({
    name: 'JourAJour',
    short_name: 'JourAJour',
    display: 'standalone',
    start_url: './',
    scope: './',
    theme_color: '#3f4bd8',
  })
  const sizes = manifest.icons.map((i: { sizes: string; purpose?: string }) => `${i.sizes}${i.purpose ? ` ${i.purpose}` : ''}`)
  expect(sizes).toEqual(['192x192', '512x512', '512x512 maskable'])
})
