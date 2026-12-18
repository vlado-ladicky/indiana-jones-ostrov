import { callPatrol } from './radio'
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
  sedadla: () => '„Posadiť sa? Teraz?!“ Z palubnej dosky odpadne tabuľka PRIPÚTAJTE SA.',
  palma: () => 'Zatrasieš kmeňom. Vojak na veži sa pozrie na hodinky a zapíše si čas.',
  auto: () =>
    'Na tachometri je 81 kilometrov. Cesta má dvesto metrov. Niekto tu má veľmi nudnú službu.',
  truhla: () =>
    'Skúsiš ju odtiahnuť, ale ani s ňou nehneš. Na spodku je štítok: Prenášajú štyria. Podpísaný jeden.',
  prototyp: (s) =>
    s.altar >= 5
      ? '„Prototyp je kompletný. Choď dolu a naštartuj ho, nie ho hladkaj.“'
      : '„Prototyp ešte nie je kompletný. Použiť ho teraz znamená sedieť v konzerve a dúfať.“',
  vojak: () => '„Vojak! Ako sa odtiaľto dostanem?“ „Po skončení služby, pán kapitán.“',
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
  sipky: () => 'Oprášiš kriedu z prstov. Radšej si nápis poriadne prezri.',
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
      'Zapojíš posledný diel podľa Leinho nákresu. Kontrolka na veliteľovom stole sa práve rozsvietila. ' +
      (alarmUzBezal
        ? 'Poplach už hučí a stráže sa blížia.'
        : 'Vtom sa rozhučí poplach a stráže sa rozbehnú.') +
      ' „Teraz dolu cez poklop.“'
  } else
    s.message = {
      diamant1: 'Vložka zapadla. Ďalšie políčko na nákrese si odškrtneš mastným palcom.',
      diamant2: 'Ventil dosadne na tesnenie. Podľa nákresu má byť šípka hore. Otočíš ho.',
      diamant3: 'Rotor sa voľne pretáča. Spoza plechu počuješ tlmené kroky.',
      diamant4: 'Regulátor drží. V návode sa na tomto mieste končí záruka.',
      diamant5: 'Zapojíš cievku. Teraz už vieš, prečo si Lea na tento krok nakreslila rukavice.',
    }[id]
  if (s.altar === 4 && !s.flags.radio)
    s.message +=
      ' Pozor! Posledný diel spustí poplach. ' +
      (s.flags.contact ? 'Delfín vie len to, že žiješ. ' : '') +
      (s.flags.mapRead
        ? 'Ešte sa musíš ozvať rádiom.'
        : 'Preskúmaj mapu z truhly a dohodni si rádiom vyzdvihnutie.')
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
        'Kľúč zapadne. V truhle je kódová kniha, zapaľovacia cievka a zložená mapa. Na nej lístok: „Jonesa priviesť živého. Východné dvere odolali aj druhej náloži. Na univerzite vraj učí, čo je na nich napísané.“ Tak preto ten sladký nápoj.'
    } else
      s.message = s.flags.truhla
        ? '„Kľúč už svoju truhlu otvoril. Druhú tu nemáme, skontroloval som.“'
        : '„Kľúč tu nemá čo otvoriť. Truhla je inde a zámky sa samy nehlásia.“'
  },
  radio: callPatrol,
  lopata: (s) => {
    if (s.loc === 'komorka' && !s.flags.diamantDole) {
      s.flags.diamantDole = true
      s.message =
        'Obrátiš lopatu. Násadou nadvihneš slučku, regulátor ti spadne rovno do dlaní a odtiaľ rovno na zem.'
      return
    }
    if (s.loc === 'oaza' && !s.flags.vchod) {
      s.flags.vchod = true
      s.deferScene = true
      s.message =
        'Kopeš pod palmou a lopata narazí na kov. Za chvíľu je odkrytý núdzový vchod do bunkrov.' +
        (s.flags.mapRead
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
        'Bič praskne, regulátor peroxidu sa odtrhne od stropu a spadne na zem. Až teraz na ňom vidíš nápis „Nehádzať“.'
      s.deferScene = true
    } else if (s.loc === 'lietadlo' || s.loc === 'kabina')
      s.message =
        '„Bič v padajúcom lietadle? Prásknuť ním môžeš, ale horizont sa tým nespomalí. Navrhujem padák. Len taký nápad.“'
    else
      s.message =
        '„Bič tu nemá čo zraziť. Šetri si klasiku na správnu chvíľu, nie na predvádzanie.“'
  },
  baterka: (s) => {
    if (s.flags.baterkaDead) {
      s.flags.baterkaDead = false
      s.flags.baterkaOn = true
      s.flags.baterkaSteps = FLASHLIGHT_STEPS
      s.message =
        'Vyklopíš kľučku dynama. Po polminúte máš svetlo a po prvý raz v živote aj pravidelný telocvik.'
      if (s.loc === 'vyklenok' && revealValve(s)) s.message += ' V lúči sa zaleskne tlakový ventil.'
    } else if (s.flags.baterkaOn)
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
      s.message = 'Najskôr treba odistiť kryt rotora.'
    } else s.message = 'Hasák tu nemá čo povoliť. Zatiaľ.'
  },
  mapa: (s) => {
    s.message = 'Rozlož mapu cez Preskúmaj.'
  },
  bateria: (s) => {
    s.message = s.flags.radio
      ? 'Batéria už rádiostanicu rozbehla. Viac od nej nechci, odviedla si svoje.'
      : 'Batéria sama nič nerozbehne. Potrebuje rádiostanicu a dôvod.'
  },
}
