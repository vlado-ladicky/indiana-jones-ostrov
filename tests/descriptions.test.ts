import { describe, it, expect } from 'vitest'
import { act, LOCATIONS, ITEMS, OBJECTS, locationText, visibleExits } from '../src/game'
import { start } from './gameFixture'

describe('texty a stav', () => {
  it('hráčske texty neobsahujú zvyšky premenovania', () => {
    const texts = [
      ...Object.values(LOCATIONS).map((room) => room.name + ' ' + room.text),
      ...Object.values(ITEMS).map((item) => item.name),
      ...Object.values(OBJECTS).map((object) => object.name)
    ].join(' ')
    expect(texts).not.toMatch(/púšť|oáza|diamant|náhrdelník|faraón|Tentorazz/i)
  })
  it('texty reagujú na stav a nezobrazujú chýbajúce súčiastky ani ťahy', () => {
    const game = start('hangar')
    game.installedParts = 3
    expect(locationText(game)).toMatch(/ešte nie je kompletný/)
    expect(locationText(game)).not.toMatch(/Chýba|\d+ z 5/)
    game.location = 'gate'
    game.wearingUniform = true
    expect(locationText(game)).toMatch(/dôstojník/)
    expect(locationText(game)).not.toMatch(/Bez správneho oblečenia/)
    game.location = 'palmGrove'
    game.flags.entranceUncovered = true
    expect(locationText(game)).toMatch(/odkrytý núdzový vchod/)
    game.location = 'submarine'
    game.screen = 'win'
    game.flags.engineStarted = true
    expect(locationText(game)).toMatch(/zmizol pod hladinou/)
    expect(Object.keys(LOCATIONS.beach.exits)).toEqual(['south'])
    expect(
      visibleExits({ ...start(), location: 'palmGrove' })
        .map((exit) => exit.id)
        .sort()
    ).toEqual(['north', 'south'])
  })
})

describe('opis zohľadňuje polohu predmetov', () => {
  it('vzduch netvrdí, že Indy má bič, keď ho nevzal', () => {
    const game = start('freeFall')
    game.inventory = ['parachute']
    expect(locationText(game)).toMatch(/Bič nemám/)
    expect(locationText(game)).not.toMatch(/Bič mám/)
    game.inventory = ['whip', 'parachute']
    expect(locationText(game)).toMatch(/Bič mám/)
    game.inventory = []
    expect(locationText(game)).toMatch(/Padák tiež nie/)
  })
  it('položená svietiaca baterka nehlási varovania o niekoľko miestností ďalej', () => {
    let game = start('hangar')
    game.inventory = ['flashlight']
    game = act(game, { type: 'use', id: 'flashlight' })
    game = act(game, { type: 'drop', id: 'flashlight' })
    game.flags.flashlightSteps = 4
    game = act(game, { type: 'go', direction: 'west' })
    expect(game.flags.flashlightSteps).toBe(3)
    expect(game.message).not.toMatch(/Svetlo baterky citeľne slabne/)
    game.flags.flashlightSteps = 1
    game = act(game, { type: 'go', direction: 'west' })
    expect(game.flags.flashlightDepleted).toBe(true)
    expect(game.message).not.toMatch(/Baterka zhasne/)
  })
})

describe('návratové popisy', () => {
  it('návrat do scény má iný popis bez poznámky a jednorazových informácií', () => {
    let game = start()
    expect(locationText(game)).toMatch(/Prebral si sa/)
    game = act(game, { type: 'take', id: 'whip' })
    game = act(game, { type: 'go', direction: 'north' })
    expect(locationText(game)).toMatch(/To ticho sa mi nepáči/)
    game = act(game, { type: 'examine', id: 'seats' })
    game = act(game, { type: 'take', id: 'parachute' })
    game = act(game, { type: 'go', direction: 'south' })
    expect(locationText(game)).toMatch(/^Si naspäť v nákladnom priestore/)
    expect(locationText(game)).not.toMatch(/Prebral si sa|nápoj/)
    game = act(game, { type: 'go', direction: 'north' })
    expect(locationText(game)).toMatch(/^Si naspäť v pilotnej kabíne/)
    expect(locationText(game)).not.toMatch(/To ticho|unášali/)
    let grove = start('beach')
    grove.visited = ['cargoHold', 'beach']
    grove = act(grove, { type: 'go', direction: 'south' })
    expect(locationText(grove)).toMatch(/Palma\. Vždy je to palma/)
    grove = act(grove, { type: 'go', direction: 'north' })
    grove = act(grove, { type: 'go', direction: 'south' })
    expect(locationText(grove)).toMatch(/^Si naspäť v palmovom háji/)
    expect(locationText(grove)).not.toMatch(/Vždy je to palma/)
  })
})

describe('opätovný vstup a zajatie', () => {
  it('návrat do výklenku s už viditeľným ventilom neopakuje hlášku o tme', () => {
    let game = start('hangar')
    game.inventory = ['flashlight']
    game.flags.flashlightOn = true
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.location).toBe('alcove')
    expect(game.message).toMatch(/tlakový ventil/)
    game = act(game, { type: 'go', direction: 'south' })
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.location).toBe('alcove')
    expect(game.message || '').not.toMatch(/svetla|tme|baterku/)
  })
  it('zajatie pri plote bez uniformy nezobrazuje salutujúceho vojaka', () => {
    let game = start('palmGrove')
    game.flags.gateMessage = 'Vojak zasalutuje a otvorí bránu.'
    game = act(game, { type: 'go', direction: 'south' })
    expect(game.screen).toBe('dead')
    expect(locationText(game)).not.toMatch(/zasalutuje/)
  })
})

describe('opis po zmene stavu miestnosti', () => {
  it('zapnutá baterka odložená inde neodhalí ventil vo výklenku', () => {
    let game = start('hangar')
    game.flags.flashlightOn = true
    game.itemsAt.palmGrove = ['flashlight']
    game = act(game, { type: 'go', direction: 'north' })
    expect(game.location).toBe('alcove')
    expect(game.itemsAt.alcove || []).not.toContain('pressureValve')
    // A flashlight left in the same room still illuminates it.
    let nearbyLight = start('hangar')
    nearbyLight.flags.flashlightOn = true
    nearbyLight.itemsAt.alcove = ['flashlight']
    nearbyLight = act(nearbyLight, { type: 'go', direction: 'north' })
    expect(nearbyLight.itemsAt.alcove).toContain('pressureValve')
  })
  it('deferScene sa po kopaní neprenesie do ďalších akcií', () => {
    let game = start('palmGrove')
    game.inventory = ['shovel']
    game = act(game, { type: 'use', id: 'shovel' })
    expect(game.deferScene).toBe(true)
    game = act(game, { type: 'examine', id: 'palmTree' })
    expect(game.deferScene).toBe(false)
  })
  it('opis konca chodby rozlišuje rotor ležiaci / nesený', () => {
    const game = start('engineRoom')
    game.flags.rotorReleased = true
    game.flags.rotorTaken = true
    expect(locationText(game)).toMatch(/leží povolený/)
    game.inventory = ['turbineRotor']
    game.itemsAt.engineRoom = []
    expect(locationText(game)).toMatch(/len skrutky/)
  })
  it('preskúmanie prototypu pripomenie rádiové vyzdvihnutie', () => {
    let game = start('hangar')
    game = act(game, { type: 'examine', id: 'prototype' })
    expect(game.message).toMatch(/vyzdvihnutie/)
  })
})
