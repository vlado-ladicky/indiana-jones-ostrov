import {
  directionId,
  settings,
  specialCommands,
  puzzles,
  type Puzzle,
  OBJECTS,
  examineTargets,
  labeledItems,
  objectsHere,
  visibleItems,
  type GameState,
  type Action
} from '../game'
import { commands, emptyMenu } from '../content/interface.json'

export type Command = 'go' | 'take' | 'drop' | 'examine' | 'use'

type Option = { label: string, action: Action }
export type Modal =
  | { kind: 'menu', title: string, options: Option[], clue?: string }
  | { kind: 'message', text: string, followUp?: string, alert?: boolean }

export function modalKey (modal: Modal) {
  return modal.kind === 'menu' ? modal.title : modal.text
}

export function puzzleMenu (id: Puzzle): Modal {
  const puzzle = puzzles[id]
  return {
    kind: 'menu',
    title: puzzle.title,
    clue: puzzle.clue,
    options: puzzle.options.map((label, choice) => ({
      label,
      action: id === 'code' ? { type: 'code', id: label } : { type: 'answer', puzzle: id, choice }
    }))
  }
}

export function message (text: string, followUp?: string, alert = false): Modal {
  return { kind: 'message', text, followUp, alert }
}

function menu (title: string, options: Option[], empty?: string): Modal {
  if (!options.length && empty) return message(empty)
  return { kind: 'menu', title, options }
}

export function buildMenu (game: GameState, kind: Command): Modal {
  const objects = objectsHere(game)
  const floor = labeledItems(game, visibleItems(game))
  const inventory = labeledItems(game, game.inventory)
  switch (kind) {
    case 'go':
      return menu(
        commands.go,
        directionId.options.map((direction) => ({
          label: settings.directions[direction].label,
          action: { type: kind, direction }
        }))
      )
    case 'take':
      return menu(
        commands.take,
        [...floor, ...objects.filter(({ id }) => OBJECTS[id].takeMenu)].map(({ id, label }) => ({
          label,
          action: { type: kind, id }
        })),
        emptyMenu.take
      )
    case 'drop':
      return menu(
        commands.drop,
        inventory.map(({ id, label }) => ({ label, action: { type: kind, id } })),
        emptyMenu.drop
      )
    case 'examine':
      return menu(
        commands.examine,
        examineTargets(game).map(({ id, label }) => ({ label, action: { type: kind, id } })),
        emptyMenu.examine
      )
    case 'use': {
      const options: Option[] = [...objects, ...floor, ...inventory].map(({ id, label }) => ({
        label,
        action: { type: kind, id }
      }))

      options.unshift(...specialCommands(game))
      return menu(commands.use, options, emptyMenu.use)
    }
  }
}
