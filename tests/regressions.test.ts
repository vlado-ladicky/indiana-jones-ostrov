import { describe, it, expect, afterEach } from 'vitest'
import { act, initialState, locationText, type GameState, type LocationId } from '../src/game'
import { restore, SESSION_KEY } from '../src/hooks/useSession'
import { needsCode } from '../src/ui/menu'

function at(loc: LocationId): GameState {
  return { ...initialState(), screen: 'game', loc }
}

describe('hranice ťahu', () => {
  it('nemení pôvodný stav a rešpektuje podmienky otvorenia skrinky', () => {
    const original = at('chodba')
    const next = act(original, { type: 'code', id: '2Z1S1V' })
    expect(original).toEqual(at('chodba'))
    expect(next.flags.skrinka).toBeUndefined()
    expect(next.itemsAt.chodba).toBeUndefined()
    next.flags.kombinacia = true
    expect(needsCode(next, { type: 'use', id: 'slovnik' })).toBe(false)
    expect(needsCode(next, { type: 'examine', id: 'skrinka' })).toBe(true)
  })
  it('ďalšia akcia po konci zachová článok aj skóre', () => {
    const dead = act(at('oaza'), { type: 'go', dir: 'juh' })
    expect(dead.screen).toBe('dead')
    expect(act(dead, { type: 'noop' })).toEqual(dead)
  })
  it('zajatie zruší čakajúcu správu o objave', () => {
    const game = at('oaza')
    game.flags.alarm = true
    game.alarmSteps = 1
    const next = act(game, { type: 'examine', id: 'palma' })
    expect(next.screen).toBe('dead')
    expect(next.followup).toBe('')
    expect(next.silent).toBe(false)
  })
  it('po návrate do naštartovanej ponorky netreba štartovať druhýkrát', () => {
    const game = at('hrobka')
    game.altar = 5
    game.visited.push('hrobka')
    const started = act(game, { type: 'start' })
    const outside = act(started, { type: 'go', dir: 'nahoru' })
    const back = act(outside, { type: 'go', dir: 'dolu' })
    expect(locationText(back)).toContain('turbína beží')
  })
  it('pri zajatí v ponorke sa nezobrazí opis ponoru', () => {
    const game = at('hrobka')
    game.flags.alarm = true
    game.altar = 5
    game.alarmSteps = 1
    const next = act(game, { type: 'start' })
    expect(next.screen).toBe('dead')
    expect(locationText(next)).not.toContain('zmizol pod hladinou')
  })
})
describe('obnovenie hry', () => {
  afterEach(() => sessionStorage.clear())
  it('zachová platnú rozohranú hru', () => {
    const game = act(at('kabina'), { type: 'examine', id: 'sedadla' })
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(game))
    expect(restore()).toEqual(game)
  })
  it.each([
    '{',
    JSON.stringify({ ...at('kabina'), inventory: ['bic'] }),
    JSON.stringify({ ...at('kabina'), inventory: ['nesprávne'] }),
    JSON.stringify({ ...at('kabina'), flags: null }),
  ])('odmietne neplatný stav %#', (raw) => {
    sessionStorage.setItem(SESSION_KEY, raw)
    expect(restore()).toEqual(initialState())
  })
})
it('oddeľuje varovanie od potvrdenia presunu predmetu', () => {
  const game = at('sklad')
  game.flags.alarm = true
  game.alarmSteps = 3.5
  const next = act(game, { type: 'take', id: 'radio' })
  expect(next.notice).toBe('Kroky stráží sa blížia.')
  expect(next.message).toContain('Vzal si')
})
