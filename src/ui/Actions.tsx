import { useEffect, useRef } from 'react'
import labels from '../content/interface.json'
import type { Command } from './menu'

const ICONS = [
  {
    kind: 'go',
    label: labels.commands.go,
    path: (
      <>
        <circle cx='13' cy='4' r='2' />
        <path d='M13 7l-2 5 3 3 1 6M11 12l-3 2M14 15l-4 2-1 5M13 7l3 3 3 1' />
      </>
    )
  },
  {
    kind: 'take',
    label: labels.commands.take,
    path: (
      <>
        <path d='M12 13V4M7.5 8L12 3.5L16.5 8' />
        <path d='M4 15c1.5 3.5 4.5 5.5 8 5.5s6.5-2 8-5.5M4 15l-1-2M20 15l1-2' />
      </>
    )
  },
  {
    kind: 'drop',
    label: labels.commands.drop,
    path: (
      <>
        <path d='M12 4v9M7.5 9L12 13.5L16.5 9' />
        <path d='M4 17c1.5 2.5 4.5 4 8 4s6.5-1.5 8-4M3 21h18' />
      </>
    )
  },
  {
    kind: 'examine',
    label: labels.commands.examine,
    path: (
      <>
        <circle cx='10' cy='10' r='6' />
        <path d='M15 15l6 6' />
      </>
    )
  },
  {
    kind: 'use',
    label: labels.commands.use,
    path: (
      <path d='M14.5 3.5a4.5 4.5 0 0 0-4.2 6L4 15.8a2.1 2.1 0 1 0 3 3l6.3-6.3a4.5 4.5 0 0 0 6-4.2l-3.2 3.2-2.8-.7-.7-2.8 3.2-3.2a4.5 4.5 0 0 0-1.3-.3z' />
    )
  }
] as const

export function Actions ({
  disabled,
  openMenu
}: {
  disabled: boolean
  openMenu: (kind: Command) => void
}) {
  const lastTrigger = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    if (!disabled && lastTrigger.current) {
      if (document.activeElement === document.body) lastTrigger.current.focus()
      lastTrigger.current = null
    }
  }, [disabled])
  return (
    <nav
      data-testid='icons'
      className='action-bar flex-none h-16 grid grid-cols-5 gap-1 pb-2'
      aria-label={labels.actions}
    >
      {ICONS.map((icon) => (
        <button
          key={icon.kind}
          className='font-[inherit] bg-icon text-paper border border-[#555] rounded-[10px] px-0.5 py-1 min-h-0 h-full flex flex-col items-center justify-center gap-[3px] cursor-pointer active:bg-gold active:text-[#111] disabled:opacity-45 disabled:cursor-default'
          disabled={disabled}
          onClick={(event) => {
            lastTrigger.current = event.currentTarget
            openMenu(icon.kind)
          }}
          aria-label={icon.label}
        >
          <svg
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
          >
            {icon.path}
          </svg>
          <span className='text-[clamp(10px,3.3vw,14px)]'>{icon.label}</span>
        </button>
      ))}
    </nav>
  )
}
