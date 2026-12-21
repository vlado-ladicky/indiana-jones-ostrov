import { z } from 'zod'
import items from '../content/items.json'
import objects from '../content/objects.json'
import locations from '../content/locations.json'
import puzzles from '../content/puzzles.json'
import settings from '../content/settings.json'

// Derive both TypeScript unions and runtime validators from the same JSON keys.
function idsOf<T extends object> (dictionary: T) {
  return z.enum(Object.keys(dictionary) as Array<keyof T & string>)
}

export const itemId = idsOf(items)
export const objectId = idsOf(objects)
export const locationId = idsOf(locations)
export const directionId = idsOf(settings.directions)
export const puzzleId = idsOf(puzzles)
export const scoreId = idsOf(settings.points)

export type ItemId = keyof typeof items
export type ObjectId = keyof typeof objects
export type Target = ItemId | ObjectId
export type LocationId = keyof typeof locations
export type Direction = keyof typeof settings.directions
export type Puzzle = keyof typeof puzzles
export type ScoreFlag = keyof typeof settings.points

export function isItem (id: string): id is ItemId {
  return Object.hasOwn(items, id)
}

export function isObject (id: string): id is ObjectId {
  return Object.hasOwn(objects, id)
}
