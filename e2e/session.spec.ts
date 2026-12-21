import { test, expect, type Page } from '@playwright/test'

const sessionKey = 'indiana-jones-ostrov-hra-v2'

function storedGame (page: Page) {
  return page.evaluate((key) => sessionStorage.getItem(key), sessionKey)
}

async function collectParachute (page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await press('Začať hru')
  await press('Choď')
  await press('Sever')
  await press('Preskúmaj')
  await press('prázdne sedadlá')
  await press('OK')
  await expect(page.getByText(/objavil padák/)).toBeVisible()
  await press('OK')
  await press('Vezmi')
  await press('padák')
  await expect(page.getByTestId('inventory')).toContainText('padák')
}

test('F5 zachová miestnosť, objavy, inventár a počet ťahov a umožní pokračovať', async ({
  page
}) => {
  await collectParachute(page)
  const before = await storedGame(page)
  expect(JSON.parse(before ?? 'null')).toMatchObject({
    location: 'cockpit',
    inventory: ['parachute'],
    planeActions: 3,
    steps: 2.5
  })
  const description = await page.getByTestId('description').innerText()
  const surroundings = await page.getByTestId('seen').innerText()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Pilotná kabína' })).toBeVisible()
  await expect(page.getByTestId('description')).toHaveText(description)
  await expect(page.getByTestId('seen')).toHaveText(surroundings)
  await expect(page.getByTestId('inventory')).toContainText('padák')
  expect(await storedGame(page)).toBe(before)

  await page.getByRole('button', { name: 'Choď' }).click()
  await page.getByRole('button', { name: 'Juh' }).click()
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeVisible()
  expect(JSON.parse((await storedGame(page)) ?? 'null')).toMatchObject({
    location: 'cargoHold',
    inventory: ['parachute'],
    planeActions: 4,
    steps: 3.5
  })
})

test('nové otvorenie hry ignoruje aj záznam obnovený prehliadačom', async ({ page, context }) => {
  await collectParachute(page)
  const saved = await storedGame(page)
  expect(saved).toBeTruthy()
  await page.close()

  const reopened = await context.newPage()
  // Simulate a browser restoring the tab's storage before application code runs.
  await reopened.addInitScript(
    ({ key, value }) => {
      if (value) sessionStorage.setItem(key, value)
    },
    { key: sessionKey, value: saved }
  )
  await reopened.goto('/')
  await expect(reopened.getByRole('button', { name: 'Začať hru' })).toBeVisible()
  expect(await storedGame(reopened)).toBeNull()
})

test('F5 počas nepotvrdeného objavu vráti posledný dokončený ťah', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await press('Začať hru')
  await press('Choď')
  await press('Sever')
  const before = await storedGame(page)
  await press('Preskúmaj')
  await press('prázdne sedadlá')
  await press('OK')
  await expect(page.getByText(/objavil padák/)).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Pilotná kabína' })).toBeVisible()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByTestId('seen')).not.toContainText('padák')
  expect(await storedGame(page)).toBe(before)
  await press('Preskúmaj')
  await press('prázdne sedadlá')
  await press('OK')
  await expect(page.getByText(/objavil padák/)).toBeVisible()
  await press('OK')
  await expect(page.getByTestId('seen')).toContainText('padák')
})
