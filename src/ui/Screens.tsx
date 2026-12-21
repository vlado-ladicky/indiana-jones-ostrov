import labels from '../content/interface.json'
import type { GameState } from '../game'
import coverImage from '../assets/cover.png'
import newsPhoto from '../assets/newspaper.webp'

export function Title ({ start }: { start: () => void }) {
  return (
    <main className='title-layout screen bg-night text-center justify-center gap-[14px] py-[10px]'>
      <div className='title-content flex min-h-0 flex-col items-center gap-2'>
        <h1
          aria-label={labels.title + ' ' + labels.subtitle}
          tabIndex={-1}
          className='font-pixel text-gold leading-none text-[clamp(24px,8vw,48px)] font-bold'
        >
          {labels.title}
          <span className='block text-[.55em] mt-1'>{labels.subtitle}</span>
        </h1>
        <img
          className='title-art w-full min-h-0 flex-1 object-contain [image-rendering:pixelated]'
          src={coverImage}
          alt={labels.coverAlt}
        />
        <p className='text-sm leading-snug text-left m-0'>{labels.intro}</p>
      </div>
      <button className='start-button' autoFocus onClick={start} aria-keyshortcuts='Enter'>
        {labels.play}
      </button>
    </main>
  )
}

export function News ({ game, resetGame }: { game: GameState, resetGame: () => void }) {
  return (
    <main className='screen bg-black justify-center gap-[18px] py-[14px]'>
      <article
        className='bg-news text-news-ink font-pixel px-5 pt-[22px] pb-[18px] shadow-[0_0_0_4px_#000,0_0_0_8px_#e8dfc8] [image-rendering:pixelated] [background-image:repeating-conic-gradient(#e8dfc8_0%_25%,#e2d7ba_0%_50%)] [background-size:6px_6px] animate-fade-in motion-reduce:animate-none overflow-y-auto'
        aria-label={labels.newsLabel}
      >
        <p className='text-center text-[30px] tracking-[3px] m-0 leading-none border-b-4 border-double border-news-ink pb-2'>
          {labels.newspaper}
        </p>
        <p className='text-center text-[15px] mt-1.5 mb-3 border-b-2 border-news-ink pb-2'>
          {labels.edition}
        </p>
        <h1 className='text-2xl leading-[1.05] text-center m-0 mb-3.5 tracking-[1px] font-bold'>
          {game.screen === 'win' ? labels.win : labels.loss}
        </h1>
        <img
          src={newsPhoto}
          alt=''
          className='w-full aspect-[900/346] object-contain mb-3 border border-news-ink [image-rendering:pixelated]'
        />
        <p className='text-[19px] leading-[1.45] m-0 mb-3.5 text-left'>{game.message}</p>
        <p className='text-xl text-center m-0 border-t-2 border-news-ink pt-2.5'>
          {labels.score} {game.score} %
        </p>
      </article>
      <button
        className='start-button self-center animate-fade-in motion-reduce:animate-none'
        autoFocus
        onClick={resetGame}
      >
        {labels.replay}
      </button>
    </main>
  )
}
