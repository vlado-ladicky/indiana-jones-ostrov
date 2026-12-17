// Indiana Jones a ostrov, ktorý neexistuje – nové texty v duchu originálu, verná mechanika
export const STEP_LIMIT = 120
export const ALARM_STEPS = 10
export const FLASHLIGHT_STEPS = 10
export const CODE_OPTIONS = ['1S2V1Z', '2V1Z1S', '2Z1S1V']

export const LOCATIONS = {
  lietadlo:{name:'Nákladný priestor',text:'„Zatvorte niekto tie blbé dvere!“ Prebral si sa v nákladnom priestore malého dvojmotorového lietadla. Všade lietajú papiere a smeti a príšerne tu ťahá od dokorán otvorených dverí. Ale keď už je tu prievan, aspoň je tu ticho. Motory stoja, z jedného sa dymí a v pilotnej kabíne nikoho niet. Zlyhali, a pilot to zjavne vzal ako signál na odchod. Posledné, čo si pamätáš, je nápoj, ktorý chutil príliš sladko.',exits:{sever:'kabina',vychod:'vzduch'}},
  kabina:{name:'Pilotná kabína',text:'„To ticho sa mi nepáči.“ Cez čelné sklo vidíš pokojné modré more, ktoré znepokojujúco rýchlo zaberá čoraz viac z horizontu. V smere letu je malý ostrovček. Sem ťa viezli. Sem ťa unášali. Ostrovček v smere letu je tvoja jediná šanca. Poponáhľaj sa, lietadlo už dlho nevydrží.',exits:{juh:'lietadlo'}},
  vzduch:{name:'Vzduch medzi oblakmi',text:'„Klobúk mám. Bič mám. Plán nemám.“ Lietadlo sa bez teba vzďaľuje prekvapivo spokojne. Pod tebou je len more a na juhu malý ostrovček s palmou. Padák by sa zišiel práve teraz, nie o chvíľu.',exits:{}},
  pristatie:{name:'Pláž ostrovčeka',text:'„Žijem. To je dobrý začiatok dovolenky.“ Pristál si na piesočnej pláži malého ostrovčeka uprostred mora. Na juhu je palmový háj. Inde len more, ktoré sa tvári, že ťa sem nikdy nechcelo pustiť.',exits:{juh:'oaza'}},
  pust:{name:'Pláž ostrovčeka',text:'Pláž a more. Ostrovček je malý, takže blúdiť sa tu dá len veľmi krátko a veľmi dôstojne.',exits:{juh:'oaza',sever:'pristatie'}},
  oaza:{name:'Palmový háj',text:'„Palma. Vždy je to palma.“ Palmový háj uprostred ostrovčeka. Jedna palma vyzerá, akoby pod ňou niekto niečo schoval. Za násypom na juhu plot, brána a strážna veža. Niekto tu niečo stráži.',exits:{sever:'pristatie',juh:'plot'}},
  plot:{name:'Plot z ostnatého drôtu',text:'Ostnatý drôt, brána a na veži vojak, ktorý vyzerá, že strieľa skôr, než sa pýta. Bez správneho oblečenia sem radšej nelez.',exits:{sever:'oaza',juh:'tabor'}},
  tabor:{name:'Dvor základne',text:'„Uniforma sedí. Tvár sa, že sem patríš, Indy.“ Dvor tajnej nemeckej ponorkovej základne. Z jedálne počuť hlasy, niekde za budovami pochodujú čižmy a staré nemecké auto čaká na dvore. Do bunkrov pod ostrovom sa odtiaľto dostať nedá – vchody sú zamknuté a strážené.',exits:{sever:'plot',zapad:'sklad',vychod:'velitel'}},
  sklad:{name:'Sklad základne',text:'Sklad základne plný vecí, ktoré sa raz určite zídu. Presne takých, aké práve potrebuješ. Náhoda? V textovke nikdy.',exits:{vychod:'tabor'}},
  velitel:{name:'Veliteľova kajuta',text:'„Veliteľ má vkus. A truhlu.“ Kajuta veliteľa základne. Ťažká okovaná truhla v rohu vyzerá, že skrýva presne to, čo hľadáš. Kľúč k nej bude niekde inde, samozrejme.',exits:{zapad:'tabor'}},
  vchod:{name:'Núdzový vchod do bunkrov',text:'„Núdzový východ. Pre nich. Pre mňa vchod.“ Betón, vlhko a ticho, ktoré prerušuje len kvapkanie vody. Hore je palmový háj, ďalej chodby základne.',exits:{nahoru:'oaza',vychod:'chodba',juh:'prazdna'}},
  chodba:{name:'Úzka chodba',text:'Úzka chodba bunkra a na stene zašifrovaný nápis. Pri stene stojí skrinka s kombinačným zámkom.',exits:{zapad:'vchod',vychod:'oltar'}},
  oltar:{name:'Hangár s prototypom',text:'V hangári stojí na stole hlavný diel prototypu malej ponorky s Walterovou turbínou.',exits:{zapad:'chodba',sever:'vyklenok'}},
  vyklenok:{name:'Výklenok',text:'Malý výklenok za pavučinami, taký tmavý, že v ňom bez svetla nič nenájdeš. Pavúky tu evidentne platia nájomné včas.',exits:{juh:'oltar'}},
  prazdna:{name:'Prázdna miestnosť',text:'„Prázdna miestnosť. Nemci a ich poriadok.“ Sú tu len stopy po debnách a vôňa strojového oleja. Cez stenu však počuť tlmené kroky a hlasy striedajúcej sa stráže.',exits:{sever:'vchod',juh:'komorka',vychod:'predhmlou'}},
  predhmlou:{name:'Široká chodba',text:'„Para, kostra a kód. Klasický nemecký poriadok.“ Široká chodba, z prasknutého potrubia syčí para. Pri stene rozpadlá kostra potápača a nad ňou vyrytý nápis 1V2J1Z1S. Kostra ti zjavne chcela niečo povedať.',exits:{zapad:'prazdna',vychod:'hmla1'}},
  hmla1:{name:'Para',text:'Para všade okolo. Nevidíš nič, len bielu tmu.',exits:{juh:'hmla2',zapad:'predhmlou',sever:'hmla1',vychod:'hmla1'}},
  hmla2:{name:'Para',text:'Stále para. Keby tu bola mačka, bola by vlhká tiež.',exits:{juh:'hmla3',sever:'hmla1',zapad:'hmla2',vychod:'hmla2'}},
  hmla3:{name:'Para',text:'Para, para a zase para. Orientácia podľa syčania.',exits:{zapad:'hmla4',sever:'hmla2',juh:'hmla3',vychod:'hmla3'}},
  hmla4:{name:'Para',text:'Para hustne a syčanie sa ozýva zo všetkých strán. Ešte jeden správny smer, alebo ďalšia biela tma.',exits:{sever:'koniec',vychod:'hmla3',zapad:'hmla4',juh:'hmla4'}},
  koniec:{name:'Koniec chodby',text:'Koniec chodby. Jediná cesta vedie späť do pary, čo je presne taká správa, akú si nechcel počuť.',exits:{juh:'hmla4'}},
  komorka:{name:'Malá komôrka',text:'Malá komôrka s potrubiami a ventilmi. A niečím kovovým pri strope, kam rukou nedosiahneš.',exits:{sever:'prazdna'}},
  hrobka:{name:'Prototyp ponorky',text:'Prototyp je kompletný. Walterova turbína na peroxid vodíka, pohon nezávislý od vzduchu. Stačí naštartovať a zmiznúť pod hladinou.',exits:{nahoru:'oltar'}},
}
export const ITEMS = {
  bic:'Bič', padak:'Padák', uniforma:'nemecká uniforma', kluc:'Kľúč', bateria:'automobilová batéria',
  lopata:'Lopata', baterka:'Baterka', hasak:'Hasák', radio:'prenosná rádiostanica', slovnik:'kódová kniha', mapa:'Mapa',
  diamant1:'katalyzátorová vložka', diamant2:'tlakový ventil', diamant3:'rotor turbíny', diamant4:'regulátor peroxidu', diamant5:'zapaľovacia cievka',
}
export const OBJECTS = {
  sedadla:{name:'Prázdne sedadlá',loc:'kabina',takeMenu:true},
  palma:{name:'kokosová palma',loc:'oaza'},
  auto:{name:'nemecké auto',loc:'tabor'},
  truhla:{name:'ťažká okovaná truhla',loc:'velitel',takeMenu:true},
  rozpis:{name:'rozpis stráží',loc:'velitel',takeMenu:true},
  napis:{name:'nápis na stene',loc:'chodba'},
  skrinka:{name:'kombinačná skrinka',loc:'chodba'},
  sipky:{name:'nápis pri kostre',loc:'predhmlou'},
  vojak:{name:'vojak na veži',loc:'plot'},
  prototyp:{name:'prototyp ponorky',loc:'oltar'},
}
export function initialState(){
  return {
    screen:'title', loc:'lietadlo', inventory:[], worn:false, planeActions:0,
    flags:{}, visited:['lietadlo'], returnVisit:false, altar:0, score:0, message:'', followup:'', silent:false, steps:0, alarmSteps:0,
    itemsAt:{ lietadlo:['bic'], sklad:['lopata','radio','baterka','hasak'], koniec:['diamant3'], komorka:['diamant4'] },
    hidden:{ padak:'sedadla', uniforma:'palma', bateria:'auto' },
  }
}
const clone=s=>JSON.parse(JSON.stringify(s))
function visibleItems(s){ return s.itemsAt[s.loc]||[] }
// Akuzatív pre „Vidíš:“, „Máš u seba:“ aj menu Vezmi/Polož/Preskúmaj/Použi –
// vidíš / máš u seba / vezmi / polož / preskúmaj / použi koho/čo, nie kto/čo.
export const ACC={bic:'bič',padak:'padák',uniforma:'nemeckú uniformu',kluc:'kľúč',bateria:'automobilovú batériu',lopata:'lopatu',baterka:'baterku',hasak:'hasák',radio:'prenosnú rádiostanicu',slovnik:'kódovú knihu',mapa:'mapu',diamant1:'katalyzátorovú vložku',diamant2:'tlakový ventil',diamant3:'rotor turbíny',diamant4:'regulátor peroxidu',diamant5:'zapaľovaciu cievku','Prázdne sedadlá':'prázdne sedadlá','kokosová palma':'kokosovú palmu','nemecké auto':'nemecké auto','ťažká okovaná truhla':'ťažkú okovanú truhlu','rozpis stráží':'rozpis stráží','nápis na stene':'nápis na stene','kombinačná skrinka':'kombinačnú skrinku','nápis pri kostre':'nápis pri kostre','vojak na veži':'vojaka na veži','prototyp ponorky':'prototyp ponorky'}
// Jednotný akuzatívny štítok predmetu vrátane stavovej prípony v zhode s rodom:
// nemeckú uniformu (oblečenú), padák (použitý), baterku (vybitú) / (svieti).
export function itemAccLabel(s,id){
  return (ACC[id]||ITEMS[id].toLowerCase())
    +(id==='uniforma'&&s.worn?' (oblečenú)'
      :id==='padak'&&s.flags?.padakPouzity?' (použitý)'
      :id==='baterka'&&s.flags?.baterkaOn?' (svieti)'
      :id==='baterka'&&s.flags?.baterkaDead?' (vybitú)':'')
}
export function examineTargets(s){
  const objs=Object.entries(OBJECTS).filter(([,o])=>o.loc===s.loc).map(([id,o])=>({id,label:ACC[o.name]||o.name.toLowerCase(),kind:'object'}))
  const its=[...s.inventory,...visibleItems(s)].map(id=>({id,label:itemAccLabel(s,id),kind:'item'}))
  return [...objs,...its]
}
const DIR_PHRASE={sever:'na Severe',juh:'na Juhu',vychod:'na Východe',zapad:'na Západe',nahoru:'Nahor',dolu:'Nadol'}
const EXIT_NAME={kabina:'pilotnú kabínu',lietadlo:'nákladný priestor',vzduch:'otvorený východ',pristatie:'pláž',pust:'pláž',oaza:'palmový háj',plot:'plot',tabor:'dvor základne',sklad:'sklad',velitel:'veliteľovu kajutu',vchod:'núdzový vchod do bunkrov',chodba:'úzku chodbu',oltar:'hangár s prototypom',vyklenok:'výklenok',prazdna:'prázdnu miestnosť',predhmlou:'širokú chodbu',koniec:'koniec chodby',komorka:'malú komôrku',hrobka:'prototyp ponorky'}
export function exitLabels(s){
  if(s.loc.startsWith('hmla')||s.loc==='vzduch') return []
  const labels=[]
  for(const [dir] of DIRS){
    let dest=LOCATIONS[s.loc].exits[dir]
    if(s.loc==='oaza'&&dir==='dolu'&&s.flags.vchod) dest='vchod'
    if(s.loc==='oltar'&&dir==='dolu'&&s.altar>=5) dest='hrobka'
    if(dest&&EXIT_NAME[dest]) labels.push(`${EXIT_NAME[dest]} ${DIR_PHRASE[dir]}`)
  }
  return labels
}
export function visibleParts(s){
  const items=visibleItems(s).map(id=>({id,label:itemAccLabel(s,id)}))
  const objects=Object.values(OBJECTS).filter(o=>o.loc===s.loc&&!(o.name==='prototyp ponorky'&&s.altar>=5)).map(o=>({id:o.name,label:ACC[o.name]||o.name.toLowerCase()}))
  const exits=exitLabels(s).map(label=>({id:label,label}))
  if(s.loc==='vzduch') return [...items,{id:'oblaky',label:'len oblaky a zem, ktorá sa blíži rýchlejšie, než by sa ti páčilo'}]
  return [...items,...objects,...exits]
}
export function visibleList(s){ return visibleParts(s).map(p=>p.label) }
export function emptyVisibleText(s){
  const texts={
    vzduch:'len oblaky a zem, ktorá sa blíži rýchlejšie, než by sa ti páčilo',
    predhmlou:'len paru, ktorá sa tvári, že tu vôbec nie je',
    hmla1:'len paru a vlastné zlé rozhodnutia',
    hmla2:'len paru. A ešte trochu pary, pre istotu',
    hmla3:'len paru, v ktorej sa aj smer cíti osamelo',
    hmla4:'len paru a nádej, že si nešiel v kruhu',
    koniec:'len prázdne miesto po rotore a paru, ktorá si to tu ešte stále užíva',
  }
  return texts[s.loc]||'nič, čo by stálo za pozornosť'
}
function invalidGo(s,dir){
  const inPlane=s.loc==='lietadlo'||s.loc==='kabina'
  if(inPlane){
    if(dir==='dolu') return '„Nadol? Som zvedavý, ako chceš ísť dolu cez podlahu lietadla. Dolu sa padá – a na to je tu východ na východe, keď budeš pripravený. Ak vôbec budeš.“'
    if(dir==='nahoru') return '„Nahor? Tam je strop. Strop je z kovu, ty si z mäsa. Som zvedavý, ktorý z vás dvoch to vzdá prvý.“'
    if(s.loc==='kabina'&&dir==='sever') return '„Na sever? Tam je čelné sklo. Som zvedavý, či si si ho pomýlil s dverami, alebo len skúšaš, koľko toho vydržím.“'
    if(dir==='zapad') return '„Na západ je stena lietadla. Ak ňou prejdeš, napíšem o tebe knihu. Zatiaľ ňou neprejdeš.“'
    return '„Tým smerom v lietadle nič nie je. Okrem pádu. A ten sa blíži aj bez tvojej pomoci, ver mi.“'
  }
  if(s.loc==='pristatie'||s.loc==='oaza'){
    if(dir==='nahoru') return '„Nahor? Tam je len obloha a palmove lístie. Lietadlo už odišlo, ak si si nevšimol.“'
    if(dir==='dolu') return '„Nadol je piesok. Kopanie nechaj na lopatu, nie na nohy.“'
    return '„Tým smerom je len more. Som zvedavý, či chceš plávať, alebo si len zabudol, ako si sem prišiel.“'
  }
  if(s.loc==='tabor'||s.loc==='plot'){
    if(dir==='nahoru') return '„Nahor? Si vonku. Tam je obloha, nie strop. A lietať nevieš, overil som si to pri pristátí.“'
    if(dir==='dolu') return '„Nadol je zem dvora. Bunkre sú síce pod ostrovom, ale tadiaľto sa do nich neprekopeš.“'
  }
  if(s.loc==='plot') return '„Ostnatý drôt nie je skratka, je to plot a stráži ho vojak. Neverím, že ti to musím vysvetľovať ja.“'
  if(dir==='nahoru') return '„Nahor? Strop je betónový, tvoja hlava nie. Som zvedavý, ako dlho ti potrvá, kým na to prídeš sám.“'
  if(dir==='dolu') return '„Nadol tu cesta nevedie. Podlaha je pod tebou a drží. Na rozdiel od mojich nervov.“'
  const variants=[
    '„Tým smerom je stena. Viem to, stena to vie, len ty sa tváriš prekvapene.“',
    '„Tam sa nedá ísť. Skontroloval som to dvakrát, lebo som neveril, že to naozaj skúsiš.“',
    '„Tým smerom nič nie je. Ani tajná chodba, ani poklad. Len tvoja nádej, a tá mi nestačí.“',
    '„Nie. Tadiaľ cesta nevedie. Tvoja istota bola obdivuhodná, ale to je tak všetko.“',
  ]
  return variants[Math.floor(s.steps||0)%variants.length]
}
const RETURN_TEXT={
  lietadlo:'Si naspäť v nákladnom priestore malého dvojmotorového lietadla. Všade lietajú papiere a smeti a príšerne tu ťahá od dokorán otvorených dverí. Motory stoja, z jedného sa dymí, v pilotnej kabíne nikoho niet a lietadlo padá. Východ je na východe.',
  kabina:'Si naspäť v pilotnej kabíne. Cez čelné sklo vidíš pokojné modré more, ktoré znepokojujúco rýchlo zaberá čoraz viac z horizontu. Motory stoja, z jedného sa dymí a ostrovček sa blíži. Poponáhľaj sa.',
  pristatie:'Si naspäť na piesočnej pláži ostrovčeka. Na juhu je palmový háj, inde len more.',
  oaza:'Si naspäť v palmovom háji uprostred ostrovčeka. Za násypom na juhu plot, brána a strážna veža.',
  tabor:'Si naspäť na dvore tajnej nemeckej ponorkovej základne. Z jedálne počuť hlasy, za budovami pochodujú čižmy a staré nemecké auto čaká na dvore.',
  sklad:'Si naspäť v sklade základne. Veci, ktoré sa raz určite zídu, tu stále čakajú.',
  velitel:'Si naspäť v kajute veliteľa základne. Ťažká okovaná truhla stojí v rohu a na stene visí rozpis stráží.',
  vchod:'Si naspäť v núdzovom vchode do bunkrov. Betón, vlhko a kvapkanie vody. Hore je palmový háj.',
  chodba:'Si naspäť v úzkej chodbe bunkra. Na stene zašifrovaný nápis a pri stene skrinka s kombinačným zámkom.',
  prazdna:'Si naspäť v prázdnej miestnosti. Stopy po debnách, vôňa strojového oleja a cez stenu tlmené kroky stráže.',
  predhmlou:'Si naspäť v širokej chodbe. Z prasknutého potrubia syčí para, pri stene kostra potápača a nad ňou nápis 1V2J1Z1S.',
  komorka:'Si naspäť v malej komôrke s potrubiami a ventilmi. Pri strope visí niečo kovové, kam rukou nedosiahneš.',
  hrobka:'Si naspäť v prototype ponorky. Walterova turbína čaká na štart a nad tebou hučí poplach.',
}
export function locationText(s){
  const base=LOCATIONS[s.loc].text
  if(s.loc==='vzduch'){
    const bic=s.inventory.includes('bic'), padak=s.inventory.includes('padak')
    const remark=bic&&padak?'Klobúk mám. Bič mám. Plán nemám.'
      :padak?'Klobúk mám. Bič nemám. Plán tiež nie.'
      :bic?'Klobúk mám. Bič mám. Padák nemám. To je problém.'
      :'Klobúk mám. Bič nemám. Padák tiež nie. Plán zlyhal skôr, než začal.'
    return `„${remark}“ Lietadlo sa bez teba vzďaľuje prekvapivo spokojne. Pod tebou je len more a na juhu malý ostrovček s palmou. ${padak?'Padák treba otvoriť práve teraz, nie o chvíľu.':'Padák by sa zišiel práve teraz, nie o chvíľu.'}`
  }
  if(s.loc==='oaza'){
    if(s.flags.vchod) return (s.returnVisit?'Si naspäť v palmovom háji uprostred ostrovčeka. ':'Palmový háj uprostred ostrovčeka. ')+'Pod palmou je odkrytý núdzový vchod do bunkrov. Za násypom na juhu plot, brána a strážna veža.'
    if(s.flags.uniformaVzaty) return (s.returnVisit?'Si naspäť v palmovom háji uprostred ostrovčeka. ':'Palmový háj uprostred ostrovčeka. ')+((s.itemsAt.oaza||[]).includes('uniforma')?'V tieni palmy leží uniforma, ktorú si tu nechal. Zem pod ňou vyzerá podozrivo mäkko.':'V tieni palmy už uniforma neleží a zem pod ňou vyzerá podozrivo mäkko.')+' Za násypom na juhu plot, brána a strážna veža.'
    return s.returnVisit?RETURN_TEXT.oaza:base
  }
  if(s.loc==='plot'){
    if(s.worn&&s.flags.gateMessage) return s.flags.gateMessage+' Ostnatý drôt, brána a strážna veža.'
    return s.worn
      ? 'Ostnatý drôt, brána a na veži vojak. V uniforme si preňho dôstojník, nie archeológ, takže brána sa otvára bez otázok.'
      : base
  }
  if(s.loc==='oltar'){
    if(s.altar>=5) return 'Prototyp je kompletný a Walterova turbína ticho syčí. Poplach už hučí po celej základni. Dolu vedie cesta do ponorky – a veľa času na obdivovanie nemáš.'
    if(s.altar===0) return 'V hangári stojí na stole hlavný diel prototypu malej ponorky s Walterovou turbínou. Práve ho prerobili a veria, že po poskladaní bude konečne fungovať. Súčiastky ešte nie sú zložené späť. Na severe závesy z pavučín, na západe chodba.'
    return 'Hlavný diel prototypu sa postupne skladá späť, ale ešte nie je kompletný. Na severe závesy z pavučín, na západe chodba.'
  }
  if(s.loc==='vyklenok'){
    if((s.itemsAt.vyklenok||[]).includes('diamant2')) return flashlightLightsHere(s)?'Lúč baterky pretne tmu a zachytí tlakový ventil medzi pavučinami. Presne taký, aký prototyp potrebuje.':'Tlakový ventil medzi pavučinami už poznáš. Presne taký, aký prototyp potrebuje.'
    if(s.flags.ventilVzaty) return 'Výklenok za pavučinami je už prázdny. Pavúky majú opäť celý priestor pre seba.'
    if(s.flags.baterkaDead) return 'Malý výklenok za pavučinami je čierny ako hrob. „Škoda, že mám vybitú baterku. Presne tu by sa zišla.“'
    if(s.inventory.includes('baterka')) return 'Malý výklenok za pavučinami je čierny ako hrob. „Niekde tu predsa musí byť niečo užitočné. Len keby tu tak bolo viac svetla...“'
    return 'Malý výklenok za pavučinami, taký tmavý, že v ňom bez svetla nič nenájdeš. Pavúky tu evidentne platia nájomné včas.'
  }
  if(s.loc==='chodba') return s.flags.skrinka
    ? 'Úzka chodba bunkra, zašifrovaný nápis na stene a otvorená kombinačná skrinka. Zámok už nikoho neprekvapí.'
    : base
  if(s.loc==='sklad'&&!(s.itemsAt.sklad||[]).length) return 'Sklad základne po tvojom nájazde. Zostali len police, prach a pocit, že tu niekto kradol veľmi systematicky.'
  if(s.loc==='velitel') return s.flags.truhla
    ? (s.returnVisit?'':'„Veliteľ má vkus. A otvorenú truhlu.“ ')+'Kajuta veliteľa základne. Na stene visí rozpis stráží a veliteľ je, našťastie, niekde inde.'
    : (s.returnVisit?'Si naspäť v kajute veliteľa základne. Ťažká okovaná truhla v rohu je stále zamknutá a na stene visí rozpis stráží.':base+' Na stene visí rozpis stráží.')
  if(s.loc==='prazdna'&&s.flags.alarm) return 'Prázdna miestnosť už nie je tichá. Cez stenu počuť poplach a kroky stráží, ktoré sa blížia. Toto nie je miesto na postávanie.'
  if(s.loc==='tabor'&&s.flags.alarm) return 'Dvor základne zapĺňa poplach. Hlasy z jedálne zmĺkli a čižmy za budovami sa rozbehli. Uniforma ti teraz kúpi len pár sekúnd.'
  if(s.loc==='koniec'){
    if((s.itemsAt.koniec||[]).includes('diamant3')&&s.flags.rotorUvolneny) return 'Koniec chodby. Rotor turbíny leží povolený na zemi a čaká, kým ho vezmeš. Jediná cesta vedie späť do pary.'
    if(s.flags.rotorVzaty) return 'Koniec chodby. Po rotore zostali len skrutky a mastný odtlačok. Jediná cesta vedie späť do pary.'
    if(s.flags.rotorUvolneny) return 'Koniec chodby. Rotor turbíny je povolený a čaká, kým ho vezmeš. Jediná cesta vedie späť do pary.'
    return 'Koniec chodby. Rotor turbíny je pevne prišraubovaný k potrubiu. Rukou ho nepovolíš. Jediná cesta vedie späť do pary.'
  }
  if(s.loc==='komorka'){
    if((s.itemsAt.komorka||[]).includes('diamant4')&&s.flags.diamantDole) return 'Malá komôrka s potrubiami a ventilmi. Regulátor peroxidu leží na zemi po stretnutí s bičom.'
    if(s.flags.regulatorVzaty) return 'Malá komôrka s potrubiami a ventilmi. Pri strope už nič kovové nevisí.'
    return base
  }
  if(s.loc==='hrobka'&&s.screen==='win') return 'Prototyp zmizol pod hladinou a základňa zostala ďaleko za tebou. Spojenecký čln čaká na dohodnutých súradniciach.'
  if(s.loc==='hrobka'&&s.screen==='dead') return 'Prototyp zmizol pod hladinou, ale bez vysielačky je more príliš veľké a spojenecký čln príliš ďaleko.'
  if((s.loc==='lietadlo'||s.loc==='kabina')&&s.planeActions>=4){
    const warn=s.planeActions>=6?' Lietadlo sa nakláňa čoraz viac a zem sa blíži. Už len chvíľa a vzdá to.':' Lietadlo sa začína nakláňať a horizont stúpa. Veľa času ti neostáva.'
    return (s.returnVisit&&RETURN_TEXT[s.loc]?RETURN_TEXT[s.loc]:base)+warn
  }
  if(s.returnVisit&&RETURN_TEXT[s.loc]) return RETURN_TEXT[s.loc]
  if(s.loc==='hrobka'&&s.flags.started) return 'Walterova turbína beží a prototyp sa chveje ako kôň pred štartom. Nad tebou hučí poplach. Teraz sa ponoriť – alebo sa nechať chytiť v najrýchlejšej konzerve Stredozemného mora.'
  return base
}
function reveal(s,itemId,msg){
  if(s.hidden[itemId]){ delete s.hidden[itemId]; (s.itemsAt[s.loc]??=[]).push(itemId); return msg }
  return 'Nič nové tu nie je.'
}
function addScore(s,flag,points){
  if(!s.flags[flag]){ s.flags[flag]=true; s.score+=points }
}
function startAlarm(s){
  if(!s.flags.alarm){ s.flags.alarm=true; s.alarmSteps=ALARM_STEPS }
}
function die(s,msg){ s.screen='dead'; s.message=msg+' V Stredozemnom mori sa našli len trosky a klobúk, ktorý odmietol vysvetliť, čo sa stalo. Zaslúžená dovolenka sa ruší.'; return s }
function capture(s,msg){ s.screen='dead'; s.endModal=true; s.deferScene=true; s.message=msg+' Oficiálne sa to nestalo: ostrov neexistuje, špión neexistuje a táto správa vlastne tiež nie.'; return s }
export function flashlightLightsHere(s){
  return !!s.flags?.baterkaOn&&(s.inventory.includes('baterka')||(s.itemsAt[s.loc]||[]).includes('baterka'))
}
function revealValve(s){
  if(s.flags.ventilVzaty||(s.itemsAt.vyklenok||[]).includes('diamant2')) return false
  ;(s.itemsAt.vyklenok??=[]).push('diamant2'); s.flags.ventilVideny=true; return true
}

