import { z } from 'zod'
import { directionId, itemId, locationId, objectId, scoreId } from './ids'
import { progressFlags } from './flags'

const flagValues = z.partialRecord(progressFlags.keyof(), z.boolean())
const count = z.int().nonnegative()
const text = z.string().min(1)
const template = text.refine(
  (value) => !/[{}]/.test(value.replace(/\{(default|greeting|part|item|code)\}/g, '')),
  'Unknown placeholder in game text'
)

export const conditionSchema = z
  .strictObject({
    at: z.array(locationId).nonempty(),
    direction: directionId,
    flags: flagValues,
    has: z.array(itemId),
    missing: z.array(itemId),
    nearby: itemId,
    onFloor: itemId,
    offFloor: itemId,
    hidden: itemId,
    emptyFloor: z.boolean(),
    spaceAvailable: z.boolean(),
    wearingUniform: z.boolean(),
    hasGreeting: z.boolean(),
    returnVisit: z.boolean(),
    minActions: count,
    partsRemaining: count,
    installedParts: count,
    incomplete: z.boolean(),
    screen: z.enum(['title', 'game', 'dead', 'win']),
    endModal: z.boolean()
  })
  .partial()

const fragment = z.strictObject({ when: conditionSchema, text: template })
const narration = z.union([template, z.array(z.union([template, fragment])).nonempty()])
const description = z.strictObject({ when: conditionSchema.optional(), text: narration })

// Conditions and effects are data. There is no JavaScript expression evaluation.
export const outcomeSchema = z
  .strictObject({
    text: narration,
    followUp: text,
    silent: z.boolean(),
    deferScene: z.boolean(),
    set: flagValues,
    award: scoreId,
    moveTo: locationId,
    reveal: itemId,
    give: itemId,
    consume: itemId,
    place: z.array(itemId),
    wearingUniform: z.boolean(),
    install: z.boolean(),
    startAlarm: z.boolean(),
    recharge: z.boolean(),
    greetings: z.array(text).nonempty(),
    clearGreeting: z.boolean(),
    ending: z.enum(['win', 'dead', 'crash', 'capture'])
  })
  .partial()

const rule = outcomeSchema.extend({ when: conditionSchema.optional() })
const rules = z.array(rule).nonempty()
const exit = z
  .strictObject({
    to: locationId,
    when: conditionSchema.optional(),
    hideWhenLocked: z.boolean().optional(),
    lockedText: text.optional(),
    escape: z.boolean().optional(),
    onPass: rules.optional()
  })
  .refine((value) => !value.when || value.lockedText, 'A locked exit needs a reply')

export const locationSchema = z.strictObject({
  name: text,
  text,
  image: text,
  exits: z.partialRecord(directionId, exit),
  returnText: text.optional(),
  exitName: text.optional(),
  descriptions: z.array(description).optional(),
  emptyText: text.optional(),
  hideExits: z.boolean().optional(),
  alwaysShowEmptyText: z.boolean().optional(),
  outdoors: z.boolean().optional(),
  warmLightWhen: conditionSchema.optional(),
  limitedActions: z.boolean().optional(),
  autoMove: z.strictObject({ when: conditionSchema, direction: directionId }).optional(),
  beforeMove: rules.optional(),
  onEnter: rules.optional()
})

export const itemSchema = z
  .strictObject({
    name: text,
    accusative: text,
    status: z.array(description).optional(),
    examine: rules,
    use: rules.optional(),
    installationText: text.optional(),
    preventTake: rules.optional(),
    onTake: outcomeSchema.optional(),
    onDrop: outcomeSchema.optional()
  })
  .refine(
    (item) => !!item.use !== !!item.installationText,
    'Choose either use rules or an installation text'
  )

export const objectSchema = z.strictObject({
  name: text,
  accusative: text,
  location: locationId,
  takeMenu: z.boolean().optional(),
  hideWhen: conditionSchema.optional(),
  examine: rules,
  take: text,
  use: rules
})

const trigger = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('go'),
    direction: directionId,
    when: conditionSchema.optional()
  }),
  z.strictObject({
    type: z.enum(['examine', 'use']),
    id: z.union([itemId, objectId]),
    when: conditionSchema.optional()
  })
])

export const puzzleSchema = z
  .strictObject({
    title: text,
    clue: text,
    options: z.array(text).nonempty(),
    correct: count,
    triggers: z.array(trigger).nonempty(),
    when: conditionSchema,
    success: outcomeSchema,
    failure: template,
    unavailable: text.optional()
  })
  .refine(
    (puzzle) => puzzle.correct < puzzle.options.length,
    'Correct answer is outside the option list'
  )

const command = z.strictObject({ label: text, showWhen: conditionSchema, rules })
export const assemblySchema = z.strictObject({ install: rules, start: command, dive: command })

const timer = z.strictObject({
  steps: z.int().positive(),
  text,
  warnings: z.array(z.strictObject({ at: count, text }))
})

export const settingsSchema = z.strictObject({
  startLocation: locationId,
  inventoryCapacity: z.int().positive(),
  turnCost: z.strictObject({
    regular: z.number().positive(),
    transfer: z.number().positive(),
    blockedMove: z.number().positive()
  }),
  wearable: itemId,
  itemsAt: z.partialRecord(locationId, z.array(itemId)),
  hidden: z.partialRecord(itemId, objectId),
  directions: z.record(directionId, z.strictObject({ label: text, phrase: text })),
  points: z.record(scoreId, count),
  actionLimit: z.strictObject({ turns: z.int().positive(), text }),
  patrol: timer,
  alarm: timer,
  flashlight: timer.extend({ item: itemId })
})

export const narratorSchema = z.strictObject({
  blockedMoves: z.array(description),
  deadEnds: z.array(text).nonempty(),
  unseen: text,
  absentObject: text,
  inventoryFull: text,
  notCarried: text,
  cannotUse: text,
  taken: template,
  dropped: template,
  emptyScene: text,
  deathReport: text,
  captureReport: text
})

export type Condition = z.infer<typeof conditionSchema>
export type Narration = z.infer<typeof narration>
export type Outcome = z.infer<typeof outcomeSchema>
export type Rule = z.infer<typeof rule>
