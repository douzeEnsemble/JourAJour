import type { Page } from '@playwright/test'

/** Charge l'appli avec un localStorage vierge. */
export async function gotoFresh(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
}
