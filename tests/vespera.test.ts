import { expect, it } from 'vitest'
import { act, initialState, type GameState } from '../src/game'
import { journal } from '../src/game/journal'

function station(): GameState {
  return { ...initialState(), screen: 'game', loc: 'sklad', inventory: ['radio', 'bateria'] }
}
const call = { type: 'use', id: 'radio' } as const
const signal = { type: 'answer', puzzle: 'signal', choice: 0 } as const

it('Ani opakovaný kontakt a otvorená truhla nenahradia prečítanie mapy', () => {
  let s = station()
  s.flags.truhla = true
  s.inventory.push('mapa')
  s = act(act(s, call), call)
  expect(s.flags.contact).toBe(true)
  expect(journal(s)).not.toMatch(/Vespera|bóji|šiestej/)
  s = act(s, signal)
  expect(s.score).toBe(0)
  expect(s.flags.radio).toBeFalsy()
  s = act(s, { type: 'examine', id: 'mapa' })
  expect(s.message).toContain('znova')
  s = act(s, { ...signal, choice: 1 })
  expect(s.flags.radio).toBeFalsy()
  expect(journal(s)).toMatch(/nepotvrdené/)
  s = act(s, signal)
  expect(s.flags.radio).toBe(true)
  expect(journal(s)).toContain('pri bielej bóji')
  expect(act(act(s, signal), call).score).toBe(10)
})
it('Samotné ohlásenie života nestačí na záchranu', () => {
  const s = act(station(), call)
  s.loc = 'hrobka'
  s.altar = 5
  s.flags.started = true
  const end = act(s, { type: 'dive' })
  expect(end.screen).toBe('dead')
  expect(end.message).toContain('druhé volanie')
})
it('Správna odpoveď bez nástroja alebo na nesprávnom mieste nič neodomkne', () => {
  const s = station()
  s.flags.mapRead = true
  s.inventory = ['radio']
  expect(act(s, signal).flags.radio).toBeFalsy()
  expect(act(s, { type: 'answer', puzzle: 'stone', choice: 1 }).flags.seal).toBeFalsy()
  s.loc = 'koniec'
  expect(act(s, { type: 'answer', puzzle: 'pressure', choice: 2 }).flags.rotorUvolneny).toBeFalsy()
})
it('Lopata nahradí zabudnutý bič a vybitú baterku možno nabiť', () => {
  const s = station()
  s.inventory = ['lopata', 'baterka']
  s.loc = 'komorka'
  s.flags.baterkaDead = true
  expect(act(s, { type: 'use', id: 'lopata' }).flags.diamantDole).toBe(true)
  expect(act(s, { type: 'use', id: 'baterka' }).flags.baterkaOn).toBe(true)
})
