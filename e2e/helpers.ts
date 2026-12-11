import { expect, type Page } from '@playwright/test'

/** Charge l'appli avec un localStorage vierge. */
export async function gotoFresh(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
}

/** Ouvre le formulaire : « Créer un calendrier » sur l'accueil vide, sinon « Nouveau calendrier » de l'onglet Calendriers. */
async function openForm(page: Page) {
  if (!(await page.getByRole('link', { name: 'Créer un calendrier' }).isVisible())) {
    await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Calendriers' }).click()
  }
  await page.getByRole('link', { name: /Créer un calendrier|Nouveau calendrier/ }).click()
}

/** Crée un calendrier chiffré depuis l'accueil et revient à « Aujourd'hui ». */
export async function createNumberCalendar(page: Page, { name, unit = '', goal = '' }: { name: string; unit?: string; goal?: string }) {
  await openForm(page)
  await page.getByLabel('Nom', { exact: true }).fill(name)
  await page.getByLabel('Unité (facultative)').fill(unit)
  await page.getByLabel('Objectif quotidien (facultatif)').fill(goal)
  await page.getByRole('button', { name: 'Créer' }).click()
  await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeVisible()
}

/** Crée un calendrier en couleurs (légende par défaut) et revient à « Aujourd'hui ». */
export async function createPaletteCalendar(page: Page, name: string) {
  await openForm(page)
  await page.getByLabel('Nom', { exact: true }).fill(name)
  await page.getByRole('radio', { name: /Couleurs/ }).check()
  await page.getByRole('button', { name: 'Créer' }).click()
  await expect(page.getByRole('heading', { level: 1, name: "Aujourd'hui" })).toBeVisible()
}
