import type { GameState } from './state'
import { flashlightLightsHere } from './state'
import { LOCATIONS, type LocationId, type Direction } from './world'
export function invalidGo(s: GameState, dir: Direction) {
  const inPlane = s.loc === 'lietadlo' || s.loc === 'kabina'
  if (inPlane) {
    if (dir === 'dolu')
      return '„Nadol? Som zvedavý, ako chceš ísť dolu cez podlahu lietadla. Dolu sa padá – a na to je tu východ na východe, keď budeš pripravený. Ak vôbec budeš.“'
    if (dir === 'nahoru')
      return '„Nahor? Tam je strop. Strop je z kovu, ty si z mäsa. Som zvedavý, ktorý z vás dvoch to vzdá prvý.“'
    if (s.loc === 'kabina' && dir === 'sever')
      return '„Na sever? Tam je čelné sklo. Som zvedavý, či si si ho pomýlil s dverami, alebo len skúšaš, koľko toho vydržím.“'
    if (dir === 'zapad')
      return '„Na západ je stena lietadla. Ak ňou prejdeš, napíšem o tebe knihu. Zatiaľ ňou neprejdeš.“'
    return '„Tým smerom v lietadle nič nie je. Okrem pádu. A ten sa blíži aj bez tvojej pomoci, ver mi.“'
  }
  if (s.loc === 'pristatie' || s.loc === 'oaza') {
    if (dir === 'nahoru')
      return '„Nahor? Tam je len obloha a palmove lístie. Lietadlo už odišlo, ak si si nevšimol.“'
    if (dir === 'dolu') return '„Nadol je piesok. Kopanie nechaj na lopatu, nie na nohy.“'
    return '„Tým smerom je len more. Som zvedavý, či chceš plávať, alebo si len zabudol, ako si sem prišiel.“'
  }
  if (s.loc === 'tabor' || s.loc === 'plot') {
    if (dir === 'nahoru')
      return '„Nahor? Si vonku. Tam je obloha, nie strop. A lietať nevieš, overil som si to pri pristátí.“'
    if (dir === 'dolu')
      return '„Nadol je zem dvora. Bunkre sú síce pod ostrovom, ale tadiaľto sa do nich neprekopeš.“'
  }
  if (s.loc === 'plot')
    return '„Ostnatý drôt nie je skratka, je to plot a stráži ho vojak. Neverím, že ti to musím vysvetľovať ja.“'
  if (dir === 'nahoru')
    return '„Nahor? Strop je betónový, tvoja hlava nie. Som zvedavý, ako dlho ti potrvá, kým na to prídeš sám.“'
  if (dir === 'dolu')
    return '„Nadol tu cesta nevedie. Podlaha je pod tebou a drží. Na rozdiel od mojich nervov.“'
  const variants = [
    'Betón. Na druhej strane niekto zaklopal naspäť.',
    'Slepý koniec.',
    'Skúsiš zatlačiť. V dlani ti zostane kúsok omietky.',
    'Žiadny priechod.',
  ]
  return variants[Math.floor(s.steps) % variants.length] ?? 'Tadiaľ cesta nevedie.'
}
const RETURN_TEXT: Partial<Record<LocationId, string>> = {
  lietadlo:
    'Si naspäť v nákladnom priestore malého dvojmotorového lietadla. Všade lietajú papiere a smeti a príšerne tu ťahá od dokorán otvorených dverí. Motory stoja, z jedného sa dymí, v pilotnej kabíne nikoho niet a lietadlo padá. Východ je na východe.',
  kabina:
    'Si naspäť v pilotnej kabíne. Cez čelné sklo vidíš pokojné modré more, ktoré znepokojujúco rýchlo zaberá čoraz viac z horizontu. Motory stoja, z jedného sa dymí a ostrovček sa blíži. Poponáhľaj sa.',
  pristatie: 'Si naspäť na piesočnej pláži ostrovčeka. Na juhu je palmový háj, inde len more.',
  oaza: 'Si naspäť v palmovom háji uprostred ostrovčeka. Za násypom na juhu plot, brána a strážna veža.',
  tabor:
    'Si naspäť na dvore tajnej nemeckej ponorkovej základne. Z jedálne počuť hlasy, za budovami pochodujú čižmy a staré nemecké auto čaká na dvore.',
  sklad: 'Si naspäť v sklade základne. Veci, ktoré sa raz určite zídu, tu stále čakajú.',
  velitel:
    'Si naspäť v kajute veliteľa základne. Ťažká okovaná truhla stojí v rohu a na stene visí rozpis stráží.',
  vchod:
    'Si naspäť v núdzovom vchode do bunkrov. Betón, vlhko a kvapkanie vody. Hore je palmový háj.',
  chodba:
    'Si naspäť v úzkej chodbe bunkra. Na stene zašifrovaný nápis a pri stene skrinka s kombinačným zámkom.',
  predhmlou:
    'Si naspäť v širokej chodbe. Z prasknutého potrubia syčí para, pri stene kostra potápača a nad ňou nápis 1V2J1Z1S.',
  komorka:
    'Si naspäť v malej komôrke s potrubiami a ventilmi. Pri strope visí niečo kovové, kam rukou nedosiahneš.',
  hrobka:
    'Si naspäť v prototype ponorky. Walterova turbína čaká na štart a nad tebou hučí poplach.',
}
export function locationText(s: GameState): string {
  const base = LOCATIONS[s.loc].text
  if (s.loc === 'vzduch') {
    const bic = s.inventory.includes('bic'),
      padak = s.inventory.includes('padak')
    const remark =
      bic && padak
        ? 'Klobúk mám. Bič mám. Plán nemám.'
        : padak
          ? 'Klobúk mám. Bič nemám. Plán tiež nie.'
          : bic
            ? 'Klobúk mám. Bič mám. Padák nemám. To je problém.'
            : 'Klobúk mám. Bič nemám. Padák tiež nie. Plán zlyhal skôr, než začal.'
    return `„${remark}“ Lietadlo sa bez teba vzďaľuje prekvapivo spokojne. Pod tebou je len more a na juhu malý ostrovček s palmou. ${padak ? 'Padák treba otvoriť práve teraz, nie o chvíľu.' : 'Padák by sa zišiel práve teraz, nie o chvíľu.'}`
  }
  if (s.loc === 'prazdna')
    return s.flags.seal
      ? 'V prachu je po matrike svetlý obdĺžnik. Na východe sú otvorené kamenné dvere. Na juhu počuješ kvapkanie.'
      : base
  if (s.loc === 'oaza') {
    if (s.flags.vchod)
      return (
        (s.returnVisit
          ? 'Si naspäť v palmovom háji uprostred ostrovčeka. '
          : 'Palmový háj uprostred ostrovčeka. ') +
        'Pod palmou je odkrytý núdzový vchod do bunkrov. Za násypom na juhu plot, brána a strážna veža.'
      )
    if (s.flags.uniformaVzaty)
      return (
        (s.returnVisit
          ? 'Si naspäť v palmovom háji uprostred ostrovčeka. '
          : 'Palmový háj uprostred ostrovčeka. ') +
        ((s.itemsAt.oaza || []).includes('uniforma')
          ? 'V tieni palmy leží uniforma, ktorú si tu nechal. Zem pod ňou vyzerá podozrivo mäkko.'
          : 'V tieni palmy už uniforma neleží a zem pod ňou vyzerá podozrivo mäkko.') +
        ' Za násypom na juhu plot, brána a strážna veža.'
      )
    return s.returnVisit ? (RETURN_TEXT.oaza ?? base) : base
  }
  if (s.loc === 'plot') {
    if (s.worn && s.flags.gateMessage)
      return s.flags.gateMessage + ' Ostnatý drôt, brána a strážna veža.'
    return s.worn
      ? 'Ostnatý drôt, brána a na veži vojak. V uniforme si preňho dôstojník, nie archeológ, takže brána sa otvára bez otázok.'
      : base
  }
  if (s.loc === 'oltar') {
    if (s.altar === 4 && !s.flags.radio)
      return (
        'Na nákrese zostalo posledné prázdne políčko. Za ním je červená značka sirény. Najprv si dohodni vyzdvihnutie. ' +
        (s.flags.mapRead ? 'Zavolaj hliadke rádiom.' : 'Potrebuješ polohu z veliteľovej mapy.')
      )
    if (s.flags.started)
      return 'Turbína beží a prototyp čaká na ponorenie. Poklop je otvorený, poplach neutícha.'
    if (s.altar >= 5)
      return 'Prototyp je kompletný a Walterova turbína ticho syčí. Poplach už hučí po celej základni. Dolu vedie cesta do ponorky – a veľa času na obdivovanie nemáš.'
    if (s.altar === 0)
      return 'Na vode sa kolíše malá ponorka s Walterovou turbínou. Na poklope nájdeš montážny nákres a zápis. „Dnes poslali do tlače mapy bez nášho ostrova. Zajtra nás odvezú. Rozobrala som pohon a päť dielov ukryla po základni. Kým ich nájdu, matrika zostane za pečaťami. Lea, strojná inžinierka.“ Severný výklenok je tmavý.'
    return 'Prototyp ešte nie je kompletný. Na sever vedie úzky priechod za pavučinami. Pri poklope leží Lein nákres.'
  }
  if (s.loc === 'vyklenok') {
    if ((s.itemsAt.vyklenok || []).includes('diamant2'))
      return flashlightLightsHere(s)
        ? 'Lúč baterky pretne tmu a zachytí tlakový ventil medzi pavučinami. Presne taký, aký prototyp potrebuje.'
        : 'Tlakový ventil medzi pavučinami už poznáš. Presne taký, aký prototyp potrebuje.'
    if (s.flags.ventilVzaty)
      return 'Výklenok za pavučinami je už prázdny. Na stene zostal mastný obrys ventilu.'
    if (s.flags.baterkaDead)
      return 'Malý výklenok za pavučinami je čierny ako hrob. „Škoda, že mám vybitú baterku. Pod remienkom je kľučka. Skúsim ju použiť znova.“'
    if (s.inventory.includes('baterka'))
      return 'Malý výklenok za pavučinami je čierny ako hrob. „Niekde tu predsa musí byť niečo užitočné. Len keby tu tak bolo viac svetla...“'
    return 'Malý výklenok za pavučinami, taký tmavý, že v ňom bez svetla nič nenájdeš. Na podlahe zaškrípe kov.'
  }
  if (s.loc === 'chodba')
    return s.flags.skrinka
      ? 'Úzka chodba bunkra, zašifrovaný nápis na stene a otvorená kombinačná skrinka. Zámok už nikoho neprekvapí.'
      : base
  if (s.loc === 'sklad' && !(s.itemsAt.sklad || []).length)
    return 'Sklad základne po tvojom nájazde. Zostali len police, prach a pocit, že tu niekto kradol veľmi systematicky.'
  if (s.loc === 'velitel')
    return s.flags.truhla
      ? (s.returnVisit ? '' : '„Veliteľ má vkus. A otvorenú truhlu.“ ') +
          'Kajuta veliteľa základne. Na stene visí rozpis stráží a veliteľ je, našťastie, niekde inde.'
      : s.returnVisit
        ? 'Si naspäť v kajute veliteľa základne. Ťažká okovaná truhla v rohu je stále zamknutá a na stene visí rozpis stráží.'
        : base + ' Na stene visí rozpis stráží.'
  if (s.loc === 'tabor' && s.flags.alarm)
    return 'Dvor základne zapĺňa poplach. Hlasy z jedálne zmĺkli a čižmy za budovami sa rozbehli. Uniforma ti teraz kúpi len pár sekúnd.'
  if (s.loc === 'koniec') {
    if ((s.itemsAt.koniec || []).includes('diamant3') && s.flags.rotorUvolneny)
      return 'Koniec chodby. Rotor turbíny leží povolený na zemi a čaká, kým ho vezmeš. Jediná cesta vedie späť do pary.'
    if (s.flags.rotorVzaty)
      return 'Koniec chodby. Po rotore zostali len skrutky a mastný odtlačok. Jediná cesta vedie späť do pary.'
    if (s.flags.rotorUvolneny)
      return 'Koniec chodby. Rotor turbíny je povolený a čaká, kým ho vezmeš. Jediná cesta vedie späť do pary.'
    return 'Koniec chodby. Rotor turbíny je pevne prišraubovaný k potrubiu. Rukou ho nepovolíš. Jediná cesta vedie späť do pary.'
  }
  if (s.loc === 'komorka') {
    if ((s.itemsAt.komorka || []).includes('diamant4') && s.flags.diamantDole)
      return 'Malá komôrka s potrubiami a ventilmi. Regulátor peroxidu leží na zemi pod prázdnou slučkou.'
    if (s.flags.regulatorVzaty)
      return 'Malá komôrka s potrubiami a ventilmi. Pri strope už nič kovové nevisí.'
    return base
  }
  if (s.loc === 'hrobka' && s.screen === 'win')
    return 'Prototyp zmizol pod hladinou. Podľa starého plánu vedieš ponorku úzkym kanálom. Na hladine raz blikne svetlo. Čakáš. Druhý raz.'
  if (s.loc === 'hrobka' && s.screen === 'dead' && !s.endModal)
    return 'Prototyp zmizol pod hladinou. Pri útese je tma. Nikto nevie, kde ťa hľadať.'
  if ((s.loc === 'lietadlo' || s.loc === 'kabina') && s.planeActions >= 4) {
    const warn =
      s.planeActions >= 6
        ? ' Lietadlo sa nakláňa čoraz viac a zem sa blíži. Už len chvíľa a vzdá to.'
        : ' Lietadlo sa začína nakláňať a horizont stúpa. Veľa času ti neostáva.'
    return (s.returnVisit && RETURN_TEXT[s.loc] ? RETURN_TEXT[s.loc] : base) + warn
  }
  if (s.loc === 'hrobka' && s.endModal) return 'Stráže ťa dostihli skôr, než si sa stihol ponoriť.'
  if (s.loc === 'hrobka' && s.flags.started)
    return 'Walterova turbína beží a prototyp sa chveje ako kôň pred štartom. Nad tebou hučí poplach. Teraz sa ponoriť – alebo sa nechať chytiť v najrýchlejšej konzerve Stredozemného mora.'
  if (s.returnVisit && RETURN_TEXT[s.loc]) return RETURN_TEXT[s.loc] ?? base
  return base
}
