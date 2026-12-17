import type { GameState } from './state'
import type { ScoreFlag } from './state'
import { ALARM_STEPS, type ItemId } from './world'
export function reveal(s: GameState, itemId: ItemId) {
  if (!s.hidden[itemId]) return
  delete s.hidden[itemId]
  ;(s.itemsAt[s.loc] ??= []).push(itemId)
}
export function addScore(s: GameState, flag: ScoreFlag, points: number) {
  if (!s.flags[flag]) {
    s.flags[flag] = true
    s.score += points
  }
}
export function startAlarm(s: GameState) {
  if (!s.flags.alarm) {
    s.flags.alarm = true
    s.alarmSteps = ALARM_STEPS
  }
}
export function die(s: GameState, msg: string) {
  s.screen = 'dead'
  s.message =
    msg +
    ' V Stredozemnom mori sa našli len trosky a klobúk, ktorý odmietol vysvetliť, čo sa stalo. Zaslúžená dovolenka sa ruší.'
  return s
}
export function capture(s: GameState, msg: string) {
  s.followup = ''
  s.silent = false
  s.screen = 'dead'
  s.endModal = true
  s.notice = msg
  s.deferScene = true
  s.message =
    msg +
    ' Oficiálne sa to nestalo: ostrov neexistuje, špión neexistuje a táto správa vlastne tiež nie.'
  return s
}
export function revealValve(s: GameState) {
  if (s.flags.ventilVzaty || (s.itemsAt.vyklenok || []).includes('diamant2')) return false
  ;(s.itemsAt.vyklenok ??= []).push('diamant2')
  s.flags.ventilVideny = true
  return true
}
