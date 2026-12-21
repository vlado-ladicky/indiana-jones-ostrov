import type { Direction, ItemId } from './ids'
import type { Condition, Narration } from './schema'
import { partCount, settings, ITEMS, LOCATIONS } from './content'
import { itemIsNearby, visibleItems, type GameState } from './state'

function matchesFlags (game: GameState, flags: Condition['flags']) {
  if (!flags) return true
  for (const key of Object.keys(flags) as Array<keyof typeof flags>) {
    if (Boolean(game.flags[key]) !== flags[key]) return false
  }
  return true
}

// Every specified condition must hold. An omitted condition is a fallback.
export function matches (game: GameState, when?: Condition, direction?: Direction): boolean {
  if (!when) return true
  const floor = visibleItems(game)
  if (when.at && !when.at.includes(game.location)) return false
  if (when.direction && when.direction !== direction) return false
  if (when.screen && when.screen !== game.screen) return false
  if (!matchesFlags(game, when.flags)) return false
  if (when.has?.some((item) => !game.inventory.includes(item))) return false
  if (when.missing?.some((item) => game.inventory.includes(item))) return false
  if (when.nearby && !itemIsNearby(game, when.nearby)) return false
  if (when.onFloor && !floor.includes(when.onFloor)) return false
  if (when.offFloor && floor.includes(when.offFloor)) return false
  if (when.hidden && !game.hidden[when.hidden]) return false

  const hasSpace = game.inventory.length < settings.inventoryCapacity
  const remaining = partCount - game.installedParts
  if (when.minActions !== undefined && game.planeActions < when.minActions) return false
  if (when.partsRemaining !== undefined && when.partsRemaining !== remaining) return false
  if (when.installedParts !== undefined && when.installedParts !== game.installedParts) return false
  if (when.incomplete !== undefined && when.incomplete !== (remaining > 0)) return false
  if (when.emptyFloor !== undefined && when.emptyFloor !== (floor.length === 0)) return false
  if (when.spaceAvailable !== undefined && when.spaceAvailable !== hasSpace) return false
  if (when.wearingUniform !== undefined && when.wearingUniform !== game.wearingUniform) return false
  if (when.returnVisit !== undefined && when.returnVisit !== game.returnVisit) return false
  if (when.endModal !== undefined && when.endModal !== !!game.endModal) return false
  if (when.hasGreeting !== undefined && when.hasGreeting !== !!game.flags.gateMessage) return false
  return true
}

export function firstMatch<T extends { when?: Condition }> (
  game: GameState,
  rules?: T[],
  direction?: Direction
) {
  return rules?.find((rule) => matches(game, rule.when, direction))
}

export type TextContext = { item?: ItemId, code?: string, direction?: Direction }

export function describe (game: GameState, narration: Narration, context: TextContext = {}) {
  const text =
    typeof narration === 'string'
      ? narration
      : narration
        .map((fragment) => {
          if (typeof fragment === 'string') return fragment
          return matches(game, fragment.when, context.direction) ? fragment.text : ''
        })
        .join('')
  if (!text.includes('{')) return text

  const room = LOCATIONS[game.location]
  const item = context.item && ITEMS[context.item]
  const values: Record<string, string | undefined> = {
    default: game.returnVisit ? (room.returnText ?? room.text) : room.text,
    greeting: game.flags.gateMessage ?? '',
    part: item?.installationText,
    item: item?.accusative,
    code: context.code
  }
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '')
}
