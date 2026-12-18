import type { GameState } from './state'
import { arrangePickup } from './radio'
import type { Action } from './world'

export const puzzles = {
  stone: {
    title: 'Tri pečate prístavu',
    clue: 'Pod vápnom spoznávaš písmo, ktorému si venoval dizertáciu. Číta sa sprava doľava. Zľava vidíš loď, vlnu a oko. V akom poradí zatlačíš pečate?',
    options: ['Loď · vlna · oko', 'Oko · vlna · loď', 'Vlna · oko · loď'],
    correct: 1,
    failure: 'Za stenou niečo cvaklo. Oko na pravom okraji je vyhladené tisíckami palcov.',
  },
  pressure: {
    title: 'Západka na rotore',
    clue: 'Na viečku je vyrazené 4. Ručička stojí na 7. Modré koliesko uberie dva dieliky, červené pridá jeden. Po troch otočeniach západka skúsi otvoriť kryt.',
    options: ['Červené · modré · červené', 'Tri modré', 'Modré · červené · modré'],
    correct: 2,
    failure: 'Ručička minula štvorku a pružina ju vrátila na sedmičku. Kryt zostal zatvorený.',
  },
  signal: {
    title: 'Overenie spojenia',
    clue: 'Z prijímača znejú dva krátke tóny a jeden dlhý. Spomenieš si na dohodnutý postup pre overenie totožnosti. Zachovaj poradie, obráť dĺžku každého tónu.',
    options: ['Dlhý · dlhý · krátky', 'Dlhý · krátky · krátky', 'Krátky · krátky · dlhý'],
    correct: 0,
    failure: '„Neoverená stanica. Opakujte výzvu.“ Znova krátko, krátko, dlho.',
  },
} as const
export type Puzzle = keyof typeof puzzles
export function available(s: GameState, id: Puzzle) {
  switch (id) {
    case 'stone':
      return s.loc === 'prazdna' && !s.flags.seal
    case 'pressure':
      return (
        s.loc === 'koniec' &&
        s.inventory.includes('hasak') &&
        !s.flags.rotorUvolneny &&
        !s.flags.rotorVzaty
      )
    case 'signal':
      return (
        !!s.flags.mapRead &&
        !s.flags.radio &&
        s.inventory.includes('radio') &&
        s.inventory.includes('bateria')
      )
  }
}
export function answer(s: GameState, a: Extract<Action, { type: 'answer' }>) {
  if (!available(s, a.puzzle)) return s
  const puzzle = puzzles[a.puzzle]
  if (a.choice !== puzzle.correct) {
    s.message = puzzle.failure
    return s
  }
  switch (a.puzzle) {
    case 'stone':
      s.flags.seal = true
      s.message =
        'Kamenné dvere sa odsunú. Na ich vnútornej strane je vytesaný plán plavebného kanála. Obkreslíš ho. Pri ústí čítaš meno Vespera. Práve po tomto priechode pod útesmi Nemci pátrali.'
      s.followup =
        'Z medzery medzi kameňmi vytiahneš obecnú matriku. Stoosem mien. Na predsádke je odkaz. „Ráno ide posledný transport. Odnes knihu na pevninu. Kým sú mená tu, môžu tvrdiť, že sme tu nikdy nežili. Lea.“ Zasunieš ju pod košeľu.'
      break
    case 'pressure':
      s.flags.rotorUvolneny = true
      s.message =
        'Na štvorke západka odskočí. Hasákom uvoľníš dve skrutky. Za rotorom objavíš zavarený servisný prielez. Na ňom kriedou: „Zváračovi. Keď skončíte, vráťte mi, prosím, rebrík. L.“ Pod tým: „Ako?“'
      break
    case 'signal':
      arrangePickup(s)
  }
  return s
}
