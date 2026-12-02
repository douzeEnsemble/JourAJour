import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { gotoFresh } from './helpers'

// A11Y-02 : chaque page passe par axe-core, dans les deux thèmes (A11Y-05).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return results.violations
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`thème ${scheme}`, () => {
    test.use({ colorScheme: scheme })

    test('axe : accueil', async ({ page }) => {
      await gotoFresh(page)
      await expect(page.getByRole('heading', { level: 1, name: 'JourAJour' })).toBeVisible()
      expect(await violations(page)).toEqual([])
    })
  })
}

// A11Y-06 : pas de défilement horizontal à 320 px, même avec le texte agrandi.
test('reflow à 320 px avec le texte à 125 %', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await gotoFresh(page)
  await page.addStyleTag({ content: 'html { font-size: 125%; }' })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
