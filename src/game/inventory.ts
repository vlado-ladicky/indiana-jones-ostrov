import { visibleItems, itemIsNearby, type GameState } from './state'
import { isObject, type ItemId, type ObjectId, type Target } from './ids'
import { ITEMS, OBJECTS, assembly, settings, narrator } from './content'
import { applyOutcome, runRules, placeItems } from './effects'
import { describe } from './conditions'

function interactWithObject (game: GameState, id: ObjectId, action: 'examine' | 'use' | 'take') {
  const object = OBJECTS[id]
  if (object.location !== game.location) {
    game.message = action === 'examine' ? narrator.unseen : narrator.absentObject
    return
  }
  if (action === 'take') game.message = object.take
  else runRules(game, object[action])
}

export function examine (game: GameState, id: Target) {
  if (isObject(id)) return interactWithObject(game, id, 'examine')
  if (!itemIsNearby(game, id)) {
    game.message = narrator.unseen
    return
  }
  runRules(game, ITEMS[id].examine, { item: id })
}

export function useTarget (game: GameState, id: Target) {
  if (isObject(id)) return interactWithObject(game, id, 'use')
  if (!game.inventory.includes(id)) {
    game.message = narrator.cannotUse
    return
  }
  const item = ITEMS[id]
  runRules(game, item.installationText ? assembly.install : item.use, { item: id })
}

export function take (game: GameState, id: Target) {
  if (isObject(id)) return interactWithObject(game, id, 'take')
  if (!visibleItems(game).includes(id)) {
    game.message = narrator.unseen
    return
  }
  if (runRules(game, ITEMS[id].preventTake, { item: id })) return
  if (game.inventory.length >= settings.inventoryCapacity) {
    game.message = narrator.inventoryFull
    return
  }

  game.itemsAt[game.location] = visibleItems(game).filter((item) => item !== id)
  game.inventory.push(id)
  game.message = describe(game, narrator.taken, { item: id })
  game.silent = true
  const effect = ITEMS[id].onTake
  if (effect) applyOutcome(game, effect, { item: id })
}

export function drop (game: GameState, id: ItemId) {
  if (!game.inventory.includes(id)) {
    game.message = narrator.notCarried
    return
  }
  game.inventory = game.inventory.filter((item) => item !== id)
  placeItems(game, id)
  game.message = describe(game, narrator.dropped, { item: id })
  game.silent = true
  const effect = ITEMS[id].onDrop
  if (effect) applyOutcome(game, effect, { item: id })
}
