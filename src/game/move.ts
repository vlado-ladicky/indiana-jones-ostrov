import type { GameState } from './state'
import type { Direction } from './ids'
import { LOCATIONS, narrator } from './content'
import { describe, firstMatch, matches } from './conditions'
import { runRules } from './effects'

export function exitFor (game: GameState, direction: Direction) {
  const exit = LOCATIONS[game.location].exits[direction]
  if (!exit) return
  const unlocked = matches(game, exit.when, direction)
  return { ...exit, unlocked, visible: unlocked || !exit.hideWhenLocked }
}

function blockedMoveText (game: GameState, direction: Direction) {
  const reply = firstMatch(game, narrator.blockedMoves, direction)
  if (reply) return describe(game, reply.text, { direction })
  const index = Math.floor(game.steps) % narrator.deadEnds.length
  return narrator.deadEnds[index] ?? narrator.deadEnds[0]!
}

export function move (game: GameState, direction: Direction) {
  const room = LOCATIONS[game.location]
  if (runRules(game, room.beforeMove, { direction })) return

  const exit = exitFor(game, direction)
  if (!exit?.unlocked) {
    game.message = exit?.lockedText ?? blockedMoveText(game, direction)
    return
  }

  game.location = exit.to
  runRules(game, exit.onPass, { direction })
  runRules(game, LOCATIONS[game.location].onEnter, { direction })
}

export function automaticMove (game: GameState) {
  const move = LOCATIONS[game.location].autoMove
  if (game.screen === 'game' && move && matches(game, move.when)) return move.direction
}
