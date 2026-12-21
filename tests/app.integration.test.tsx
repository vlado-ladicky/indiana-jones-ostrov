// @vitest-environment jsdom
import './setup'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'jotai'
import { App } from '../src/App'

const setup = () => {
  sessionStorage.clear()
  return render(
    <Provider>
      <App />
    </Provider>
  )
}

function click (name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function startGame () {
  fireEvent.click(screen.getByRole('button', { name: /Začať hru/ }))
  expect(screen.getByRole('button', { name: 'Choď' })).toBeEnabled()
}

describe('App integrácia – mobilné UI', { timeout: 20000 }, () => {
  it('titulná obrazovka, štart a Vidíš s východmi', () => {
    setup()
    expect(
      screen.getByRole('heading', { name: /INDIANA JONES A OSTROV, KTORÝ NEEXISTUJE/ })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Začať hru/ }))
    expect(screen.getByRole('heading', { name: 'Nákladný priestor' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /INDIANA JONES/ })).not.toBeInTheDocument()
    expect(screen.getByTestId('seen')).toHaveTextContent(
      'Vidíš: bič, pilotnú kabínu na Severe, otvorený východ na Východe'
    )
    expect(screen.getByTestId('inventory')).toHaveTextContent('Máš u seba: nič u seba nemáš')
    expect(screen.queryByText(/Skóre/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ulož' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pomoc' })).not.toBeInTheDocument()
  })
  it('ikona Vezmi otvorí modálne menu, ale úspešné vzatie nemá modálnu hlášku', async () => {
    setup()
    startGame()
    click('Vezmi')
    expect(screen.getByRole('dialog', { name: 'Vezmi' })).toBeInTheDocument()
    click('bič')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.querySelector('[data-testid=seen] .animate-fade-out-item')).toHaveTextContent(
      'bič'
    )
    await waitFor(() =>
      expect(screen.getByTestId('inventory')).toHaveTextContent('Máš u seba: bič')
    )
    expect(
      document.querySelector('[data-testid=inventory] .animate-fade-in-item')
    ).toHaveTextContent('bič')
    expect(screen.getByTestId('seen')).not.toHaveTextContent('Bič,')
    click('Polož')
    click('bič')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // A transfer must not show the item in both lists at once.
    expect(
      document.querySelector('[data-testid=inventory] .animate-fade-out-item')
    ).toHaveTextContent('bič')
    await waitFor(() => expect(screen.getByTestId('seen')).toHaveTextContent('Vidíš: bič,'))
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'bič'
    )
  })
  it('menu Choď má vždy všetkých šesť smerov', async () => {
    setup()
    startGame()
    click('Choď')
    for (const direction of ['Sever', 'Juh', 'Východ', 'Západ', 'Nahor', 'Nadol']) { expect(screen.getByRole('button', { name: direction })).toBeInTheDocument() }
    click('Nadol')
    expect(screen.getByText(/Som zvedavý, ako chceš ísť dolu/)).toBeInTheDocument()
  })
  it('objavený padák nie je vo Vidíš, kým je objavný modál otvorený; po OK pribudne s fade-in', async () => {
    setup()
    startGame()
    click('Choď')
    click('Sever')
    click('Preskúmaj')
    click('prázdne sedadlá')
    expect(screen.getByRole('dialog', { name: 'Správa' })).toBeInTheDocument()
    expect(screen.getByTestId('seen')).not.toHaveTextContent('padák')
    click('OK')
    // The discovery is still pending during the pause between dialogs.
    expect(screen.getByRole('button', { name: 'Choď' })).toBeDisabled()
    expect(screen.getByTestId('seen')).not.toHaveTextContent('padák')
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000
    })
    expect(screen.getByTestId('seen')).not.toHaveTextContent('padák')
    click('OK')
    // The fade-in must not block selecting the newly revealed item.
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'padák'
    )
    click('Vezmi')
    expect(screen.getByRole('button', { name: 'padák' })).toBeInTheDocument()
  })
  it('po vzatí uniformy inventár píše „nemeckú uniformu“ a objav pod palmou čaká na zatvorenie modálu', async () => {
    setup()
    startGame()
    click('Vezmi')
    click('bič')
    await waitFor(() =>
      expect(screen.getByTestId('inventory')).toHaveTextContent('Máš u seba: bič')
    )
    click('Choď')
    click('Sever')
    click('Preskúmaj')
    click('prázdne sedadlá')
    click('OK')
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000
    })
    click('OK')
    await waitFor(() => expect(screen.getByTestId('seen')).toHaveTextContent('padák'))
    click('Vezmi')
    click('padák')
    await waitFor(() => expect(screen.getByTestId('inventory')).toHaveTextContent('padák'))
    click('Choď')
    click('Juh')
    click('Choď')
    click('Východ')
    click('Použi')
    click('padák')
    click('Polož')
    click('padák (použitý)')
    await waitFor(() => expect(screen.getByTestId('seen')).toHaveTextContent('padák (použitý)'))
    click('Choď')
    click('Juh')
    click('Preskúmaj')
    click('kokosovú palmu')
    expect(screen.getByTestId('seen')).not.toHaveTextContent('nemeckú uniformu')
    click('OK')
    await waitFor(
      () => expect(screen.getByText(/leží nemecká dôstojnícka uniforma/)).toBeInTheDocument(),
      { timeout: 3000 }
    )
    expect(screen.getByTestId('seen')).not.toHaveTextContent('nemeckú uniformu')
    click('OK')
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'nemeckú uniformu'
    )
    click('Vezmi')
    click('nemeckú uniformu')
    await waitFor(() =>
      expect(screen.getByTestId('inventory')).toHaveTextContent('Máš u seba: nemeckú uniformu, bič')
    )
    expect(screen.getByTestId('inventory')).not.toHaveTextContent('nemecká uniforma')
  })
  it('klávesnica P/L/Z ovláda modálne menu', async () => {
    setup()
    startGame()
    click('Vezmi')
    fireEvent.keyDown(window, { key: 'l' })
    fireEvent.keyDown(window, { key: 'z' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByTestId('inventory')).toHaveTextContent('Máš u seba: bič')
    )
  })
})

describe('haptika', () => {
  it('vibruje ikona, položka menu aj OK v objavnom modáli', async () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    setup()
    startGame()
    click('Choď')
    click('Sever')
    click('Preskúmaj')
    click('prázdne sedadlá')
    click('OK')
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000
    })
    click('OK')
    expect(vibrate).toHaveBeenCalledTimes(7) // Includes the start button.
  })
})
