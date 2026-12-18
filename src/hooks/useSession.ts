import { atom, useAtom } from 'jotai'
import { useEffect } from 'react'
import { initialState, stateSchema, type GameState } from '../game'

export const SESSION_KEY = 'indiana-jones-ostrov-hra-v2'
export function restore(): GameState {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (raw) {
      const saved = stateSchema.safeParse(JSON.parse(raw))
      if (saved.success && saved.data.screen === 'game') return saved.data
    }
  } catch {
    /* Storage may be disabled or contain invalid JSON. */
  }
  return initialState()
}
const gameAtom = atom(restore())
export function useSession() {
  const [game, setGame] = useAtom(gameAtom)
  useEffect(() => {
    try {
      if (game.screen === 'game') sessionStorage.setItem(SESSION_KEY, JSON.stringify(game))
      else sessionStorage.removeItem(SESSION_KEY)
    } catch {
      /* Keep the game playable without browser storage. */
    }
  }, [game])
  return [game, setGame] as const
}
