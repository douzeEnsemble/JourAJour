import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { createNumberCalendar, createPaletteCalendar, gotoFresh } from './helpers'

// A11Y-02 : chaque écran passe par axe-core, dans les deux thèmes (A11Y-05).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function violations(page: Page) {
  // Attendre la fin des animations d'ouverture : en plein fondu, les contrastes mesurés sont faux.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return results.violations
}

async function withCalendars(page: Page) {
  await gotoFresh(page)
  await createNumberCalendar(page, { name: 'Eau', unit: 'verres', goal: '8' })
  await createPaletteCalendar(page, 'Humeur')
  await page.getByRole('button', { name: 'Ajouter 1 à Eau' }).click()
  await page.getByRole('group', { name: 'Couleur du jour pour Humeur' }).getByRole('button', { name: 'Bien' }).click()
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`thème ${scheme}`, () => {
    test.use({ colorScheme: scheme })

    test('axe : accueil vide', async ({ page }) => {
      await gotoFresh(page)
      await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeVisible()
      expect(await violations(page)).toEqual([])
    })

    test('axe : accueil avec calendriers et saisie détaillée', async ({ page }) => {
      await withCalendars(page)
      expect(await violations(page)).toEqual([])
      await page.getByRole('button', { name: 'Semaine précédente' }).click()
      await expect(page.getByRole('button', { name: "Aujourd'hui", exact: true })).toBeVisible()
      expect(await violations(page)).toEqual([])
      await page.getByRole('button', { name: "Aujourd'hui", exact: true }).click()
      await page.getByRole('button', { name: 'Saisir Humeur' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await violations(page)).toEqual([])
    })

    test('axe : vues mois', async ({ page }) => {
      await withCalendars(page)
      await page.getByRole('link', { name: 'Eau', exact: true }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Eau' })).toBeVisible()
      expect(await violations(page)).toEqual([])
      await page.goto('/')
      await page.getByRole('link', { name: 'Humeur', exact: true }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Humeur' })).toBeVisible()
      expect(await violations(page)).toEqual([])
    })

    test('axe : vues année et tous les calendriers', async ({ page }) => {
      await withCalendars(page)
      for (const name of ['Eau', 'Humeur']) {
        await page.goto('/')
        await page.getByRole('link', { name, exact: true }).click()
        await page.getByRole('button', { name: 'Année', exact: true }).click()
        await expect(page.getByRole('button', { name: /^décembre \d{4} : / })).toBeVisible()
        expect(await violations(page)).toEqual([])
      }
      await page.goto('/')
      await page.getByRole('link', { name: 'Tous les calendriers' }).click()
      await expect(page.getByRole('heading', { level: 1, name: 'Tous les calendriers' })).toBeVisible()
      expect(await violations(page)).toEqual([])
    })

    test('axe : modification, suppression armée et réordonnancement', async ({ page }) => {
      await withCalendars(page)
      await page.getByRole('button', { name: 'Réordonner' }).click()
      expect(await violations(page)).toEqual([])
      await page.goto('/')
      await page.getByRole('link', { name: 'Humeur', exact: true }).click()
      await page.getByRole('link', { name: 'Modifier' }).click()
      await page.getByRole('button', { name: 'Retirer la couleur 2' }).click()
      await expect(page.getByRole('status')).toBeVisible()
      await page.getByRole('button', { name: 'Supprimer' }).click()
      expect(await violations(page)).toEqual([])
    })

    test('axe : création (chiffre et couleurs)', async ({ page }) => {
      await gotoFresh(page)
      await page.getByRole('link', { name: 'Créer un calendrier' }).click()
      await page.getByRole('button', { name: 'Créer' }).click()
      await expect(page.getByRole('alert')).toBeVisible()
      expect(await violations(page)).toEqual([])
      await page.getByRole('radio', { name: /Couleurs/ }).check()
      await page.getByRole('button', { name: /^Teinte de la couleur 1 : / }).click()
      await expect(page.getByRole('group', { name: 'Teinte de la couleur 1' })).toBeVisible()
      expect(await violations(page)).toEqual([])
    })
  })
}

// A11Y-06 : pas de défilement horizontal à 320 px, même avec le texte agrandi.
test('reflow à 320 px avec le texte à 125 %', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await withCalendars(page)
  await page.addStyleTag({ content: 'html { font-size: 125%; }' })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.getByRole('link', { name: 'Eau', exact: true }).click()
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Année', exact: true }).click()
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.goto('/#ensemble')
  await page.addStyleTag({ content: 'html { font-size: 125%; }' })
  await expect(page.getByRole('heading', { level: 1, name: 'Tous les calendriers' })).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(0)
  await page.goto('/#nouveau')
  await page.addStyleTag({ content: 'html { font-size: 125%; }' })
  await page.getByRole('radio', { name: /Couleurs/ }).check()
  await page.getByRole('button', { name: /^Teinte de la couleur 1 : / }).click()
  expect(await overflow()).toBeLessThanOrEqual(0)
})
