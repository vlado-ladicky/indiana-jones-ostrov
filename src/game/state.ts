import { z } from 'zod'
import { itemId, locationId, objectId, type ItemId } from './ids'
import { settings, partCount } from './content'
import { progressFlags } from './flags'

const counter = z.number().nonnegative()
const flags = progressFlags
  .extend({
    gateCount: z.int().positive(),
    gateMessage: z.string().nullable(),
    flashlightSteps: counter
  })
  .partial()

export const stateSchema = z
  .object({
    screen: z.enum(['title', 'game', 'dead', 'win']),
    location: locationId,
    inventory: z.array(itemId).max(settings.inventoryCapacity),
    wearingUniform: z.boolean(),
    planeActions: z.int().nonnegative(),
    flags,
    visited: z.array(locationId),
    returnVisit: z.boolean(),
    installedParts: z.int().min(0).max(partCount),
    score: counter.max(100),
    message: z.string(),
    notice: z.string().optional(),
    followUp: z.string(),
    silent: z.boolean(),
    steps: counter,
    alarmSteps: z.number(),
    itemsAt: z.partialRecord(locationId, z.array(itemId)),
    hidden: z.partialRecord(itemId, objectId),
    deferScene: z.boolean().optional(),
    endModal: z.boolean().optional()
  })
  .refine((game) => {
    // Every item has at most one home, even before its hiding place is searched.
    const ids = [
      ...game.inventory,
      ...Object.values(game.itemsAt).flat(),
      ...Object.keys(game.hidden)
    ]
    return (
      new Set(ids).size === ids.length &&
      (!game.wearingUniform || game.inventory.includes(settings.wearable))
    )
  })

export type GameState = z.infer<typeof stateSchema>

export function initialState (): GameState {
  return {
    screen: 'title',
    location: settings.startLocation,
    inventory: [],
    wearingUniform: false,
    planeActions: 0,
    flags: {},
    visited: [settings.startLocation],
    returnVisit: false,
    installedParts: 0,
    score: 0,
    message: '',
    followUp: '',
    silent: false,
    steps: 0,
    alarmSteps: 0,
    itemsAt: structuredClone(settings.itemsAt),
    hidden: structuredClone(settings.hidden)
  }
}

export function visibleItems (game: GameState) {
  return game.itemsAt[game.location] || []
}

export function itemIsNearby (game: GameState, id: ItemId) {
  return game.inventory.includes(id) || visibleItems(game).includes(id)
}
