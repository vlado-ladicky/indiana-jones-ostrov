import { describe, it, expect } from 'vitest'
import {
  initialState,
  act,
  LOCATIONS,
  ITEMS,
  OBJECTS,
  locationText,
  visibleList,
  STEP_LIMIT,
  ALARM_STEPS,
  examineTargets,
  ACC,
  itemAccLabel,
} from '../src/game'
const start = (): GameState => ({ ...initialState(), screen: 'game' })
import { isItem, type GameState, type Action } from '../src/game'
type ToStep<T extends Action> = T extends { dir: infer D }
  ? [T['type'], D]
  : T extends { id: infer I }
    ? [T['type'], I]
    : [T['type']]
type Step =
  ToStep<Exclude<Action, { type: 'answer' }>> | ['answer', Extract<Action, { type: 'answer' }>]
const run = (s: GameState, steps: Step[]) => steps.reduce((st, step) => act(st, toAction(step)), s)
function toAction([type, x]: Step): Action {
  switch (type) {
    case 'answer':
      return x
    case 'go':
      return { type, dir: x }
    case 'drop':
      return { type, id: x }
    case 'code':
      return { type, id: x }
    case 'use':
    case 'examine':
    case 'take':
      return { type, id: x }
    default:
      return { type }
  }
}

describe('lietadlo – limit 8 akcií', () => {
  it('správny únik prežije', () => {
    const s = run(start(), [
      ['take', 'bic'],
      ['go', 'sever'],
      ['examine', 'sedadla'],
      ['take', 'padak'],
      ['go', 'juh'],
      ['go', 'vychod'],
      ['use', 'padak'],
    ])
    expect(s.loc).toBe('pristatie')
    expect(s.screen).toBe('game')
    expect(s.score).toBe(10)
  })
  it('zbytočná akcia navyše = havária a novinový článok', () => {
    const s = run(start(), [
      ['take', 'bic'],
      ['go', 'sever'],
      ['examine', 'sedadla'],
      ['take', 'padak'],
      ['examine', 'bic'],
      ['examine', 'bic'],
      ['examine', 'bic'],
      ['examine', 'bic'],
    ])
    expect(s.screen).toBe('dead')
    expect(s.message).not.toMatch(/Noviny zajtra/)
  })
})

describe('pravidlá a míľniky', () => {
  it('inventár max 5 a položiť sa dá len nesená vec', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['bic', 'padak', 'uniforma', 'kluc', 'bateria']
    s = act(s, { type: 'take', id: 'lopata' })
    expect(s.inventory).toHaveLength(5)
    expect(s.message).toMatch(/neunesieš/)
    s = act(s, { type: 'drop', id: 'hasak' })
    expect(s.message).toMatch(/nenesieš/)
    expect(s.altar).toBe(0)
  })
  it('plot bez uniformy znamená zajatie, s oblečenou púšťa a dáva 5 bodov', () => {
    let s = start()
    s.loc = 'oaza'
    s = act(s, { type: 'go', dir: 'juh' })
    expect(s.screen).toBe('dead')
    expect(s.message).toMatch(/špión/)
    let s2 = start()
    s2.loc = 'oaza'
    s2.worn = true
    s2.inventory = ['uniforma']
    s2.score = 10
    s2 = act(s2, { type: 'go', dir: 'juh' })
    expect(s2.loc).toBe('plot')
    expect(s2.screen).toBe('game')
    expect(s2.score).toBe(15)
  })
  it('rádio bez batérie nefunguje, s batériou dáva 10 bodov len raz', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['radio']
    s = act(s, { type: 'use', id: 'radio' })
    expect(s.flags.radio).toBeUndefined()
    expect(s.score).toBe(0)
    s.inventory.push('bateria')
    s.flags.mapRead = true
    s = act(s, { type: 'answer', puzzle: 'signal', choice: 0 })
    expect(s.flags.radio).toBe(true)
    expect(s.score).toBe(10)
    s = act(s, { type: 'use', id: 'radio' })
    expect(s.score).toBe(10)
  })
  it('piata súčiastka spustí poplach a otvorí prototyp', () => {
    let s = start()
    s.loc = 'oltar'
    s.altar = 4
    s.inventory = ['diamant5']
    s.score = 75
    s = act(s, { type: 'use', id: 'diamant5' })
    expect(s.altar).toBe(5)
    expect(s.score).toBe(90)
    expect(s.flags.alarm).toBe(true)
    expect(s.alarmSteps).toBe(ALARM_STEPS)
    expect(locationText(s)).toMatch(/kompletný/)
    s = act(s, { type: 'go', dir: 'dolu' })
    expect(s.loc).toBe('hrobka')
  })
  it('para: kód 1V2J1Z1S vedie k rotoru a cesta von je jeho opak', () => {
    let s = start()
    s.loc = 'predhmlou'
    expect(locationText(s)).toMatch(/1V2J1Z1S/)
    expect(locationText(s)).not.toMatch(/←|→|↑/)
    for (const dir of ['vychod', 'juh', 'juh', 'zapad', 'sever'] as const)
      s = act(s, { type: 'go', dir })
    expect(s.loc).toBe('koniec')
    expect(s.itemsAt.koniec).toContain('diamant3')
    for (const dir of ['juh', 'vychod', 'sever', 'sever', 'zapad'] as const)
      s = act(s, { type: 'go', dir })
    expect(s.loc).toBe('predhmlou')
  })
})

