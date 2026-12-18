import { useEffect, useRef, useState } from 'react'
import { act, isItem, visibleItems, type Action, type GameState, type ItemId } from '../game'
import { available } from '../game/puzzles'
import {
  challenge,
  buildMenu,
  codeMenu,
  message,
  needsCode,
  type Command,
  type Modal,
} from '../ui/menu'
import { journal } from '../game/journal'
import { playFade } from './useFeedback'

export function useTurn(game: GameState, commit: (next: GameState) => void) {
  const [modal, setModal] = useState<Modal | null>(null)
  const [pending, setPending] = useState<GameState | null>(null)
  const [fadingOut, setOut] = useState<ItemId | null>(null)
  const [fadingIn, setIn] = useState<ItemId[]>([])
  const [followup, setFollowup] = useState('')
  const transfer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(transfer.current), [])
  useEffect(() => {
    if (!followup) return
    const timer = setTimeout(() => {
      setModal(message(followup, '', true))
      setFollowup('')
    }, 300)
    return () => clearTimeout(timer)
  }, [followup])
  useEffect(() => {
    if (!fadingIn.length) return
    playFade('in')
    const timer = setTimeout(() => setIn([]), 625)
    return () => clearTimeout(timer)
  }, [fadingIn])

  function choose(action: Action) {
    if (action.type === 'go' && action.dir === 'vychod' && available(game, 'stone'))
      return setModal(challenge('stone'))
    if (action.type === 'use' && action.id === 'hasak' && available(game, 'pressure'))
      return setModal(challenge('pressure'))
    if (action.type === 'use' && action.id === 'radio' && available(game, 'signal'))
      return setModal(challenge('signal'))
    if (needsCode(game, action)) {
      setModal(codeMenu())
      return
    }
    const next = act(game, action)
    const reason = next.endModal ? next.notice : next.message
    if ((action.type === 'take' || action.type === 'drop') && isItem(action.id)) {
      const id = action.id
      if (game.inventory.includes(id) !== next.inventory.includes(id)) {
        setModal(null)
        setOut(id)
        playFade('out')
        transfer.current = window.setTimeout(
          () => {
            setOut(null)
            commit(next)
            setIn([id])
            if (next.notice) setModal(message(next.notice, '', next.endModal))
          },
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 576,
        )
        return
      }
    }
    // Keep the entire turn pending until the last discovery has been acknowledged.
    if (reason && !next.silent && (next.screen === 'game' || next.endModal)) {
      setPending(next)
      setModal(message(reason, next.followup, next.deferScene))
    } else {
      commit(next)
      setModal(null)
    }
  }
  function close() {
    setModal(null)
    if (modal?.kind === 'message' && modal.followup) {
      setFollowup(modal.followup)
      return
    }
    if (!pending) return
    const known = new Set([
      ...game.inventory,
      ...visibleItems(game),
      ...(game.itemsAt[pending.loc] ?? []),
    ])
    setIn([...pending.inventory, ...visibleItems(pending)].filter((id) => !known.has(id)))
    commit(pending)
    setPending(null)
  }
  return {
    modal,
    choose,
    close,
    fadingIn,
    fadingOut,
    busy: !!(modal || followup || fadingOut),
    notes: () => setModal(message(journal(game))),
    open: (kind: Command) => setModal(buildMenu(game, kind)),
  }
}
