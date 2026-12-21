import { describe, it, expect } from 'vitest'
import { act, STEP_LIMIT, isItem, type Action } from '../src/game'
import { start, play } from './gameFixture'

// The shorter route skips optional inspections. The uniform and map unlock later actions.
const completeRoute: Action[] = [
  { type: 'examine', id: 'whip' },
  { type: 'take', id: 'whip' },
  { type: 'go', direction: 'north' },
  { type: 'examine', id: 'seats' },
  { type: 'examine', id: 'parachute' },
  { type: 'take', id: 'parachute' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'east' },
  { type: 'use', id: 'parachute' },
  { type: 'drop', id: 'parachute' },
  { type: 'go', direction: 'south' },
  { type: 'examine', id: 'palmTree' },
  { type: 'take', id: 'uniform' },
  { type: 'examine', id: 'uniform' },
  { type: 'examine', id: 'chestKey' },
  { type: 'use', id: 'uniform' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'south' },
  { type: 'examine', id: 'car' },
  { type: 'examine', id: 'carBattery' },
  { type: 'take', id: 'carBattery' },
  { type: 'go', direction: 'west' },
  { type: 'examine', id: 'shovel' },
  { type: 'examine', id: 'flashlight' },
  { type: 'examine', id: 'wrench' },
  { type: 'examine', id: 'radio' },
  { type: 'take', id: 'radio' },
  { type: 'use', id: 'radio' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'east' },
  { type: 'use', id: 'chestKey' },
  { type: 'examine', id: 'map' },
  { type: 'answer', puzzle: 'signal', choice: 0 },
  { type: 'drop', id: 'radio' },
  { type: 'drop', id: 'carBattery' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'west' },
  { type: 'take', id: 'shovel' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'east' },
  { type: 'examine', id: 'codebook' },

  { type: 'examine', id: 'ignitionCoil' },
  { type: 'drop', id: 'chestKey' },
  { type: 'take', id: 'codebook' },
  { type: 'take', id: 'ignitionCoil' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'north' },
  { type: 'use', id: 'shovel' },
  { type: 'drop', id: 'shovel' },
  { type: 'drop', id: 'whip' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'west' },
  { type: 'take', id: 'wrench' },
  { type: 'take', id: 'flashlight' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'north' },
  { type: 'use', id: 'flashlight' },
  { type: 'go', direction: 'down' },
  { type: 'go', direction: 'east' },
  { type: 'examine', id: 'wallInscription' },
  { type: 'code', id: '2Z1S1V' },
  { type: 'examine', id: 'catalyst' },
  { type: 'drop', id: 'codebook' },
  { type: 'take', id: 'catalyst' },
  { type: 'go', direction: 'east' },
  { type: 'use', id: 'catalyst' },
  { type: 'go', direction: 'north' },
  { type: 'examine', id: 'pressureValve' },
  { type: 'take', id: 'pressureValve' },
  { type: 'go', direction: 'south' },
  { type: 'use', id: 'pressureValve' },
  { type: 'use', id: 'ignitionCoil' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'up' },
  { type: 'take', id: 'whip' },
  { type: 'go', direction: 'down' },
  { type: 'go', direction: 'south' },
  { type: 'answer', puzzle: 'stone', choice: 1 },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'north' },
  { type: 'examine', id: 'turbineRotor' },
  { type: 'answer', puzzle: 'pressure', choice: 2 },
  { type: 'drop', id: 'flashlight' },
  { type: 'take', id: 'turbineRotor' },
  { type: 'go', direction: 'south' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'west' },
  { type: 'go', direction: 'south' },
  { type: 'examine', id: 'regulator' },
  { type: 'use', id: 'whip' },
  { type: 'drop', id: 'wrench' },
  { type: 'take', id: 'regulator' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'north' },
  { type: 'go', direction: 'east' },
  { type: 'go', direction: 'east' },
  { type: 'use', id: 'turbineRotor' },
  { type: 'use', id: 'regulator' },
  { type: 'go', direction: 'down' },
  { type: 'start' },
  { type: 'dive' }
]

describe('celý víťazný postup', () => {
  it('od lietadla po ponorenie = výhra 100 % s limitom inventára 5', () => {
    const steps = completeRoute.filter(
      (action) =>
        action.type !== 'examine' ||
        !isItem(action.id) ||
        action.id === 'uniform' ||
        action.id === 'map'
    )
    let game = start()
    for (const step of steps) {
      game = act(game, step)
      expect(game.inventory.length).toBeLessThanOrEqual(5)
      expect(game.screen).not.toBe('dead')
    }
    expect(game.screen).toBe('win')
    expect(game.score).toBe(100)
    expect(game.location).toBe('submarine')
    expect(steps.length).toBe(98)
    expect(game.steps).toBe(86)
    expect(game.steps).toBeLessThan(STEP_LIMIT)
  })
})

describe('limity podľa preskúmania všetkých vecí', () => {
  it('limit krokov je 120 a limit v lietadle 8 akcií', () => {
    expect(STEP_LIMIT).toBe(120)
    const game = play(start(), [
      { type: 'examine', id: 'whip' },
      { type: 'take', id: 'whip' },
      { type: 'go', direction: 'north' },
      { type: 'examine', id: 'seats' },
      { type: 'examine', id: 'parachute' },
      { type: 'take', id: 'parachute' },
      { type: 'go', direction: 'south' },
      { type: 'go', direction: 'east' }
    ])
    expect(game.location).toBe('freeFall')
    expect(game.screen).toBe('game')
  })
  it('preskúmanie všetkých 16 vecí, ktoré sa dajú vziať, = 100 krokov a výhra', () => {
    let game = start()
    for (const step of completeRoute) {
      game = act(game, step)
      expect(game.screen).not.toBe('dead')
      expect(game.message || '').not.toMatch(/To tu nevidíš/)
    }
    expect(game.screen).toBe('win')
    expect(game.score).toBe(100)
    expect(game.steps).toBe(100)
    expect(STEP_LIMIT).toBe(120)
  })
})
