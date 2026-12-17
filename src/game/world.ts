export const STEP_LIMIT = 120
export const ALARM_STEPS = 10
export const FLASHLIGHT_STEPS = 10
export const CODE_OPTIONS = ['1S2V1Z', '2V1Z1S', '2Z1S1V'] as const
export const DIRS = [
  ['sever', 'Sever'],
  ['juh', 'Juh'],
  ['vychod', 'Východ'],
  ['zapad', 'Západ'],
  ['nahoru', 'Nahor'],
  ['dolu', 'Nadol'],
] as const
export type Direction = (typeof DIRS)[number][0]
export const world = {
  lietadlo: {
    name: 'Nákladný priestor',
    text: '„Zatvorte niekto tie blbé dvere!“ Prebral si sa v nákladnom priestore malého dvojmotorového lietadla. Všade lietajú papiere a smeti a príšerne tu ťahá od dokorán otvorených dverí. Ale keď už je tu prievan, aspoň je tu ticho. Motory stoja, z jedného sa dymí a v pilotnej kabíne nikoho niet. Zlyhali, a pilot to zjavne vzal ako signál na odchod. Posledné, čo si pamätáš, je nápoj, ktorý chutil príliš sladko.',
    exits: { sever: 'kabina', vychod: 'vzduch' },
  },
  kabina: {
    name: 'Pilotná kabína',
    text: '„To ticho sa mi nepáči.“ Cez čelné sklo vidíš pokojné modré more, ktoré znepokojujúco rýchlo zaberá čoraz viac z horizontu. V smere letu je malý ostrovček. Sem ťa viezli. Sem ťa unášali. Ostrovček v smere letu je tvoja jediná šanca. Poponáhľaj sa, lietadlo už dlho nevydrží.',
    exits: { juh: 'lietadlo' },
  },
  vzduch: {
    name: 'Vzduch medzi oblakmi',
    text: '„Klobúk mám. Bič mám. Plán nemám.“ Lietadlo sa bez teba vzďaľuje prekvapivo spokojne. Pod tebou je len more a na juhu malý ostrovček s palmou. Padák by sa zišiel práve teraz, nie o chvíľu.',
    exits: {},
  },
  pristatie: {
    name: 'Pláž ostrovčeka',
    text: '„Žijem. To je dobrý začiatok dovolenky.“ Pristál si na piesočnej pláži malého ostrovčeka uprostred mora. Na juhu je palmový háj. Inde len more, ktoré sa tvári, že ťa sem nikdy nechcelo pustiť.',
    exits: { juh: 'oaza' },
  },
  pust: {
    name: 'Pláž ostrovčeka',
    text: 'Pláž a more. Ostrovček je malý, takže blúdiť sa tu dá len veľmi krátko a veľmi dôstojne.',
    exits: { juh: 'oaza', sever: 'pristatie' },
  },
  oaza: {
    name: 'Palmový háj',
    text: '„Palma. Vždy je to palma.“ Palmový háj uprostred ostrovčeka. Jedna palma vyzerá, akoby pod ňou niekto niečo schoval. Za násypom na juhu plot, brána a strážna veža. Niekto tu niečo stráži.',
    exits: { sever: 'pristatie', juh: 'plot' },
  },
  plot: {
    name: 'Plot z ostnatého drôtu',
    text: 'Ostnatý drôt, brána a na veži vojak, ktorý vyzerá, že strieľa skôr, než sa pýta. Bez správneho oblečenia sem radšej nelez.',
    exits: { sever: 'oaza', juh: 'tabor' },
  },
  tabor: {
    name: 'Dvor základne',
    text: '„Uniforma sedí. Tvár sa, že sem patríš, Indy.“ Dvor tajnej nemeckej ponorkovej základne. Z jedálne počuť hlasy, niekde za budovami pochodujú čižmy a staré nemecké auto čaká na dvore. Do bunkrov pod ostrovom sa odtiaľto dostať nedá – vchody sú zamknuté a strážené.',
    exits: { sever: 'plot', zapad: 'sklad', vychod: 'velitel' },
  },
  sklad: {
    name: 'Sklad základne',
    text: 'Sklad základne plný vecí, ktoré sa raz určite zídu. Presne takých, aké práve potrebuješ. Náhoda? V textovke nikdy.',
    exits: { vychod: 'tabor' },
  },
  velitel: {
    name: 'Veliteľova kajuta',
    text: '„Veliteľ má vkus. A truhlu.“ Kajuta veliteľa základne. Ťažká okovaná truhla v rohu vyzerá, že skrýva presne to, čo hľadáš. Kľúč k nej bude niekde inde, samozrejme.',
    exits: { zapad: 'tabor' },
  },
  vchod: {
    name: 'Núdzový vchod do bunkrov',
    text: '„Núdzový východ. Pre nich. Pre mňa vchod.“ Betón, vlhko a ticho, ktoré prerušuje len kvapkanie vody. Hore je palmový háj, ďalej chodby základne.',
    exits: { nahoru: 'oaza', vychod: 'chodba', juh: 'prazdna' },
  },
  chodba: {
    name: 'Úzka chodba',
    text: 'Úzka chodba bunkra a na stene zašifrovaný nápis. Pri stene stojí skrinka s kombinačným zámkom.',
    exits: { zapad: 'vchod', vychod: 'oltar' },
  },
  oltar: {
    name: 'Hangár s prototypom',
    text: 'V hangári stojí na stole hlavný diel prototypu malej ponorky s Walterovou turbínou.',
    exits: { zapad: 'chodba', sever: 'vyklenok' },
  },
  vyklenok: {
    name: 'Výklenok',
    text: 'Malý výklenok za pavučinami, taký tmavý, že v ňom bez svetla nič nenájdeš. Pavúky tu evidentne platia nájomné včas.',
    exits: { juh: 'oltar' },
  },
  prazdna: {
    name: 'Prázdna miestnosť',
    text: '„Prázdna miestnosť. Nemci a ich poriadok.“ Sú tu len stopy po debnách a vôňa strojového oleja. Cez stenu však počuť tlmené kroky a hlasy striedajúcej sa stráže.',
    exits: { sever: 'vchod', juh: 'komorka', vychod: 'predhmlou' },
  },
  predhmlou: {
    name: 'Široká chodba',
    text: '„Para, kostra a kód. Klasický nemecký poriadok.“ Široká chodba, z prasknutého potrubia syčí para. Pri stene rozpadlá kostra potápača a nad ňou vyrytý nápis 1V2J1Z1S. Kostra ti zjavne chcela niečo povedať.',
    exits: { zapad: 'prazdna', vychod: 'hmla1' },
  },
  hmla1: {
    name: 'Para',
    text: 'Para všade okolo. Nevidíš nič, len bielu tmu.',
    exits: { juh: 'hmla2', zapad: 'predhmlou', sever: 'hmla1', vychod: 'hmla1' },
  },
  hmla2: {
    name: 'Para',
    text: 'Stále para. Keby tu bola mačka, bola by vlhká tiež.',
    exits: { juh: 'hmla3', sever: 'hmla1', zapad: 'hmla2', vychod: 'hmla2' },
  },
  hmla3: {
    name: 'Para',
    text: 'Para, para a zase para. Orientácia podľa syčania.',
    exits: { zapad: 'hmla4', sever: 'hmla2', juh: 'hmla3', vychod: 'hmla3' },
  },
  hmla4: {
    name: 'Para',
    text: 'Para hustne a syčanie sa ozýva zo všetkých strán. Ešte jeden správny smer, alebo ďalšia biela tma.',
    exits: { sever: 'koniec', vychod: 'hmla3', zapad: 'hmla4', juh: 'hmla4' },
  },
  koniec: {
    name: 'Koniec chodby',
    text: 'Koniec chodby. Jediná cesta vedie späť do pary, čo je presne taká správa, akú si nechcel počuť.',
    exits: { juh: 'hmla4' },
  },
  komorka: {
    name: 'Malá komôrka',
    text: 'Malá komôrka s potrubiami a ventilmi. A niečím kovovým pri strope, kam rukou nedosiahneš.',
    exits: { sever: 'prazdna' },
  },
  hrobka: {
    name: 'Prototyp ponorky',
    text: 'Prototyp je kompletný. Walterova turbína na peroxid vodíka, pohon nezávislý od vzduchu. Stačí naštartovať a zmiznúť pod hladinou.',
    exits: { nahoru: 'oltar' },
  },
} as const