describe('hádanky ako interakcie', () => {
  it('kombinácia sa musí zadať; zlá stojí ťah, správna otvorí skrinku', () => {
    let s = start()
    s.loc = 'chodba'
    s.inventory = ['slovnik']
    expect(s.itemsAt.chodba || []).not.toContain('diamant1')
    s = act(s, { type: 'examine', id: 'napis' })
    expect(s.flags.kombinacia).toBe(true)
    const before = s.steps
    s = act(s, { type: 'code', id: '1S2V1Z' })
    expect(s.flags.skrinka).toBeUndefined()
    expect(s.steps).toBe(before + 1)
    s = act(s, { type: 'code', id: '2Z1S1V' })
    expect(s.flags.skrinka).toBe(true)
    expect(s.itemsAt.chodba).toContain('diamant1')
    // Objav zo skrinky ide cez modál ako obsah truhly, nie ticho – inak by
    // katalyzátorová vložka pribudla do Vidíš bez 300 ms pauzy a fade-in.
    expect(s.silent).toBe(false)
    expect(s.message).toMatch(/katalyzátorová vložka/)
  })
  it('ventil bez zapnutej baterky nevidno; zapnutá pred výklenkom ho ukáže', () => {
    let s = start()
    s.loc = 'oltar'
    s.inventory = ['baterka']
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.itemsAt.vyklenok || []).not.toContain('diamant2')
    expect(s.message).toMatch(/viac svetla/)
    s = act(s, { type: 'go', dir: 'juh' })
    s = act(s, { type: 'use', id: 'baterka' })
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.itemsAt.vyklenok).toContain('diamant2')
    s = act(s, { type: 'take', id: 'diamant2' })
    expect(s.inventory).toContain('diamant2')
    expect(s.score).toBe(10)
  })
  it('baterka zapnutá až vo výklenku objaví ventil cez modál ako vstup so svietiacou baterkou', () => {
    let s = start()
    s.loc = 'vyklenok'
    s.inventory = ['baterka']
    s = act(s, { type: 'use', id: 'baterka' })
    expect(s.itemsAt.vyklenok).toContain('diamant2')
    expect(s.silent).toBe(false)
    expect(s.message).toMatch(/tlakový ventil/)
  })
  it('baterka zapnutá príliš skoro sa vybije a ventil prehliadne', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['baterka']
    s = act(s, { type: 'use', id: 'baterka' })
    for (let i = 0; i < 10; i++) s = act(s, { type: 'examine', id: 'baterka' })
    expect(s.flags.baterkaDead).toBe(true)
    expect(s.flags.baterkaOn).toBe(false)
    s.loc = 'oltar'
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.itemsAt.vyklenok || []).not.toContain('diamant2')
    expect(s.message).toMatch(/vybitú baterku/)
    expect(locationText(s)).toMatch(/vybitú baterku/)
  })
  it('preskúmanie baterky varuje, že batéria dlho nevydrží', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['baterka']
    s = act(s, { type: 'examine', id: 'baterka' })
    expect(s.message).toMatch(/batéria.*dlho nevydrží/i)
  })
  it('hasák treba použiť na rotor, samotné nosenie nestačí', () => {
    let s = start()
    s.loc = 'koniec'
    s.inventory = ['hasak']
    s = act(s, { type: 'take', id: 'diamant3' })
    expect(s.inventory).not.toContain('diamant3')
    expect(s.message).toMatch(/Rotor je prišraubovaný/)
    s = act(s, { type: 'answer', puzzle: 'pressure', choice: 2 })
    expect(s.flags.rotorUvolneny).toBe(true)
    s = act(s, { type: 'take', id: 'diamant3' })
    expect(s.inventory).toContain('diamant3')
  })
  it('regulátor v komôrke je viditeľný, ale rukou nedosiahnuteľný', () => {
    let s = start()
    s.loc = 'komorka'
    s.inventory = ['bic']
    expect(s.itemsAt.komorka).toContain('diamant4')
    s = act(s, { type: 'take', id: 'diamant4' })
    expect(s.inventory).not.toContain('diamant4')
    expect(s.message).toMatch(/nedosiahneš/)
    s = act(s, { type: 'use', id: 'bic' })
    s = act(s, { type: 'take', id: 'diamant4' })
    expect(s.inventory).toContain('diamant4')
  })
})

