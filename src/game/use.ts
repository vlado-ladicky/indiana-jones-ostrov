import type { GameState } from './state'
import {
  isObject,
  isPart,
  OBJECTS,
  FLASHLIGHT_STEPS,
  type Target,
  type ItemId,
  type ObjectId,
} from './world'
import { addScore, startAlarm, revealValve } from './effects'

type Part = Extract<ItemId, `diamant${number}`>
type Tool = Exclude<ItemId, Part>

export function useTarget(s: GameState, { id }: { id: Target }): GameState {
  if (isObject(id)) {
    s.message = OBJECTS[id].loc === s.loc ? objectReplies[id](s) : 'To tu nevidíš.'
    return s
  }
  if (!s.inventory.includes(id)) {
    s.message = '„To nenesieš. Najprv si to vezmi, potom sa hraj na odborníka.“'
    return s
  }

  if (isPart(id)) installPart(s, id)
  else tools[id](s)
  return s
}
const objectReplies: Record<ObjectId, (s: GameState) => string> = {
  sedadla: () =>
    '„Posadiť sa? Teraz?! Horizont sa blíži, motory stoja a ty si chceš posedávať. Som urazený. A to som len rozprávač.“',
  palma: () => '„Palma sa použiť nedá. Tieň ti dá zadarmo, kokosy si nechá. Zmier sa s tým.“',
  auto: () => '„Auto nenaštartuješ. A aj keby, som zvedavý, kam by si s ním z ostrova išiel.“',
  truhla: () =>
    '„Použiť truhlu? Tá truhla je ťažká, okovaná a ani s ňou nehneš, nieto aby si ju použil. Truhla nie je nástroj, truhla je nábytok. Som urazený, že ti to musím vysvetľovať.“',
  prototyp: (s) =>
    s.altar >= 5
      ? '„Prototyp je kompletný. Choď dolu a naštartuj ho, nie ho hladkaj.“'
      : '„Prototyp ešte nie je kompletný. Použiť ho teraz znamená sedieť v konzerve a dúfať.“',
  vojak: () =>
    '„Vojaka použiť nevieš. Nie je to páka ani kľúč. A v uniforme ti už salutuje, čo viac chceš?“',
  rozpis: () => 'Rozpis stráží nie je páka. Prečítaj si ho – preskúmaním, ako slušný špión.',
  napis: (s) =>
    s.flags.kombinacia
      ? '„Nápis si už rozlúštil. Stláčať ho ako tlačidlo ti kombináciu nezadá – preskúmaj skrinku.“'
      : 'Nápis sa nedá stlačiť ako tlačidlo. Zašifrovaný text chce kódovú knihu, nie silu.',
  skrinka: (s) =>
    s.flags.skrinka
      ? 'Skrinka je otvorená.'
      : s.flags.kombinacia
        ? 'Preskúmaj skrinku a zadaj kombináciu z kódovej knihy.'
        : 'Skrinka má kombinačný zámok. Bez kombinácie je to len kovová krabica s ambíciami.',
  sipky: () => 'Nápis pri kostre nie je kľučka. Kostra ho vyryla na čítanie, nie na otáčanie.',
}
function installPart(s: GameState, id: Part) {
  if (s.loc !== 'oltar') {
    s.message =
      '„Súčiastku treba použiť v hangári pri prototype, nie tu. Tu je to len drahý kus kovu a tvoja nádej.“'
    return
  }
  s.inventory = s.inventory.filter((i) => i !== id)
  s.altar++
  if (s.altar >= 5) {
    addScore(s, 'scoreComplete', 15)
    const alarmUzBezal = !!s.flags.alarm
    startAlarm(s)
    s.message =
      'Správne použitá súčiastka zapadne presne tam, kam patrí, a Walterova turbína sa s tichým syčaním prebudí. ' +
      (alarmUzBezal
        ? 'Poplach už hučí a stráže sa blížia.'
        : 'Vtom sa rozhučí poplach a stráže sa rozbehnú.') +
      ' „Tak a teraz rýchlo preč.“'
  } else
    s.message = {
      diamant1:
        'Správne použitá katalyzátorová vložka zapadne do komory a peroxid začne potichu syčať. Prototyp ožíva.',
      diamant2:
        'Správne použitý tlakový ventil dosadne na potrubie a syčanie sa upokojí do pravidelného rytmu.',
      diamant3:
        'Správne použitý rotor turbíny zapadne na hriadeľ a pootočí sa, akoby sa tešil na more.',
      diamant4:
        'Správne použitý regulátor peroxidu cvakne do držiaka a dávkovanie má konečne kto strážiť.',
      diamant5:
        'Správne použitá zapaľovacia cievka zapadne a niekde vnútri to ticho zapraská iskrou.',
    }[id]
}
const tools: Record<Tool, (s: GameState) => void> = {
  padak: (s) => {
    if (s.loc === 'vzduch') {
      s.loc = 'pristatie'
      s.flags.padakPouzity = true
      addScore(s, 'scoreLand', 10)
      s.message =
        'Padák sa otvorí s trhnutím, ktoré ti pripomenie všetky hriechy. Zem sa spomalí. Žiješ.'
      s.silent = true
    } else if (s.flags.padakPouzity) {
      s.message =
        '„Padák je použitý. Druhýkrát ťa nezachráni, aj keby si ho prosil. Polož ho a choď ďalej.“'
    } else {
      s.inventory = s.inventory.filter((i) => i !== 'padak')
      s.message =
        '„Výborne. Otvoril si padák tu. Som zvedavý, čím budeš brzdiť, keď budeš padať naozaj – vlastným optimizmom? Padák je minutý, gratulujem.“'
    }
  },
  uniforma: (s) => {
    if (s.worn) {
      s.message =
        '„Uniformu už máš oblečenú. Dvakrát dôstojníkom nebudeš, ani keby si sa veľmi snažil.“'
    } else {
      s.worn = true
      s.message =
        'Uniforma ti sadne až podozrivo dobre. Teraz vyzeráš ako niekto, komu sa otvárajú brány.'
      s.silent = true
    }
  },
  kluc: (s) => {
    if (s.loc === 'velitel' && !s.flags.truhla) {
      s.flags.truhla = true
      addScore(s, 'scoreChest', 10)
      ;(s.itemsAt.velitel ??= []).push('slovnik', 'mapa', 'diamant5')
      s.message =
        'Kľúč zapadne a truhla sa otvorí. Vnútri kódová kniha, zapaľovacia cievka a mapa s nadpisom WALTER-TURBINE. GEHEIM! „Walterova turbína? To mi niečo hovorí... Neviem, čo to je, ale chcem to!“'
    } else
      s.message = s.flags.truhla
        ? '„Kľúč už svoju truhlu otvoril. Druhú tu nemáme, skontroloval som.“'
        : '„Kľúč tu nemá čo otvoriť. Truhla je inde a zámky sa samy nehlásia.“'
  },
  radio: (s) => {
    if (s.flags.radio) s.message = 'Spojenci už vedia, kde ťa čakať. Opakovať im to netreba.'
    else if (!s.inventory.includes('bateria'))
      s.message = 'Rádiostanica bez batérie mlčí. Veľmi výrečne mlčí.'
    else {
      s.flags.radio = true
      addScore(s, 'scoreRadio', 10)
      s.message = s.flags.truhla
        ? 'Rádio zapraská a ozvú sa spojenci. Dohodneš súradnice a čas, kam prototyp privedieš; budú čakať s člnom. „A prineste klobúk. Môj je v poriadku, ale istota je istota.“'
        : 'Rádio zapraská a ozvú sa spojenci. Dohodneš súradnice a čas, kde ťa budú čakať s člnom, keď sa odtiaľto dostaneš. „A prineste klobúk. Môj je v poriadku, ale istota je istota.“'
    }
  },
  lopata: (s) => {
    if (s.loc === 'oaza' && !s.flags.vchod) {
      s.flags.vchod = true
      s.deferScene = true
      s.message =
        'Kopeš pod palmou a lopata narazí na kov. Za chvíľu je odkrytý núdzový vchod do bunkrov.' +
        (s.flags.truhla
          ? ' NOTAUSGANG, presne ako na mape.'
          : ' Niekto ho tu schoval veľmi dôkladne.')
    } else if (s.loc === 'oaza')
      s.message = 'Vchod je už odkrytý. Ďalšie kopanie by bolo len archeológia pre archeológiu.'
    else s.message = '„Tu kopať nebudeš. Podlaha bunkra si to neželá a ja tiež nie.“'
  },
  slovnik: (s) => {
    if (s.loc === 'chodba' && s.flags.skrinka) s.message = 'Skrinka je už otvorená.'
    else if (s.loc === 'chodba')
      s.message = s.flags.kombinacia
        ? 'Kódová kniha ponúka tri kombinácie. Preskúmaj skrinku a jednu zadaj.'
        : 'Kódová kniha sama nestačí. Najprv treba preskúmať nápis na stene.'
    else
      s.message = '„Kódovú knihu čítaš, nepoužívaš ako páku. Zašifrovaný nápis je v úzkej chodbe.“'
  },
  bic: (s) => {
    if (s.loc === 'komorka' && !s.flags.diamantDole) {
      s.flags.diamantDole = true
      s.message =
        'Bič praskne, regulátor peroxidu sa odtrhne od stropu a spadne na zem. Klasika nikdy nesklame.'
      s.deferScene = true
    } else if (s.loc === 'lietadlo' || s.loc === 'kabina')
      s.message =
        '„Bič v padajúcom lietadle? Prásknuť ním môžeš, ale horizont sa tým nespomalí. Navrhujem padák. Len taký nápad.“'
    else
      s.message =
        '„Bič tu nemá čo zraziť. Šetri si klasiku na správnu chvíľu, nie na predvádzanie.“'
  },
  baterka: (s) => {
    if (s.flags.baterkaDead) s.message = 'Baterka je vybitá. „Škoda. Zapol som ju priskoro.“'
    else if (s.flags.baterkaOn)
      s.message =
        'Vypínač sa zasekol. Baterka svieti ďalej, či chceš, alebo nie – a batéria sa míňa.'
    else {
      s.flags.baterkaOn = true
      s.flags.baterkaSteps = FLASHLIGHT_STEPS
      s.message =
        'Zapneš baterku. Lúč je slabý a vypínač sa zasekol v polohe zapnuté. Svieti, kým batéria vydrží.'
      s.silent = true
      if (s.loc === 'vyklenok' && revealValve(s)) {
        s.message += ' V tme sa zaleskne tlakový ventil medzi pavučinami.'
        s.silent = false
      }
    }
  },
  hasak: (s) => {
    if (s.loc === 'koniec' && !s.flags.rotorUvolneny && !s.flags.rotorVzaty) {
      s.flags.rotorUvolneny = true
      s.message = 'Hasák zapadne, skrutky povolia a rotor turbíny je voľný. Teraz ho môžeš vziať.'
    } else s.message = 'Hasák tu nemá čo povoliť. Zatiaľ.'
  },
  mapa: (s) => {
    s.message = 'Mapu použiť znamená čítať ju. Preskúmaj ju.'
  },
  bateria: (s) => {
    s.message = s.flags.radio
      ? 'Batéria už rádiostanicu rozbehla. Viac od nej nechci, odviedla si svoje.'
      : 'Batéria sama nič nerozbehne. Potrebuje rádiostanicu a dôvod.'
  },
}
