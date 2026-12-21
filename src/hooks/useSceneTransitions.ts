import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { act, automaticMove, type GameState } from '../game'

const READ_ENDING_MS = 1000
const SCENE_FADE_MS = 900

type EndingPhase = 'scene' | 'fadeOut' | 'news'

export function useSceneTransitions (
  game: GameState,
  setGame: Dispatch<SetStateAction<GameState>>,
  narrationDone: boolean,
  busy: boolean
) {
  const [ending, setEnding] = useState<EndingPhase>('scene')
  const automaticDirection = automaticMove(game)
  const ended = game.screen === 'win' || game.screen === 'dead'

  useEffect(() => {
    if (!automaticDirection || busy || !narrationDone) return
    // Recheck the latest state before resolving the unavoidable fall.
    const timer = setTimeout(() => {
      setGame((current) => {
        const direction = automaticMove(current)
        return direction ? act(current, { type: 'go', direction }) : current
      })
    }, 0)
    return () => clearTimeout(timer)
  }, [automaticDirection, busy, narrationDone, setGame])

  useEffect(() => {
    if (!ended) {
      setEnding('scene')
      return
    }
    if (busy || !narrationDone) return
    const fadeTimer = setTimeout(() => setEnding('fadeOut'), READ_ENDING_MS)
    const newsTimer = setTimeout(() => setEnding('news'), READ_ENDING_MS + SCENE_FADE_MS)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(newsTimer)
    }
  }, [ended, busy, narrationDone])

  return { automaticDirection, ended, ending }
}
