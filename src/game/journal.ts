import type { GameState } from './state'
import { ITEMS, LOCATIONS } from './world'

export function journal(s: GameState) {
  const f = s.flags
  const notes: string[] = []
  if (!f.padakPouzity) notes.push('Posledná spomienka pred únosom — príliš sladký nápoj.')
  if (f.truhla)
    notes.push('Rozkaz veliteľa: prečítať nápis na východných dverách. Preto ma uniesli.')
  if (f.mapRead) notes.push('Vespera. Pod palmou je núdzový vchod. V skalách je dok s ponorkou.')
  if (f.radio)
    notes.push(
      'Delfín potvrdil stretnutie. O šiestej pri bielej bóji južne od útesu. Dva záblesky.',
    )
  else if (f.contact || f.mapRead)
    notes.push(
      f.mapRead
        ? 'Vyzdvihnutie zatiaľ nepotvrdené. Potrebujem rádio s autobatériou.'
        : 'Delfín počúva. Pred ďalším volaním potrebujem mapu.',
    )
  if (f.kombinacia && !f.skrinka) notes.push('Šifra: dva západy slnka, Polárka, svitanie.')
  if (f.seal) notes.push('Matrika je v bezpečí pod košeľou. Na pevnine musím nájsť Leu.')
  if (f.routeRead) notes.push('Cez paru od kostry: 1V 2J 1Z 1S. Späť: 1J 1V 2S 1Z.')
  if (s.visited.includes('oltar'))
    notes.push(
      'Lein nákres • namontované diely ' + s.altar + '/5. Posledný spoj je napojený na poplach.',
    )
  const left: string[] = []
  for (const room of s.visited) {
    for (const id of s.itemsAt[room] ?? []) {
      if (id === 'padak' || room === 'lietadlo' || room === 'kabina' || room === 'vzduch') continue
      left.push(ITEMS[id] + ' — ' + LOCATIONS[room].name)
    }
  }
  if (left.length) notes.push('Videné predmety\n' + left.join('\n'))
  return notes.join('\n\n') || 'Na ostrove sú stopy po ľuďoch. Na leteckej mape je tu iba more.'
}