function actInner(prev, action){
  const s=clone(prev); s.message=''; s.followup=''; s.silent=false; s.deferScene=false; s.endModal=false; s.flags??={}; s.itemsAt??={}; s.hidden??={}
  if(s.screen!=='game') return s
  const inPlane=s.loc==='lietadlo'||s.loc==='kabina'
  if(inPlane) s.planeActions++
  const failPlane=()=> inPlane && s.planeActions>=8 && !(s.loc==='lietadlo'&&action.type==='go'&&action.dir==='vychod')
  if(action.type==='go'){
    if((s.loc==='pristatie'||s.loc==='pust')&&s.inventory.includes('padak')&&s.flags.padakPouzity){
      s.message='„Nikam. Ťaháš za sebou použitý padák ako svadobný závoj a ten sa zachytáva o všetko. Polož ho tu na pláži, ďalej ho nepotrebuješ. Ja počkám.“'
      return s
    }
    if(failPlane()) return die(s,'Lietadlo to vzdalo skôr než ty a more si vzalo oboch.')
    if(s.loc==='oaza'&&action.dir==='dolu'){
      if(!s.flags.vchod) s.message='Pod palmou tu zatiaľ žiadny vchod nevidno. Možno by pomohlo kopať.'
      else { s.loc='vchod'; s.message='Zostupuješ núdzovým vchodom do bunkrov.'; s.silent=true }
      return s
    }
    if(s.loc==='oltar'&&action.dir==='dolu'){
      if(s.altar<5) s.message='Prototyp je zatiaľ len konzerva. Ešte nie je kompletný.'
      else { s.loc='hrobka'; s.message='Nastupuješ do prototypu. Walterova turbína čaká na štart.'; s.silent=true }
      return s
    }
    if(s.loc==='vzduch'){ if(s.inventory.includes('padak')){ s.message='„Kam chceš ísť? Padáš. Jediný smer, ktorý ťa zachráni, je otvorený padák. Použi ho, kým je ešte čas.“'; return s } return die(s,'Založil si nový športový odbor: skok do hĺbky bez padáka. Rekord je tvoj, aj keď len nakrátko.') }
    const dest=LOCATIONS[s.loc].exits[action.dir]
    if(!dest){ s.message=invalidGo(s,action.dir); return s }
    s.loc=dest
    if(dest==='plot'&&!s.worn){ s.flags.gateMessage=null; return capture(s,'Vojak nečaká na vysvetlenie. Zajmú ťa skôr, než stihneš povedať svoje meno.') }
    if(dest==='plot'){
      addScore(s,'scoreBase',5)
      const gateMessages=[
        'Vojak zasalutuje a otvorí bránu. Dôstojník je dôstojník, aj keď má pod čiapkou archeológa.',
        'Vojak zasalutuje o niečo pomalšie. Buď je unavený, alebo ťa začína spoznávať. Brána sa otvára.',
        '„Herr Offizier!“ Vojak salutuje a brána sa otvára. Tentoraz sa na teba pozrie o sekundu dlhšie.',
        'Vojak zasalutuje zo zvyku. Brána sa otvára skôr, než stihne premýšľať, koľkokrát si už prešiel.',
      ]
      s.flags.gateCount=(s.flags.gateCount||0)+1
      s.flags.gateMessage=gateMessages[Math.min(s.flags.gateCount-1,gateMessages.length-1)]; s.silent=true
    }
    if(dest==='vyklenok'&&!s.flags.ventilVzaty&&!(s.itemsAt.vyklenok||[]).includes('diamant2')){
      if(flashlightLightsHere(s)&&revealValve(s)) s.message='Lúč baterky zachytí tlakový ventil medzi pavučinami. „Vedel som, že tu niečo je.“'
      else if(s.flags.baterkaDead) s.message='„Škoda, že mám vybitú baterku. V tejto tme by sa zišla presne teraz.“'
      else if(s.inventory.includes('baterka')) s.message='„Niekde tu predsa musí byť niečo užitočné. Len keby tu tak bolo viac svetla...“'
      else s.message='Tma je tu taká hustá, že by sa dala krájať. Niečo tu možno je, len to nevidíš.'
    }
    return s
  }
  if(failPlane()) return die(s,'Lietadlo to vzdalo skôr než ty a more si vzalo oboch.')
  if(action.type==='noop') return s

  if(action.type==='take'){
    if(OBJECTS[action.id]&&OBJECTS[action.id].loc===s.loc){
      const refusals={
        sedadla:'„Sedadlá si do inventára nedáš. Sú priskrutkované a ja odmietam niesť nábytok. Som rozprávač, nie sťahovák.“',
        palma:'„Palmu si nevezmeš. Je zakorenená a ja ti ju nebudem držať, kým ju vytrhneš.“',
        auto:'„Auto si do vrecka nedáš. Ani do inventára. A áno, Nemci by si to všimli, aj keby si sa tváril nenápadne.“',
        truhla:'„Tá truhla sa volá ťažká z dobrého dôvodu. Vezmi si obsah, nie nábytok.“',
        rozpis:'„Rozpis je pripevnený na stene. Prečítaj si ho ako človek, nie ako zlodej kancelárskych potrieb.“',
        napis:'„Nápis zo steny neodtrhneš. Je vyrytý. To je celá jeho osobnosť a ja ju rešpektujem.“',
        skrinka:'„Skrinka je súčasť bunkra. Jej obsah je iná vec – ak otvoríš zámok, čo by som ti vrelo odporúčal.“',
        sipky:'„Nápis pri kostre si nevezmeš. Kostra by protestovala, keby mohla. Ja protestujem za ňu.“',
        vojak:'„Vojaka si nevezmeš. Je na veži, má pušku a ja ti ho držať nebudem.“',
        prototyp:'„Prototyp si nevezmeš. Je to ponorka, nie suvenír. Nastúpiť do nej môžeš, keď bude kompletná.“',
      }
      s.message=refusals[action.id]||'To si vziať nemôžeš.'; return s
    }
    if(!visibleItems(s).includes(action.id)){ s.message='„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'; return s }
    if(action.id==='diamant3'&&!s.flags.rotorUvolneny){ s.message=s.inventory.includes('hasak')?'„Rotor je prišraubovaný. Rukou ho nepovolíš. Som zvedavý, načo nosíš hasák, keď ho nechceš použiť.“':'„Rotor je prišraubovaný. Rukou ho nepovolíš. Chcelo by to hasák – ten zo skladu, ak si ho ešte nevidel.“'; return s }
    if(action.id==='diamant4'&&!s.flags.diamantDole){ s.message=s.inventory.includes('bic')?'„Na súčiastku pri strope rukou nedosiahneš. Skús niečo dlhé a pružné. Bič, napríklad. Ten, čo nosíš všade.“':'„Na súčiastku pri strope rukou nedosiahneš. Skús niečo dlhé a pružné. Bič, napríklad – ak si ho niekde nenechal.“'; return s }
    if(s.inventory.length>=5){ s.message='„Viac neunesieš. Niečo odlož – a pamätaj si kam, lebo ja ti to pripomínať nebudem.“'; return s }
    s.itemsAt[s.loc]=visibleItems(s).filter(i=>i!==action.id)
    s.inventory.push(action.id); s.message=`Vzal si ${ACC[action.id]||ITEMS[action.id].toLowerCase()}.`; s.silent=true
    if(['diamant1','diamant2','diamant3','diamant4'].includes(action.id)) addScore(s,'score_'+action.id,10)
    if(action.id==='uniforma') s.flags.uniformaVzaty=true
    if(action.id==='diamant2') s.flags.ventilVzaty=true
    if(action.id==='diamant3') s.flags.rotorVzaty=true
    if(action.id==='diamant4') s.flags.regulatorVzaty=true
    return s
  }

  if(action.type==='drop'){
    if(!s.inventory.includes(action.id)){ s.message='To nenesieš.'; return s }
    s.inventory=s.inventory.filter(i=>i!==action.id)
    if(action.id==='uniforma') s.worn=false
    ;(s.itemsAt[s.loc]??=[]).push(action.id); s.message=`Položil si ${ACC[action.id]||ITEMS[action.id].toLowerCase()}.`; s.silent=true; return s
  }

  if(action.type==='code'){
    if(s.loc!=='chodba'||s.flags.skrinka){ s.message='Tu žiadna kombinácia nepomôže.'; return s }
    if(action.id==='2Z1S1V'){
      s.flags.skrinka=true; (s.itemsAt.chodba??=[]).push('diamant1')
      s.message='Zámok cvakne na 2Z1S1V a skrinka sa otvorí. Vnútri je katalyzátorová vložka.'
    } else s.message=`Zámok na ${action.id} len urazene cvakne. Táto kombinácia to nie je – a čas beží.`
    return s
  }

  if(action.type==='start'){
    if(s.loc!=='hrobka'||s.altar<5){ s.message='Tu nie je čo štartovať.'; return s }
    if(s.flags.started){ s.message='Turbína už beží. Teraz sa ponoriť.'; return s }
    s.flags.started=true; startAlarm(s)
    s.message='Stlačíš štart. Walterova turbína naskočí, prototyp sa zachveje a nad tebou poplach zosilnie.'
      +(s.flags.radio?' Spojenci vedia, kde ťa čakať.':s.inventory.includes('radio')?' Niečo ti chýba: rádiostanicu máš pri sebe, ale spojencov si nekontaktoval, takže čln nebude vedieť, kde ťa hľadať.':' Niečo ti chýba: bez vysielačky nebude spojenecký čln vedieť, kde ťa hľadať.')
    return s
  }

  if(action.type==='dive'){
    if(s.loc!=='hrobka'||!s.flags.started){ s.message='Najprv treba prototyp naštartovať.'; return s }
    if(s.flags.radio){
      addScore(s,'scoreWin',10); s.screen='win'
      s.message='Prototyp sa ponorí a pod hladinou zmizneš skôr, než základňa stihne pochopiť, čo sa stalo. Na dohodnutých súradniciach čaká spojenecký čln. Svedkovia tvrdia, že sa pri ňom vynorila záhadná ponorka a z nej vystúpil archeológ, ktorému sa dovolenka opäť odkladá.'
    } else {
      s.screen='dead'
      s.message=s.inventory.includes('radio')?'Prototyp sa ponorí a ujdeš. Lenže kam? Rádiostanicu máš pri sebe, ale spojencov si nikdy nekontaktoval, takže nikto nevie, kde ťa čakať. „Keby som im tak bol zavolal, či čo...“ Záhadnú ponorku odvtedy nikto nikdy nenašiel. More mlčí, ako vždy, keď má čo skrývať.':'Prototyp sa ponorí a ujdeš. Lenže kam? Bez vysielačky blúdiš po mori, kým ti nedôjde palivo aj nádej. „Keby som tak mal aspoň vysielačku, či čo...“ Záhadnú ponorku odvtedy nikto nikdy nenašiel. More mlčí, ako vždy, keď má čo skrývať.'
    }
    return s
  }

  if(action.type==='examine'){
    const obj=OBJECTS[action.id]
    if(obj&&obj.loc!==s.loc){ s.message='„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'; return s }
    if(!obj&&!s.inventory.includes(action.id)&&!visibleItems(s).includes(action.id)){ s.message='„To tu nevidíš. Vymyslel si si to, alebo si len skúšal, či si všimnem?“'; return s }
    if(action.id==='sedadla'){ const found=s.hidden.padak; s.message=found?'Prázdne sedadlá. Pod pilotným sedadlom záchranný padák nie je – s tým zjavne už vyskočil. Pod kopilotovým však niečo trčí.':'Prázdne sedadlá. Pod pilotným padák nebol a kopilotov si už našiel. Viac prekvapení tu neskrývam.'; if(found){ reveal(s,'padak',''); s.followup='Pod sedadlom kopilota si objavil padák. No aká to šťastná náhoda! Kopilot tu nikdy nebol – únosca letel sám, a keď motory zlyhali, vyskočil s vlastným padákom. Tento zostal tebe.' } }
    else if(action.id==='palma'){ const found=s.hidden.uniforma; s.message=s.flags.vchod?'Kokosová palma. Pod ňou odkrytý núdzový vchod a v jej tieni už nič ďalšie neskrýva. Aspoň dúfam.':'Kokosová palma. Na kokosy nedosiahneš, ale jej tieň vyzerá podozrivo upratane.'; if(found){ reveal(s,'uniforma',''); s.followup='V tieni palmy leží nemecká dôstojnícka uniforma. Niekto sa tu prezliekal narýchlo a uniformu tu nechal ako pozvánku.' } }
    else if(action.id==='auto'){ const found=s.hidden.bateria; s.message='Starý Mercedes, ktorý už asi nikam nepôjde. Kufor však vyzerá použiteľne.'; if(found){ reveal(s,'bateria',''); s.followup='V kufri je automobilová batéria. Auto nikam nepôjde, ale batéria ešte môže niečo rozbehnúť.' } }
    else if(action.id==='prototyp') s.message=(s.altar>=5?'Prototyp je kompletný. Walterova turbína čaká na štart a cesta dolu do ponorky je otvorená.':'Hlavný diel prototypu malej ponorky s Walterovou turbínou. Súčiastky ešte nie sú všetky zložené späť – chýbajúce nájdeš po bunkroch.')+(s.flags.radio?' Spojenci vedia, kde ťa čakať.':s.inventory.includes('radio')?' „Ešte pred odplávaním musím rádiom dohodnúť so spojencami vyzdvihnutie, inak ma na mori nikto nenájde.“':' „A pred odplávaním treba rádiom dohodnúť so spojencami vyzdvihnutie, inak ma na mori nikto nenájde.“')
    else if(action.id==='vojak') s.message=s.worn?'Vojak na veži salutuje a tvári sa, že dôstojníkov pozná od pohľadu. Nechaj ho pri tom.':'Vojak na veži s puškou. Vyzerá, že strieľa skôr, než sa pýta. Bez uniformy sa k nemu radšej nepribližuj.'
    else if(action.id==='rozpis') s.message='Rozpis stráží: veliteľ je na inšpekcii, stráže sa striedajú a bunkre skontrolujú pri ďalšej obchôdzke. Inými slovami, základňa nebude spať večne – a po poplachu nebude čakať vôbec.'
    else if(action.id==='sipky') s.message='Nápis pri kostre: 1V2J1Z1S. Čísla a svetové strany. Niekto si cestu parou poznačil skôr, než sa v nej stratil.'
    else if(action.id==='skrinka') s.message=s.flags.skrinka
      ? 'Skrinka je otvorená. Zámok už svoje povedal.'
      : s.flags.kombinacia
        ? 'Kombinačný zámok. Kódová kniha ponúka tri kombinácie: 2Z1S1V, 1S2V1Z a 2V1Z1S. Nápis na stene hovorí, ktorá je správna – stačí ju zadať.'
        : 'Skrinka s kombinačným zámkom. Kombináciu musí niekde písať, pravdepodobne zašifrovane.'
    else if(action.id==='napis'){
      if(s.inventory.includes('slovnik')){
        s.flags.kombinacia=true
        s.message='S pomocou kódovej knihy nápis dáva zmysel: správna kombinácia skrinky je 2Z1S1V a kto prototypu vráti všetkých päť súčiastok, ten s ním odíde pod hladinou.'
      } else s.message='Nápis je zašifrovaný. Bez kódovej knihy je to len pekná dekorácia.'
    }
    else if(action.id==='mapa') s.message='Mapa má nadpis WALTER-TURBINE. GEHEIM! Ostrov sa volá VESPERA a pri palmovom háji je červený krížik s nápisom NOTAUSGANG. Na okraji je ceruzkou: Archeológa priviesť živého – starý nápis v bunkri prečíta len on. „Tak preto ten sladký nápoj.“'
    else if(action.id==='truhla') s.message=s.flags.truhla?'Truhla je otvorená.':'Ťažká okovaná truhla. Zamknutá, samozrejme.'
    else if(action.id==='uniforma'&&!s.flags.kluc){
      s.flags.kluc=true
      // Kľúč patrí tam, kde je uniforma: ak ju nesieš, nájdeš ho u seba;
      // ak len leží pred tebou, objaví sa vo Vidíš:. Pri plnom inventári
      // skončí vo Vidíš: tak či tak.
      if(s.inventory.includes('uniforma')&&s.inventory.length<5) s.inventory.push('kluc')
      else (s.itemsAt[s.loc]??=[]).push('kluc')
      s.message='Nemecká dôstojnícka uniforma. Vrecká má hlbšie, než by človek čakal.'
      s.followup='Vo vrecku uniformy je kľúč. Dôstojníci nosia kľúče, archeológovia ich nachádzajú.'
    }
    else if(action.id==='padak') s.message=s.flags.padakPouzity?'Použitý padák. Zachránil ti život a teraz je to len kopa látky, ktorá ťa ťahá k zemi. Doslova.':'Padák. Ešte nepoužitý. Dúfaj, že to tak zostane čo najdlhšie.'
    else if(action.id==='kluc') s.message='Kľúč od truhly. Truhly sa zvyknú otvárať len raz. Zvyknú.'
    else if(action.id==='lopata') s.message='Lopata. Na ostrove, kde sa kope pod palmami, sa lopata nikdy neoplatí zahodiť ďaleko.'
    else if(action.id==='radio') s.message='Rádiostanica. Bez nej je more veľké a spojenecký čln ďaleko.'
    else if(action.id==='bateria') s.message='Batéria. Ťažká ako hriech, ale niečo ňou raz bude treba rozbehnúť.'
    else if(action.id==='bic') s.message='Bič. Ten sa neodkladá. Nikdy.'
    else if(action.id==='baterka') s.message=s.flags.baterkaDead
      ? 'Baterka je vybitá. Svietila presne tak dlho, ako jej batéria dovolila. Ani o sekundu viac.'
      : s.flags.baterkaOn
        ? 'Baterka svieti, ale lúč už nie je najmladší. Vypínač sa zasekol – svieti ďalej, či chceš, alebo nie.'
        : 'Baterka. V bunkroch je tma aj na poludnie, ale batéria v nej už dlho nevydrží. Vypínač drží len v jednej polohe: keď ju raz zapneš, svieti, kým neprestane. Svetlo je na krátku cestu, nie na prechádzku po základni.'
    else if(action.id==='hasak') s.message='Hasák. Na ventily, skrutky a občas aj na argumenty. Samotné nosenie skrutky nepovolí.'
    else if(action.id==='uniforma') s.message='Uniforma. Kým si na ostrove, dôstojníkom sa oplatí zostať.'
    else if(action.id==='slovnik') s.message='Kódová kniha. Nemci píšu všetko zašifrovane, aj nákupné zoznamy.'
    else if(action.id==='diamant1') s.message='Katalyzátorová vložka. Malá, ťažká a zjavne dôležitá.'
    else if(action.id==='diamant2') s.message='Tlakový ventil. Bez neho by turbína syčala na nesprávnych miestach.'
    else if(action.id==='diamant3') s.message=s.flags.rotorVzaty||s.inventory.includes('diamant3')?'Rotor turbíny. Ťažký, mastný a presne taký, aký prototyp potrebuje.':s.flags.rotorUvolneny?'Rotor turbíny je povolený. Skrutky prehrali, hasák vyhral.':'Rotor turbíny. Prišraubovaný tak dôkladne, akoby Nemci tušili, že príde archeológ.'
    else if(action.id==='diamant4') s.message=s.inventory.includes('diamant4')?'Regulátor peroxidu. Dávkuje palivo, ktoré by radšej explodovalo.':s.flags.diamantDole?'Regulátor peroxidu leží na zemi po stretnutí s bičom. Dávkuje palivo, ktoré by radšej explodovalo.':'Regulátor peroxidu visí pri strope, kam rukou nedosiahneš. Dávkuje palivo, ktoré by radšej explodovalo.'
    else if(action.id==='diamant5') s.message='Zapaľovacia cievka. Prvá súčiastka, ktorá ti povedala: toto musíš získať.'
    else s.message='Nič zvláštne na tom nevidíš.'
    return s
  }

  if(action.type==='use'){
    const id=action.id
    if(OBJECTS[id]&&OBJECTS[id].loc===s.loc){
      if(id==='sedadla') s.message='„Posadiť sa? Teraz?! Horizont sa blíži, motory stoja a ty si chceš posedávať. Som urazený. A to som len rozprávač.“'
      else if(id==='palma') s.message='„Palma sa použiť nedá. Tieň ti dá zadarmo, kokosy si nechá. Zmier sa s tým.“'
      else if(id==='auto') s.message='„Auto nenaštartuješ. A aj keby, som zvedavý, kam by si s ním z ostrova išiel.“'
      else if(id==='truhla') s.message='„Použiť truhlu? Tá truhla je ťažká, okovaná a ani s ňou nehneš, nieto aby si ju použil. Truhla nie je nástroj, truhla je nábytok. Som urazený, že ti to musím vysvetľovať.“'
      else if(id==='prototyp') s.message=s.altar>=5?'„Prototyp je kompletný. Choď dolu a naštartuj ho, nie ho hladkaj.“':'„Prototyp ešte nie je kompletný. Použiť ho teraz znamená sedieť v konzerve a dúfať.“'
      else if(id==='vojak') s.message='„Vojaka použiť nevieš. Nie je to páka ani kľúč. A v uniforme ti už salutuje, čo viac chceš?“'
      else if(id==='rozpis') s.message='Rozpis stráží nie je páka. Prečítaj si ho – preskúmaním, ako slušný špión.'
      else if(id==='napis') s.message=s.flags.kombinacia?'„Nápis si už rozlúštil. Stláčať ho ako tlačidlo ti kombináciu nezadá – preskúmaj skrinku.“':'Nápis sa nedá stlačiť ako tlačidlo. Zašifrovaný text chce kódovú knihu, nie silu.'
      else if(id==='skrinka') s.message=s.flags.skrinka?'Skrinka je otvorená.':s.flags.kombinacia?'Preskúmaj skrinku a zadaj kombináciu z kódovej knihy.':'Skrinka má kombinačný zámok. Bez kombinácie je to len kovová krabica s ambíciami.'
      else if(id==='sipky') s.message='Nápis pri kostre nie je kľučka. Kostra ho vyryla na čítanie, nie na otáčanie.'
      else s.message='To tu zjavne nepomôže.'
      return s
    }
    if(!s.inventory.includes(id)){ s.message='„To nenesieš. Najprv si to vezmi, potom sa hraj na odborníka.“'; return s }
    if(id==='padak'&&s.loc==='vzduch'){ s.loc='pristatie'; s.flags.padakPouzity=true; addScore(s,'scoreLand',10); s.message='Padák sa otvorí s trhnutím, ktoré ti pripomenie všetky hriechy. Zem sa spomalí. Žiješ.'; s.silent=true }
    else if(id==='padak'&&s.flags.padakPouzity){ s.message='„Padák je použitý. Druhýkrát ťa nezachráni, aj keby si ho prosil. Polož ho a choď ďalej.“' }
    else if(id==='padak'){ s.inventory=s.inventory.filter(i=>i!==id); s.message='„Výborne. Otvoril si padák tu. Som zvedavý, čím budeš brzdiť, keď budeš padať naozaj – vlastným optimizmom? Padák je minutý, gratulujem.“' }
    else if(id==='uniforma'&&s.worn){ s.message='„Uniformu už máš oblečenú. Dvakrát dôstojníkom nebudeš, ani keby si sa veľmi snažil.“' }
    else if(id==='uniforma'){ s.worn=true; s.message='Uniforma ti sadne až podozrivo dobre. Teraz vyzeráš ako niekto, komu sa otvárajú brány.'; s.silent=true }
    else if(id==='kluc'&&s.loc==='velitel'&&!s.flags.truhla){
      s.flags.truhla=true; addScore(s,'scoreChest',10); (s.itemsAt.velitel??=[]).push('slovnik','mapa','diamant5')
      s.message='Kľúč zapadne a truhla sa otvorí. Vnútri kódová kniha, zapaľovacia cievka a mapa s nadpisom WALTER-TURBINE. GEHEIM! „Walterova turbína? To mi niečo hovorí... Neviem, čo to je, ale chcem to!“'
    }
    else if(id==='radio'){
      if(!s.inventory.includes('bateria')) s.message='Rádiostanica bez batérie mlčí. Veľmi výrečne mlčí.'
      else if(s.flags.radio) s.message='Spojenci už vedia, kde ťa čakať. Opakovať im to netreba.'
      else { s.flags.radio=true; addScore(s,'scoreRadio',10); s.message=s.flags.truhla?'Rádio zapraská a ozvú sa spojenci. Dohodneš súradnice a čas, kam prototyp privedieš; budú čakať s člnom. „A prineste klobúk. Môj je v poriadku, ale istota je istota.“':'Rádio zapraská a ozvú sa spojenci. Dohodneš súradnice a čas, kde ťa budú čakať s člnom, keď sa odtiaľto dostaneš. „A prineste klobúk. Môj je v poriadku, ale istota je istota.“' }
    }
    else if(id==='lopata'&&s.loc==='oaza'&&!s.flags.vchod){ s.flags.vchod=true; s.deferScene=true; s.message='Kopeš pod palmou a lopata narazí na kov. Za chvíľu je odkrytý núdzový vchod do bunkrov.'+(s.flags.truhla?' NOTAUSGANG, presne ako na mape.':' Niekto ho tu schoval veľmi dôkladne.') }
    else if(id==='lopata'&&s.loc==='oaza') s.message='Vchod je už odkrytý. Ďalšie kopanie by bolo len archeológia pre archeológiu.'
    else if(id==='lopata') s.message='„Tu kopať nebudeš. Podlaha bunkra si to neželá a ja tiež nie.“'
    else if(id==='kluc') s.message=s.flags.truhla?'„Kľúč už svoju truhlu otvoril. Druhú tu nemáme, skontroloval som.“':'„Kľúč tu nemá čo otvoriť. Truhla je inde a zámky sa samy nehlásia.“'
    else if(id==='slovnik'&&s.loc==='chodba') s.message=s.flags.kombinacia
      ? 'Kódová kniha ponúka tri kombinácie. Preskúmaj skrinku a jednu zadaj.'
      : 'Kódová kniha sama nestačí. Najprv treba preskúmať nápis na stene.'
    else if(id==='slovnik') s.message='„Kódovú knihu čítaš, nepoužívaš ako páku. Zašifrovaný nápis je v úzkej chodbe.“'
    else if(id==='bic'&&s.loc==='komorka'&&!s.flags.diamantDole){
      s.flags.diamantDole=true
      s.message='Bič praskne, regulátor peroxidu sa odtrhne od stropu a spadne na zem. Klasika nikdy nesklame.'; s.deferScene=true
    }
    else if(id==='baterka'){
      if(s.flags.baterkaDead) s.message='Baterka je vybitá. „Škoda. Zapol som ju priskoro.“'
      else if(s.flags.baterkaOn) s.message='Vypínač sa zasekol. Baterka svieti ďalej, či chceš, alebo nie – a batéria sa míňa.'
      else {
        s.flags.baterkaOn=true; s.flags.baterkaSteps=FLASHLIGHT_STEPS
        s.message='Zapneš baterku. Lúč je slabý a vypínač sa zasekol v polohe zapnuté. Svieti, kým batéria vydrží.'; s.silent=true
        if(s.loc==='vyklenok'&&revealValve(s)){ s.message+=' V tme sa zaleskne tlakový ventil medzi pavučinami.'; s.silent=false }
      }
    }
    else if(id==='hasak'&&s.loc==='koniec'&&!s.flags.rotorUvolneny&&!s.flags.rotorVzaty){
      s.flags.rotorUvolneny=true
      s.message='Hasák zapadne, skrutky povolia a rotor turbíny je voľný. Teraz ho môžeš vziať.'
    }
    else if(id==='hasak') s.message='Hasák tu nemá čo povoliť. Zatiaľ.'
    else if(id==='bic'&&(s.loc==='lietadlo'||s.loc==='kabina')) s.message='„Bič v padajúcom lietadle? Prásknuť ním môžeš, ale horizont sa tým nespomalí. Navrhujem padák. Len taký nápad.“'
    else if(id==='bic') s.message='„Bič tu nemá čo zraziť. Šetri si klasiku na správnu chvíľu, nie na predvádzanie.“'
    else if(id==='mapa') s.message='Mapu použiť znamená čítať ju. Preskúmaj ju.'
    else if(id.startsWith('diamant')&&s.loc==='oltar'){
      s.inventory=s.inventory.filter(i=>i!==id); s.altar++
      if(s.altar>=5){
        addScore(s,'scoreComplete',15); const alarmUzBezal=!!s.flags.alarm; startAlarm(s)
        s.message='Správne použitá súčiastka zapadne presne tam, kam patrí, a Walterova turbína sa s tichým syčaním prebudí. '+(alarmUzBezal?'Poplach už hučí a stráže sa blížia.':'Vtom sa rozhučí poplach a stráže sa rozbehnú.')+' „Tak a teraz rýchlo preč.“'
      } else s.message={
        diamant1:'Správne použitá katalyzátorová vložka zapadne do komory a peroxid začne potichu syčať. Prototyp ožíva.',
        diamant2:'Správne použitý tlakový ventil dosadne na potrubie a syčanie sa upokojí do pravidelného rytmu.',
        diamant3:'Správne použitý rotor turbíny zapadne na hriadeľ a pootočí sa, akoby sa tešil na more.',
        diamant4:'Správne použitý regulátor peroxidu cvakne do držiaka a dávkovanie má konečne kto strážiť.',
        diamant5:'Správne použitá zapaľovacia cievka zapadne a niekde vnútri to ticho zapraská iskrou.',
      }[id]||'Správne použitá súčiastka zapadne presne tam, kam patrí.'
    }
    else if(id.startsWith('diamant')) s.message='„Súčiastku treba použiť v hangári pri prototype, nie tu. Tu je to len drahý kus kovu a tvoja nádej.“'
    else if(id==='bateria') s.message=s.flags.radio?'Batéria už rádiostanicu rozbehla. Viac od nej nechci, odviedla si svoje.':'Batéria sama nič nerozbehne. Potrebuje rádiostanicu a dôvod.'
    else s.message='„To tu nepomôže. Hovorím ti to urazene, lebo ironicky by to povedal Indy a ten má dosť práce s prežívaním.“'
    return s
  }
  return s
}

