import type { Page } from '@playwright/test'
import { test, expect } from '@playwright/test'

const click = async (page: Page, name: string) => {
  await page.getByRole('button', { name, exact: true }).click()
}
const ok = async (page: Page) => {
  await click(page, 'OK')
}
test('únik z lietadla a pristátie na ostrove', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByText(/ostrov pod tebou na žiadnej mape neexistuje/)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeVisible()
  await expect(
    page.getByText(/Vidíš: bič, pilotnú kabínu na Severe, otvorený východ na Východe/)
  ).toBeVisible()
  const layout = await page.evaluate(() => {
    const height = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect().height
    return {
      documentHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight,
      scene: height('[data-testid=scene]'),
      seen: height('[data-testid=seen]'),
      inventory: height('[data-testid=inventory]'),
      icons: height('[data-testid=icons]'),
      descriptionFont: parseFloat(
        getComputedStyle(document.querySelector('[data-testid=description]')!).fontSize
      )
    }
  })
  expect(layout.documentHeight).toBeLessThanOrEqual(layout.viewportHeight)
  expect(layout.seen).toBe(96)
  expect(layout.inventory).toBe(96)
  expect(layout.icons).toBe(64)
  expect(layout.scene).toBeGreaterThan(layout.viewportHeight / 2)
  expect(layout.descriptionFont).toBeCloseTo(16, 1)
  await expect(page.locator('[data-testid=scene] img')).toBeVisible()
  await click(page, 'Vezmi')
  await click(page, 'bič')
  await click(page, 'Choď')
  await click(page, 'Sever')
  await expect(page.getByRole('heading', { name: 'Pilotná kabína' })).toBeVisible()
  await click(page, 'Preskúmaj')
  await click(page, 'prázdne sedadlá')
  await expect(page.locator('[data-testid=seen]')).not.toContainText('padák')
  await ok(page)
  await expect(page.getByText(/objavil padák/)).toBeVisible({ timeout: 3000 })
  await expect(page.locator('[data-testid=seen]')).not.toContainText('padák')
  await ok(page)
  await expect(page.locator('[data-testid=seen]')).toContainText('padák')
  await click(page, 'Vezmi')
  await click(page, 'padák')
  await click(page, 'Choď')
  await click(page, 'Juh')
  await click(page, 'Choď')
  await click(page, 'Východ')
  await click(page, 'Použi')
  await click(page, 'padák')
  await expect(page.getByRole('heading', { name: 'Pláž ostrovčeka' })).toBeVisible()
  await expect(page.locator('[data-testid=inventory]')).toContainText('padák (použitý)')
  await click(page, 'Choď')
  await click(page, 'Juh')
  await expect(page.getByText(/Ťaháš za sebou použitý padák/)).toBeVisible()
  await ok(page)
  await click(page, 'Polož')
  await click(page, 'padák (použitý)')
  await click(page, 'Choď')
  await click(page, 'Juh')
  await expect(page.getByRole('heading', { name: 'Palmový háj' })).toBeVisible()
  await click(page, 'Preskúmaj')
  await click(page, 'kokosovú palmu')
  await expect(page.locator('[data-testid=seen]')).not.toContainText('nemeckú uniformu')
  await ok(page)
  await expect(page.getByText(/leží nemecká dôstojnícka uniforma/)).toBeVisible({ timeout: 3000 })
  await expect(page.locator('[data-testid=seen]')).not.toContainText('nemeckú uniformu')
  await ok(page)
  await expect(page.locator('[data-testid=seen]')).toContainText('nemeckú uniformu')
  await click(page, 'Vezmi')
  await click(page, 'nemeckú uniformu')
  await expect(page.locator('[data-testid=inventory]')).toContainText(
    'Máš u seba: nemeckú uniformu, bič'
  )
  await expect(page.locator('[data-testid=inventory]')).not.toContainText('nemecká uniforma')
})
test('ovládanie len klávesnicou P/L/Z', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeVisible()
  await page.keyboard.press('Tab')
  await click(page, 'Vezmi')
  await page.keyboard.press('z')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('[data-testid=inventory]')).toContainText('Máš u seba: bič')
})
test('smrť v lietadle pri plytvaní krokmi a skóre až na konci', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Začať hru' })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeVisible()
  await expect(page.getByText(/Skóre/)).toHaveCount(0)
  for (let i = 0; i < 7; i++) {
    await click(page, 'Choď')
    await click(page, 'Nadol')
    await ok(page)
  }
  await click(page, 'Choď')
  await click(page, 'Nadol')
  await expect(page.getByText(/Skóre: 0 %/)).toBeVisible({ timeout: 10000 })
  await expect(page.getByRole('button', { name: 'Hrať znovu' })).toBeVisible()
  await page.getByRole('button', { name: 'Hrať znovu' }).click()
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeVisible()
  await expect(page.locator('[data-testid=seen]')).toContainText('bič')
  await expect(page.locator('[data-testid=inventory]')).toContainText('nič u seba nemáš')
})

