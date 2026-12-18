import { visibleParts, itemAccLabel, emptyVisibleText, type GameState } from '../game'
type Props = { game: GameState; fadingOut: string | null; fadingIn: string[] }
export function Items({ game, fadingOut, fadingIn }: Props) {
  const seen = visibleParts(game)
  const bag = [...game.inventory].reverse().map((id) => ({ id, label: itemAccLabel(game, id) }))
  function list(parts: typeof seen, empty: string) {
    if (!parts.length) return empty
    return parts.map(({ id, label }, i) => (
      <span key={id}>
        {i > 0 ? ', ' : ''}
        <span
          className={
            fadingOut === id
              ? 'animate-fade-out-item motion-reduce:animate-none'
              : fadingIn.includes(id)
                ? 'animate-fade-in-item motion-reduce:animate-none'
                : ''
          }
        >
          {label}
        </span>
      </span>
    ))
  }
  return (
    <>
      <p
        data-testid="seen"
        className="flex-none h-[min(96px,16dvh)] overflow-y-auto m-0 pt-2.5 text-[15px] leading-[1.4]"
      >
        <span className="text-seen font-bold">Vidíš:</span> {list(seen, emptyVisibleText(game))}
      </p>
      <p
        data-testid="inventory"
        className="flex-none h-[min(96px,16dvh)] overflow-y-auto m-0 pt-2 text-[15px] leading-[1.4]"
      >
        <span className="text-inv font-bold">Máš u seba:</span> {list(bag, 'nič u seba nemáš')}
      </p>
    </>
  )
}
