import { useEffect, useState } from 'react'
import { act, initialState } from './game'
import { useSession } from './hooks/useSession'
import { useNarration } from './hooks/useNarration'
import { useFeedback } from './hooks/useFeedback'
import { useTurn } from './hooks/useTurn'
import { Actions } from './ui/Actions'
import { Scene } from './ui/Scene'
import { News, Title } from './ui/Screens'
import { Dialog } from './ui/Dialog'
import { Items } from './ui/Items'
import './style.css'

export function App() {
  const [game, setGame] = useSession()
  const turn = useTurn(game, setGame)
  const [instant, setInstant] = useState(false)
  const narration = useNarration(game, instant)
  const [endPhase, setEndPhase] = useState<'fadeout' | 'news' | null>(null)
  useFeedback(game.screen === 'title' || endPhase === 'news', turn.modal)
  const typedDone = narration.done
  const modal = turn.modal
  useEffect(() => {
    if (
      turn.busy ||
      game.screen !== 'game' ||
      game.loc !== 'vzduch' ||
      game.inventory.includes('padak') ||
      !typedDone
    )
      return
    const timer = setTimeout(() => {
      setGame((g) =>
        g.screen === 'game' && g.loc === 'vzduch' && !g.inventory.includes('padak')
          ? act(g, { type: 'go', dir: 'juh' })
          : g,
      )
    }, 0)
    return () => clearTimeout(timer)
  }, [game.screen, game.loc, game.inventory, typedDone, turn.busy, setGame])

  useEffect(() => {
    if (game.screen === 'game' || game.screen === 'title') {
      setEndPhase(null)
      return
    }
    if (modal) return // koniec čaká, kým hráč dočíta modál s dôvodom a klikne Ok
    if (!typedDone) return
    const fadeTimer = setTimeout(() => setEndPhase('fadeout'), 1000)
    const newsTimer = setTimeout(() => setEndPhase('news'), 1900)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(newsTimer)
    }
  }, [game.screen, typedDone, modal])

  function start() {
    setEndPhase(null)
    setGame({ ...initialState(), screen: 'game' })
  }
  if (game.screen === 'title') return <Title start={start} />
  const ended = game.screen !== 'game'
  if (ended && endPhase === 'news') return <News game={game} resetGame={start} />
  return (
    <main
      className={
        'game-layout flex h-dvh max-w-[560px] mx-auto px-4 max-[360px]:px-2 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2' +
        (ended && endPhase === 'fadeout' ? ' opacity-0' : '')
      }
    >
      <Scene
        location={game.loc}
        alarm={!!game.flags.alarm}
        started={!!game.flags.started}
        sceneText={narration.text}
        typedRef={narration.ref}
      />
      <div className="game-tools flex items-center justify-between border-y border-white/15 py-0.5 text-sm text-gold">
        <button
          className="min-h-10 px-2 cursor-pointer"
          disabled={ended || turn.busy}
          onClick={() => {
            narration.finish()
            turn.notes()
          }}
        >
          Zápisník
        </button>
        <button
          className="min-h-10 px-2 cursor-pointer"
          disabled={ended || turn.busy}
          aria-pressed={instant}
          onClick={() => setInstant(!instant)}
        >
          {instant ? 'Text naraz' : 'Postupný text'}
        </button>
      </div>
      <Items game={game} fadingOut={turn.fadingOut} fadingIn={turn.fadingIn} />
      <Actions
        disabled={ended || turn.busy}
        openMenu={(kind) => {
          if (!typedDone) narration.finish()
          if (game.loc === 'vzduch' && !game.inventory.includes('padak')) return
          turn.open(kind)
        }}
      />
      {modal && (
        <Dialog
          key={modal.kind === 'menu' ? modal.title : modal.text}
          modal={modal}
          choose={turn.choose}
          close={turn.close}
        />
      )}
    </main>
  )
}