describe('tlak: globálny limit a poplach', () => {
  it('po limite ťahov sa spustí poplach a po ďalších ťahoch zajatie s článkom', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['bic']
    s.steps = STEP_LIMIT - 1
    s = act(s, { type: 'examine', id: 'bic' })
    expect(s.flags.alarm).toBe(true)
    expect(s.alarmSteps).toBe(ALARM_STEPS)
    expect(s.message).toMatch(/poplach/)
    for (let i = 0; i < ALARM_STEPS; i++) s = act(s, { type: 'examine', id: 'bic' })
    expect(s.screen).toBe('dead')
    expect(s.message).toMatch(/Zajmú ťa/)
    expect(s.message).not.toMatch(/Noviny zajtra/)
  })
  it('po poplachu z piatej súčiastky stačí malá rezerva na Štart a Ponoriť sa', () => {
    let s = start()
    s.loc = 'oltar'
    s.altar = 4
    s.inventory = ['diamant5']
    s.flags.radio = true
    s.score = 75
    s = act(s, { type: 'use', id: 'diamant5' })
    expect(s.score).toBe(90)
    s = run(s, [['go', 'dolu'], ['start'], ['dive']])
    expect(s.screen).toBe('win')
    expect(s.score).toBe(100)
    expect(s.message).not.toMatch(/Noviny zajtra/)
  })
  it('štart bez vysielačky varuje a ponorenie bez nej končí článkom', () => {
    let s = start()
    s.loc = 'hrobka'
    s.altar = 5
    s.flags.alarm = true
    s.alarmSteps = ALARM_STEPS
    s = act(s, { type: 'start' })
    expect(s.message).toMatch(/bez vysielačky/)
    s = act(s, { type: 'dive' })
    expect(s.screen).toBe('dead')
    expect(s.message).toMatch(/prázdnu ponorku/)
    expect(s.message).not.toMatch(/Noviny zajtra/)
  })
})

describe('texty a stav', () => {
  it('hráčske texty neobsahujú zvyšky premenovania', () => {
    const texts = [
      ...Object.values(LOCATIONS).map((l) => l.name + ' ' + l.text),
      ...Object.values(ITEMS),
      ...Object.values(OBJECTS).map((o) => o.name),
    ].join(' ')
    expect(texts).not.toMatch(/púšť|oáza|diamant|náhrdelník|faraón|Tentorazz/i)
  })
  it('texty reagujú na stav a nezobrazujú chýbajúce súčiastky ani ťahy', () => {
    let s = start()
    s.loc = 'oltar'
    s.altar = 3
    expect(locationText(s)).toMatch(/ešte nie je kompletný/)
    expect(locationText(s)).not.toMatch(/Chýba|\d+ z 5/)
    s.loc = 'plot'
    s.worn = true
    expect(locationText(s)).toMatch(/dôstojník/)
    expect(locationText(s)).not.toMatch(/Bez správneho oblečenia/)
    s.loc = 'oaza'
    s.flags.vchod = true
    expect(locationText(s)).toMatch(/odkrytý núdzový vchod/)
    s.loc = 'hrobka'
    s.screen = 'win'
    s.flags.started = true
    expect(locationText(s)).toMatch(/zmizol pod hladinou/)
    expect(Object.keys(LOCATIONS.pristatie.exits)).toEqual(['juh'])
    expect(Object.keys(LOCATIONS.oaza.exits).sort()).toEqual(['juh', 'sever'])
  })
})

describe('stavové chyby od kritika 84 %', () => {
  it('vzduch netvrdí, že Indy má bič, keď ho nevzal', () => {
    let s = start()
    s.loc = 'vzduch'
    s.inventory = ['padak']
    expect(locationText(s)).toMatch(/Bič nemám/)
    expect(locationText(s)).not.toMatch(/Bič mám/)
    s.inventory = ['bic', 'padak']
    expect(locationText(s)).toMatch(/Bič mám/)
    s.inventory = []
    expect(locationText(s)).toMatch(/Padák tiež nie/)
  })
  it('položená svietiaca baterka nehlási varovania o niekoľko miestností ďalej', () => {
    let s = start()
    s.loc = 'oltar'
    s.inventory = ['baterka']
    s = act(s, { type: 'use', id: 'baterka' })
    s = act(s, { type: 'drop', id: 'baterka' })
    s.flags.baterkaSteps = 4
    s = act(s, { type: 'go', dir: 'zapad' })
    expect(s.flags.baterkaSteps).toBe(3)
    expect(s.message).not.toMatch(/Svetlo baterky citeľne slabne/)
    s.flags.baterkaSteps = 1
    s = act(s, { type: 'go', dir: 'zapad' })
    expect(s.flags.baterkaDead).toBe(true)
    expect(s.message).not.toMatch(/Baterka zhasne/)
  })
})

describe('rádio pred otvorením truhly', () => {
  it('nezmieňuje prototyp, o ktorom Indy ešte nevie', () => {
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['radio', 'bateria']
    s = act(s, { type: 'use', id: 'radio' })
    expect(s.flags.contact).toBe(true)
    expect(s.flags.radio).toBeUndefined()
    expect(s.message).not.toMatch(/prototyp|súradnice/)
    let s2 = start()
    s2.loc = 'sklad'
    s2.inventory = ['radio', 'bateria']
    s2.flags.truhla = true
    s2 = act(s2, { type: 'use', id: 'radio' })
    expect(s2.flags.radio).toBeUndefined()
    expect(s2.message).toMatch(/mapu/)
  })
})

