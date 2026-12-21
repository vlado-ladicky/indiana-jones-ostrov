import { visibleItems, type GameState } from './state'
import type { ItemId, ScoreFlag } from './ids'
import type { Outcome, Rule } from './schema'
import { describe, firstMatch, type TextContext } from './conditions'
import { narrator, settings } from './content'

export function placeItems (game: GameState, ...items: ItemId[]) {
  game.itemsAt[game.location] = [...visibleItems(game), ...items]
}

function awardOnce (game: GameState, flag: ScoreFlag) {
  if (game.flags[flag]) return
  game.flags[flag] = true
  game.score += settings.points[flag]
}

export function startAlarm (game: GameState) {
  if (game.flags.alarmActive) return
  game.flags.alarmActive = true
  game.alarmSteps = settings.alarm.steps
}

export function capture (game: GameState, reason: string) {
  game.followUp = ''
  game.silent = false
  game.screen = 'dead'
  game.endModal = true
  game.notice = reason
  game.deferScene = true
  game.message = reason + narrator.captureReport
}

function changeItems (game: GameState, outcome: Outcome, item?: ItemId) {
  if (outcome.reveal && game.hidden[outcome.reveal]) {
    delete game.hidden[outcome.reveal]
    placeItems(game, outcome.reveal)
  }
  if (outcome.place) placeItems(game, ...outcome.place)
  if (outcome.give) game.inventory.push(outcome.give)
  if (outcome.wearingUniform !== undefined) game.wearingUniform = outcome.wearingUniform

  const consumed = outcome.install ? item : outcome.consume
  if (consumed) game.inventory = game.inventory.filter((id) => id !== consumed)
  if (outcome.install && item) game.installedParts++
}

function updateProgress (game: GameState, outcome: Outcome) {
  Object.assign(game.flags, outcome.set)
  if (outcome.award) awardOnce(game, outcome.award)
  if (outcome.startAlarm) startAlarm(game)
  if (outcome.recharge) {
    game.flags.flashlightOn = true
    game.flags.flashlightSteps = settings.flashlight.steps
  }
  if (outcome.clearGreeting) game.flags.gateMessage = null
  if (outcome.greetings) {
    const visits = game.flags.gateCount ?? 0
    game.flags.gateMessage = outcome.greetings[Math.min(visits, outcome.greetings.length - 1)]
    game.flags.gateCount = visits + 1
  }
}

export function applyOutcome (game: GameState, outcome: Outcome, context: TextContext = {}) {
  // Conditional text describes the situation before this choice changes it.
  if (outcome.text) game.message = describe(game, outcome.text, context)
  if (outcome.followUp) game.followUp = outcome.followUp
  if (outcome.silent !== undefined) game.silent = outcome.silent
  if (outcome.deferScene !== undefined) game.deferScene = outcome.deferScene
  if (outcome.moveTo) game.location = outcome.moveTo
  changeItems(game, outcome, context.item)
  updateProgress(game, outcome)

  switch (outcome.ending) {
    case 'capture':
      return capture(game, game.message)
    case 'crash':
      game.screen = 'dead'
      game.message += narrator.deathReport
      return
    case 'dead':
    case 'win':
      game.screen = outcome.ending
  }
}

export function runRules (game: GameState, rules?: Rule[], context?: TextContext) {
  const match = firstMatch(game, rules, context?.direction)
  if (!match) return false
  applyOutcome(game, match, context)
  return true
}