test('skok bez padáka ukončí hru sám po sekunde, bez ďalšej akcie', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Začať hru' }).click()
  await click(page, 'Choď')
  await click(page, 'Východ')
  await expect(page.getByRole('heading', { name: 'Vzduch medzi oblakmi' })).toBeVisible()
  await expect(page.getByText(/STREDOMORSKÉ NOVINY/)).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(/skok do hĺbky bez padáka/)).toBeVisible()
})
test('klik počas vypisovania vo vzduchu bez padáka neotvorí menu nad koncom', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Začať hru' }).click()
  await click(page, 'Choď')
  await click(page, 'Východ')
  await expect(page.getByRole('heading', { name: 'Vzduch medzi oblakmi' })).toBeVisible()
  await click(page, 'Choď')
  await expect(page.locator('[data-testid=description]')).toContainText(
    'Padák by sa zišiel práve teraz, nie o chvíľu.'
  )
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText(/STREDOMORSKÉ NOVINY/)).toBeVisible({ timeout: 6000 })
  await expect(page.getByText(/skok do hĺbky bez padáka/)).toBeVisible()
})
test('zajatie pri plote: najprv modál s dôvodom nad starou scénou, po OK opis a noviny', async ({
  page
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Začať hru' }).click()
  await click(page, 'Vezmi')
  await click(page, 'bič')
  await click(page, 'Choď')
  await click(page, 'Sever')
  await click(page, 'Preskúmaj')
  await click(page, 'prázdne sedadlá')
  await ok(page)
  await expect(page.getByText(/objavil padák/)).toBeVisible({ timeout: 3000 })
  await ok(page)
  await expect(page.locator('[data-testid=seen]')).toContainText('padák')
  await click(page, 'Vezmi')
  await click(page, 'padák')
  await click(page, 'Choď')
  await click(page, 'Juh')
  await click(page, 'Choď')
  await click(page, 'Východ')
  await click(page, 'Použi')
  await click(page, 'padák')
  await click(page, 'Polož')
  await click(page, 'padák (použitý)')
  await click(page, 'Choď')
  await click(page, 'Juh')
  await click(page, 'Choď')
  await click(page, 'Juh')
  // Do not reveal the next room behind the capture dialog.
  await expect(page.getByText(/Zajmú ťa skôr/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Palmový háj' })).toBeVisible()
  await ok(page)
  await expect(page.getByText(/STREDOMORSKÉ NOVINY/)).toBeVisible({ timeout: 15000 })
  await expect(page.getByText(/ostrov neexistuje/)).toBeVisible()
})

test('Na nízkom displeji zostáva miesto na opis', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto('/')
  await click(page, 'Začať hru')
  expect(await page.getByTestId('description').evaluate((el) => el.clientHeight)).toBeGreaterThan(
    70
  )
  await page.getByTestId('description').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(page.getByRole('button', { name: 'Preskúmaj' })).toBeInViewport()
})

test('Scénická ilustrácia je celá viditeľná aj na nízkom displeji', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto('/')
  await click(page, 'Začať hru')
  const art = page.locator('[data-testid="scene"] img')
  await expect(art).toBeVisible()
  expect(
    await art.evaluate((img: HTMLImageElement) => ({
      width: img.naturalWidth,
      height: img.naturalHeight,
      fit: getComputedStyle(img).objectFit
    }))
  ).toEqual({ width: 900, height: 346, fit: 'contain' })
  expect(await art.evaluate((el) => el.clientHeight)).toBeGreaterThan(70)
  await expect(page.getByRole('heading', { name: 'Nákladný priestor' })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Použi' })).toBeInViewport()
})

test('kliknutie na opis dokončí vypisovanie bez vykonania ťahu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await click(page, 'Začať hru')
  const description = page.getByTestId('description')
  const fullText = await description.getAttribute('aria-label')
  expect(fullText).toBeTruthy()
  expect(await description.locator('span').first().textContent()).not.toBe(fullText)
  const before = await page.evaluate(() => sessionStorage.getItem('indiana-jones-ostrov-hra-v2'))
  await description.click()
  await expect(description.locator('span').first()).toHaveText(fullText!)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => sessionStorage.getItem('indiana-jones-ostrov-hra-v2'))).toBe(
    before
  )
})

for (const name of ['Choď', 'Vezmi', 'Polož', 'Preskúmaj', 'Použi']) {
  test(`ikona ${name} okamžite dokončí opis a otvorí ponuku`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await click(page, 'Začať hru')
    const description = page.getByTestId('description')
    const fullText = await description.getAttribute('aria-label')
    expect(fullText).toBeTruthy()
    expect(await description.locator('span').first().textContent()).not.toBe(fullText)
    await click(page, name)
    await expect(description.locator('span').first()).toHaveText(fullText!)
    await expect(page.getByRole('dialog')).toBeVisible()
  })
}
