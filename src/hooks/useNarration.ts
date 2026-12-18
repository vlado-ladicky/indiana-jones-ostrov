import { useLayoutEffect, useRef, useState } from 'react'
import Typed from 'typed.js'
import { locationText, type GameState } from '../game'

export function useNarration(game: GameState, instant: boolean) {
  const text = locationText(game)
  const ref = useRef<HTMLSpanElement>(null)
  const instance = useRef<Typed | null>(null)
  const [done, setDone] = useState(false)
  const previous = useRef<string | null>(null)
  function finish() {
    instance.current?.destroy()
    instance.current = null
    if (ref.current) ref.current.textContent = text
    setDone(true)
  }
  useLayoutEffect(() => {
    const node = ref.current
    if (!node || game.screen === 'title') return
    node.parentElement?.scrollTo?.(0, 0)
    const planeUpdate =
      previous.current === game.loc && (game.loc === 'lietadlo' || game.loc === 'kabina')
    previous.current = game.loc
    if (instant || planeUpdate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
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
      onComplete: () => setDone(true),
    })
    return () => {
      instance.current?.destroy()
      instance.current = null
    }
  }, [instant, text, game.loc, game.screen === 'title'])
  return { text, ref, done, finish }
}
