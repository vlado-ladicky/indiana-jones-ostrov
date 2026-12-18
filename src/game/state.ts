import { z } from 'zod'
import { ITEMS, LOCATIONS, OBJECTS } from './world'
const item = z.enum(Object.keys(ITEMS) as (keyof typeof ITEMS)[])
const location = z.enum(Object.keys(LOCATIONS) as (keyof typeof LOCATIONS)[])
const counter = z.number().nonnegative()
const flags = z
  .object({
    alarm: z.boolean(),
    seal: z.boolean(),
    contact: z.boolean(),
    mapRead: z.boolean(),
    routeRead: z.boolean(),
    baterkaDead: z.boolean(),
    baterkaOn: z.boolean(),
    diamantDole: z.boolean(),
    kluc: z.boolean(),
    kombinacia: z.boolean(),
    padakPouzity: z.boolean(),
    radio: z.boolean(),
    regulatorVzaty: z.boolean(),
    rotorUvolneny: z.boolean(),
    rotorVzaty: z.boolean(),
    scoreBase: z.boolean(),
    scoreChest: z.boolean(),
    scoreComplete: z.boolean(),
    scoreLand: z.boolean(),
    scoreRadio: z.boolean(),
    scoreWin: z.boolean(),
    score_diamant1: z.boolean(),
    score_diamant2: z.boolean(),
    score_diamant3: z.boolean(),
    score_diamant4: z.boolean(),
    skrinka: z.boolean(),
    started: z.boolean(),
    truhla: z.boolean(),
    uniformaVzaty: z.boolean(),
    vchod: z.boolean(),
    ventilVideny: z.boolean(),
    ventilVzaty: z.boolean(),

    gateCount: z.int().positive(),
    gateMessage: z.string().nullable(),
    baterkaSteps: counter,
  })
  .partial()
export const stateSchema = z
  .object({
    screen: z.enum(['title', 'game', 'dead', 'win']),
    loc: location,
    inventory: z.array(item).max(5),
    worn: z.boolean(),
    planeActions: z.int().nonnegative(),
    flags,
    visited: z.array(location),
    returnVisit: z.boolean(),
    altar: z.int().min(0).max(5),
    score: counter.max(100),
    message: z.string(),
    notice: z.string().optional(),
    followup: z.string(),
    silent: z.boolean(),
    steps: counter,
    alarmSteps: z.number(),
    itemsAt: z.partialRecord(location, z.array(item)),
    hidden: z.partialRecord(item, z.enum(Object.keys(OBJECTS) as (keyof typeof OBJECTS)[])),
    deferScene: z.boolean().optional(),
    endModal: z.boolean().optional(),
  })
  .refine((s) => {
    const ids = [...s.inventory, ...Object.values(s.itemsAt).flat(), ...Object.keys(s.hidden)]
    return new Set(ids).size === ids.length && (!s.worn || s.inventory.includes('uniforma'))
  })
export type GameState = z.infer<typeof stateSchema>
export type ScoreFlag = Extract<keyof GameState['flags'], `score${string}`>
export function initialState(): GameState {
  return {
    screen: 'title',
    loc: 'lietadlo',
    inventory: [],
    worn: false,
    planeActions: 0,
    flags: {},
    visited: ['lietadlo'],
    returnVisit: false,
    altar: 0,
    score: 0,
    message: '',
    followup: '',
    silent: false,
    steps: 0,
    alarmSteps: 0,
    itemsAt: {
      lietadlo: ['bic'],
      sklad: ['lopata', 'radio', 'baterka', 'hasak'],
      koniec: ['diamant3'],
      komorka: ['diamant4'],
    },
    hidden: { padak: 'sedadla', uniforma: 'palma', bateria: 'auto' },
  }
}
export function visibleItems(s: GameState) {
  return s.itemsAt[s.loc] || []
}
export function flashlightLightsHere(s: GameState) {
  return (
    !!s.flags.baterkaOn &&
    (s.inventory.includes('baterka') || (s.itemsAt[s.loc] || []).includes('baterka'))
  )
}
