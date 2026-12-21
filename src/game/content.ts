import { z } from 'zod'
import rooms from '../content/locations.json'
import items from '../content/items.json'
import objects from '../content/objects.json'
import challenges from '../content/puzzles.json'
import configuration from '../content/settings.json'
import messages from '../content/narrator.json'
import assemblyRules from '../content/assembly.json'
import { locationId, itemId, objectId, puzzleId } from './ids'
import {
  assemblySchema,
  itemSchema,
  locationSchema,
  narratorSchema,
  objectSchema,
  puzzleSchema,
  settingsSchema
} from './schema'

// Reject broken references at the content boundary, before the first turn.
export const LOCATIONS = z.record(locationId, locationSchema).parse(rooms)
export const ITEMS = z.record(itemId, itemSchema).parse(items)
export const OBJECTS = z.record(objectId, objectSchema).parse(objects)
export const puzzles = z.record(puzzleId, puzzleSchema).parse(challenges)
export const assembly = assemblySchema.parse(assemblyRules)
export const narrator = narratorSchema.parse(messages)
export const settings = settingsSchema.parse(configuration)

export const partCount = Object.values(ITEMS).filter((item) => item.installationText).length
export const STEP_LIMIT = settings.patrol.steps
export const ALARM_STEPS = settings.alarm.steps
