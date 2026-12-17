import type { GameState } from './state'
import { isObject, isItem, OBJECTS, type Target, type ItemId } from './world'
import { visibleItems } from './state'
import { reveal } from './effects'
export function examine(s: GameState, action: { id: Target }): GameState {
  const obj = isObject(action.id) ? OBJECTS[action.id] : undefined
  if (obj && obj.loc !== s.loc) {
    s.message = '„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'
    return s
  }
  if (
    isItem(action.id) &&
    !s.inventory.includes(action.id) &&
    !visibleItems(s).includes(action.id)
  ) {
    s.message = '„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'
    return s
  }
  if (action.id === 'sedadla') {
    const found = s.hidden.padak
    s.message = found
      ? 'Prázdne sedadlá. Pod pilotným sedadlom záchranný padák nie je – s tým zjavne už vyskočil. Pod kopilotovým však niečo trčí.'
      : 'Prázdne sedadlá. Pod pilotným padák nebol a kopilotov si už našiel. Viac prekvapení tu neskrývam.'
    if (found) {
      reveal(s, 'padak')
      s.followup =
        'Pod sedadlom kopilota si objavil padák. No aká to šťastná náhoda! Kopilot tu nikdy nebol – únosca letel sám, a keď motory zlyhali, vyskočil s vlastným padákom. Tento zostal tebe.'
    }
  } else if (action.id === 'palma') {
    const found = s.hidden.uniforma
    s.message = s.flags.vchod
      ? 'Kokosová palma. Pod ňou odkrytý núdzový vchod a v jej tieni už nič ďalšie neskrýva. Aspoň dúfam.'
      : 'Kokosová palma. Na kokosy nedosiahneš, ale jej tieň vyzerá podozrivo upratane.'
    if (found) {
      reveal(s, 'uniforma')
      s.followup =
        'V tieni palmy leží nemecká dôstojnícka uniforma. Niekto sa tu prezliekal narýchlo a uniformu tu nechal ako pozvánku.'
    }
  } else if (action.id === 'auto') {
    const found = s.hidden.bateria
    s.message = 'Starý Mercedes, ktorý už asi nikam nepôjde. Kufor však vyzerá použiteľne.'
    if (found) {
      reveal(s, 'bateria')
      s.followup =
        'V kufri je automobilová batéria. Auto nikam nepôjde, ale batéria ešte môže niečo rozbehnúť.'
    }
  } else if (action.id === 'prototyp')
    s.message =
      (s.flags.started
        ? 'Walterova turbína už beží. Nastúp a ponor sa.'
        : s.altar >= 5
          ? 'Prototyp je kompletný. Walterova turbína čaká na štart a cesta dolu do ponorky je otvorená.'
          : 'Hlavný diel prototypu malej ponorky s Walterovou turbínou. Súčiastky ešte nie sú všetky zložené späť – chýbajúce nájdeš po bunkroch.') +
      (s.flags.radio
        ? ' Spojenci vedia, kde ťa čakať.'
        : s.inventory.includes('radio')
          ? ' „Ešte pred odplávaním musím rádiom dohodnúť so spojencami vyzdvihnutie, inak ma na mori nikto nenájde.“'
          : ' „A pred odplávaním treba rádiom dohodnúť so spojencami vyzdvihnutie, inak ma na mori nikto nenájde.“')
  else if (action.id === 'vojak')
    s.message = s.worn
      ? 'Vojak na veži salutuje a tvári sa, že dôstojníkov pozná od pohľadu. Nechaj ho pri tom.'
      : 'Vojak na veži s puškou. Vyzerá, že strieľa skôr, než sa pýta. Bez uniformy sa k nemu radšej nepribližuj.'
  else if (action.id === 'rozpis')
    s.message =
      'Rozpis stráží: veliteľ je na inšpekcii, stráže sa striedajú a bunkre skontrolujú pri ďalšej obchôdzke. Inými slovami, základňa nebude spať večne – a po poplachu nebude čakať vôbec.'
  else if (action.id === 'sipky')
    s.message =
      'Nápis pri kostre: 1V2J1Z1S. Čísla a svetové strany. Niekto si cestu parou poznačil skôr, než sa v nej stratil.'
  else if (action.id === 'skrinka')
    s.message = s.flags.skrinka
      ? 'Skrinka je otvorená. Zámok už svoje povedal.'
      : s.flags.kombinacia
        ? 'Kombinačný zámok. Kódová kniha ponúka tri kombinácie: 2Z1S1V, 1S2V1Z a 2V1Z1S. Nápis na stene hovorí, ktorá je správna – stačí ju zadať.'
        : 'Skrinka s kombinačným zámkom. Kombináciu musí niekde písať, pravdepodobne zašifrovane.'
  else if (action.id === 'napis') {
    if (s.inventory.includes('slovnik')) {
      s.flags.kombinacia = true
      s.message =
        'S pomocou kódovej knihy nápis dáva zmysel: správna kombinácia skrinky je 2Z1S1V a kto prototypu vráti všetkých päť súčiastok, ten s ním odíde pod hladinou.'
    } else s.message = 'Nápis je zašifrovaný. Bez kódovej knihy je to len pekná dekorácia.'
  } else if (action.id === 'truhla')
    s.message = s.flags.truhla
      ? 'Truhla je otvorená.'
      : 'Ťažká okovaná truhla. Zamknutá, samozrejme.'
  else if (action.id === 'uniforma' && !s.flags.kluc) {
    s.flags.kluc = true
    // Kľúč patrí tam, kde je uniforma: ak ju nesieš, nájdeš ho u seba;
    // ak len leží pred tebou, objaví sa vo Vidíš:. Pri plnom inventári
    // skončí vo Vidíš: tak či tak.
    if (s.inventory.includes('uniforma') && s.inventory.length < 5) s.inventory.push('kluc')
    else (s.itemsAt[s.loc] ??= []).push('kluc')
    s.message = 'Nemecká dôstojnícka uniforma. Vrecká má hlbšie, než by človek čakal.'
    s.followup = 'Vo vrecku uniformy je kľúč. Dôstojníci nosia kľúče, archeológovia ich nachádzajú.'
  } else if (isItem(action.id)) s.message = itemDescriptions[action.id](s)
  return s
}
const itemDescriptions: Record<ItemId, (s: GameState) => string> = {
  padak: (s) =>
    s.flags.padakPouzity
      ? 'Použitý padák. Zachránil ti život a teraz je to len kopa látky, ktorá ťa ťahá k zemi. Doslova.'
      : 'Padák. Ešte nepoužitý. Dúfaj, že to tak zostane čo najdlhšie.',
  kluc: () => 'Kľúč od truhly. Truhly sa zvyknú otvárať len raz. Zvyknú.',
  lopata: () =>
    'Lopata. Na ostrove, kde sa kope pod palmami, sa lopata nikdy neoplatí zahodiť ďaleko.',
  radio: () => 'Rádiostanica. Bez nej je more veľké a spojenecký čln ďaleko.',
  bateria: () => 'Batéria. Ťažká ako hriech, ale niečo ňou raz bude treba rozbehnúť.',
  bic: () => 'Bič. Ten sa neodkladá. Nikdy.',
  baterka: (s) =>
    s.flags.baterkaDead
      ? 'Baterka je vybitá. Svietila presne tak dlho, ako jej batéria dovolila. Ani o sekundu viac.'
      : s.flags.baterkaOn
        ? 'Baterka svieti, ale lúč už nie je najmladší. Vypínač sa zasekol – svieti ďalej, či chceš, alebo nie.'
        : 'Baterka. V bunkroch je tma aj na poludnie, ale batéria v nej už dlho nevydrží. Vypínač drží len v jednej polohe: keď ju raz zapneš, svieti, kým neprestane. Svetlo je na krátku cestu, nie na prechádzku po základni.',
  hasak: () =>
    'Hasák. Na ventily, skrutky a občas aj na argumenty. Samotné nosenie skrutky nepovolí.',
  uniforma: () => 'Uniforma. Kým si na ostrove, dôstojníkom sa oplatí zostať.',
  slovnik: () => 'Kódová kniha. Nemci píšu všetko zašifrovane, aj nákupné zoznamy.',
  diamant1: () => 'Katalyzátorová vložka. Malá, ťažká a zjavne dôležitá.',
  diamant2: () => 'Tlakový ventil. Bez neho by turbína syčala na nesprávnych miestach.',
  diamant3: (s) =>
    s.flags.rotorVzaty || s.inventory.includes('diamant3')
      ? 'Rotor turbíny. Ťažký, mastný a presne taký, aký prototyp potrebuje.'
      : s.flags.rotorUvolneny
        ? 'Rotor turbíny je povolený. Skrutky prehrali, hasák vyhral.'
        : 'Rotor turbíny. Prišraubovaný tak dôkladne, akoby Nemci tušili, že príde archeológ.',
  diamant4: (s) =>
    s.inventory.includes('diamant4')
      ? 'Regulátor peroxidu. Dávkuje palivo, ktoré by radšej explodovalo.'
      : s.flags.diamantDole
        ? 'Regulátor peroxidu leží na zemi po stretnutí s bičom. Dávkuje palivo, ktoré by radšej explodovalo.'
        : 'Regulátor peroxidu visí pri strope, kam rukou nedosiahneš. Dávkuje palivo, ktoré by radšej explodovalo.',
  diamant5: () => 'Zapaľovacia cievka. Prvá súčiastka, ktorá ti povedala: toto musíš získať.',
  mapa: () =>
    'Mapa má nadpis WALTER-TURBINE. GEHEIM! Ostrov sa volá VESPERA a pri palmovom háji je červený krížik s nápisom NOTAUSGANG. Na okraji je ceruzkou: Archeológa priviesť živého – starý nápis v bunkri prečíta len on. „Tak preto ten sladký nápoj.“',
}
