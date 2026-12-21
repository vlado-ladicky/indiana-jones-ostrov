import labels from '../content/interface.json'
import { visibleParts, labeledItems, emptyVisibleText, type GameState } from '../game'

type Props = { game: GameState, fadingOut: string | null, fadingIn: string[] }

export function Items ({ game, fadingOut, fadingIn }: Props) {
  const surroundings = visibleParts(game)
  const inventory = labeledItems(game, game.inventory).reverse()

  function animationFor (id: string) {
    if (fadingOut === id) return 'animate-fade-out-item motion-reduce:animate-none'
    if (fadingIn.includes(id)) return 'animate-fade-in-item motion-reduce:animate-none'
    return ''
  }

  function list (parts: typeof surroundings, empty: string) {
    if (!parts.length) return empty
    return parts.map(({ id, label }, index) => (
      <span key={id}>
        {index > 0 ? ', ' : ''}
        <span className={animationFor(id)}>{label}</span>
      </span>
    ))
  }
  return (
    <>
      <p data-testid='seen' className='item-list pt-2.5'>
        <span className='text-seen font-bold'>{labels.seen}</span>{' '}
        {list(surroundings, emptyVisibleText(game))}
      </p>
      <p data-testid='inventory' className='item-list pt-2'>
        <span className='text-inv font-bold'>{labels.inventory}</span>{' '}
        {list(inventory, labels.emptyInventory)}
      </p>
    </>
  )
}
