import { describe, it, expect } from 'vitest'
import {
  act,
  ITEMS,
  OBJECTS,
  locationText,
  visibleList,
  examineTargets,
  itemLabel,
  isObject,
  isItem
} from '../src/game'
import { start } from './gameFixture'

describe('mobilné UI – logika', () => {
  it('Vidíš končí východmi a v lietadle sa nedá ísť dolu', () => {
    let game = start()
    expect(visibleList(game)).toEqual([
      'bič',
      'pilotnú kabínu na Severe',
      'otvorený východ na Východe'
    ])
    game = act(game, { type: 'go', direction: 'down' })
    expect(game.location).toBe('cargoHold')
    expect(game.message).toMatch(/Som zvedavý, ako chceš ísť dolu/)
    game = act(start(), { type: 'go', direction: 'north' })
    expect(visibleList(game)).toEqual(['prázdne sedadlá', 'nákladný priestor na Juhu'])
    game = act(game, { type: 'examine', id: 'seats' })
    expect(game.followUp).toMatch(/objavil padák/)
    expect(visibleList(game)).toEqual(['padák', 'prázdne sedadlá', 'nákladný priestor na Juhu'])
  })
  it('nevzateľné objekty a zbytočné použitie majú kontextové hlášky a počítajú sa ako akcia', () => {
    let game = start('cockpit')
    game.inventory = ['whip']
    const steps = game.steps
    game = act(game, { type: 'take', id: 'seats' })
    expect(game.message).toMatch(/priskrutkované/)
    expect(game.steps).toBe(steps + 0.5)
    game = act(game, { type: 'use', id: 'seats' })
    expect(game.message).toMatch(/Posadiť sa\? Teraz\?/)
    game = act(game, { type: 'use', id: 'whip' })
    expect(game.message).toMatch(/Bič v padajúcom lietadle/)
  })
  it('úspešné Vezmi/Polož je tiché a vojak obmieňa hlášky', () => {
    let game = act(start(), { type: 'take', id: 'whip' })
    expect(game.silent).toBe(true)
    game = act(game, { type: 'drop', id: 'whip' })
    expect(game.silent).toBe(true)
    expect(game.itemsAt.cargoHold).toContain('whip')
    let guardVisit = start('palmGrove')
    guardVisit.wearingUniform = true
    guardVisit.inventory = ['uniform']
    const messages = []
    for (let i = 0; i < 3; i++) {
      guardVisit = act(guardVisit, { type: 'go', direction: 'south' })
      messages.push(locationText(guardVisit))
      guardVisit = act(guardVisit, { type: 'go', direction: 'north' })
    }
    expect(new Set(messages).size).toBe(3)
  })
  it('prechody a viditeľné úspechy sú tiché, vojakova hláška je v popise scény', () => {
    let guardVisit = start('palmGrove')
    guardVisit.wearingUniform = true
    guardVisit.inventory = ['uniform']
    guardVisit = act(guardVisit, { type: 'go', direction: 'south' })
    expect(guardVisit.silent).toBe(true)
    expect(locationText(guardVisit)).toMatch(/Vojak zasalutuje/)
    guardVisit = act(guardVisit, { type: 'go', direction: 'north' })
    guardVisit = act(guardVisit, { type: 'go', direction: 'south' })
    expect(locationText(guardVisit)).toMatch(/pomalšie/)
    let game = start('palmGrove')
    game.inventory = ['shovel']
    game = act(game, { type: 'use', id: 'shovel' })
    expect(game.silent).toBeFalsy()
    expect(game.deferScene).toBe(true)
    expect(JSON.stringify(visibleList(game))).toMatch(/núdzový vchod/)
    game = act(game, { type: 'go', direction: 'down' })
    expect(game.location).toBe('bunkerEntrance')
    expect(game.silent).toBe(true)
    let uniformGame = start('palmGrove')
    uniformGame.inventory = ['uniform']
    uniformGame = act(uniformGame, { type: 'use', id: 'uniform' })
    expect(uniformGame.wearingUniform).toBe(true)
    expect(uniformGame.silent).toBe(true)
  })
})

describe('menu položky v akuzatíve', () => {
  it('vezmi lopatu, preskúmaj nemeckú uniformu, kokosovú palmu', () => {
    expect(ITEMS.shovel.accusative).toBe('lopatu')
    expect(ITEMS.uniform.accusative).toBe('nemeckú uniformu')
    const game = start('warehouse')
    game.inventory = ['uniform']
    const labels = examineTargets(game).map((target) => target.label)
    expect(labels).toContain('lopatu')
    expect(labels).toContain('nemeckú uniformu')
    expect(labels).toContain('prenosnú rádiostanicu')
    const grove = start('palmGrove')
    expect(examineTargets(grove).map((target) => target.label)).toContain('kokosovú palmu')
  })
})

describe('akuzatív aj v „Máš u seba:“ a vo vetách Vzal/Položil si', () => {
  it('každý predmet aj objekt má akuzatívny tvar', () => {
    for (const id of Object.keys(ITEMS).filter(isItem)) { expect(ITEMS[id].accusative, id).toBeTruthy() }
    for (const id of Object.keys(OBJECTS).filter(isObject)) { expect(OBJECTS[id].accusative, id).toBeTruthy() }
  })
  it('inventár: máš u seba nemeckú uniformu, lopatu, automobilovú batériu, zapaľovaciu cievku…', () => {
    const game = start()
    const expected: Record<keyof typeof ITEMS, string> = {
      whip: 'bič',
      parachute: 'padák',
      uniform: 'nemeckú uniformu',
      chestKey: 'kľúč',
      carBattery: 'automobilovú batériu',
      shovel: 'lopatu',
      flashlight: 'baterku',
      wrench: 'hasák',
      radio: 'prenosnú rádiostanicu',
      codebook: 'kódovú knihu',
      map: 'mapu',
      catalyst: 'katalyzátorovú vložku',
      pressureValve: 'tlakový ventil',
      turbineRotor: 'rotor turbíny',
      regulator: 'regulátor peroxidu',
      ignitionCoil: 'zapaľovaciu cievku'
    }
    for (const id of Object.keys(ITEMS).filter(isItem)) { expect(itemLabel(game, id), id).toBe(expected[id]) }
  })
  it('stavové prípony v akuzatíve a v zhode s rodom', () => {
    let game = start()
    game.wearingUniform = true
    expect(itemLabel(game, 'uniform')).toBe('nemeckú uniformu (oblečenú)')
    game = start()
    game.flags.parachuteUsed = true
    expect(itemLabel(game, 'parachute')).toBe('padák (použitý)')
    game = start()
    game.flags.flashlightDepleted = true
    expect(itemLabel(game, 'flashlight')).toBe('baterku (vybitú)')
    game = start()
    game.flags.flashlightOn = true
    expect(itemLabel(game, 'flashlight')).toBe('baterku (svieti)')
  })
  it('Vzal si / Položil si skladá vetu s akuzatívom, nie nominatívom', () => {
    let game = start('palmGrove')
    game.itemsAt.palmGrove = ['uniform']
    game = act(game, { type: 'take', id: 'uniform' })
    expect(game.message).toBe('Vzal si nemeckú uniformu.')
    game = act(game, { type: 'drop', id: 'uniform' })
    expect(game.message).toBe('Položil si nemeckú uniformu.')
    let batteryGame = start('courtyard')
    batteryGame.itemsAt.courtyard = ['carBattery']
    batteryGame = act(batteryGame, { type: 'take', id: 'carBattery' })
    expect(batteryGame.message).toBe('Vzal si automobilovú batériu.')
  })
})
