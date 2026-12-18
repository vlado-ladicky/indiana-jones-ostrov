import type { GameState } from './state'
import { LOCATIONS, type Direction } from './world'
import { invalidGo } from './story'
import { flashlightLightsHere } from './state'
import { capture, die, revealValve, addScore } from './effects'
export function move(s: GameState, action: { type: 'go'; dir: Direction }): GameState {
  if (
    (s.loc === 'pristatie' || s.loc === 'pust') &&
    s.inventory.includes('padak') &&
    s.flags.padakPouzity
  ) {
    s.message =
      '„Nikam. Ťaháš za sebou použitý padák ako svadobný závoj a ten sa zachytáva o všetko. Polož ho tu na pláži, ďalej ho nepotrebuješ. Ja počkám.“'
    return s
  }

  if (s.loc === 'oaza' && action.dir === 'dolu') {
    if (!s.flags.vchod)
      s.message = 'Pod palmou tu zatiaľ žiadny vchod nevidno. Možno by pomohlo kopať.'
    else {
      s.loc = 'vchod'
      s.message = 'Zostupuješ núdzovým vchodom do bunkrov.'
      s.silent = true
    }
    return s
  }
  if (s.loc === 'oltar' && action.dir === 'dolu') {
    if (s.altar < 5) s.message = 'Prototyp je zatiaľ len konzerva. Ešte nie je kompletný.'
    else {
      s.loc = 'hrobka'
      s.message = s.flags.started
        ? 'Turbína už beží. Teraz sa ponoriť.'
        : 'Nastupuješ do prototypu. Walterova turbína čaká na štart.'
      s.silent = true
    }
    return s
  }
  if (s.loc === 'vzduch') {
    if (s.inventory.includes('padak')) {
      s.message =
        '„Kam chceš ísť? Padáš. Jediný smer, ktorý ťa zachráni, je otvorený padák. Použi ho, kým je ešte čas.“'
      return s
    }
    return die(
      s,
      'Založil si nový športový odbor: skok do hĺbky bez padáka. Rekord je tvoj, aj keď len nakrátko.',
    )
  }
  if (s.loc === 'prazdna' && action.dir === 'vychod' && !s.flags.seal) {
    s.message = 'Kamenné dvere držia tri pečate. Písmo na nich poznáš.'
    return s
  }
  const dest = LOCATIONS[s.loc].exits[action.dir]
  if (!dest) {
    s.message = invalidGo(s, action.dir)
    return s
  }
  s.loc = dest
  if (dest === 'plot' && !s.worn) {
    s.flags.gateMessage = null
    return capture(s, 'Vojak nečaká na vysvetlenie. Zajmú ťa skôr, než stihneš povedať svoje meno.')
  }
  if (dest === 'plot') {
    addScore(s, 'scoreBase', 5)
    const gateMessages = [
      'Vojak zasalutuje a otvorí bránu. Dôstojník je dôstojník, aj keď má pod čiapkou archeológa.',
      'Vojak zasalutuje o niečo pomalšie. Buď je unavený, alebo ťa začína spoznávať. Brána sa otvára.',
      '„Herr Offizier!“ Vojak salutuje a brána sa otvára. Tentoraz sa na teba pozrie o sekundu dlhšie.',
      'Vojak zasalutuje zo zvyku. Brána sa otvára skôr, než stihne premýšľať, koľkokrát si už prešiel.',
    ]
    s.flags.gateCount = (s.flags.gateCount || 0) + 1
    s.flags.gateMessage = gateMessages[Math.min(s.flags.gateCount - 1, gateMessages.length - 1)]
    s.silent = true
  }
  if (
    dest === 'vyklenok' &&
    !s.flags.ventilVzaty &&
    !(s.itemsAt.vyklenok || []).includes('diamant2')
  ) {
    if (flashlightLightsHere(s) && revealValve(s))
      s.message =
        'Lúč baterky zachytí tlakový ventil medzi pavučinami. „Vedel som, že tu niečo je.“'
    else if (s.flags.baterkaDead)
      s.message = '„Škoda, že mám vybitú baterku. V tejto tme by sa zišla presne teraz.“'
    else if (s.inventory.includes('baterka'))
      s.message = '„Niekde tu predsa musí byť niečo užitočné. Len keby tu tak bolo viac svetla...“'
    else
      s.message = 'Tma je tu taká hustá, že by sa dala krájať. Niečo tu možno je, len to nevidíš.'
  }
  return s
}
