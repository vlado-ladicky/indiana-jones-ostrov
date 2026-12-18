import type { GameState } from './state'
import { visibleItems } from './state'
import { LOCATIONS, ITEMS, OBJECTS, DIRS, isObject, type ItemId, type LocationId } from './world'
export function objectsHere(s: GameState) {
  return Object.keys(OBJECTS)
    .filter(isObject)
    .filter((id) => OBJECTS[id].loc === s.loc)
    .map((id) => ({ id, label: ACC[OBJECTS[id].name], kind: 'object' as const }))
}
// Akuzatív pre „Vidíš:“, „Máš u seba:“ aj menu Vezmi/Polož/Preskúmaj/Použi –
// vidíš / máš u seba / vezmi / polož / preskúmaj / použi koho/čo, nie kto/čo.
export const ACC = {
  bic: 'bič',
  padak: 'padák',
  uniforma: 'nemeckú uniformu',
  kluc: 'kľúč',
  bateria: 'automobilovú batériu',
  lopata: 'lopatu',
  baterka: 'baterku',
  hasak: 'hasák',
  radio: 'prenosnú rádiostanicu',
  slovnik: 'kódovú knihu',
  mapa: 'mapu',
  diamant1: 'katalyzátorovú vložku',
  diamant2: 'tlakový ventil',
  diamant3: 'rotor turbíny',
  diamant4: 'regulátor peroxidu',
  diamant5: 'zapaľovaciu cievku',
  'Prázdne sedadlá': 'prázdne sedadlá',
  'kokosová palma': 'kokosovú palmu',
  'nemecké auto': 'nemecké auto',
  'ťažká okovaná truhla': 'ťažkú okovanú truhlu',
  'rozpis stráží': 'rozpis stráží',
  'nápis na stene': 'nápis na stene',
  'kombinačná skrinka': 'kombinačnú skrinku',
  'nápis pri kostre': 'nápis pri kostre',
  'vojak na veži': 'vojaka na veži',
  'prototyp ponorky': 'prototyp ponorky',
}
// Jednotný akuzatívny štítok predmetu vrátane stavovej prípony v zhode s rodom:
// nemeckú uniformu (oblečenú), padák (použitý), baterku (vybitú) / (svieti).
export function itemAccLabel(s: GameState, id: ItemId) {
  return (
    (ACC[id] || ITEMS[id].toLowerCase()) +
    (id === 'uniforma' && s.worn
      ? ' (oblečenú)'
      : id === 'padak' && s.flags.padakPouzity
        ? ' (použitý)'
        : id === 'baterka' && s.flags.baterkaOn
          ? ' (svieti)'
          : id === 'baterka' && s.flags.baterkaDead
            ? ' (vybitú)'
            : '')
  )
}
export function examineTargets(s: GameState) {
  const objs = objectsHere(s)
  const its = [...s.inventory, ...visibleItems(s)].map((id) => ({
    id,
    label: itemAccLabel(s, id),
    kind: 'item' as const,
  }))
  return [...objs, ...its]
}
const DIR_PHRASE = {
  sever: 'na Severe',
  juh: 'na Juhu',
  vychod: 'na Východe',
  zapad: 'na Západe',
  nahoru: 'Nahor',
  dolu: 'Nadol',
}
const EXIT_NAME: Partial<Record<LocationId, string>> = {
  kabina: 'pilotnú kabínu',
  lietadlo: 'nákladný priestor',
  vzduch: 'otvorený východ',
  pristatie: 'pláž',
  pust: 'pláž',
  oaza: 'palmový háj',
  plot: 'plot',
  tabor: 'dvor základne',
  sklad: 'sklad',
  velitel: 'veliteľovu kajutu',
  vchod: 'núdzový vchod do bunkrov',
  chodba: 'úzku chodbu',
  oltar: 'hangár s prototypom',
  vyklenok: 'výklenok',
  prazdna: 'prázdnu miestnosť',
  predhmlou: 'širokú chodbu',
  koniec: 'koniec chodby',
  komorka: 'malú komôrku',
  hrobka: 'prototyp ponorky',
}
export function exitLabels(s: GameState) {
  if (s.loc.startsWith('hmla') || s.loc === 'vzduch') return []
  const labels = []
  for (const [dir] of DIRS) {
    let dest = LOCATIONS[s.loc].exits[dir]
    if (s.loc === 'oaza' && dir === 'dolu' && s.flags.vchod) dest = 'vchod'
    if (s.loc === 'oltar' && dir === 'dolu' && s.altar >= 5) dest = 'hrobka'
    if (dest && EXIT_NAME[dest]) labels.push(`${EXIT_NAME[dest]} ${DIR_PHRASE[dir]}`)
  }
  return labels
}
export function visibleParts(s: GameState) {
  const items = visibleItems(s).map((id) => ({ id, label: itemAccLabel(s, id) }))
  const objects = Object.values(OBJECTS)
    .filter((o) => o.loc === s.loc && !(o.name === 'prototyp ponorky' && s.altar >= 5))
    .map((o) => ({ id: o.name, label: ACC[o.name] || o.name.toLowerCase() }))
  const exits = exitLabels(s).map((label) => ({ id: label, label }))
  if (s.loc === 'vzduch')
    return [
      ...items,
      { id: 'oblaky', label: 'len oblaky a zem, ktorá sa blíži rýchlejšie, než by sa ti páčilo' },
    ]
  return [...items, ...objects, ...exits]
}
export function visibleList(s: GameState) {
  return visibleParts(s).map((p) => p.label)
}
export function emptyVisibleText(s: GameState) {
  const texts: Partial<Record<LocationId, string>> = {
    vzduch: 'len oblaky a zem, ktorá sa blíži rýchlejšie, než by sa ti páčilo',
    predhmlou: 'len paru, ktorá sa tvári, že tu vôbec nie je',
    hmla1: 'len paru a vlastné zlé rozhodnutia',
    hmla2: 'len paru. A ešte trochu pary, pre istotu',
    hmla3: 'len paru, v ktorej sa aj smer cíti osamelo',
    hmla4: 'len paru a nádej, že si nešiel v kruhu',
    koniec: 'len prázdne miesto po rotore a paru, ktorá si to tu ešte stále užíva',
  }
  return texts[s.loc] || 'nič, čo by stálo za pozornosť'
}
