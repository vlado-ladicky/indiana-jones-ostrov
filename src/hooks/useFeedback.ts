import { useEffect, useRef } from 'react'
import { modalKey, type Modal } from '../ui/menu'
import fadeInSound from '../assets/sounds/fade-in.mp3'
import fadeOutSound from '../assets/sounds/fade-out.mp3'
import modalSound from '../assets/sounds/modal.mp3'
import discoverySound from '../assets/sounds/discovery.mp3'
import themeMusic from '../assets/sounds/theme.mp3'

// CC0 sounds from the qubodup whoosh pack and GabrielAraujo on Freesound.
function playSound (url: string) {
  try {
    const audio = new Audio(url)
    audio.play()?.catch(() => {})
  } catch {
    // Sound is optional on devices without audio support.
  }
}

export function playFade (phase: 'in' | 'out') {
  playSound(phase === 'in' ? fadeInSound : fadeOutSound)
}

function useThemeMusic (enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const music = new Audio(themeMusic)
    music.loop = true
    music.volume = 0.7

    // Some browsers block autoplay until the first user gesture.
    function start () {
      if (music.paused) music.play()?.catch(() => {})
    }
    start()
    document.addEventListener('pointerdown', start)
    document.addEventListener('keydown', start)
    return () => {
      music.pause()
      document.removeEventListener('pointerdown', start)
      document.removeEventListener('keydown', start)
    }
  }, [enabled])
}

function useModalSound (modal: Modal | null) {
  const previous = useRef<string | null>(null)
  useEffect(() => {
    const key = modal && modalKey(modal)
    if (modal && key !== previous.current) {
      playSound(modal.kind === 'message' && modal.alert ? modalSound : discoverySound)
    }
    previous.current = key
  }, [modal])
}

function useButtonHaptics () {
  useEffect(() => {
    function vibrate (event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      const button = event.target.closest('button')
      if (button && !button.disabled) navigator.vibrate?.(20)
    }
    // Capture clicks before the dialog stops propagation.
    document.addEventListener('click', vibrate, true)
    return () => document.removeEventListener('click', vibrate, true)
  }, [])
}

export function useFeedback (playMusic: boolean, modal: Modal | null) {
  useThemeMusic(playMusic)
  useModalSound(modal)
  useButtonHaptics()
}
