import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'jotai'
import { App } from '../src/App'
const setup = () => {
  sessionStorage.clear()
  return render(
    <Provider>
      <App />
    </Provider>,
  )
}
const startAndWait = async () => {
  fireEvent.click(screen.getByRole('button', { name: /Začať hru/ }))
  expect(screen.getByRole('button', { name: 'Choď' })).toBeEnabled()
}
describe('App integrácia – mobilné UI', { timeout: 20000 }, () => {
  it('titulná obrazovka, štart a Vidíš s východmi', () => {
    setup()
    expect(
      screen.getByRole('heading', { name: /INDIANA JONES A OSTROV, KTORÝ NEEXISTUJE/ }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Začať hru/ }))
    expect(screen.getByRole('heading', { name: 'Nákladný priestor' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /INDIANA JONES/ })).not.toBeInTheDocument()
    expect(document.querySelector('[data-testid=seen]')).toHaveTextContent(
      'Vidíš: bič, pilotnú kabínu na Severe, otvorený východ na Východe',
    )
    expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent(
      'Máš u seba: nič u seba nemáš',
    )
    expect(screen.queryByText(/Skóre/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ulož' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pomoc' })).not.toBeInTheDocument()
  })
  it('ikona Vezmi otvorí modálne menu, ale úspešné vzatie nemá modálnu hlášku', async () => {
    setup()
    await startAndWait()
    fireEvent.click(screen.getByRole('button', { name: 'Vezmi' }))
    expect(screen.getByRole('dialog', { name: 'Vezmi' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'bič' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.querySelector('[data-testid=seen] .animate-fade-out-item')).toHaveTextContent(
      'bič',
    )
    await waitFor(() =>
      expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent(
        'Máš u seba: bič',
      ),
    )
    expect(
      document.querySelector('[data-testid=inventory] .animate-fade-in-item'),
    ).toHaveTextContent('bič')
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('Bič,')
    fireEvent.click(screen.getByRole('button', { name: 'Polož' }))
    fireEvent.click(screen.getByRole('button', { name: 'bič' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // dvojkrokový fade-out v inventári, až potom položka pribudne do Vidíš
    expect(
      document.querySelector('[data-testid=inventory] .animate-fade-out-item'),
    ).toHaveTextContent('bič')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=seen]')).toHaveTextContent('Vidíš: bič,'),
    )
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'bič',
    )
  })
  it('menu Choď má vždy všetkých šesť smerov', async () => {
    setup()
    await startAndWait()
    fireEvent.click(screen.getByRole('button', { name: 'Choď' }))
    for (const dir of ['Sever', 'Juh', 'Východ', 'Západ', 'Nahor', 'Nadol'])
      expect(screen.getByRole('button', { name: dir })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Nadol' }))
    expect(screen.getByText(/Som zvedavý, ako chceš ísť dolu/)).toBeInTheDocument()
  })
  it('objavený padák nie je vo Vidíš, kým je objavný modál otvorený; po OK pribudne s fade-in', async () => {
    setup()
    await startAndWait()
    fireEvent.click(screen.getByRole('button', { name: 'Choď' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sever' }))
    fireEvent.click(screen.getByRole('button', { name: 'Preskúmaj' }))
    fireEvent.click(screen.getByRole('button', { name: 'prázdne sedadlá' }))
    expect(screen.getByRole('dialog', { name: 'Správa' })).toBeInTheDocument()
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('padák')
    fireEvent.click(screen.getByRole('button', { name: 'OK' }))
    // objavný modál príde po krátkej pauze – padák stále nesmie byť vo Vidíš
    expect(screen.getByRole('button', { name: 'Choď' })).toBeDisabled()
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('padák')
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000,
    })
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('padák')
    fireEvent.click(screen.getByRole('button', { name: 'OK' }))
    // hneď po OK je padák vo Vidíš aj v menu Vezmi, fade-in beží nezávisle
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'padák',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Vezmi' }))
    expect(screen.getByRole('button', { name: 'padák' })).toBeInTheDocument()
  })
  it('po vzatí uniformy inventár píše „nemeckú uniformu“ a objav pod palmou čaká na zatvorenie modálu', async () => {
    setup()
    await startAndWait()
    const click = async (name: string) => fireEvent.click(screen.getByRole('button', { name }))
    await click('Vezmi')
    await click('bič')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent(
        'Máš u seba: bič',
      ),
    )
    await click('Choď')
    await click('Sever')
    await click('Preskúmaj')
    await click('prázdne sedadlá')
    await click('OK')
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000,
    })
    await click('OK')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=seen]')).toHaveTextContent('padák'),
    )
    await click('Vezmi')
    await click('padák')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent('padák'),
    )
    await click('Choď')
    await click('Juh')
    await click('Choď')
    await click('Východ')
    await click('Použi')
    await click('padák')
    await click('Polož')
    await click('padák (použitý)')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=seen]')).toHaveTextContent('padák (použitý)'),
    )
    await click('Choď')
    await click('Juh')
    await click('Preskúmaj')
    await click('kokosovú palmu')
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('nemeckú uniformu')
    await click('OK')
    await waitFor(
      () => expect(screen.getByText(/leží nemecká dôstojnícka uniforma/)).toBeInTheDocument(),
      { timeout: 3000 },
    )
    expect(document.querySelector('[data-testid=seen]')).not.toHaveTextContent('nemeckú uniformu')
    await click('OK')
    expect(document.querySelector('[data-testid=seen] .animate-fade-in-item')).toHaveTextContent(
      'nemeckú uniformu',
    )
    await click('Vezmi')
    await click('nemeckú uniformu')
    await waitFor(() =>
      expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent(
        'Máš u seba: nemeckú uniformu, bič',
      ),
    )
    expect(document.querySelector('[data-testid=inventory]')).not.toHaveTextContent(
      'nemecká uniforma',
    )
  })
  it('klávesnica P/L/Z ovláda modálne menu', async () => {
    setup()
    await startAndWait()
    fireEvent.click(screen.getByRole('button', { name: 'Vezmi' }))
    fireEvent.keyDown(window, { key: 'l' })
    fireEvent.keyDown(window, { key: 'z' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(document.querySelector('[data-testid=inventory]')).toHaveTextContent(
        'Máš u seba: bič',
      ),
    )
  })
})

describe('haptika', () => {
  it('vibruje ikona, položka menu aj OK v objavnom modáli', async () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    setup()
    await startAndWait()
    fireEvent.click(screen.getByRole('button', { name: 'Choď' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sever' }))
    fireEvent.click(screen.getByRole('button', { name: 'Preskúmaj' }))
    fireEvent.click(screen.getByRole('button', { name: 'prázdne sedadlá' }))
    fireEvent.click(screen.getByRole('button', { name: 'OK' }))
    await waitFor(() => expect(screen.getByText(/objavil padák/)).toBeInTheDocument(), {
      timeout: 3000,
    })
    fireEvent.click(screen.getByRole('button', { name: 'OK' }))
    expect(vibrate).toHaveBeenCalledTimes(7) // vrátane Začať hru
  })
})
