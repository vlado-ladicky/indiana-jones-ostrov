import type { Direction, ItemId, Target, Puzzle } from './ids'

export type Action =
  | { type: 'answer', puzzle: Puzzle, choice: number }
  | { type: 'go', direction: Direction }
  | { type: 'use' | 'take' | 'examine', id: Target }
  | { type: 'drop', id: ItemId }
  | { type: 'code', id: string }
  | { type: 'start' | 'dive' | 'noop' }