describe('mobilné UI – logika', () => {
  it('Vidíš končí východmi a v lietadle sa nedá ísť dolu', () => {
    let s = start()
    expect(visibleList(s)).toEqual([
      'bič',
      'pilotnú kabínu na Severe',
      'otvorený východ na Východe',
    ])
    s = act(s, { type: 'go', dir: 'dolu' })
    expect(s.loc).toBe('lietadlo')
    expect(s.message).toMatch(/Som zvedavý, ako chceš ísť dolu/)
    s = act(start(), { type: 'go', dir: 'sever' })
    expect(visibleList(s)).toEqual(['prázdne sedadlá', 'nákladný priestor na Juhu'])
    s = act(s, { type: 'examine', id: 'sedadla' })
    expect(s.followup).toMatch(/objavil padák/)
    expect(visibleList(s)).toEqual(['padák', 'prázdne sedadlá', 'nákladný priestor na Juhu'])
  })
  it('nevzateľné objekty a zbytočné použitie majú kontextové hlášky a počítajú sa ako akcia', () => {
    let s = start()
    s.loc = 'kabina'
    s.inventory = ['bic']
    const steps = s.steps
    s = act(s, { type: 'take', id: 'sedadla' })
    expect(s.message).toMatch(/priskrutkované/)
    expect(s.steps).toBe(steps + 0.5)
    s = act(s, { type: 'use', id: 'sedadla' })
    expect(s.message).toMatch(/Posadiť sa\? Teraz\?/)
    s = act(s, { type: 'use', id: 'bic' })
    expect(s.message).toMatch(/Bič v padajúcom lietadle/)
  })
  it('úspešné Vezmi/Polož je tiché a vojak obmieňa hlášky', () => {
    let s = act(start(), { type: 'take', id: 'bic' })
    expect(s.silent).toBe(true)
    s = act(s, { type: 'drop', id: 'bic' })
    expect(s.silent).toBe(true)
    expect(s.itemsAt.lietadlo).toContain('bic')
    let g = start()
    g.loc = 'oaza'
    g.worn = true
    g.inventory = ['uniforma']
    const messages = []
    for (let i = 0; i < 3; i++) {
      g = act(g, { type: 'go', dir: 'juh' })
      messages.push(locationText(g))
      g = act(g, { type: 'go', dir: 'sever' })
    }
    expect(new Set(messages).size).toBe(3)
  })
  it('prechody a viditeľné úspechy sú tiché, vojakova hláška je v popise scény', () => {
    let g = start()
    g.loc = 'oaza'
    g.worn = true
    g.inventory = ['uniforma']
    g = act(g, { type: 'go', dir: 'juh' })
    expect(g.silent).toBe(true)
    expect(locationText(g)).toMatch(/Vojak zasalutuje/)
    g = act(g, { type: 'go', dir: 'sever' })
    g = act(g, { type: 'go', dir: 'juh' })
    expect(locationText(g)).toMatch(/pomalšie/)
    let s = start()
    s.loc = 'oaza'
    s.inventory = ['lopata']
    s = act(s, { type: 'use', id: 'lopata' })
    expect(s.silent).toBeFalsy()
    expect(s.deferScene).toBe(true)
    expect(JSON.stringify(visibleList(s))).toMatch(/núdzový vchod/)
    s = act(s, { type: 'go', dir: 'dolu' })
    expect(s.loc).toBe('vchod')
    expect(s.silent).toBe(true)
    let u = start()
    u.loc = 'oaza'
    u.inventory = ['uniforma']
    u = act(u, { type: 'use', id: 'uniforma' })
    expect(u.worn).toBe(true)
    expect(u.silent).toBe(true)
  })
})

