import { test, expect } from '@playwright/test'
test('seed: hra sa načíta', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: /INDIANA JONES A OSTROV, KTORÝ NEEXISTUJE/ }),
  ).toBeVisible()
})
