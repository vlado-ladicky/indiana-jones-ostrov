import { describe, it, expect } from 'vitest'
import { act, challengeFor, locationText } from '../src/game'
import { start } from './gameFixture'

describe('hranice ťahu', () => {
  it('nemení pôvodný stav a rešpektuje podmienky otvorenia skrinky', () => {
    const original = start('narrowCorridor')
    const next = act(original, { type: 'code', id: '2Z1S1V' })
    expect(original).toEqual(start('narrowCorridor'))
    expect(next.flags.lockerOpen).toBeUndefined()
    expect(next.itemsAt.narrowCorridor).toBeUndefined()
    next.flags.combinationKnown = true
    expect(challengeFor(next, { type: 'use', id: 'codebook' })).toBeUndefined()
    expect(challengeFor(next, { type: 'examine', id: 'locker' })).toBe('code')
  })
  it('ďalšia akcia po konci zachová článok aj skóre', () => {
    const dead = act(start('palmGrove'), { type: 'go', direction: 'south' })
    expect(dead.screen).toBe('dead')
    expect(act(dead, { type: 'noop' })).toEqual(dead)
  })
  it('zajatie zruší čakajúcu správu o objave', () => {
    const game = start('palmGrove')
    game.flags.alarmActive = true
    game.alarmSteps = 1
    const next = act(game, { type: 'examine', id: 'palmTree' })
    expect(next.screen).toBe('dead')
    expect(next.followUp).toBe('')
    expect(next.silent).toBe(false)
  })
  it('po návrate do naštartovanej ponorky netreba štartovať druhýkrát', () => {
    const game = start('submarine')
    game.installedParts = 5
    game.visited.push('submarine')
    const started = act(game, { type: 'start' })
    const outside = act(started, { type: 'go', direction: 'up' })
    const back = act(outside, { type: 'go', direction: 'down' })
    expect(locationText(back)).toContain('turbína beží')
  })
  it('pri zajatí v ponorke sa nezobrazí opis ponoru', () => {
    const game = start('submarine')
    game.flags.alarmActive = true
    game.installedParts = 5
    game.alarmSteps = 1
    const next = act(game, { type: 'start' })
    expect(next.screen).toBe('dead')
    expect(locationText(next)).not.toContain('zmizol pod hladinou')
  })
})

it('oddeľuje varovanie od potvrdenia presunu predmetu', () => {
  const game = start('warehouse')
  game.flags.alarmActive = true
  game.alarmSteps = 3.5
  const next = act(game, { type: 'take', id: 'radio' })
  expect(next.notice).toBe('Kroky stráží sa blížia.')
  expect(next.message).toContain('Vzal si')
})
