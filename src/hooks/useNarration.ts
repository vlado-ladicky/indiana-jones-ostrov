import { useLayoutEffect, useRef, useState } from 'react'
import Typed from 'typed.js'
import { prefersReducedMotion } from '../ui/motion'
import { locationText, sceneDetails, type GameState } from '../game'

export function useNarration (game: GameState) {
  const { instantUpdates } = sceneDetails(game)
  const onTitle = game.screen === 'title'
  const text = locationText(game)
  const ref = useRef<HTMLSpanElement>(null)
  const instance = useRef<Typed | null>(null)
  const [done, setDone] = useState(false)
  const previousLocation = useRef<string | null>(null)
  function finish () {
    if (done) return
    instance.current?.destroy()
    instance.current = null
    if (ref.current) ref.current.textContent = text
    setDone(true)
  }
  useLayoutEffect(() => {
    const node = ref.current
    if (!node || onTitle) return
    node.parentElement?.scrollTo?.(0, 0)
    // A new warning in the same aircraft room should not replay its entire description.
    const instantUpdate = previousLocation.current === game.location && instantUpdates
    previousLocation.current = game.location
    if (instantUpdate || prefersReducedMotion()) {
      node.textContent = text
      setDone(true)
      return
    }
    setDone(false)
    instance.current = new Typed(node, {
      strings: [text],
      typeSpeed: 12,
      contentType: 'null',
      cursorChar: '▌',
      onComplete: () => setDone(true)
    })
    return () => {
      instance.current?.destroy()
      instance.current = null
    }
  }, [text, instantUpdates, game.location, onTitle])
  return { text, ref, done, finish }
}