export type LocationId = keyof typeof world
type Room = { name: string; text: string; exits: Partial<Record<Direction, LocationId>> }
export const LOCATIONS: Record<LocationId, Room> = world
export const ITEMS = {
  bic: 'Bič',
  padak: 'Padák',
  uniforma: 'nemecká uniforma',
  kluc: 'Kľúč',
  bateria: 'automobilová batéria',
  lopata: 'Lopata',
  baterka: 'Baterka',
  hasak: 'Hasák',
  radio: 'prenosná rádiostanica',
  slovnik: 'kódová kniha',
  mapa: 'Mapa',
  diamant1: 'katalyzátorová vložka',
  diamant2: 'tlakový ventil',
  diamant3: 'rotor turbíny',
  diamant4: 'regulátor peroxidu',
  diamant5: 'zapaľovacia cievka',
}
export const OBJECTS = {
  sedadla: { name: 'Prázdne sedadlá', loc: 'kabina', takeMenu: true },
  palma: { name: 'kokosová palma', loc: 'oaza' },
  auto: { name: 'nemecké auto', loc: 'tabor' },
  truhla: { name: 'ťažká okovaná truhla', loc: 'velitel', takeMenu: true },
  rozpis: { name: 'rozpis stráží', loc: 'velitel', takeMenu: true },
  napis: { name: 'nápis na stene', loc: 'chodba' },
  skrinka: { name: 'kombinačná skrinka', loc: 'chodba' },
  sipky: { name: 'nápis pri kostre', loc: 'predhmlou' },
  vojak: { name: 'vojak na veži', loc: 'plot' },
  prototyp: { name: 'prototyp ponorky', loc: 'oltar' },
} as const satisfies Record<string, { name: string; loc: LocationId; takeMenu?: boolean }>
export type ItemId = keyof typeof ITEMS
export type ObjectId = keyof typeof OBJECTS
export type Target = ItemId | ObjectId
export function isItem(id: string): id is ItemId {
  return Object.hasOwn(ITEMS, id)
}
export function isObject(id: string): id is ObjectId {
  return Object.hasOwn(OBJECTS, id)
}
export function isPart(id: ItemId): id is Extract<ItemId, `diamant${number}`> {
  return id.startsWith('diamant')
}
export type Action =
  | { type: 'go'; dir: Direction }
  | { type: 'use' | 'take' | 'examine'; id: Target }
  | { type: 'drop'; id: ItemId }
  | { type: 'code'; id: (typeof CODE_OPTIONS)[number] }
  | { type: 'start' | 'dive' | 'noop' }
