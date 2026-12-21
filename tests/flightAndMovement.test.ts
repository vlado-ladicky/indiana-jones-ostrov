import { describe, it, expect } from 'vitest'
import { act, locationText, ALARM_STEPS } from '../src/game'
import { start, play } from './gameFixture'

describe('lietadlo – limit 8 akcií', () => {
  it('správny únik prežije', () => {
    const game = play(start(), [
      { type: 'take', id: 'whip' },
      { type: 'go', direction: 'north' },
      { type: 'examine', id: 'seats' },
      { type: 'take', id: 'parachute' },
      { type: 'go', direction: 'south' },
      { type: 'go', direction: 'east' },
      { type: 'use', id: 'parachute' }
    ])
    expect(game.location).toBe('beach')
    expect(game.screen).toBe('game')
    expect(game.score).toBe(10)
  })
  it('zbytočná akcia navyše = havária a novinový článok', () => {
    const game = play(start(), [
      { type: 'take', id: 'whip' },
      { type: 'go', direction: 'north' },
      { type: 'examine', id: 'seats' },
      { type: 'take', id: 'parachute' },
      { type: 'examine', id: 'whip' },
      { type: 'examine', id: 'whip' },
      { type: 'examine', id: 'whip' },
      { type: 'examine', id: 'whip' }
    ])
    expect(game.screen).toBe('dead')
    expect(game.message).not.toMatch(/Noviny zajtra/)
  })
})

describe('pravidlá a míľniky', () => {
  it('inventár max 5 a položiť sa dá len nesená vec', () => {
    let game = start('warehouse')
    game.inventory = ['whip', 'parachute', 'uniform', 'chestKey', 'carBattery']
    game = act(game, { type: 'take', id: 'shovel' })
    expect(game.inventory).toHaveLength(5)
    expect(game.message).toMatch(/neunesieš/)
    game = act(game, { type: 'drop', id: 'wrench' })
    expect(game.message).toMatch(/nenesieš/)
    expect(game.installedParts).toBe(0)
  })
  it('plot bez uniformy znamená zajatie, s oblečenou púšťa a dáva 5 bodov', () => {
    let game = start('palmGrove')
    game = act(game, { type: 'go', direction: 'south' })
    expect(game.screen).toBe('dead')
    expect(game.message).toMatch(/špión/)
    let disguised = start('palmGrove')
    disguised.wearingUniform = true
    disguised.inventory = ['uniform']
    disguised.score = 10
    disguised = act(disguised, { type: 'go', direction: 'south' })
    expect(disguised.location).toBe('gate')
    expect(disguised.screen).toBe('game')
    expect(disguised.score).toBe(15)
  })
  it('rádio bez batérie nefunguje, s batériou dáva 10 bodov len raz', () => {
    let game = start('warehouse')
    game.inventory = ['radio']
    game = act(game, { type: 'use', id: 'radio' })
    expect(game.flags.pickupArranged).toBeUndefined()
    expect(game.score).toBe(0)
    game.inventory.push('carBattery')
    game.flags.mapRead = true
    game = act(game, { type: 'answer', puzzle: 'signal', choice: 0 })
    expect(game.flags.pickupArranged).toBe(true)
    expect(game.score).toBe(10)
    game = act(game, { type: 'use', id: 'radio' })
    expect(game.score).toBe(10)
  })
  it('piata súčiastka spustí poplach a otvorí prototyp', () => {
    let game = start('hangar')
    game.installedParts = 4
    game.inventory = ['ignitionCoil']
    game.score = 75
    game = act(game, { type: 'use', id: 'ignitionCoil' })
    expect(game.installedParts).toBe(5)
    expect(game.score).toBe(90)
    expect(game.flags.alarmActive).toBe(true)
    expect(game.alarmSteps).toBe(ALARM_STEPS)
    expect(locationText(game)).toMatch(/kompletný/)
    game = act(game, { type: 'go', direction: 'down' })
    expect(game.location).toBe('submarine')
  })
  it('para: kód 1V2J1Z1S vedie k rotoru a cesta von je jeho opak', () => {
    let game = start('steamEntrance')
    expect(locationText(game)).toMatch(/1V2J1Z1S/)
    expect(locationText(game)).not.toMatch(/←|→|↑/)
    for (const direction of ['east', 'south', 'south', 'west', 'north'] as const) { game = act(game, { type: 'go', direction }) }
    expect(game.location).toBe('engineRoom')
    expect(game.itemsAt.engineRoom).toContain('turbineRotor')
    for (const direction of ['south', 'east', 'north', 'north', 'west'] as const) { game = act(game, { type: 'go', direction }) }
    expect(game.location).toBe('steamEntrance')
  })
})

describe('varovanie v lietadle', () => {
  it('príde už po 4. akcii, kým sa ešte dá stihnúť padák a východ', () => {
    const game = start('cockpit')
    game.planeActions = 4
    expect(locationText(game)).toMatch(/začína nakláňať/)
    game.planeActions = 6
    expect(locationText(game)).toMatch(/nakláňa čoraz viac/)
  })
})
