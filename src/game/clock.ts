import { itemIsNearby, type GameState } from './state'
import { settings } from './content'
import { capture, startAlarm } from './effects'

type Warning = { at: number, text: string }

// Item transfers show only the warning. Other actions show the full message.
function warn (game: GameState, text: string) {
  game.message = game.message ? game.message + ' ' + text : text
  game.notice = game.notice ? game.notice + ' ' + text : text
  game.silent = false
}

function checkWarnings (game: GameState, before: number, after: number, warnings: Warning[]) {
  // Half steps can cross a threshold without landing exactly on it.
  const warning = warnings.find(({ at }) =>
    before < after ? before < at && after >= at : before > at && after <= at
  )
  if (warning) warn(game, warning.text)
}

export function tick (previous: GameState, game: GameState, cost: number) {
  // A timer never loses time on the turn that starts it.
  if (previous.flags.flashlightOn && game.flags.flashlightOn) {
    drainFlashlight(game, previous.flags.flashlightSteps ?? settings.flashlight.steps, cost)
  }
  if (previous.flags.alarmActive) advanceGuards(game, previous.alarmSteps, cost)
  else if (!game.flags.alarmActive) checkPatrol(game, previous.steps)
}

function drainFlashlight (game: GameState, before: number, cost: number) {
  const remaining = Math.max(0, before - cost)
  game.flags.flashlightSteps = remaining
  if (remaining === 0) {
    game.flags.flashlightOn = false
    game.flags.flashlightDepleted = true
  }
  if (!itemIsNearby(game, settings.flashlight.item)) return
  if (remaining === 0) warn(game, settings.flashlight.text)
  else checkWarnings(game, before, remaining, settings.flashlight.warnings)
}

function advanceGuards (game: GameState, before: number, cost: number) {
  game.alarmSteps = (before || settings.alarm.steps) - cost
  if (game.alarmSteps <= 0) capture(game, settings.alarm.text)
  else checkWarnings(game, before, game.alarmSteps, settings.alarm.warnings)
}

function checkPatrol (game: GameState, before: number) {
  if (game.steps >= settings.patrol.steps) {
    startAlarm(game)
    warn(game, settings.patrol.text)
    return
  }
  checkWarnings(game, before, game.steps, settings.patrol.warnings)
}
