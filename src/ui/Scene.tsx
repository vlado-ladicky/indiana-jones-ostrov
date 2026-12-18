import { useRef, useEffect, type RefObject } from 'react'
import { LOCATIONS, type LocationId } from '../game'
const SCENE_IMAGES = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../assets/sceny/*.webp', { eager: true, import: 'default' }),
  ).map(([path, url]) => [path.split('/').pop()!.replace('.webp', ''), url]),
)
const sceneImage = (loc: LocationId) =>
  SCENE_IMAGES[loc.startsWith('hmla') ? 'hmla' : loc === 'pust' ? 'pristatie' : loc]

export function Scene({
  location,
  alarm,
  started,
  sceneText,
  typedRef,
  finishNarration,
}: {
  location: LocationId
  alarm: boolean
  started: boolean
  sceneText: string
  typedRef: RefObject<HTMLSpanElement | null>
  finishNarration: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [location])
  const loc = LOCATIONS[location]
  return (
    <section
      data-testid="scene"
      className="flex-1 min-h-0 flex flex-col mt-1 px-0.5"
      aria-label="Popis situácie"
    >
      <div className="scene-art relative flex-none w-full aspect-[900/346] max-h-[28dvh] overflow-hidden rounded-md bg-black">
        <img
          className="w-full h-full object-contain block [image-rendering:pixelated]"
          src={sceneImage(location)}
          alt=""
          aria-hidden="true"
        />
        {alarm && !['tabor', 'plot', 'oaza', 'pristatie', 'pust'].includes(location) && (
          <span aria-hidden="true" className="absolute inset-0 bg-red-700/15 pointer-events-none" />
        )}
        {started && location === 'hrobka' && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-amber-400/10 pointer-events-none"
          />
        )}
      </div>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="m-0 mt-1 text-gold text-xl font-bold focus:outline-none"
      >
        {loc.name}
      </h1>
      <p
        data-testid="loc"
        className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] text-base leading-[1.55] mt-2 mb-0 [&_.typed-cursor]:text-gold"
        aria-label={sceneText}
        onClick={finishNarration}
      >
        <span ref={typedRef} aria-hidden="true"></span>
      </p>
    </section>
  )
}
