import { z } from 'zod'
import type { LocationId, ItemId, ObjectId } from './ids'
import type { GameState } from './state'

// The deployed game stored Slovak IDs in sessionStorage. Translate only structured
// fields so that narrative text and the two different meanings of "radio" survive.
const locations = new Map<string, LocationId>([
  ['lietadlo', 'cargoHold'],
  ['kabina', 'cockpit'],
  ['vzduch', 'freeFall'],
  ['pristatie', 'beach'],
  ['pust', 'shoreline'],
  ['oaza', 'palmGrove'],
  ['plot', 'gate'],
  ['tabor', 'courtyard'],
  ['sklad', 'warehouse'],
  ['velitel', 'commandersQuarters'],
  ['vchod', 'bunkerEntrance'],
  ['chodba', 'narrowCorridor'],
  ['oltar', 'hangar'],
  ['vyklenok', 'alcove'],
  ['prazdna', 'navigatorsHall'],
  ['predhmlou', 'steamEntrance'],
  ['hmla1', 'steam1'],
  ['hmla2', 'steam2'],
  ['hmla3', 'steam3'],
  ['hmla4', 'steam4'],
  ['koniec', 'engineRoom'],
  ['komorka', 'utilityRoom'],
  ['hrobka', 'submarine']
])

const items = new Map<string, ItemId>([
  ['bic', 'whip'],
  ['padak', 'parachute'],
  ['uniforma', 'uniform'],
  ['kluc', 'chestKey'],
  ['bateria', 'carBattery'],
  ['lopata', 'shovel'],
  ['baterka', 'flashlight'],
  ['hasak', 'wrench'],
  ['slovnik', 'codebook'],
  ['mapa', 'map'],
  ['diamant1', 'catalyst'],
  ['diamant2', 'pressureValve'],
  ['diamant3', 'turbineRotor'],
  ['diamant4', 'regulator'],
  ['diamant5', 'ignitionCoil']
])

const objects = new Map<string, ObjectId>([
  ['sedadla', 'seats'],
  ['palma', 'palmTree'],
  ['auto', 'car'],
  ['truhla', 'chest'],
  ['rozpis', 'guardRoster'],
  ['napis', 'wallInscription'],
  ['skrinka', 'locker'],
  ['sipky', 'chalkMarks'],
  ['vojak', 'guard'],
  ['prototyp', 'prototype']
])

const flags = new Map<string, keyof GameState['flags']>([
  ['alarm', 'alarmActive'],
  ['seal', 'sealsOpened'],
  ['contact', 'patrolContacted'],
  ['baterkaDead', 'flashlightDepleted'],
  ['baterkaOn', 'flashlightOn'],
  ['diamantDole', 'regulatorLowered'],
  ['kluc', 'keyFound'],
  ['kombinacia', 'combinationKnown'],
  ['padakPouzity', 'parachuteUsed'],
  ['radio', 'pickupArranged'],
  ['regulatorVzaty', 'regulatorTaken'],
  ['rotorUvolneny', 'rotorReleased'],
  ['rotorVzaty', 'rotorTaken'],
  ['score_diamant1', 'scoreCatalyst'],
  ['score_diamant2', 'scoreValve'],
  ['score_diamant3', 'scoreRotor'],
  ['score_diamant4', 'scoreRegulator'],
  ['skrinka', 'lockerOpen'],
  ['started', 'engineStarted'],
  ['truhla', 'chestOpen'],
  ['uniformaVzaty', 'uniformTaken'],
  ['vchod', 'entranceUncovered'],
  ['ventilVideny', 'valveRevealed'],
  ['ventilVzaty', 'valveTaken'],
  ['baterkaSteps', 'flashlightSteps']
])

const legacyShape = z.looseObject({
  loc: z.string(),
  inventory: z.array(z.string()),
  visited: z.array(z.string()),
  itemsAt: z.record(z.string(), z.array(z.string())),
  hidden: z.record(z.string(), z.string()),
  flags: z.record(z.string(), z.unknown())
})

const itemId = (id: string) => items.get(id) ?? id
const locationId = (id: string) => locations.get(id) ?? id

export function migrateLegacySave (value: unknown): unknown {
  if (!value || typeof value !== 'object' || 'location' in value) return value
  const result = legacyShape.safeParse(value)
  if (!result.success) return value

  const saved = result.data
  return {
    ...saved,
    location: locationId(saved.loc),
    wearingUniform: saved.worn,
    installedParts: saved.altar,
    followUp: saved.followup,
    inventory: saved.inventory.map(itemId),
    visited: saved.visited.map(locationId),
    itemsAt: Object.fromEntries(
      Object.entries(saved.itemsAt).map(([room, contents]) => [
        locationId(room),
        contents.map(itemId)
      ])
    ),
    hidden: Object.fromEntries(
      Object.entries(saved.hidden).map(([item, object]) => [
        itemId(item),
        objects.get(object) ?? object
      ])
    ),
    flags: Object.fromEntries(
      Object.entries(saved.flags).map(([flag, value]) => [flags.get(flag) ?? flag, value])
    )
  }
}