describe('návratové popisy', () => {
  it('návrat do scény má iný popis bez poznámky a jednorazových informácií', () => {
    let s = start()
    expect(locationText(s)).toMatch(/Prebral si sa/)
    s = act(s, { type: 'take', id: 'bic' })
    s = act(s, { type: 'go', dir: 'sever' })
    expect(locationText(s)).toMatch(/To ticho sa mi nepáči/)
    s = act(s, { type: 'examine', id: 'sedadla' })
    s = act(s, { type: 'take', id: 'padak' })
    s = act(s, { type: 'go', dir: 'juh' })
    expect(locationText(s)).toMatch(/^Si naspäť v nákladnom priestore/)
    expect(locationText(s)).not.toMatch(/Prebral si sa|nápoj/)
    s = act(s, { type: 'go', dir: 'sever' })
    expect(locationText(s)).toMatch(/^Si naspäť v pilotnej kabíne/)
    expect(locationText(s)).not.toMatch(/To ticho|unášali/)
    let o = start()
    o.loc = 'pristatie'
    o.visited = ['lietadlo', 'pristatie']
    o = act(o, { type: 'go', dir: 'juh' })
    expect(locationText(o)).toMatch(/Palma\. Vždy je to palma/)
    o = act(o, { type: 'go', dir: 'sever' })
    o = act(o, { type: 'go', dir: 'juh' })
    expect(locationText(o)).toMatch(/^Si naspäť v palmovom háji/)
    expect(locationText(o)).not.toMatch(/Vždy je to palma/)
  })
})
describe('celý víťazný postup', () => {
  it('od lietadla po ponorenie = výhra 100 % s limitom inventára 5', () => {
    const steps: Step[] = [
      ['take', 'bic'],
      ['go', 'sever'],
      ['examine', 'sedadla'],
      ['take', 'padak'],
      ['go', 'juh'],
      ['go', 'vychod'],
      ['use', 'padak'],
      ['drop', 'padak'],
      ['go', 'juh'],
      ['examine', 'palma'],
      ['take', 'uniforma'],
      ['examine', 'uniforma'],
      ['use', 'uniforma'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['examine', 'auto'],
      ['take', 'bateria'],
      ['go', 'zapad'],
      ['take', 'radio'],
      ['use', 'radio'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['use', 'kluc'],
      ['examine', 'mapa'],
      ['answer', { type: 'answer', puzzle: 'signal', choice: 0 }],
      ['drop', 'radio'],
      ['drop', 'bateria'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['take', 'lopata'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['drop', 'kluc'],
      ['take', 'slovnik'],
      ['take', 'diamant5'],
      ['go', 'zapad'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['use', 'lopata'],
      ['drop', 'lopata'],
      ['drop', 'bic'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['go', 'zapad'],
      ['take', 'hasak'],
      ['take', 'baterka'],
      ['go', 'vychod'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['use', 'baterka'],
      ['go', 'dolu'],
      ['go', 'vychod'],
      ['examine', 'napis'],
      ['code', '2Z1S1V'],
      ['drop', 'slovnik'],
      ['take', 'diamant1'],
      ['go', 'vychod'],
      ['use', 'diamant1'],
      ['go', 'sever'],
      ['take', 'diamant2'],
      ['go', 'juh'],
      ['use', 'diamant2'],
      ['use', 'diamant5'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['go', 'nahoru'],
      ['take', 'bic'],
      ['go', 'dolu'],
      ['go', 'juh'],
      ['answer', { type: 'answer', puzzle: 'stone', choice: 1 }],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['go', 'zapad'],
      ['go', 'sever'],
      ['answer', { type: 'answer', puzzle: 'pressure', choice: 2 }],
      ['drop', 'baterka'],
      ['take', 'diamant3'],
      ['go', 'juh'],
      ['go', 'vychod'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['go', 'juh'],
      ['use', 'bic'],
      ['drop', 'hasak'],
      ['take', 'diamant4'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['use', 'diamant3'],
      ['use', 'diamant4'],
      ['go', 'dolu'],
      ['start'],
      ['dive'],
    ]
    let s = start()
    for (const step of steps) {
      s = act(s, toAction(step))
      expect(s.inventory.length).toBeLessThanOrEqual(5)
      expect(s.screen).not.toBe('dead')
    }
    expect(s.screen).toBe('win')
    expect(s.score).toBe(100)
    expect(s.loc).toBe('hrobka')
    expect(steps.length).toBe(98)
    expect(s.steps).toBe(86)
    expect(s.steps).toBeLessThan(STEP_LIMIT)
  })
})

describe('opravy po čerstvom kritikovi', () => {
  it('návrat do výklenku s už viditeľným ventilom neopakuje hlášku o tme', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'oltar'
    s.inventory = ['baterka']
    s.flags.baterkaOn = true
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.loc).toBe('vyklenok')
    expect(s.message).toMatch(/tlakový ventil/)
    s = act(s, { type: 'go', dir: 'juh' })
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.loc).toBe('vyklenok')
    expect(s.message || '').not.toMatch(/svetla|tme|baterku/)
  })
  it('zajatie pri plote bez uniformy nezobrazuje salutujúceho vojaka', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'oaza'
    s.flags.gateMessage = 'Vojak zasalutuje a otvorí bránu.'
    s = act(s, { type: 'go', dir: 'juh' })
    expect(s.screen).toBe('dead')
    expect(locationText(s)).not.toMatch(/zasalutuje/)
  })
})

describe('všetky konce nastanú samy, bez ďalšej akcie', () => {
  const ends = (s: GameState) => {
    expect(['dead', 'win']).toContain(s.screen)
    expect(s.message).not.toMatch(/Noviny zajtra|strane 5/)
  }
  it('zajatie pri plote bez uniformy', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'oaza'
    ends(act(s, { type: 'go', dir: 'juh' }))
  })
  it('lietadlo: plytvanie krokmi', () => {
    let s = initialState()
    s.screen = 'game'
    for (let i = 0; i < 8; i++) s = act(s, { type: 'go', dir: 'dolu' })
    ends(s)
  })
  it('skok bez padáka', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'vzduch'
    ends(act(s, { type: 'go', dir: 'juh' }))
  })
  it('zajatie po vypršaní limitu a alarmu', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'oltar'
    s.steps = 119
    s = act(s, { type: 'noop' })
    expect(s.flags.alarm).toBe(true)
    for (let i = 0; i < 10 && s.screen === 'game'; i++) s = act(s, { type: 'noop' })
    ends(s)
    expect(s.message).toMatch(/Zajmú ťa/)
  })
  it('ponorenie bez vysielačky aj s vysielačkou', () => {
    let s = initialState()
    s.screen = 'game'
    s.loc = 'hrobka'
    s.altar = 5
    s.flags.started = true
    ends(act(s, { type: 'dive' }))
    let w = initialState()
    w.screen = 'game'
    w.loc = 'hrobka'
    w.altar = 5
    w.flags.started = true
    w.flags.radio = true
    w = act(w, { type: 'dive' })
    expect(w.screen).toBe('win')
    expect(w.message).not.toMatch(/Noviny zajtra|strane 5/)
  })
})

describe('vážené kroky a limit 99', () => {
  it('Preskúmaj a Použi celý krok, Vezmi a Polož pol kroku, Choď podľa zmeny scény', () => {
    let s = initialState()
    s.screen = 'game'
    s = act(s, { type: 'examine', id: 'bic' })
    expect(s.steps).toBe(1)
    s = act(s, { type: 'take', id: 'bic' })
    expect(s.steps).toBe(1.5)
    s = act(s, { type: 'drop', id: 'bic' })
    expect(s.steps).toBe(2)
    s = act(s, { type: 'go', dir: 'zapad' })
    expect(s.steps).toBe(2.5)
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.steps).toBe(3.5)
    s = act(s, { type: 'use', id: 'sedadla' })
    expect(s.steps).toBe(4.5)
  })
  it('limit je 120 a poplach dáva 10 krokov', () => {
    expect(STEP_LIMIT).toBe(120)
    expect(ALARM_STEPS).toBe(10)
  })
})

describe('menu položky v akuzatíve', () => {
  it('vezmi lopatu, preskúmaj nemeckú uniformu, kokosovú palmu', () => {
    expect(ACC.lopata).toBe('lopatu')
    expect(ACC.uniforma).toBe('nemeckú uniformu')
    let s = start()
    s.loc = 'sklad'
    s.inventory = ['uniforma']
    const labels = examineTargets(s).map((o) => o.label)
    expect(labels).toContain('lopatu')
    expect(labels).toContain('nemeckú uniformu')
    expect(labels).toContain('prenosnú rádiostanicu')
    let o = start()
    o.loc = 'oaza'
    expect(examineTargets(o).map((x) => x.label)).toContain('kokosovú palmu')
  })
})

describe('akuzatív aj v „Máš u seba:“ a vo vetách Vzal/Položil si', () => {
  it('každý predmet aj objekt má akuzatívny tvar', () => {
    for (const id of Object.keys(ITEMS).filter(isItem)) expect(ACC[id], id).toBeTruthy()
    for (const o of Object.values(OBJECTS)) expect(ACC[o.name], o.name).toBeTruthy()
  })
  it('inventár: máš u seba nemeckú uniformu, lopatu, automobilovú batériu, zapaľovaciu cievku…', () => {
    const s = start()
    const expected: Record<keyof typeof ITEMS, string> = {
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
    }
    for (const id of Object.keys(ITEMS).filter(isItem))
      expect(itemAccLabel(s, id), id).toBe(expected[id])
  })
  it('stavové prípony v akuzatíve a v zhode s rodom', () => {
    let s = start()
    s.worn = true
    expect(itemAccLabel(s, 'uniforma')).toBe('nemeckú uniformu (oblečenú)')
    s = start()
    s.flags.padakPouzity = true
    expect(itemAccLabel(s, 'padak')).toBe('padák (použitý)')
    s = start()
    s.flags.baterkaDead = true
    expect(itemAccLabel(s, 'baterka')).toBe('baterku (vybitú)')
    s = start()
    s.flags.baterkaOn = true
    expect(itemAccLabel(s, 'baterka')).toBe('baterku (svieti)')
  })
  it('Vzal si / Položil si skladá vetu s akuzatívom, nie nominatívom', () => {
    let s = start()
    s.loc = 'oaza'
    s.itemsAt.oaza = ['uniforma']
    s = act(s, { type: 'take', id: 'uniforma' })
    expect(s.message).toBe('Vzal si nemeckú uniformu.')
    s = act(s, { type: 'drop', id: 'uniforma' })
    expect(s.message).toBe('Položil si nemeckú uniformu.')
    let b = start()
    b.loc = 'tabor'
    b.itemsAt.tabor = ['bateria']
    b = act(b, { type: 'take', id: 'bateria' })
    expect(b.message).toBe('Vzal si automobilovú batériu.')
  })
})

describe('truhla sa nedá použiť, otvára ju len kľúč', () => {
  it('Použi truhlu s kľúčom u seba ju neotvorí', () => {
    let s = start()
    s.loc = 'velitel'
    s.inventory = ['kluc']
    s = act(s, { type: 'use', id: 'truhla' })
    expect(s.flags.truhla).toBeFalsy()
    expect(s.message).toMatch(/ani s ňou nehneš/)
    s = act(s, { type: 'use', id: 'kluc' })
    expect(s.flags.truhla).toBe(true)
  })
})
describe('kódová kniha v chodbe', () => {
  it('Použi kódovú knihu v chodbe pred rozlúštením nápisu neodkazuje na chodbu ako inde', () => {
    let s = start()
    s.loc = 'chodba'
    s.inventory = ['slovnik']
    s = act(s, { type: 'use', id: 'slovnik' })
    expect(s.message).toMatch(/Najprv treba preskúmať nápis na stene/)
    s.flags.kombinacia = true
    s = act(s, { type: 'use', id: 'slovnik' })
    expect(s.message).toMatch(/tri kombinácie/)
    let o = start()
    o.loc = 'sklad'
    o.inventory = ['slovnik']
    o = act(o, { type: 'use', id: 'slovnik' })
    expect(o.message).toMatch(/nápis je v úzkej chodbe/)
  })
})

describe('kľúč z vrecka uniformy', () => {
  it('objaví sa vo Vidíš, nie v inventári', () => {
    let s = start()
    s.loc = 'oaza'
    s.itemsAt.oaza = ['uniforma']
    s = act(s, { type: 'examine', id: 'uniforma' })
    expect(s.inventory).not.toContain('kluc')
    expect(s.itemsAt.oaza).toContain('kluc')
    expect(s.itemsAt.oaza).toContain('uniforma')
  })
  it('ak uniformu nesieš, kľúč pribudne do inventára', () => {
    let s = start()
    s.loc = 'oaza'
    s.inventory = ['uniforma']
    s = act(s, { type: 'examine', id: 'uniforma' })
    expect(s.inventory).toContain('kluc')
    expect(s.itemsAt.oaza || []).not.toContain('kluc')
  })
})

describe('odkrytie vchodu lopatou', () => {
  it('je objav s modálom a odloženou scénou, nie tichá akcia', () => {
    let s = start()
    s.loc = 'oaza'
    s.inventory = ['lopata']
    s = act(s, { type: 'use', id: 'lopata' })
    expect(s.flags.vchod).toBe(true)
    expect(s.silent).toBeFalsy()
    expect(s.deferScene).toBe(true)
    expect(s.message).toMatch(/núdzový vchod/)
  })
})

describe('zajatie pred bránou bez uniformy', () => {
  it('koniec má modál s dôvodom, nie len noviny', () => {
    let s = start()
    s.loc = 'oaza'
    s = act(s, { type: 'go', dir: 'juh' })
    expect(s.screen).toBe('dead')
    expect(s.endModal).toBe(true)
    // opis plotu sa nesmie vypisovať pod modálom – scéna sa prepne až po OK
    expect(s.deferScene).toBe(true)
    expect(s.message).toMatch(/Zajmú ťa/)
  })
  it('zajatie pri Vezmi/Polož počas poplachu má tiež modál s dôvodom', () => {
    let s = start()
    s.loc = 'sklad'
    s.flags.alarm = true
    s.alarmSteps = 0.5
    s = act(s, { type: 'take', id: 'lopata' })
    expect(s.inventory).toContain('lopata')
    expect(s.screen).toBe('dead')
    expect(s.endModal).toBe(true)
    expect(s.message).toMatch(/Zajmú ťa/)
    let s2 = start()
    s2.loc = 'sklad'
    s2.inventory = ['bic']
    s2.flags.alarm = true
    s2.alarmSteps = 0.5
    s2 = act(s2, { type: 'drop', id: 'bic' })
    expect(s2.screen).toBe('dead')
    expect(s2.endModal).toBe(true)
  })
  it('varovanie pribudnuté k tichému Vezmi sa nestratí (silent=false)', () => {
    let s = start()
    s.loc = 'sklad'
    s.steps = STEP_LIMIT - 0.5
    s = act(s, { type: 'take', id: 'lopata' })
    expect(s.flags.alarm).toBe(true)
    expect(s.silent).toBe(false)
    expect(s.message).toMatch(/poplach/)
  })
})

describe('bič v malej komôrke', () => {
  it('zhodenie regulátora je modál s odloženou scénou, nie tichá akcia', () => {
    let s = start()
    s.loc = 'komorka'
    s.inventory = ['bic']
    s = act(s, { type: 'use', id: 'bic' })
    expect(s.flags.diamantDole).toBe(true)
    expect(s.silent).toBeFalsy()
    expect(s.deferScene).toBe(true)
    expect(s.message).toMatch(/spadne na zem/)
  })
})

describe('varovanie v lietadle', () => {
  it('príde už po 4. akcii, kým sa ešte dá stihnúť padák a východ', () => {
    let s = start()
    s.loc = 'kabina'
    s.planeActions = 4
    expect(locationText(s)).toMatch(/začína nakláňať/)
    s.planeActions = 6
    expect(locationText(s)).toMatch(/nakláňa čoraz viac/)
  })
})

describe('limity podľa preskúmania všetkých vecí', () => {
  it('limit krokov je 120 a limit v lietadle 8 akcií', () => {
    expect(STEP_LIMIT).toBe(120)
    let s = start()
    s = run(s, [
      ['examine', 'bic'],
      ['take', 'bic'],
      ['go', 'sever'],
      ['examine', 'sedadla'],
      ['examine', 'padak'],
      ['take', 'padak'],
      ['go', 'juh'],
      ['go', 'vychod'],
    ])
    expect(s.loc).toBe('vzduch')
    expect(s.screen).toBe('game')
  })
  it('preskúmanie všetkých 16 vecí, ktoré sa dajú vziať, = 100 krokov a výhra', () => {
    // Kľúč z vrecka nesenej uniformy pribudne rovno do inventára, takže

    const steps: Step[] = [
      ['examine', 'bic'],
      ['take', 'bic'],
      ['go', 'sever'],
      ['examine', 'sedadla'],
      ['examine', 'padak'],
      ['take', 'padak'],
      ['go', 'juh'],
      ['go', 'vychod'],
      ['use', 'padak'],
      ['drop', 'padak'],
      ['go', 'juh'],
      ['examine', 'palma'],
      ['take', 'uniforma'],
      ['examine', 'uniforma'],
      ['examine', 'kluc'],
      ['use', 'uniforma'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['examine', 'auto'],
      ['examine', 'bateria'],
      ['take', 'bateria'],
      ['go', 'zapad'],
      ['examine', 'lopata'],
      ['examine', 'baterka'],
      ['examine', 'hasak'],
      ['examine', 'radio'],
      ['take', 'radio'],
      ['use', 'radio'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['use', 'kluc'],
      ['examine', 'mapa'],
      ['answer', { type: 'answer', puzzle: 'signal', choice: 0 }],
      ['drop', 'radio'],
      ['drop', 'bateria'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['take', 'lopata'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['examine', 'slovnik'],

      ['examine', 'diamant5'],
      ['drop', 'kluc'],
      ['take', 'slovnik'],
      ['take', 'diamant5'],
      ['go', 'zapad'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['use', 'lopata'],
      ['drop', 'lopata'],
      ['drop', 'bic'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['go', 'zapad'],
      ['take', 'hasak'],
      ['take', 'baterka'],
      ['go', 'vychod'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['use', 'baterka'],
      ['go', 'dolu'],
      ['go', 'vychod'],
      ['examine', 'napis'],
      ['code', '2Z1S1V'],
      ['examine', 'diamant1'],
      ['drop', 'slovnik'],
      ['take', 'diamant1'],
      ['go', 'vychod'],
      ['use', 'diamant1'],
      ['go', 'sever'],
      ['examine', 'diamant2'],
      ['take', 'diamant2'],
      ['go', 'juh'],
      ['use', 'diamant2'],
      ['use', 'diamant5'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['go', 'nahoru'],
      ['take', 'bic'],
      ['go', 'dolu'],
      ['go', 'juh'],
      ['answer', { type: 'answer', puzzle: 'stone', choice: 1 }],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['go', 'juh'],
      ['go', 'juh'],
      ['go', 'zapad'],
      ['go', 'sever'],
      ['examine', 'diamant3'],
      ['answer', { type: 'answer', puzzle: 'pressure', choice: 2 }],
      ['drop', 'baterka'],
      ['take', 'diamant3'],
      ['go', 'juh'],
      ['go', 'vychod'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['go', 'zapad'],
      ['go', 'zapad'],
      ['go', 'juh'],
      ['examine', 'diamant4'],
      ['use', 'bic'],
      ['drop', 'hasak'],
      ['take', 'diamant4'],
      ['go', 'sever'],
      ['go', 'sever'],
      ['go', 'vychod'],
      ['go', 'vychod'],
      ['use', 'diamant3'],
      ['use', 'diamant4'],
      ['go', 'dolu'],
      ['start'],
      ['dive'],
    ]
    let s = start()
    for (const step of steps) {
      s = act(s, toAction(step))
      expect(s.screen).not.toBe('dead')
      expect(s.message || '').not.toMatch(/To tu nevidíš/)
    }
    expect(s.screen).toBe('win')
    expect(s.score).toBe(100)
    expect(s.steps).toBe(100)
    expect(STEP_LIMIT).toBe(120)
  })
})

describe('opravy 2026-12-17 večer', () => {
  it('zapnutá baterka odložená inde neodhalí ventil vo výklenku', () => {
    let s = start()
    s.loc = 'oltar'
    s.flags.baterkaOn = true
    s.itemsAt.oaza = ['baterka']
    s = act(s, { type: 'go', dir: 'sever' })
    expect(s.loc).toBe('vyklenok')
    expect(s.itemsAt.vyklenok || []).not.toContain('diamant2')
    // baterka ležiaca v tej istej miestnosti svieti
    let s2 = start()
    s2.loc = 'oltar'
    s2.flags.baterkaOn = true
    s2.itemsAt.vyklenok = ['baterka']
    s2 = act(s2, { type: 'go', dir: 'sever' })
    expect(s2.itemsAt.vyklenok).toContain('diamant2')
  })
  it('deferScene sa po kopaní neprenesie do ďalších akcií', () => {
    let s = start()
    s.loc = 'oaza'
    s.inventory = ['lopata']
    s = act(s, { type: 'use', id: 'lopata' })
    expect(s.deferScene).toBe(true)
    s = act(s, { type: 'examine', id: 'palma' })
    expect(s.deferScene).toBe(false)
  })
  it('opis konca chodby rozlišuje rotor ležiaci / nesený', () => {
    let s = start()
    s.loc = 'koniec'
    s.flags.rotorUvolneny = true
    s.flags.rotorVzaty = true
    expect(locationText(s)).toMatch(/leží povolený/)
    s.inventory = ['diamant3']
    s.itemsAt.koniec = []
    expect(locationText(s)).toMatch(/len skrutky/)
  })
  it('preskúmanie prototypu pripomenie rádiové vyzdvihnutie', () => {
    let s = start()
    s.loc = 'oltar'
    s = act(s, { type: 'examine', id: 'prototyp' })
    expect(s.message).toMatch(/vyzdvihnutie/)
  })
})
