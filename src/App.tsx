import { useAtom } from 'jotai'
import { initialState, sceneDetails } from './game'
import { gameAtom } from './state/gameAtom'
import { useNarration } from './hooks/useNarration'
import { useFeedback } from './hooks/useFeedback'
import { useTurn } from './hooks/useTurn'
import { useSceneTransitions } from './hooks/useSceneTransitions'
import { Actions } from './ui/Actions'
import { Scene } from './ui/Scene'
import { News, Title } from './ui/Screens'
import { Dialog } from './ui/Dialog'
import { Items } from './ui/Items'
import { modalKey, type Command } from './ui/menu'
import './style.css'

export function App () {
  const [game, setGame] = useAtom(gameAtom)
  const turn = useTurn(game, setGame)
  const narration = useNarration(game)
  const { automaticDirection, ended, ending } = useSceneTransitions(
    game,
    setGame,
    narration.done,
    turn.busy
  )
  const showNews = ended && ending === 'news'
  useFeedback(game.screen === 'title' || showNews, turn.modal)

  function start () {
    setGame({ ...initialState(), screen: 'game' })
  }

  function openMenu (command: Command) {
    narration.finish()
    if (!automaticDirection) turn.open(command)
  }

  if (game.screen === 'title') return <Title start={start} />
  if (showNews) return <News game={game} resetGame={start} />

  const fading = ended && ending === 'fadeOut'
  return (
    <main className={`screen game-layout bg-night max-[360px]:px-2 ${fading ? 'opacity-0' : ''}`}>
      <Scene
        location={game.location}
        scene={sceneDetails(game)}
        sceneText={narration.text}
        typedRef={narration.ref}
        finishNarration={narration.finish}
      />
      <Items game={game} fadingOut={turn.fadingOut} fadingIn={turn.fadingIn} />
      <Actions disabled={ended || turn.busy} openMenu={openMenu} />
      {turn.modal && (
        <Dialog
          key={modalKey(turn.modal)}
          modal={turn.modal}
          choose={turn.choose}
          close={turn.close}
        />
      )}
    </main>
  )
}
