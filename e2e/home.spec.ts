import { expect, test } from '@playwright/test'
import { gotoFresh } from './helpers'

test("l'accueil affiche le titre, l'état vide et la version", async ({ page }) => {
  await gotoFresh(page)
  await expect(page).toHaveTitle('JourAJour')
  await expect(page.getByRole('heading', { level: 1, name: 'JourAJour' })).toBeVisible()
  await expect(page.getByText("Aucun calendrier pour l'instant.")).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText('Version ')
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
