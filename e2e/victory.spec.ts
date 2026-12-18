import { test, expect } from '@playwright/test'
test('celý príbeh cez mobilné menu vrátane obnovenia stránky', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const press = async (name: string) =>
    page.getByRole('button', { name, exact: true }).click({ timeout: 8000 })
  await press('Začať hru')
  const ok = page.getByRole('button', { name: 'OK', exact: true })
  await page.addLocatorHandler(
    ok,
    async () => {
      await ok.click()
    },
    { noWaitAfter: true },
  )
  const route = [
    ['Vezmi', 'bič'],
    ['Choď', 'Sever'],
    ['Preskúmaj', 'prázdne sedadlá'],
    ['Vezmi', 'padák'],
    ['Choď', 'Juh'],
    ['Choď', 'Východ'],
    ['Použi', 'padák'],
    ['Polož', 'padák (použitý)'],
    ['Choď', 'Juh'],
    ['Preskúmaj', 'kokosovú palmu'],
    ['Vezmi', 'nemeckú uniformu'],
    ['Preskúmaj', 'nemeckú uniformu'],
    ['Použi', 'nemeckú uniformu'],
    ['Choď', 'Juh'],
    ['Choď', 'Juh'],
    ['Preskúmaj', 'nemecké auto'],
    ['Vezmi', 'automobilovú batériu'],
    ['Choď', 'Západ'],
    ['Vezmi', 'prenosnú rádiostanicu'],
    ['Použi', 'prenosnú rádiostanicu'],
    ['Polož', 'prenosnú rádiostanicu'],
    ['Polož', 'automobilovú batériu'],
    ['Choď', 'Východ'],
    ['Choď', 'Východ'],
    ['Použi', 'kľúč'],
    ['Preskúmaj', 'mapu'],
    ['Choď', 'Západ'],
    ['Choď', 'Západ'],
    ['Vezmi', 'prenosnú rádiostanicu'],
    ['Vezmi', 'automobilovú batériu'],
    ['Použi', 'prenosnú rádiostanicu', 'Dlhý · dlhý · krátky'],
    ['Polož', 'prenosnú rádiostanicu'],
    ['Polož', 'automobilovú batériu'],
    ['Vezmi', 'lopatu'],
    ['Choď', 'Východ'],
    ['Choď', 'Východ'],
    ['Polož', 'kľúč'],
    ['Vezmi', 'kódovú knihu'],
    ['Vezmi', 'zapaľovaciu cievku'],
    ['Choď', 'Západ'],
    ['Choď', 'Sever'],
    ['Choď', 'Sever'],
    ['Použi', 'lopatu'],
    ['Polož', 'lopatu'],
    ['Polož', 'bič'],
    ['Choď', 'Juh'],
    ['Choď', 'Juh'],
    ['Choď', 'Západ'],
    ['Vezmi', 'hasák'],
    ['Vezmi', 'baterku'],
    ['Choď', 'Východ'],
    ['Choď', 'Sever'],
    ['Choď', 'Sever'],
    ['Použi', 'baterku'],
    ['Choď', 'Nadol'],
    ['Choď', 'Východ'],
    ['Preskúmaj', 'nápis na stene'],
    ['Preskúmaj', 'kombinačnú skrinku', '2Z1S1V'],
    ['Polož', 'kódovú knihu'],
    ['Vezmi', 'katalyzátorovú vložku'],
    ['Choď', 'Východ'],
    ['Použi', 'katalyzátorovú vložku'],
    ['Choď', 'Sever'],
    ['Vezmi', 'tlakový ventil'],
    ['Choď', 'Juh'],
    ['Použi', 'tlakový ventil'],
    ['Použi', 'zapaľovaciu cievku'],
    ['Choď', 'Západ'],
    ['Choď', 'Západ'],
    ['Choď', 'Nahor'],
    ['Vezmi', 'bič'],
    ['Choď', 'Nadol'],
    ['Choď', 'Juh'],
    ['Choď', 'Východ', 'Oko · vlna · loď'],
    ['Choď', 'Východ'],
    ['Choď', 'Východ'],
    ['Choď', 'Juh'],
    ['Choď', 'Juh'],
    ['Choď', 'Západ'],
    ['Choď', 'Sever'],
    ['Použi', 'hasák', 'Modré · červené · modré'],
    ['Polož', 'baterku (vybitú)'],
    ['Vezmi', 'rotor turbíny'],
    ['Choď', 'Juh'],
    ['Choď', 'Východ'],
    ['Choď', 'Sever'],
    ['Choď', 'Sever'],
    ['Choď', 'Západ'],
    ['Choď', 'Západ'],
    ['Choď', 'Juh'],
    ['Použi', 'bič'],
    ['Polož', 'hasák'],
    ['Vezmi', 'regulátor peroxidu'],
    ['Choď', 'Sever'],
    ['Choď', 'Sever'],
    ['Choď', 'Východ'],
    ['Choď', 'Východ'],
    ['Použi', 'rotor turbíny'],
    ['Použi', 'regulátor peroxidu'],
    ['Choď', 'Nadol'],
    ['Použi', 'Štart'],
    ['Použi', 'Ponoriť sa'],
  ] as const
  for (const commands of route) {
    for (const command of commands) await press(command)
    if (commands[1] === 'padák (použitý)') {
      await expect(page.getByTestId('seen')).toContainText('padák (použitý)')
      await page.reload()
      await expect(page.getByRole('heading', { name: 'Pláž ostrovčeka' })).toBeVisible()
    }
  }
  await expect(page.getByRole('heading', { name: 'HRDINA SA VRÁTIL Z MORA' })).toBeVisible()
  await expect(page.getByText('Skóre: 100 %')).toBeVisible()
})
