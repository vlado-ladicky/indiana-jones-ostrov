import { useEffect, useState } from 'react'
import {
  act,
  challengeFor,
  isItem,
  visibleItems,
  type Action,
  type GameState,
  type ItemId
} from '../game'
import { buildMenu, puzzleMenu, message, type Command, type Modal } from '../ui/menu'
import { prefersReducedMotion } from '../ui/motion'
import { playFade } from './useFeedback'

const DISCOVERY_DELAY_MS = 300
// Keep these in sync with the item animations in style.css and their sound effects.
const FADE_OUT_MS = 576
const FADE_IN_MS = 625

type TurnPhase =
  | { kind: 'idle' }
  | { kind: 'dialog', modal: Modal, pending?: GameState }
  | { kind: 'discovery', text: string, pending: GameState }
  | { kind: 'transfer', item: ItemId, pending: GameState }

function transferredItem (before: GameState, after: GameState, action: Action) {
  if (action.type !== 'take' && action.type !== 'drop') return
  const { id } = action
  if (isItem(id) && before.inventory.includes(id) !== after.inventory.includes(id)) return id
}

function newlyRevealed (before: GameState, after: GameState) {
  // Items already lying in the destination room should not animate as discoveries.
  const known = new Set([
    ...before.inventory,
    ...visibleItems(before),
    ...(before.itemsAt[after.location] ?? [])
  ])
  return [...after.inventory, ...visibleItems(after)].filter((id) => !known.has(id))
}

export function useTurn (game: GameState, commit: (next: GameState) => void) {
  const [phase, setPhase] = useState<TurnPhase>({ kind: 'idle' })
  const [fadingIn, setFadingIn] = useState<ItemId[]>([])

  useEffect(() => {
    if (phase.kind !== 'discovery') return
    const timer = setTimeout(() => {
      setPhase({ kind: 'dialog', modal: message(phase.text, '', true), pending: phase.pending })
    }, DISCOVERY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase.kind !== 'transfer') return
    const { item, pending } = phase
    playFade('out')
    const timer = setTimeout(
      () => {
        commit(pending)
        setFadingIn([item])
        const { notice, endModal } = pending
        if (notice) setPhase({ kind: 'dialog', modal: message(notice, '', endModal) })
        else setPhase({ kind: 'idle' })
      },
      prefersReducedMotion() ? 0 : FADE_OUT_MS
    )
    return () => clearTimeout(timer)
  }, [phase, commit])

  useEffect(() => {
    if (!fadingIn.length) return
    playFade('in')
    const timer = setTimeout(() => setFadingIn([]), FADE_IN_MS)
    return () => clearTimeout(timer)
  }, [fadingIn])

  function open (kind: Command) {
    setPhase({ kind: 'dialog', modal: buildMenu(game, kind) })
  }

  function choose (action: Action) {
    const puzzle = challengeFor(game, action)
    if (puzzle) return setPhase({ kind: 'dialog', modal: puzzleMenu(puzzle) })

    const next = act(game, action)
    const item = transferredItem(game, next, action)
    if (item) return setPhase({ kind: 'transfer', item, pending: next })

    const text = next.endModal ? next.notice : next.message
    if (text && !next.silent && (next.screen === 'game' || next.endModal)) {
      const modal = message(text, next.followUp, next.deferScene)
      return setPhase({ kind: 'dialog', modal, pending: next })
    }
    commit(next)
    setPhase({ kind: 'idle' })
  }

  function close () {
    if (phase.kind !== 'dialog') return
    const { modal, pending } = phase
    // A discovery can have two messages. Commit only after the last one closes.
    if (pending && modal.kind === 'message' && modal.followUp) {
      return setPhase({ kind: 'discovery', text: modal.followUp, pending })
    }
    if (pending) {
      setFadingIn(newlyRevealed(game, pending))
      commit(pending)
    }
    setPhase({ kind: 'idle' })
  }

  return {
    modal: phase.kind === 'dialog' ? phase.modal : null,
    busy: phase.kind !== 'idle',
    fadingOut: phase.kind === 'transfer' ? phase.item : null,
    fadingIn,
    open,
    choose,
    close
  }
}
