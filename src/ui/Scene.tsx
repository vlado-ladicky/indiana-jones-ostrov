import { useRef, useEffect, type RefObject } from 'react'
import type { sceneDetails, LocationId } from '../game'
import labels from '../content/interface.json'

const sceneImages = import.meta.glob<string>('../assets/scenes/*.webp', {
  eager: true,
  import: 'default'
})

export function Scene ({
  location,
  scene,
  sceneText,
  typedRef,
  finishNarration
}: {
  location: LocationId
  scene: ReturnType<typeof sceneDetails>
  sceneText: string
  typedRef: RefObject<HTMLSpanElement | null>
  finishNarration: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [location])

  return (
    <section
      data-testid='scene'
      className='scene flex-1 min-h-0 flex flex-col mt-1 px-0.5'
      aria-label={labels.scene}
    >
      <div className='scene-art relative flex-none w-full aspect-[900/346] max-h-[28dvh] overflow-hidden rounded-md bg-black'>
        <img
          className='w-full h-full object-contain block [image-rendering:pixelated]'
          src={sceneImages[`../assets/scenes/${scene.image}.webp`]}
          alt=''
          aria-hidden='true'
        />
        {scene.alarm && (
          <span aria-hidden='true' className='absolute inset-0 bg-red-700/15 pointer-events-none' />
        )}
        {scene.warmLight && (
          <span
            aria-hidden='true'
            className='absolute inset-0 bg-amber-400/10 pointer-events-none'
          />
        )}
      </div>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className='m-0 mt-1 text-gold text-xl font-bold focus:outline-none'
      >
        {scene.name}
      </h1>
      <p
        data-testid='description'
        className='flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] text-base leading-[1.55] mt-2 mb-0 [&_.typed-cursor]:text-gold'
        aria-label={sceneText}
        onClick={finishNarration}
      >
        <span ref={typedRef} aria-hidden='true'></span>
      </p>
    </section>
  )
}
