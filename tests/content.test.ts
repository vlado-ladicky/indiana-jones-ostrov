import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  act,
  initialState,
  stateSchema,
  visibleExits,
  LOCATIONS,
  ITEMS,
  OBJECTS,
  settings
} from '../src/game'
import { conditionSchema, locationSchema, outcomeSchema, puzzleSchema } from '../src/game/schema'
import puzzles from '../src/content/puzzles.json'
import { start } from './gameFixture'

describe('kontrola herných dát', () => {
  it('každá scéna má ilustráciu a každá možnosť má vlastný identifikátor', () => {
    for (const [id, room] of Object.entries(LOCATIONS)) {
      expect(existsSync(join('src/assets/scenes', room.image + '.webp')), id).toBe(true)
    }
    const ids = [...Object.keys(ITEMS), ...Object.keys(OBJECTS)]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('počiatočný stav je platný a všetky odmeny spolu dávajú 100 bodov', () => {
    expect(stateSchema.safeParse(initialState()).success).toBe(true)
    expect(Object.values(settings.points).reduce((sum, points) => sum + points, 0)).toBe(100)
  })

  it('odmietne neznámy cieľ, predmet, príznak a neexistujúcu odpoveď', () => {
    expect(
      locationSchema.safeParse({ ...LOCATIONS.beach, exits: { south: { to: 'missingRoom' } } })
        .success
    ).toBe(false)
    expect(outcomeSchema.safeParse({ place: ['unknownItem'] }).success).toBe(false)
    expect(conditionSchema.safeParse({ flags: { unknownFlag: true } }).success).toBe(false)
    expect(conditionSchema.safeParse({ typo: true }).success).toBe(false)
    expect(
      puzzleSchema.safeParse({ ...puzzles.signal, correct: puzzles.signal.options.length }).success
    ).toBe(false)
  })

  it('odkrytý vchod sa sprístupní súčasne v opise aj pri pohybe', () => {
    const grove = start('palmGrove')
    const down = { type: 'go', direction: 'down' } as const
    expect(visibleExits(grove).map((exit) => exit.id)).not.toContain('down')
    expect(act(grove, down).location).toBe(grove.location)

    grove.inventory.push('shovel')
    const uncovered = act(grove, { type: 'use', id: 'shovel' })
    expect(visibleExits(uncovered).map((exit) => exit.id)).toContain('down')
    expect(act(uncovered, down).location).toBe('bunkerEntrance')
    expect(visibleExits(uncovered).map((exit) => exit.label)).toContain('plot na Juhu')
    expect(visibleExits(start('courtyard')).map((exit) => exit.label)).toContain('sklad na Západe')
  })
})
