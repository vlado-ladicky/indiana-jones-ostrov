// @vitest-environment jsdom
import { createStore } from 'jotai'
import { it, describe, expect, afterEach, vi } from 'vitest'
import { act, initialState } from '../src/game'
import { createGameAtom, SESSION_KEY } from '../src/state/gameAtom'
import { start } from './gameFixture'

afterEach(() => {
  vi.restoreAllMocks()
  sessionStorage.clear()
})

describe('obnovenie hry', () => {
  it('zachová platnú rozohranú hru', () => {
    const game = act(start('cockpit'), { type: 'examine', id: 'seats' })
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(game))
    expect(createStore().get(createGameAtom('reload'))).toEqual(game)
  })
  it.each([
    '{',
    JSON.stringify({ ...start('cockpit'), inventory: ['whip'] }),
    JSON.stringify({ ...start('cockpit'), inventory: ['nesprávne'] }),
    JSON.stringify({ ...start('cockpit'), flags: null })
  ])('odmietne neplatný stav %#', (raw) => {
    sessionStorage.setItem(SESSION_KEY, raw)
    expect(createStore().get(createGameAtom('reload'))).toEqual(initialState())
  })
})

it('Jotai zapíše dokončený ťah a po skončení hry záznam zmaže', () => {
  const store = createStore()
  const gameAtom = createGameAtom('navigate')
  const game = act(start(), { type: 'go', direction: 'north' })
  store.set(gameAtom, game)
  expect(JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null')).toEqual(game)
  store.set(gameAtom, { ...game, screen: 'dead' })
  expect(store.get(gameAtom).screen).toBe('dead')
  expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
})

it.each(['navigate', 'back_forward'] as const)(
  'pri navigácii %s zahodí starú hru',
  (navigation) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(start('warehouse')))
    const store = createStore()
    expect(store.get(createGameAtom(navigation))).toEqual(initialState())
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  }
)

it('pri nedostupnom úložisku sa dá pokračovať v pamäti', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage unavailable')
  })
  const store = createStore()
  const gameAtom = createGameAtom('navigate')
  const game = start('cockpit')
  store.set(gameAtom, game)
  expect(store.get(gameAtom)).toEqual(game)
})

it('po F5 preloží staré identifikátory bez zásahu do textu rozprávača', () => {
  const saved = {
    screen: 'game',
    loc: 'sklad',
    inventory: ['radio', 'uniforma', 'bateria'],
    worn: true,
    visited: ['lietadlo', 'sklad'],
    returnVisit: false,
    altar: 1,
    flags: { radio: true, kluc: true, baterkaSteps: 4.5, score_diamant1: true },
    planeActions: 6,
    score: 10,
    steps: 24.5,
    alarmSteps: 0,
    itemsAt: { sklad: ['hasak'] },
    hidden: { padak: 'sedadla' },
    message: 'radio v sklade',
    followup: 'radio',
    silent: false
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(saved))
  const game = createStore().get(createGameAtom('reload'))
  expect(game).toMatchObject({
    location: 'warehouse',
    inventory: ['radio', 'uniform', 'carBattery'],
    wearingUniform: true,
    visited: ['cargoHold', 'warehouse'],
    installedParts: 1,
    flags: { pickupArranged: true, keyFound: true, flashlightSteps: 4.5, scoreCatalyst: true },
    itemsAt: { warehouse: ['wrench'] },
    hidden: { parachute: 'seats' },
    message: saved.message,
    followUp: saved.followup
  })
})
