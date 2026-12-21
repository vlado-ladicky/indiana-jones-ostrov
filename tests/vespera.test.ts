import { expect, it } from 'vitest'
import { act, initialState, type GameState } from '../src/game'

function station (): GameState {
  return {
    ...initialState(),
    screen: 'game',
    location: 'warehouse',
    inventory: ['radio', 'carBattery']
  }
}
const call = { type: 'use', id: 'radio' } as const
const signal = { type: 'answer', puzzle: 'signal', choice: 0 } as const

it('Ani opakovaný kontakt a otvorená truhla nenahradia prečítanie mapy', () => {
  let game = station()
  game.flags.chestOpen = true
  game.inventory.push('map')
  game = act(act(game, call), call)
  expect(game.flags.patrolContacted).toBe(true)
  expect(game.message).not.toMatch(/Vespera|bóji|šiestej/)
  game = act(game, signal)
  expect(game.score).toBe(0)
  expect(game.flags.pickupArranged).toBeFalsy()
  game = act(game, { type: 'examine', id: 'map' })
  expect(game.message).toContain('znova')
  game = act(game, { ...signal, choice: 1 })
  expect(game.flags.pickupArranged).toBeFalsy()
  expect(game.message).toMatch(/Neoverená stanica/)
  game = act(game, signal)
  expect(game.flags.pickupArranged).toBe(true)
  expect(game.message).toContain('pri bielej bóji')
  expect(act(act(game, signal), call).score).toBe(10)
})

it('Samotné ohlásenie života nestačí na záchranu', () => {
  const game = act(station(), call)
  game.location = 'submarine'
  game.installedParts = 5
  game.flags.engineStarted = true
  const end = act(game, { type: 'dive' })
  expect(end.screen).toBe('dead')
  expect(end.message).toContain('druhé volanie')
})

it('Správna odpoveď bez nástroja alebo na nesprávnom mieste nič neodomkne', () => {
  const game = station()
  game.flags.mapRead = true
  game.inventory = ['radio']
  expect(act(game, signal).flags.pickupArranged).toBeFalsy()
  expect(act(game, { type: 'answer', puzzle: 'stone', choice: 1 }).flags.sealsOpened).toBeFalsy()
  game.location = 'engineRoom'
  expect(
    act(game, { type: 'answer', puzzle: 'pressure', choice: 2 }).flags.rotorReleased
  ).toBeFalsy()
})

it('Lopata nahradí zabudnutý bič a vybitú baterku možno nabiť', () => {
  const game = station()
  game.inventory = ['shovel', 'flashlight']
  game.location = 'utilityRoom'
  game.flags.flashlightDepleted = true
  expect(act(game, { type: 'use', id: 'shovel' }).flags.regulatorLowered).toBe(true)
  expect(act(game, { type: 'use', id: 'flashlight' }).flags.flashlightOn).toBe(true)
})
