import type { GameState } from './state'
import { isObject, isItem, OBJECTS, type Target, type ItemId } from './world'
import { visibleItems } from './state'
import { reveal } from './effects'
export function examine(s: GameState, action: { id: Target }): GameState {
  if (action.id === 'sipky' && s.loc === 'predhmlou') s.flags.routeRead = true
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
      ? 'Na pilotovom sedadle je prázdny popruh. Spod vedľajšieho sedadla vykúka kus hodvábu.'
      : 'Prázdne sedadlá. Pod pilotným padák nebol a kopilotov si už našiel. Viac prekvapení tu neskrývam.'
    if (found) {
      reveal(s, 'padak')
      s.followup =
        'Pod sedadlom kopilota si objavil padák. Na kontrolnom lístku je pečiatka s dnešným dátumom. Konečne niekto urobil svoju prácu.'
    }
  } else if (action.id === 'palma') {
    const found = s.hidden.uniforma
    s.message = s.flags.vchod
      ? 'Kokosová palma. Pod ňou odkrytý núdzový vchod a v jej tieni už nič ďalšie neskrýva. Aspoň dúfam.'
      : 'Kokosová palma. Na kokosy nedosiahneš, ale jej tieň vyzerá podozrivo upratane.'
    if (found) {
      reveal(s, 'uniforma')
      s.followup =
        'V tieni palmy leží nemecká dôstojnícka uniforma. Z mora sa ozve kýchnutie. Majiteľ si zrejme ešte zapláva.'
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
          : 'Lein nákres ukazuje päť lôžok. Vložka, ventil, rotor, regulátor a cievka. Červená linka spája posledný kontakt so sirénou.') +
      ' Palivo vystačí len po južný útes. Po zatvorení oceľového poklopu sa už nikam nedovoláš.' +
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
      'Na stene je kriedou 1V2J1Z1S. Pod tým drobným písmom: „Od kostry k rotoru. Po ceste späť všetko obráť. L.“ Odpíšeš si trasu.'
  else if (action.id === 'skrinka')
    s.message = s.flags.skrinka
      ? 'Skrinka je otvorená. Zámok už svoje povedal.'
      : s.flags.kombinacia
        ? 'Tri polohy zámku. Znaky z poľného rozkazu označujú svetové strany.'
        : 'Skrinka s kombinačným zámkom. Kombináciu musí niekde písať, pravdepodobne zašifrovane.'
  else if (action.id === 'napis') {
    if (s.inventory.includes('slovnik')) {
      s.flags.kombinacia = true
      s.message =
        'Vojenská šifra. Kniha priraďuje obrázkom svetové strany. Na stene sú dva západy slnka, Polárka a svitanie. Pri skrinke nájdeš číselník.'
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
    s.message = 'Na podšívke je prišitá ceduľka z čistiarne. „Major Weiss. Opäť odstrániť soľ.“'
    s.followup = 'Vo vrecku uniformy je kľúč a predplatný lístok do plavárne. Ani raz necvaknutý.'
  } else if (isItem(action.id)) s.message = itemDescriptions[action.id](s)
  return s
}
const itemDescriptions: Record<ItemId, (s: GameState) => string> = {
  padak: (s) =>
    s.flags.padakPouzity
      ? 'Použitý padák. Zachránil ti život a teraz je to len kopa látky, ktorá ťa ťahá k zemi. Doslova.'
      : 'Padák. Ešte nepoužitý. Dúfaj, že to tak zostane čo najdlhšie.',
  kluc: () => 'Mosadzný kľúč. Na štítku stojí „Kajuta veliteľa“. Pod tým drobným písmom „Truhla“.',
  lopata: () =>
    'Lopata. Na ostrove, kde sa kope pod palmami, sa lopata nikdy neoplatí zahodiť ďaleko.',
  radio: () =>
    'Prenosná rádiostanica. Na stupnici rozoznáš frekvenciu hliadky Delfín. Dve svorky, dvanásť voltov.',
  bateria: () => 'Autobatéria. Dvanásť voltov. Za rúčku sa dá prenášať. Asi tri metre pohodlne.',
  bic: () => 'Bič. Ten sa neodkladá. Nikdy.',
  baterka: (s) =>
    s.flags.baterkaDead
      ? 'Pod remienkom vybitej baterky nájdeš kľučku dynama. Stačí ju znovu použiť.'
      : s.flags.baterkaOn
        ? 'Baterka svieti, ale lúč už nie je najmladší. Vypínač sa zasekol – svieti ďalej, či chceš, alebo nie.'
        : 'Baterka. V bunkroch je tma aj na poludnie, ale batéria v nej už dlho nevydrží. Vypínač drží len v jednej polohe: keď ju raz zapneš, svieti, kým neprestane. Svetlo je na krátku cestu, nie na prechádzku po základni.',
  hasak: () => 'Na čeľusti hasáka je modrá a červená farba. Do rukoväti niekto vyrazil písmeno L.',
  uniforma: () => 'Uniforma. Kým si na ostrove, dôstojníkom sa oplatí zostať.',
  slovnik: () =>
    'Obrázkový kľúč k svetovým stranám. Na obálke pečiatka „Po prečítaní spáliť“. Väzba je azbestová.',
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
        ? 'Regulátor peroxidu leží na zemi pod prázdnou slučkou. Dávkuje palivo, ktoré by radšej explodovalo.'
        : 'Regulátor peroxidu visí pri strope, kam rukou nedosiahneš. Dávkuje palivo, ktoré by radšej explodovalo.',
  diamant5: () => 'Zapaľovacia cievka. Prvá súčiastka, ktorá ti povedala: toto musíš získať.',
  mapa: (s) => {
    s.flags.mapRead = true
    return (
      'VESPERA. Na civilných mapách je tu šíre more. Na vojenskej mape je pri palme NOTAUSGANG, v skalách dok s ponorkou a južne od útesu biela bója. Odpíšeš si súradnice. ' +
      (s.flags.radio
        ? 'Delfín už vie, kde čakať.'
        : s.flags.contact
          ? 'Teraz zavolaj Delfínu znova.'
          : 'Rádiom si môžeš dohodnúť vyzdvihnutie.')
    )
  },
}