function appendMsg(s,text){ s.message=s.message?s.message+' '+text:text; s.silent=false }
export function act(prev, action){
  const wasAlarm=!!prev.flags?.alarm
  const wasFlashlightOn=!!prev.flags?.baterkaOn
  const s=actInner(prev,action)
  if(prev.screen!=='game') return s
  s.visited??=['lietadlo']
  if(s.loc!==prev.loc){
    s.returnVisit=s.visited.includes(s.loc)
    if(!s.returnVisit) s.visited.push(s.loc)
  }
  const weight=(action.type==='take'||action.type==='drop')?0.5
    :action.type==='go'?(s.loc!==prev.loc?1:0.5)
    :1
  s.steps=(prev.steps||0)+weight
  if(s.screen!=='game') return s

  if(wasFlashlightOn&&s.flags.baterkaOn){
    s.flags.baterkaSteps=(s.flags.baterkaSteps??FLASHLIGHT_STEPS)-weight
    const baterkaNearby=s.inventory.includes('baterka')||(s.itemsAt[s.loc]||[]).includes('baterka')
    if(s.flags.baterkaSteps<=0){
      s.flags.baterkaOn=false; s.flags.baterkaDead=true; s.flags.baterkaSteps=0
      if(baterkaNearby) appendMsg(s,'Baterka zhasne. Vypínač cvakne naprázdno.')
    } else if(s.flags.baterkaSteps<=3&&(prev.flags.baterkaSteps??FLASHLIGHT_STEPS)>3){
      if(baterkaNearby) appendMsg(s,'Svetlo baterky citeľne slabne.')
    } else if(s.flags.baterkaSteps<=1&&(prev.flags.baterkaSteps??FLASHLIGHT_STEPS)>1){
      if(baterkaNearby) appendMsg(s,'Baterka už len bliká.')
    }
  }

  if(wasAlarm){
    s.alarmSteps=(prev.alarmSteps||ALARM_STEPS)-weight
    if(s.alarmSteps<=0){
      return capture(s,'Poplach neutícha. Kroky stráží sú už za dverami a uniforma tentoraz nepomôže. Zajmú ťa skôr, než stihneš zmiznúť pod hladinou.')
    }
    if(s.alarmSteps<=3&&prev.alarmSteps>3) appendMsg(s,'Kroky stráží sa blížia.')
    else if(s.alarmSteps<=2&&prev.alarmSteps>2) appendMsg(s,'Kroky stráží sú už za dverami.')
    else if(s.alarmSteps<=1&&prev.alarmSteps>1) appendMsg(s,'Stráže už vchádzajú. Teraz alebo nikdy.')
  } else if(!s.flags.alarm&&s.steps>=STEP_LIMIT){
    startAlarm(s)
    appendMsg(s,'Vtom sa základňou rozhučí poplach. Obchôdzka našla stopy po archeológovi a stráže sa rozbehnú. Ak chceš ujsť, teraz.')
  } else if(!s.flags.alarm){
    if(prev.steps<93&&s.steps>=93) appendMsg(s,'Z diaľky počuť striedanie stráží. Základňa nebude spať večne.')
    else if(prev.steps<106&&s.steps>=106) appendMsg(s,'Kroky obchôdzky sú bližšie než pred chvíľou. Blúdenie bez plánu sa začína predražovať.')
    else if(prev.steps<116&&s.steps>=116) appendMsg(s,'Niekde nad tebou sa otvárajú dvere a hlasy znejú podozrivo. Poplach visí vo vzduchu.')
  }
  return s
}
export const DIRS=[['sever','Sever'],['juh','Juh'],['vychod','Východ'],['zapad','Západ'],['nahoru','Nahor'],['dolu','Nadol']]
