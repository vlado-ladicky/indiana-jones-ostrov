import { useEffect, useRef } from 'react'
import type { Modal } from '../ui/menu'
import fadeInZvuk from '../assets/zvuky/fade-in.mp3'
import fadeOutZvuk from '../assets/zvuky/fade-out.mp3'
import modalZvuk from '../assets/zvuky/modal.mp3'
import objavZvuk from '../assets/zvuky/objav.mp3'
import uvodHudba from '../assets/zvuky/uvod.mp3'
// Zvuky CC0 (Freesound: qubodup whoosh pack, GabrielAraujo pop-up/powerup), upravené na presné dĺžky;
// animácie trvajú rovnako dlho ako paralelne bežiace zvuky.
const prehrajZvuk = (url: string) => {
  try {
    const audio = new Audio(url)
    audio.play()?.catch(() => {})
  } catch {
    /* Audio is optional. */
  }
}

export function playFade(phase: 'in' | 'out') {
  prehrajZvuk(phase === 'in' ? fadeInZvuk : fadeOutZvuk)
}
export function useFeedback(hudbaMaHrat: boolean, modal: Modal | null) {
  const hudbaRef = useRef<HTMLAudioElement | null>(null)
  useEffect(() => {
    // Hudba na úvodnej aj koncovej (novinovej) obrazovke; prehliadač ju bez
    // prvého ťuknutia nepustí, preto štartuje pri prvom dotyku/klávese.
    // Vypne sa po Začať hru aj po Hrať znovu.
    if (!hudbaMaHrat) {
      hudbaRef.current?.pause()
      hudbaRef.current = null
      return
    }
    const start = () => {
      if (!hudbaRef.current) {
        const audio = new Audio(uvodHudba)
        audio.loop = true
        audio.volume = 0.7
        hudbaRef.current = audio
        // Ak prehliadač prehrávanie bez ťuknutia odmietne, uvoľni ref,
        // aby to prvé ťuknutie mohlo skúsiť znova.
        audio.play()?.catch(() => {
          if (hudbaRef.current === audio) hudbaRef.current = null
        })
      }
    }
    start()
    document.addEventListener('pointerdown', start)
    document.addEventListener('keydown', start)
    return () => {
      hudbaRef.current?.pause()
      hudbaRef.current = null
      document.removeEventListener('pointerdown', start)
      document.removeEventListener('keydown', start)
    }
  }, [hudbaMaHrat])
  const prevModalRef = useRef<string | null>(null)
  useEffect(() => {
    // Zvuk pri otvorení každého modálu; objavné modály, ktoré sa otvárajú
    // samy po krátkej pauze ako alerty, majú iný, výraznejší efekt.
    const kluc = modal ? (modal.kind === 'menu' ? modal.title : modal.text) : null
    if (modal && kluc !== prevModalRef.current)
      prehrajZvuk(modal.kind === 'message' && modal.alert ? modalZvuk : objavZvuk)
    prevModalRef.current = kluc
  }, [modal])
  useEffect(() => {
    // Haptika: každé ťuknutie na tlačidlo, ikonu či položku menu zavibruje.
    // Capture fáza – modál si kliky stopPropagation-uje, v bubble fáze by
    // položky menu a OK tlačidlo k documentu nikdy nedorazili.
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return
      const btn = e.target.closest?.('button')
      if (btn && !btn.disabled) navigator.vibrate?.(20)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
}
