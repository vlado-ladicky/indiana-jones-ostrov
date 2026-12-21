import type { Action } from './actions'
import type { GameState } from './state'
import { LOCATIONS, settings, assembly } from './content'
import { tick } from './clock'
import { runRules, applyOutcome } from './effects'
import { move } from './move'
import { take, drop, examine, useTarget } from './inventory'
import { answerPuzzle, enterCode } from './puzzles'

export function act (previous: GameState, action: Action): GameState {
  if (previous.screen !== 'game') return previous

  // All handlers work on the same private draft. The UI may keep displaying the
  // previous state until the player acknowledges a discovery.
  const game = beginTurn(previous)
  applyAction(game, action)
  const moved = game.location !== previous.location
  if (moved) recordVisit(game)

  const cost = turnCost(action, moved)
  game.steps += cost
  if (game.screen === 'game') tick(previous, game, cost)
  return game
}

function beginTurn (previous: GameState): GameState {
  const game = structuredClone(previous)
  game.message = ''
  delete game.notice
  game.followUp = ''
  game.silent = false
  game.deferScene = false
  game.endModal = false
  return game
}

function applyAction (game: GameState, action: Action) {
  const room = LOCATIONS[game.location]
  if (room.limitedActions) {
    game.planeActions++
    // A designated escape can still succeed on the last allowed turn.
    const escaping = action.type === 'go' && room.exits[action.direction]?.escape
    if (game.planeActions >= settings.actionLimit.turns && !escaping) {
      return applyOutcome(game, { text: settings.actionLimit.text, ending: 'crash' })
    }
  }

  switch (action.type) {
    case 'go':
      return move(game, action.direction)
    case 'take':
      return take(game, action.id)
    case 'drop':
      return drop(game, action.id)
    case 'examine':
      return examine(game, action.id)
    case 'use':
      return useTarget(game, action.id)
    case 'code':
      return enterCode(game, action.id)
    case 'answer':
      return answerPuzzle(game, action.puzzle, action.choice)
    case 'noop':
      return
    case 'start':
    case 'dive':
      runRules(game, assembly[action.type].rules)
  }
}

function recordVisit (game: GameState) {
  game.returnVisit = game.visited.includes(game.location)
  if (!game.returnVisit) game.visited.push(game.location)
}

function turnCost (action: Action, moved: boolean) {
  const cost = settings.turnCost
  if (action.type === 'take' || action.type === 'drop') return cost.transfer
  if (action.type === 'go' && !moved) return cost.blockedMove
  return cost.regular
}
