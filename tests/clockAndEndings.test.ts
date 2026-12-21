import { describe, it, expect } from 'vitest'
import { act, STEP_LIMIT, ALARM_STEPS, type GameState } from '../src/game'
import { start, play } from './gameFixture'

describe('tlak: globálny limit a poplach', () => {
  it('po limite ťahov sa spustí poplach a po ďalších ťahoch zajatie s článkom', () => {
    let game = start('warehouse')
    game.inventory = ['whip']
    game.steps = STEP_LIMIT - 1
    game = act(game, { type: 'examine', id: 'whip' })
    expect(game.flags.alarmActive).toBe(true)
    expect(game.alarmSteps).toBe(ALARM_STEPS)
    expect(game.message).toMatch(/poplach/)
    for (let i = 0; i < ALARM_STEPS; i++) game = act(game, { type: 'examine', id: 'whip' })
    expect(game.screen).toBe('dead')
    expect(game.message).toMatch(/Zajmú ťa/)
    expect(game.message).not.toMatch(/Noviny zajtra/)
  })
  it('po poplachu z piatej súčiastky stačí malá rezerva na Štart a Ponoriť sa', () => {
    let game = start('hangar')
    game.installedParts = 4
    game.inventory = ['ignitionCoil']
    game.flags.pickupArranged = true
    game.score = 75
    game = act(game, { type: 'use', id: 'ignitionCoil' })
    expect(game.score).toBe(90)
    game = play(game, [{ type: 'go', direction: 'down' }, { type: 'start' }, { type: 'dive' }])
    expect(game.screen).toBe('win')
    expect(game.score).toBe(100)
    expect(game.message).not.toMatch(/Noviny zajtra/)
  })
  it('štart bez vysielačky varuje a ponorenie bez nej končí článkom', () => {
    let game = start('submarine')
    game.installedParts = 5
    game.flags.alarmActive = true
    game.alarmSteps = ALARM_STEPS
    game = act(game, { type: 'start' })
    expect(game.message).toMatch(/bez vysielačky/)
    game = act(game, { type: 'dive' })
    expect(game.screen).toBe('dead')
    expect(game.message).toMatch(/prázdnu ponorku/)
    expect(game.message).not.toMatch(/Noviny zajtra/)
  })
})

describe('všetky konce nastanú samy, bez ďalšej akcie', () => {
  const expectEnding = (game: GameState) => {
    expect(['dead', 'win']).toContain(game.screen)
    expect(game.message).not.toMatch(/Noviny zajtra|strane 5/)
  }
  it('zajatie pri plote bez uniformy', () => {
    const game = start('palmGrove')
    expectEnding(act(game, { type: 'go', direction: 'south' }))
  })
  it('lietadlo: plytvanie krokmi', () => {
    let game = start()
    for (let i = 0; i < 8; i++) game = act(game, { type: 'go', direction: 'down' })
    expectEnding(game)
  })
  it('skok bez padáka', () => {
    const game = start('freeFall')
    expectEnding(act(game, { type: 'go', direction: 'south' }))
  })
  it('zajatie po vypršaní limitu a alarmu', () => {
    let game = start('hangar')
    game.steps = 119
    game = act(game, { type: 'noop' })
    expect(game.flags.alarmActive).toBe(true)
    for (let i = 0; i < 10 && game.screen === 'game'; i++) game = act(game, { type: 'noop' })
    expectEnding(game)
    expect(game.message).toMatch(/Zajmú ťa/)
  })
  it('ponorenie bez vysielačky aj s vysielačkou', () => {
    const game = start('submarine')
    game.installedParts = 5
    game.flags.engineStarted = true
    expectEnding(act(game, { type: 'dive' }))
    let winningGame = start('submarine')
    winningGame.installedParts = 5
    winningGame.flags.engineStarted = true
    winningGame.flags.pickupArranged = true
    winningGame = act(winningGame, { type: 'dive' })
    expect(winningGame.screen).toBe('win')
    expect(winningGame.message).not.toMatch(/Noviny zajtra|strane 5/)
  })
})

describe('vážené kroky a limit 120', () => {
  it('Preskúmaj a Použi celý krok, Vezmi a Polož pol kroku, Choď podľa zmeny scény', () => {
    let game = start()
    game = act(game, { type: 'examine', id: 'whip' })
    expect(game.steps).toBe(1)
    game = act(game, { type: 'take', id: 'whip' })
    expect(game.steps).toBe(1.5)
    game = act(game, { type: 'drop', id: 'whip' })
    expect(game.steps).toBe(2)
    game = act(game, { type: 'go', direction: 'west' })
    expect(game.steps).toBe(2.5)
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.steps).toBe(3.5)
    game = act(game, { type: 'use', id: 'seats' })
    expect(game.steps).toBe(4.5)
  })
  it('limit je 120 a poplach dáva 10 krokov', () => {
    expect(STEP_LIMIT).toBe(120)
    expect(ALARM_STEPS).toBe(10)
  })
})

describe('zajatie pred bránou bez uniformy', () => {
  it('koniec má modál s dôvodom, nie len noviny', () => {
    let game = start('palmGrove')
    game = act(game, { type: 'go', direction: 'south' })
    expect(game.screen).toBe('dead')
    expect(game.endModal).toBe(true)
    // The old scene stays visible until the capture dialog closes.
    expect(game.deferScene).toBe(true)
    expect(game.message).toMatch(/Zajmú ťa/)
  })
  it('zajatie pri Vezmi/Polož počas poplachu má tiež modál s dôvodom', () => {
    let game = start('warehouse')
    game.flags.alarmActive = true
    game.alarmSteps = 0.5
    game = act(game, { type: 'take', id: 'shovel' })
    expect(game.inventory).toContain('shovel')
    expect(game.screen).toBe('dead')
    expect(game.endModal).toBe(true)
    expect(game.message).toMatch(/Zajmú ťa/)
    let dropping = start('warehouse')
    dropping.inventory = ['whip']
    dropping.flags.alarmActive = true
    dropping.alarmSteps = 0.5
    dropping = act(dropping, { type: 'drop', id: 'whip' })
    expect(dropping.screen).toBe('dead')
    expect(dropping.endModal).toBe(true)
  })
  it('varovanie pribudnuté k tichému Vezmi sa nestratí (silent=false)', () => {
    let game = start('warehouse')
    game.steps = STEP_LIMIT - 0.5
    game = act(game, { type: 'take', id: 'shovel' })
    expect(game.flags.alarmActive).toBe(true)
    expect(game.silent).toBe(false)
    expect(game.message).toMatch(/poplach/)
  })
})
