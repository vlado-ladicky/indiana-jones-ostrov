import { visibleItems, type GameState } from './state'
import { ITEMS, OBJECTS, LOCATIONS, narrator, settings, assembly } from './content'
import { directionId, objectId, type ItemId } from './ids'
import { describe, firstMatch, matches } from './conditions'
import { exitFor } from './move'

export function locationText (game: GameState) {
  const room = LOCATIONS[game.location]
  const description = firstMatch(game, room.descriptions)
  if (description) return describe(game, description.text)
  return game.returnVisit ? (room.returnText ?? room.text) : room.text
}

export function sceneDetails (game: GameState) {
  const room = LOCATIONS[game.location]
  return {
    name: room.name,
    image: room.image,
    alarm: !!game.flags.alarmActive && !room.outdoors,
    warmLight: !!room.warmLightWhen && matches(game, room.warmLightWhen),
    instantUpdates: !!room.limitedActions
  }
}

export function objectsHere (game: GameState) {
  return objectId.options
    .filter((id) => OBJECTS[id].location === game.location)
    .map((id) => ({ id, label: OBJECTS[id].accusative }))
}

export function itemLabel (game: GameState, id: ItemId) {
  const item = ITEMS[id]
  const status = firstMatch(game, item.status)
  return item.accusative + (status ? describe(game, status.text) : '')
}

export function labeledItems (game: GameState, items: ItemId[]) {
  return items.map((id) => ({ id, label: itemLabel(game, id) }))
}

export function examineTargets (game: GameState) {
  const items = labeledItems(game, [...game.inventory, ...visibleItems(game)])
  return [...objectsHere(game), ...items]
}

export function specialCommands (game: GameState) {
  const commands = ['start', 'dive'] as const
  return commands
    .filter((type) => matches(game, assembly[type].showWhen))
    .map((type) => ({ label: assembly[type].label, action: { type } }))
}

export function visibleExits (game: GameState) {
  if (LOCATIONS[game.location].hideExits) return []
  const exits = []
  for (const direction of directionId.options) {
    const exit = exitFor(game, direction)
    if (!exit?.visible) continue
    const name = LOCATIONS[exit.to].exitName
    if (name) {
      exits.push({ id: direction, label: name + ' ' + settings.directions[direction].phrase })
    }
  }
  return exits
}

export function visibleParts (game: GameState) {
  const items = labeledItems(game, visibleItems(game))
  if (LOCATIONS[game.location].alwaysShowEmptyText) {
    return [...items, { id: 'surroundings', label: emptyVisibleText(game) }]
  }
  const objects = objectsHere(game).filter(({ id }) => {
    const condition = OBJECTS[id].hideWhen
    return !condition || !matches(game, condition)
  })
  return [...items, ...objects, ...visibleExits(game)]
}

export function visibleList (game: GameState) {
  return visibleParts(game).map((part) => part.label)
}

export function emptyVisibleText (game: GameState) {
  return LOCATIONS[game.location].emptyText ?? narrator.emptyScene
}
