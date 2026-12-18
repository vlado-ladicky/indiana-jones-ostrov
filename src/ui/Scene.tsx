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
  sceneText,
  typedRef,
}: {
  location: LocationId
  sceneText: string
  typedRef: RefObject<HTMLSpanElement | null>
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
      <div className="relative flex-none w-full aspect-[2.15] max-h-[28dvh] [@media(max-height:480px)]:h-11 overflow-hidden rounded-md">
        <img
          className="w-full h-full object-cover block [image-rendering:pixelated]"
          src={sceneImage(location)}
          alt=""
          aria-hidden="true"
        />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="absolute left-0 right-0 bottom-0 m-0 px-2.5 pt-3.5 pb-1.5 text-gold text-xl font-bold bg-gradient-to-b from-transparent to-black/80 focus:outline-none"
        >
          {loc.name}
        </h1>
      </div>
      <p
        data-testid="loc"
        className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] text-base leading-[1.55] mt-2 mb-0 [&_.typed-cursor]:text-gold"
        aria-label={sceneText}
      >
        <span ref={typedRef} aria-hidden="true"></span>
      </p>
    </section>
  )
}
