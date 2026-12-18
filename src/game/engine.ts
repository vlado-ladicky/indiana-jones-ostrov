import { answer } from './puzzles'
import { tick } from './clock'
import type { GameState } from './state'
import { type Action } from './world'
import { addScore, die, startAlarm } from './effects'
import { move } from './move'
import { inventory } from './inventory'
import { examine } from './examine'
import { useTarget } from './use'

// One private draft per turn. Handlers never receive the caller's state.
function applyAction(prev: GameState, action: Action) {
  const s = structuredClone(prev)
  s.message = ''
  delete s.notice
  s.followup = ''
  s.silent = false
  s.deferScene = false
  s.endModal = false
  const inPlane = s.loc === 'lietadlo' || s.loc === 'kabina'
  if (inPlane) s.planeActions++
  const failPlane =
    inPlane &&
    s.planeActions >= 8 &&
    !(s.loc === 'lietadlo' && action.type === 'go' && action.dir === 'vychod')
  if (failPlane) return die(s, 'Lietadlo to vzdalo skôr než ty a more si vzalo oboch.')
  if (action.type === 'noop') return s

  switch (action.type) {
    case 'answer':
      return answer(s, action)
    case 'go':
      return move(s, action)
    case 'use':
      return useTarget(s, action)
    case 'examine':
      return examine(s, action)
    case 'take':
      return inventory(s, { type: 'take', id: action.id })
    case 'drop':
      return inventory(s, action)
  }
  if (action.type === 'code') {
    if (s.loc !== 'chodba' || !s.flags.kombinacia || s.flags.skrinka) {
      s.message = 'Tu žiadna kombinácia nepomôže.'
      return s
    }
    if (action.id === '2Z1S1V') {
      s.flags.skrinka = true
      ;(s.itemsAt.chodba ??= []).push('diamant1')
      s.message = 'Zámok cvakne na 2Z1S1V a skrinka sa otvorí. Vnútri je katalyzátorová vložka.'
    } else
      s.message = `Zámok na ${action.id} len urazene cvakne. Táto kombinácia to nie je – a čas beží.`
    return s
  }

  if (action.type === 'start') {
    if (s.loc !== 'hrobka' || s.altar < 5) {
      s.message = 'Tu nie je čo štartovať.'
      return s
    }
    if (s.flags.started) {
      s.message = 'Turbína už beží. Teraz sa ponoriť.'
      return s
    }
    s.flags.started = true
    startAlarm(s)
    s.message =
      'Stlačíš štart. Walterova turbína naskočí, prototyp sa zachveje a nad tebou poplach zosilnie.' +
      (s.flags.radio
        ? ' Spojenci vedia, kde ťa čakať.'
        : s.inventory.includes('radio')
          ? ' Niečo ti chýba: nemáš dohodnuté vyzdvihnutie. Pred ponorom ešte môžeš zavolať z rádia.'
          : ' Si bez vysielačky a nemáš dohodnuté vyzdvihnutie. Ponor bez spojenia znamená cestu naslepo.')
    return s
  }

  if (action.type === 'dive') {
    if (s.loc !== 'hrobka' || !s.flags.started) {
      s.message = 'Najprv treba prototyp naštartovať.'
      return s
    }
    if (s.flags.radio) {
      addScore(s, 'scoreWin', 10)
      s.screen = 'win'
      s.message =
        'Pri bielej bóji dvakrát bliklo svetlo. ' +
        (s.flags.seal
          ? 'Z ponorky vystúpil profesor v mokrej uniforme. Pod košeľou mal jediný suchý predmet. Matrika dokazuje, že na údajne neobývanom ostrove žilo stoosem ľudí. Úrad musel vrátiť Vesperu na mapy. Keď sme v utečeneckom tábore našli inžinierku Leu, mala jedinú otázku. „Kto vám dovolil poskladať mi tú ponorku?“'
          : 'Posádka prevzala prototyp aj jeho nečakaného kapitána. Kam ostrov zmizol z máp, zostáva záhadou.')
    } else {
      s.screen = 'dead'
      s.message = s.flags.contact
        ? 'Hliadka Delfín čakala na druhé volanie. Vedeli, že profesor žije. Kde ho hľadať, sa už nikdy nedozvedeli. V lodnom denníku zostala pri jeho mene prázdna kolónka.'
        : s.inventory.includes('radio')
          ? 'Rybári vytiahli v sieti rádiostanicu. Bola naladená presne na frekvenciu hliadky. Technik ju vysušil, zapojil a po prvý raz sa z nej ozval Delfín.'
          : 'Palivo vystačilo presne po južný útes. Rybár tam o týždeň našiel prázdnu ponorku. V lodnom denníku bol jediný zápis. „Bója č. 14. Zatiaľ jediná, ktorá sa mi tu predstavila.“'
    }
    return s
  }
  return s
}
export function act(prev: GameState, action: Action): GameState {
  if (prev.screen !== 'game') return prev
  const s = applyAction(prev, action)

  if (s.loc !== prev.loc) {
    s.returnVisit = s.visited.includes(s.loc)
    if (!s.returnVisit) s.visited.push(s.loc)
  }
  const weight =
    action.type === 'take' || action.type === 'drop'
      ? 0.5
      : action.type === 'go'
        ? s.loc !== prev.loc
          ? 1
          : 0.5
        : 1
  s.steps = prev.steps + weight
  if (s.screen !== 'game') return s

  return tick(prev, s, weight)
}
