import { describe, it, expect } from 'vitest'
import { act, locationText } from '../src/game'
import { start } from './gameFixture'

describe('hádanky ako interakcie', () => {
  it('nesprávna kombinácia stojí ťah a správna otvorí skrinku', () => {
    let game = start('narrowCorridor')
    game.inventory = ['codebook']
    expect(game.itemsAt.narrowCorridor || []).not.toContain('catalyst')
    game = act(game, { type: 'examine', id: 'wallInscription' })
    expect(game.flags.combinationKnown).toBe(true)
    const before = game.steps
    game = act(game, { type: 'code', id: '1S2V1Z' })
    expect(game.flags.lockerOpen).toBeUndefined()
    expect(game.steps).toBe(before + 1)
    game = act(game, { type: 'code', id: '2Z1S1V' })
    expect(game.flags.lockerOpen).toBe(true)
    expect(game.itemsAt.narrowCorridor).toContain('catalyst')
    // The catalyst should only appear after the discovery dialog closes.
    expect(game.silent).toBe(false)
    expect(game.message).toMatch(/katalyzátorová vložka/)
  })
  it('zapnutie baterky pred výklenkom odhalí dovtedy neviditeľný ventil', () => {
    let game = start('hangar')
    game.inventory = ['flashlight']
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.itemsAt.alcove || []).not.toContain('pressureValve')
    expect(game.message).toMatch(/viac svetla/)
    game = act(game, { type: 'go', direction: 'south' })
    game = act(game, { type: 'use', id: 'flashlight' })
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.itemsAt.alcove).toContain('pressureValve')
    game = act(game, { type: 'take', id: 'pressureValve' })
    expect(game.inventory).toContain('pressureValve')
    expect(game.score).toBe(10)
  })
  it('baterka zapnutá až vo výklenku objaví ventil cez modál ako vstup so svietiacou baterkou', () => {
    let game = start('alcove')
    game.inventory = ['flashlight']
    game = act(game, { type: 'use', id: 'flashlight' })
    expect(game.itemsAt.alcove).toContain('pressureValve')
    expect(game.silent).toBe(false)
    expect(game.message).toMatch(/tlakový ventil/)
  })
  it('baterka zapnutá príliš skoro sa vybije a ventil prehliadne', () => {
    let game = start('warehouse')
    game.inventory = ['flashlight']
    game = act(game, { type: 'use', id: 'flashlight' })
    for (let i = 0; i < 10; i++) game = act(game, { type: 'examine', id: 'flashlight' })
    expect(game.flags.flashlightDepleted).toBe(true)
    expect(game.flags.flashlightOn).toBe(false)
    game.location = 'hangar'
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.itemsAt.alcove || []).not.toContain('pressureValve')
    expect(game.message).toMatch(/vybitú baterku/)
    expect(locationText(game)).toMatch(/vybitú baterku/)
  })
  it('preskúmanie baterky varuje, že batéria dlho nevydrží', () => {
    let game = start('warehouse')
    game.inventory = ['flashlight']
    game = act(game, { type: 'examine', id: 'flashlight' })
    expect(game.message).toMatch(/batéria.*dlho nevydrží/i)
  })
  it('hasák treba použiť na rotor, samotné nosenie nestačí', () => {
    let game = start('engineRoom')
    game.inventory = ['wrench']
    game = act(game, { type: 'take', id: 'turbineRotor' })
    expect(game.inventory).not.toContain('turbineRotor')
    expect(game.message).toMatch(/Rotor je prišraubovaný/)
    game = act(game, { type: 'answer', puzzle: 'pressure', choice: 2 })
    expect(game.flags.rotorReleased).toBe(true)
    game = act(game, { type: 'take', id: 'turbineRotor' })
    expect(game.inventory).toContain('turbineRotor')
  })
  it('regulátor v komôrke je viditeľný, ale rukou nedosiahnuteľný', () => {
    let game = start('utilityRoom')
    game.inventory = ['whip']
    expect(game.itemsAt.utilityRoom).toContain('regulator')
    game = act(game, { type: 'take', id: 'regulator' })
    expect(game.inventory).not.toContain('regulator')
    expect(game.message).toMatch(/nedosiahneš/)
    game = act(game, { type: 'use', id: 'whip' })
    game = act(game, { type: 'take', id: 'regulator' })
    expect(game.inventory).toContain('regulator')
  })
})

