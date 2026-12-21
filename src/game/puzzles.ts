import type { GameState } from './state'
import type { Action } from './actions'
import { puzzleId, type Puzzle } from './ids'
import { puzzles } from './content'
import { matches, describe } from './conditions'
import { applyOutcome } from './effects'

// Displaying a choice is free. Only submitting the answer consumes a turn.
export function challengeFor (game: GameState, action: Action) {
  return puzzleId.options.find((id) => {
    const puzzle = puzzles[id]
    if (!matches(game, puzzle.when)) return false
    return puzzle.triggers.some((trigger) => {
      if (!matches(game, trigger.when)) return false
      if (trigger.type === 'go') {
        return action.type === 'go' && action.direction === trigger.direction
      }
      return action.type === trigger.type && action.id === trigger.id
    })
  })
}

export function answerPuzzle (game: GameState, id: Puzzle, choice: number, code?: string) {
  const puzzle = puzzles[id]
  if (!matches(game, puzzle.when)) {
    game.message = puzzle.unavailable ?? ''
    return
  }
  if (choice !== puzzle.correct) {
    game.message = describe(game, puzzle.failure, { code: code ?? puzzle.options[choice] })
    return
  }
  applyOutcome(game, puzzle.success)
}

export function enterCode (game: GameState, code: string) {
  answerPuzzle(game, 'code', puzzles.code.options.indexOf(code), code)
}
