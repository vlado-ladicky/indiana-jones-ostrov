import type { GameState } from '../game'
import uvodnaObrazovka from '../assets/uvodna-obrazovka.png'
import newsPhoto from '../assets/noviny.webp'
export function Title({ start }: { start: () => void }) {
  return (
    <main className="title-layout flex h-dvh max-w-[560px] mx-auto px-4 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2 text-center justify-center gap-[14px] py-[10px]">
      <div className="title-content flex min-h-0 flex-col items-center gap-2">
        <h1
          aria-label="INDIANA JONES A OSTROV, KTORÝ NEEXISTUJE"
          tabIndex={-1}
          className="font-pixel text-gold leading-none text-[clamp(24px,8vw,48px)] font-bold"
        >
          INDIANA JONES
          <span className="block text-[.55em] mt-1">A OSTROV, KTORÝ NEEXISTUJE</span>
        </h1>
        <img
          className="title-art w-full min-h-0 flex-1 object-contain [image-rendering:pixelated]"
          src={uvodnaObrazovka}
          alt="Žlté dvojmotorové lietadlo nad ostrovom uprostred Stredozemného mora."
        />
        <p className="text-sm leading-snug text-left m-0">
          Prebudíš sa v nákladnom priestore lietadla nad morom. Posádka zmizla, motory stoja a
          ostrov pod tebou na žiadnej mape neexistuje. Aspoň oficiálne.
        </p>
      </div>
      <button
        className="font-[inherit] bg-gold text-[#111] border-0 rounded-[10px] px-[22px] py-[14px] font-bold cursor-pointer min-h-[52px]"
        autoFocus
        onClick={start}
        aria-keyshortcuts="Enter"
      >
        Začať hru
      </button>
    </main>
  )
}
export function News({ game, resetGame }: { game: GameState; resetGame: () => void }) {
  return (
    <main className="flex h-dvh max-w-[560px] mx-auto px-4 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2 bg-black justify-center gap-[18px] py-[14px]">
      <article
        className="bg-news text-news-ink font-pixel px-5 pt-[22px] pb-[18px] shadow-[0_0_0_4px_#000,0_0_0_8px_#e8dfc8] [image-rendering:pixelated] [background-image:repeating-conic-gradient(#e8dfc8_0%_25%,#e2d7ba_0%_50%)] [background-size:6px_6px] animate-fade-in motion-reduce:animate-none overflow-y-auto"
        aria-label="Novinová správa o konci príbehu"
      >
        <p className="text-center text-[30px] tracking-[3px] m-0 leading-none border-b-4 border-double border-news-ink pb-2">
          STREDOMORSKÉ NOVINY
        </p>
        <p className="text-center text-[15px] mt-1.5 mb-3 border-b-2 border-news-ink pb-2">
          Stredomorie · mimoriadne vydanie · strana 5
        </p>
        <h1 className="text-2xl leading-[1.05] text-center m-0 mb-3.5 tracking-[1px] font-bold">
          {game.screen === 'win'
            ? 'HRDINA SA VRÁTIL Z MORA'
            : 'ZÁHADA NA OSTROVE, KTORÝ NEEXISTUJE'}
        </h1>
        <img
          src={newsPhoto}
          alt=""
          className="w-full aspect-[900/346] object-contain mb-3 border border-news-ink [image-rendering:pixelated]"
        />
        <p className="text-[19px] leading-[1.45] m-0 mb-3.5 text-left">{game.message}</p>
        <p className="text-xl text-center m-0 border-t-2 border-news-ink pt-2.5">
          Skóre: {game.score} %
        </p>
      </article>
      <button
        className="font-[inherit] bg-gold text-[#111] border-0 rounded-[10px] px-[22px] py-[14px] font-bold cursor-pointer min-h-[52px] self-center animate-fade-in motion-reduce:animate-none"
        autoFocus
        onClick={resetGame}
      >
        Hrať znovu
      </button>
    </main>
  )
}
