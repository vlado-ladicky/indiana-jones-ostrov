import { useEffect, useRef, useState } from 'react'
import labels from '../content/interface.json'
import type { Action } from '../game'
import type { Modal } from './menu'

type Props = { modal: Modal, choose: (action: Action) => void, close: () => void }

function useDialogControls ({ modal, choose, close }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const buttons = panel.current?.querySelectorAll('button')
    buttons?.[selectedIndex]?.focus({ preventScroll: selectedIndex === 0 })
    if (panel.current && selectedIndex === 0) panel.current.scrollTop = 0
  }, [selectedIndex])
  useEffect(() => {
    function handleKeyDown (event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      if (event.ctrlKey || event.altKey || event.metaKey) return
      if (key === 'escape' || key === 'z' || key === 'enter') {
        event.preventDefault()
        if (event.repeat) return
        if (modal.kind === 'message' || key === 'escape') close()
        else {
          const option = modal.options[selectedIndex]
          if (option) choose(option.action)
        }
        return
      }
      if (modal.kind === 'message' && key !== 'tab') return
      const moveBackward = key === 'p' || key === 'arrowup' || (key === 'tab' && event.shiftKey)
      if (moveBackward || key === 'l' || key === 'arrowdown' || key === 'tab') {
        event.preventDefault()
        if (modal.kind === 'menu') {
          const count = modal.options.length
          setSelectedIndex((index) => (index + (moveBackward ? -1 : 1) + count) % count)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedIndex, modal, choose, close])
  return { selectedIndex, setSelectedIndex, panel }
}

export function Dialog ({ modal, choose, close }: Props) {
  const { selectedIndex, setSelectedIndex, panel } = useDialogControls({ modal, choose, close })

  return (
    <div
      className='fixed inset-0 bg-black/55 flex items-end justify-center px-4 pt-4 pb-[104px] z-10'
      onClick={modal.kind === 'menu' ? close : undefined}
    >
      <div
        className='w-[min(440px,100%)] max-h-[calc(100dvh-140px)] overflow-y-auto bg-panel border-2 border-gold rounded-[14px] p-3.5 shadow-[0_14px_36px_rgba(0,0,0,.55)]'
        ref={panel}
        role='dialog'
        aria-modal='true'
        aria-label={modal.kind === 'menu' ? modal.title : labels.message}
        onClick={(event) => event.stopPropagation()}
      >
        {modal.kind === 'menu'
          ? (
              <>
                <h2 className='text-gold m-0 mb-2.5 text-lg font-bold'>{modal.title}</h2>
                {modal.clue && <p className='mb-3 leading-relaxed'>{modal.clue}</p>}
                <ul className='list-none m-0 p-0 flex flex-col' aria-label={modal.title}>
                  {modal.options.map((option, index) => (
                    <li key={index}>
                      <button
                        className={
                          'font-[inherit] w-full min-h-[52px] border-0 border-b border-[#333] last:border-b-0 text-left px-2.5 py-3 cursor-pointer text-base ' +
                      (index === selectedIndex
                        ? 'bg-gold text-[#111] font-bold'
                        : 'bg-transparent text-paper')
                        }
                        aria-current={index === selectedIndex ? 'true' : undefined}
                        onFocus={() => setSelectedIndex(index)}
                        onClick={() => choose(option.action)}
                      >
                        {option.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )
          : (
              <>
                <p
                  className='whitespace-pre-line leading-[1.55] text-base m-0 mb-3.5'
                  role={modal.alert ? 'alert' : 'status'}
                  aria-live={modal.alert ? 'assertive' : 'polite'}
                >
                  {modal.text}
                </p>
                <button
                  className='font-[inherit] w-full min-h-[52px] bg-gold text-[#111] border-0 rounded-[10px] font-bold cursor-pointer'
                  onClick={close}
                >
                  {labels.ok}
                </button>
              </>
            )}
      </div>
    </div>
  )
}
