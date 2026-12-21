import { atomWithStorage, createJSONStorage } from 'jotai/utils'
import { initialState, stateSchema, type GameState } from '../game'
import { migrateLegacySave } from '../game/legacySave'

export const SESSION_KEY = 'indiana-jones-ostrov-hra-v2'

const storage = createJSONStorage<GameState>(() => window.sessionStorage)

function removeSave (key: string) {
  try {
    storage.removeItem(key)
  } catch {
    // The in-memory atom still works when browser storage is disabled.
  }
}

function restore (key: string, fallback: GameState): GameState {
  try {
    const value = storage.getItem(key, fallback)
    const result = stateSchema.safeParse(migrateLegacySave(value))
    if (result.success && result.data.screen === 'game') return result.data
  } catch {
    // Private browsing policies can prevent even reading sessionStorage.
  }
  return fallback
}

function save (key: string, game: GameState) {
  if (game.screen !== 'game') return removeSave(key)
  try {
    storage.setItem(key, game)
  } catch {
    // A failed write must not restore an outdated turn on the next reload.
    removeSave(key)
  }
}

export function createGameAtom (navigationType?: NavigationTimingType) {
  // A browser can restore a closed tab's sessionStorage. Only an explicit reload
  // should resume play. Check once per document, never on a React remount.
  if (navigationType !== 'reload') removeSave(SESSION_KEY)
  return atomWithStorage<GameState>(
    SESSION_KEY,
    initialState(),
    { getItem: restore, setItem: save, removeItem: removeSave },
    { getOnInit: true }
  )
}

function navigationType () {
  const entry = performance.getEntriesByType?.('navigation')[0]
  return (entry as PerformanceNavigationTiming | undefined)?.type
}

export const gameAtom = createGameAtom(navigationType())
