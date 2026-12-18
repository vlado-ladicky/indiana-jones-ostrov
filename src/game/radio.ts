import type { GameState } from './state'
import { addScore } from './effects'
export function arrangePickup(s: GameState) {
  s.flags.radio = true
  addScore(s, 'scoreRadio', 10)
  s.message =
    (s.flags.contact
      ? '„Profesor! Ešte stále ste tam?“ „Zatiaľ mi nič iné nešlo.“ '
      : '„Tu hliadka Delfín. Počúvam.“ ') +
    'Nadiktuješ zapísané súradnice južného útesu. „Prídem v ponorke. Dúfam.“ „Potvrdené. O šiestej pri bielej bóji. Dvakrát zablikáme.“'
}
export function callPatrol(s: GameState) {
  if (s.flags.radio) {
    s.message = 'Delfín čaká o šiestej pri bielej bóji južne od útesu.'
    return
  }
  if (!s.inventory.includes('bateria')) {
    s.message = 'Rádiostanica bez batérie mlčí. Na svorkách zostali stopy po autobatérii.'
    return
  }
  if (s.flags.mapRead) {
    s.message = 'Hliadka žiada overenie spojenia.'
    return
  }
  s.message = s.flags.contact
    ? '„Delfín počúva. Kým nepoznáte polohu, nevysielajte dlho. Zamerajú vás.“'
    : '„Tu profesor Jones.“ Chvíľu počuť len šum. „Našli vás?“ „Bohužiaľ áno.“ Hliadka Delfín vie, že žiješ. Zostanú na príjme. Až zistíš polohu a spôsob úniku, ozvi sa znova. Potrebuješ mapu.'
  s.flags.contact = true
}