describe('rádio pred otvorením truhly', () => {
  it('nezmieňuje prototyp, o ktorom Indy ešte nevie', () => {
    let game = start('warehouse')
    game.inventory = ['radio', 'carBattery']
    game = act(game, { type: 'use', id: 'radio' })
    expect(game.flags.patrolContacted).toBe(true)
    expect(game.flags.pickupArranged).toBeUndefined()
    expect(game.message).not.toMatch(/prototyp|súradnice/)
    let withoutMap = start('warehouse')
    withoutMap.inventory = ['radio', 'carBattery']
    withoutMap.flags.chestOpen = true
    withoutMap = act(withoutMap, { type: 'use', id: 'radio' })
    expect(withoutMap.flags.pickupArranged).toBeUndefined()
    expect(withoutMap.message).toMatch(/mapu/)
  })
})

describe('truhla sa nedá použiť, otvára ju len kľúč', () => {
  it('Použi truhlu s kľúčom u seba ju neotvorí', () => {
    let game = start('commandersQuarters')
    game.inventory = ['chestKey']
    game = act(game, { type: 'use', id: 'chest' })
    expect(game.flags.chestOpen).toBeFalsy()
    expect(game.message).toMatch(/ani s ňou nehneš/)
    game = act(game, { type: 'use', id: 'chestKey' })
    expect(game.flags.chestOpen).toBe(true)
  })
})

describe('kódová kniha v chodbe', () => {
  it('Použi kódovú knihu v chodbe pred rozlúštením nápisu neodkazuje na chodbu ako inde', () => {
    let game = start('narrowCorridor')
    game.inventory = ['codebook']
    game = act(game, { type: 'use', id: 'codebook' })
    expect(game.message).toMatch(/Najprv treba preskúmať nápis na stene/)
    game.flags.combinationKnown = true
    game = act(game, { type: 'use', id: 'codebook' })
    expect(game.message).toMatch(/tri kombinácie/)
    let warehouse = start('warehouse')
    warehouse.inventory = ['codebook']
    warehouse = act(warehouse, { type: 'use', id: 'codebook' })
    expect(warehouse.message).toMatch(/nápis je v úzkej chodbe/)
  })
})

describe('kľúč z vrecka uniformy', () => {
  it('objaví sa vo Vidíš, nie v inventári', () => {
    let game = start('palmGrove')
    game.itemsAt.palmGrove = ['uniform']
    game = act(game, { type: 'examine', id: 'uniform' })
    expect(game.inventory).not.toContain('chestKey')
    expect(game.itemsAt.palmGrove).toContain('chestKey')
    expect(game.itemsAt.palmGrove).toContain('uniform')
  })
  it('ak uniformu nesieš, kľúč pribudne do inventára', () => {
    let game = start('palmGrove')
    game.inventory = ['uniform']
    game = act(game, { type: 'examine', id: 'uniform' })
    expect(game.inventory).toContain('chestKey')
    expect(game.itemsAt.palmGrove || []).not.toContain('chestKey')
  })
})

describe('odkrytie vchodu lopatou', () => {
  it('je objav s modálom a odloženou scénou, nie tichá akcia', () => {
    let game = start('palmGrove')
    game.inventory = ['shovel']
    game = act(game, { type: 'use', id: 'shovel' })
    expect(game.flags.entranceUncovered).toBe(true)
    expect(game.silent).toBeFalsy()
    expect(game.deferScene).toBe(true)
    expect(game.message).toMatch(/núdzový vchod/)
  })
})

describe('bič v malej komôrke', () => {
  it('zhodenie regulátora je modál s odloženou scénou, nie tichá akcia', () => {
    let game = start('utilityRoom')
    game.inventory = ['whip']
    game = act(game, { type: 'use', id: 'whip' })
    expect(game.flags.regulatorLowered).toBe(true)
    expect(game.silent).toBeFalsy()
    expect(game.deferScene).toBe(true)
    expect(game.message).toMatch(/spadne na zem/)
  })
})
