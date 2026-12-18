import { useEffect, useRef, useState } from 'react'
import type { Action } from '../game'
import type { Modal } from './menu'

type Props = { modal: Modal; choose: (a: Action) => void; close: () => void }
export function Dialog({ modal, choose, close }: Props) {
  const [index, setIndex] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const buttons = panel.current?.querySelectorAll('button')
    buttons?.[index]?.focus({ preventScroll: index === 0 })
    if (panel.current && index === 0) panel.current.scrollTop = 0
  }, [index])
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const k = e.key.toLowerCase()
      if (e.ctrlKey || e.altKey || e.metaKey) return
      if (k === 'escape' || k === 'z' || k === 'enter') {
        e.preventDefault()
        if (e.repeat) return
        if (modal.kind === 'message' || k === 'escape') close()
        else {
          const option = modal.options[index]
          if (option) choose(option.action)
        }
        return
      }
      if (modal.kind === 'message' && k !== 'tab') return
      const up = k === 'p' || k === 'arrowup' || (k === 'tab' && e.shiftKey)
      if (up || k === 'l' || k === 'arrowdown' || k === 'tab') {
        e.preventDefault()
        if (modal.kind === 'menu') {
          const count = modal.options.length
          setIndex((i) => (i + (up ? -1 : 1) + count) % count)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, modal, choose, close])
  return (
    <div
      className="fixed inset-0 bg-black/55 flex items-end justify-center px-4 pt-4 pb-[104px] z-10"
      onClick={modal.kind === 'menu' ? close : undefined}
    >
      <div
        className="w-[min(440px,100%)] max-h-[calc(100dvh-140px)] overflow-y-auto bg-panel border-2 border-gold rounded-[14px] p-3.5 shadow-[0_14px_36px_rgba(0,0,0,.55)]"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={modal.kind === 'menu' ? modal.title : 'Správa'}
        onClick={(e) => e.stopPropagation()}
      >
        {modal.kind === 'menu' ? (
          <>
            <h2 className="text-gold m-0 mb-2.5 text-lg font-bold">{modal.title}</h2>
            {modal.clue && <p className="mb-3 leading-relaxed">{modal.clue}</p>}
            <ul className="list-none m-0 p-0 flex flex-col" aria-label={modal.title}>
              {modal.options.map((opt, i) => (
                <li key={i}>
                  <button
                    className={
                      'font-[inherit] w-full min-h-[52px] border-0 border-b border-[#333] last:border-b-0 text-left px-2.5 py-3 cursor-pointer text-base ' +
                      (i === index ? 'bg-gold text-[#111] font-bold' : 'bg-transparent text-paper')
                    }
                    aria-current={i === index ? 'true' : undefined}
                    onFocus={() => setIndex(i)}
                    onClick={() => choose(opt.action)}
                  >
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p
              className="whitespace-pre-line leading-[1.55] text-base m-0 mb-3.5"
              role={modal.alert ? 'alert' : 'status'}
              aria-live={modal.alert ? 'assertive' : 'polite'}
            >
              {modal.text}
            </p>
            <button
              className="font-[inherit] w-full min-h-[52px] bg-gold text-[#111] border-0 rounded-[10px] font-bold cursor-pointer"
              onClick={close}
            >
              OK
            </button>
          </>
        )}
      </div>
    </div>
  )
}
