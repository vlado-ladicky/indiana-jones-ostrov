import {
  CODE_OPTIONS,
  DIRS,
  OBJECTS,
  examineTargets,
  itemAccLabel,
  objectsHere,
  visibleItems,
  type GameState,
  type Action,
} from '../game'

export type Command = 'go' | 'take' | 'drop' | 'examine' | 'use'
import { puzzles, type Puzzle } from '../game/puzzles'
export function challenge(id: Puzzle): Modal {
  const p = puzzles[id]
  return {
    kind: 'menu',
    title: p.title,
    clue: p.clue,
    options: p.options.map((label, choice) => ({
      label,
      action: { type: 'answer', puzzle: id, choice },
    })),
  }
}
export type Option = { label: string; action: Action }
export type Modal =
  | { kind: 'menu'; title: string; options: Option[]; clue?: string }
  | { kind: 'message'; text: string; followup?: string; alert?: boolean }
export function message(text: string, followup?: string, alert = false): Modal {
  return { kind: 'message', text, followup, alert }
}
function menu(title: string, options: Option[], empty?: string): Modal {
  if (!options.length && empty) return message(empty)
  return { kind: 'menu', title, options }
}
export function codeMenu(): Modal {
  return {
    kind: 'menu',
    title: 'Kombinácia',
    clue: 'Na rozkaze sú dva západy slnka, potom polárka a napokon svitanie. Kniha uvádza svetové strany. Počet rovnakých znakov píš pred písmeno.',
    options: CODE_OPTIONS.map((id) => ({ label: id, action: { type: 'code', id } })),
  }
}
export function needsCode(s: GameState, a: Action) {
  return (
    s.loc === 'chodba' &&
    s.flags.kombinacia &&
    !s.flags.skrinka &&
    ((a.type === 'examine' && a.id === 'skrinka') ||
      (a.type === 'use' && a.id === 'slovnik' && s.inventory.includes('slovnik')))
  )
}
export function buildMenu(s: GameState, kind: Command): Modal {
  const objects = objectsHere(s)
  const floor = visibleItems(s).map((id) => ({ id, label: itemAccLabel(s, id) }))
  const bag = s.inventory.map((id) => ({ id, label: itemAccLabel(s, id) }))
  switch (kind) {
    case 'go':
      return menu(
        'Choď',
        DIRS.map(([dir, label]) => ({ label, action: { type: kind, dir } })),
      )
    case 'take':
      return menu(
        'Vezmi',
        [...floor, ...objects.filter(({ id }) => 'takeMenu' in OBJECTS[id])].map(
          ({ id, label }) => ({ label, action: { type: kind, id } }),
        ),
        '„Tu nie je nič na vzatie. Som sklamaný, že ti to musím hovoriť.“',
      )
    case 'drop':
      return menu(
        'Polož',
        bag.map(({ id, label }) => ({ label, action: { type: kind, id } })),
        '„Nenesieš nič, čo by sa dalo položiť. Ani bič. To je u teba nezvyčajné a trochu ma to desí.“',
      )
    case 'examine':
      return menu(
        'Preskúmaj',
        examineTargets(s).map(({ id, label }) => ({ label, action: { type: kind, id } })),
        '„Tu nie je nič na preskúmanie. Ani pavučina s ambíciami. Hľadal som.“',
      )
    case 'use': {
      const options: Option[] = [...objects, ...floor, ...bag].map(({ id, label }) => ({
        label,
        action: { type: kind, id },
      }))

      if (s.loc === 'hrobka')
        options.unshift(
          s.flags.started
            ? { label: 'Ponoriť sa', action: { type: 'dive' } }
            : { label: 'Štart', action: { type: 'start' } },
        )
      return menu(
        'Použi',
        options,
        '„Nenesieš a nevidíš nič použiteľné. Ruky máš, ale tie ti do menu nedám.“',
      )
    }
  }
}
