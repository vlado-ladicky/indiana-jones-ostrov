import type { GameState } from './state'
import { STEP_LIMIT, ALARM_STEPS, FLASHLIGHT_STEPS } from './world'
import { capture, startAlarm } from './effects'
function appendMsg(s: GameState, text: string) {
  s.message = s.message ? s.message + ' ' + text : text
  s.notice = s.notice ? s.notice + ' ' + text : text
  s.silent = false
}

// Count only timers already running at the start of this turn.
export function tick(prev: GameState, s: GameState, weight: number) {
  const wasAlarm = !!prev.flags?.alarm
  const wasFlashlightOn = !!prev.flags?.baterkaOn
  if (wasFlashlightOn && s.flags.baterkaOn) {
    s.flags.baterkaSteps = (s.flags.baterkaSteps ?? FLASHLIGHT_STEPS) - weight
    const baterkaNearby =
      s.inventory.includes('baterka') || (s.itemsAt[s.loc] || []).includes('baterka')
    if (s.flags.baterkaSteps <= 0) {
      s.flags.baterkaOn = false
      s.flags.baterkaDead = true
      s.flags.baterkaSteps = 0
      if (baterkaNearby) appendMsg(s, 'Baterka zhasne. Vypínač cvakne naprázdno.')
    } else if (s.flags.baterkaSteps <= 3 && (prev.flags.baterkaSteps ?? FLASHLIGHT_STEPS) > 3) {
      if (baterkaNearby) appendMsg(s, 'Svetlo baterky citeľne slabne.')
    } else if (s.flags.baterkaSteps <= 1 && (prev.flags.baterkaSteps ?? FLASHLIGHT_STEPS) > 1) {
      if (baterkaNearby) appendMsg(s, 'Baterka už len bliká.')
    }
  }

  if (wasAlarm) {
    s.alarmSteps = (prev.alarmSteps || ALARM_STEPS) - weight
    if (s.alarmSteps <= 0) {
      return capture(
        s,
        'Poplach neutícha. Kroky stráží sú už za dverami a uniforma tentoraz nepomôže. Zajmú ťa skôr, než stihneš zmiznúť pod hladinou.',
      )
    }
    if (s.alarmSteps <= 3 && prev.alarmSteps > 3) appendMsg(s, 'Kroky stráží sa blížia.')
    else if (s.alarmSteps <= 2 && prev.alarmSteps > 2)
      appendMsg(s, 'Kroky stráží sú už za dverami.')
    else if (s.alarmSteps <= 1 && prev.alarmSteps > 1)
      appendMsg(s, 'Stráže už vchádzajú. Teraz alebo nikdy.')
  } else if (!s.flags.alarm && s.steps >= STEP_LIMIT) {
    startAlarm(s)
    appendMsg(
      s,
      'Vtom sa základňou rozhučí poplach. Obchôdzka našla stopy po archeológovi a stráže sa rozbehnú. Ak chceš ujsť, teraz.',
    )
  } else if (!s.flags.alarm) {
    if (prev.steps < 93 && s.steps >= 93)
      appendMsg(s, 'Z diaľky počuť striedanie stráží. Základňa nebude spať večne.')
    else if (prev.steps < 106 && s.steps >= 106)
      appendMsg(
        s,
        'Kroky obchôdzky sú bližšie než pred chvíľou. Blúdenie bez plánu sa začína predražovať.',
      )
    else if (prev.steps < 116 && s.steps >= 116)
      appendMsg(
        s,
        'Niekde nad tebou sa otvárajú dvere a hlasy znejú podozrivo. Poplach visí vo vzduchu.',
      )
  }
  return s
}
