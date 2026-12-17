import React, { useEffect, useRef, useState } from 'react'
import { atom, useAtom } from 'jotai'
import { LOCATIONS, ITEMS, OBJECTS, DIRS, CODE_OPTIONS, initialState, act, examineTargets, locationText, visibleParts, emptyVisibleText, ACC, itemAccLabel } from './game.js'
import './style.css'
import uvodnaObrazovka from './assets/uvodna-obrazovka.png'
const SCENE_IMAGES=Object.fromEntries(Object.entries(import.meta.glob('./assets/sceny/*.webp',{eager:true,import:'default'})).map(([path,url])=>[path.split('/').pop().replace('.webp',''),url]))
const sceneImage=loc=>SCENE_IMAGES[loc.startsWith('hmla')?'hmla':loc==='pust'?'pristatie':loc]
import Typed from 'typed.js'
import fadeInZvuk from './assets/zvuky/fade-in.mp3'
import fadeOutZvuk from './assets/zvuky/fade-out.mp3'
import modalZvuk from './assets/zvuky/modal.mp3'
import objavZvuk from './assets/zvuky/objav.mp3'
import uvodHudba from './assets/zvuky/uvod.mp3'
// Zvuky CC0 (Freesound: qubodup whoosh pack, GabrielAraujo pop-up/powerup), upravené na presné dĺžky;
// animácie trvajú rovnako dlho ako paralelne bežiace zvuky.
const FADE_IN_MS=625
const FADE_OUT_MS=576
const prehrajZvuk=url=>{ try{ const audio=new Audio(url); audio.play()?.catch(()=>{}) }catch{} }

const SESSION_KEY='indiana-jones-ostrov-hra'
function restoredState(){
  try{
    const raw=sessionStorage.getItem(SESSION_KEY)
    if(raw){ const saved=JSON.parse(raw); if(saved&&saved.screen==='game'&&LOCATIONS[saved.loc]) return {...initialState(),...saved} }
  }catch{}
  return initialState()
}
const gameAtom = atom(restoredState())
// modal: null | {kind:'menu',menuKind,title,options,index} | {kind:'message',text,followup}
const modalAtom = atom(null)

const ICONS = [
  { kind:'go', label:'Choď', path:<><circle cx="13" cy="4" r="2"/><path d="M13 7l-2 5 3 3 1 6M11 12l-3 2M14 15l-4 2-1 5M13 7l3 3 3 1"/></> },
  { kind:'take', label:'Vezmi', path:<><path d="M12 13V4M7.5 8L12 3.5L16.5 8"/><path d="M4 15c1.5 3.5 4.5 5.5 8 5.5s6.5-2 8-5.5M4 15l-1-2M20 15l1-2"/></> },
  { kind:'drop', label:'Polož', path:<><path d="M12 4v9M7.5 9L12 13.5L16.5 9"/><path d="M4 17c1.5 2.5 4.5 4 8 4s6.5-1.5 8-4M3 21h18"/></> },
  { kind:'examine', label:'Preskúmaj', path:<><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></> },
  { kind:'use', label:'Použi', path:<path d="M14.5 3.5a4.5 4.5 0 0 0-4.2 6L4 15.8a2.1 2.1 0 1 0 3 3l6.3-6.3a4.5 4.5 0 0 0 6-4.2l-3.2 3.2-2.8-.7-.7-2.8 3.2-3.2a4.5 4.5 0 0 0-1.3-.3z"/> },
]

export function App(){
  const [game,setGame]=useAtom(gameAtom)
  useEffect(()=>{
    // Refresh stránky hru nezhodí na titulku: stav bežiacej hry drží
    // sessionStorage (po zatvorení prehliadača sa zabudne, localStorage nie).
    try{
      if(game.screen==='game') sessionStorage.setItem(SESSION_KEY,JSON.stringify(game))
      else sessionStorage.removeItem(SESSION_KEY)
    }catch{}
  },[game])
  const [modal,setModal]=useAtom(modalAtom)
  const headingRef=useRef(null)
  const typedRef=useRef(null)
  const typedForRef=useRef(null)
  const typedSceneRef=useRef(null)
  const typedInstanceRef=useRef(null)
  const [fadingOut,setFadingOut]=useState(null)
  const [fadingIn,setFadingIn]=useState([])
  // Objavené predmety, ktoré sa vo Vidíš:/Máš u seba: smú ukázať až po
  // zatvorení (posledného) objavného modálu – dovtedy sú z DOM úplne preč.
  const [heldIds,setHeldIds]=useState([])
  const pendingGameRef=useRef(null)
  const startFadeIn=ids=>{ prehrajZvuk(fadeInZvuk); setFadingIn(ids); setTimeout(()=>setFadingIn([]),FADE_IN_MS) }
  const startFadeOut=id=>{ prehrajZvuk(fadeOutZvuk); setFadingOut(id) }
  const [endPhase,setEndPhase]=useState(null)
  const [typedDone,setTypedDone]=useState(false)
  const sceneText=locationText(game)
  const loc=LOCATIONS[game.loc]
  const visible=(game.itemsAt[game.loc]||[]).filter(id=>ITEMS[id]&&!heldIds.includes(id))
  const visibleObjects=Object.entries(OBJECTS).filter(([,o])=>o.loc===game.loc).map(([id,o])=>({id,label:ACC[o.name]||o.name.toLowerCase()}))
  // Vidíš:, Máš u seba: aj všetky menu používajú ten istý akuzatívny štítok.
  const menuItemLabel=id=>itemAccLabel(game,id)
  const itemLabel=menuItemLabel
  const seenParts=visibleParts(game).filter(part=>!heldIds.includes(part.id))
  const inventoryIds=game.inventory.filter(id=>ITEMS[id]&&!heldIds.includes(id))

  const showMessage=(text,followup='',alert=false)=>setModal({kind:'message',text,followup,alert})
  // Vezmi/Polož sú tiché, ale ak k nim pribudlo varovanie (poplach, baterka,
  // kroky stráží) alebo rovno zajatie, nesmie sa stratiť vo fade animácii –
  // po nej sa ukáže modál len s varovaním, resp. s dôvodom konca.
  const showTakeDropFollowup=(next)=>{
    if(next.endModal) showMessage(next.message.split(' Oficiálne')[0])
    else if(next.message&&!next.silent) showMessage(next.message.replace(/^[^.]+\.\s*/,''))
  }
  const retypeIfDescriptionChanged=(next)=>{
    if(next.loc===game.loc&&next.loc!=='lietadlo'&&next.loc!=='kabina'&&locationText(next)!==locationText(game)){
      typedForRef.current=null; typedSceneRef.current=null; setTypedDone(false)
    }
  }
  const doAction=(action)=>{
    const next=act(game,action)
    if(action.type==='go'&&next.loc!==game.loc) setTypedDone(false)
    if(action.type==='take'&&next.inventory.includes(action.id)&&!game.inventory.includes(action.id)){
      setModal(null)
      startFadeOut(action.id)
      setTimeout(()=>{
        setFadingOut(null)
        retypeIfDescriptionChanged(next)
        setGame(next)
        startFadeIn([action.id])
        showTakeDropFollowup(next)
      },FADE_OUT_MS)
      return next
    }
    if(action.type==='drop'&&game.inventory.includes(action.id)&&!next.inventory.includes(action.id)){
      // Položenie: položka v Máš u seba: najprv sčervenie, potom zmizne
      // (dvojkrokový fade-out), až potom pribudne do Vidíš: s fade-in.
      setModal(null)
      startFadeOut(action.id)
      setTimeout(()=>{
        setFadingOut(null)
        retypeIfDescriptionChanged(next)
        setGame(next)
        startFadeIn([action.id])
        showTakeDropFollowup(next)
      },FADE_OUT_MS)
      return next
    }
    if(next.message&&!next.silent&&(next.screen==='game'||next.endModal)){
      // Predmety, ktoré touto akciou práve pribudli do scény/inventára a hráč
      // ich predtým nevidel ani neniesol (objavy: padák, uniforma, batéria,
      // kľúč z vrecka, obsah truhly/skrinky, ventil…), sa ukážu až po
      // zatvorení modálu, nie pod ním. Položené/vzaté veci sem nepatria –
      // tie hráč už poznal.
      const known=new Set([...game.inventory,...(game.itemsAt[game.loc]||[]),...(game.itemsAt[next.loc]||[])])
      const discovered=[...next.inventory,...(next.itemsAt[next.loc]||[])]
        .filter(id=>ITEMS[id]&&!known.has(id))
      if(discovered.length) setHeldIds(discovered)
      const opisSaZmenil=next.loc!=='lietadlo'&&next.loc!=='kabina'&&locationText(next)!==locationText(game)
      if(next.deferScene||opisSaZmenil){
        // Modál nad starou scénou; nový opis situácie sa ukáže až po
        // kliknutí na Ok – a to vypisovacou animáciou, nie okamžitým
        // prepísaním, ktoré sa ľahko prehliadne.
        pendingGameRef.current=next
        showMessage(next.endModal?next.message.split(' Oficiálne')[0]:next.message,next.followup||'',!!next.deferScene)
      } else {
        setGame(next)
        showMessage(next.endModal?next.message.split(' Oficiálne')[0]:next.message,next.followup||'')
      }
    } else {
      retypeIfDescriptionChanged(next)
      setGame(next)
      setModal(null)
    }
    return next
  }

  const openMenu=(kind)=>{
    if(game.screen!=='game') return
    if(!typedDone){ typedInstanceRef.current?.destroy(); if(typedRef.current) typedRef.current.textContent=sceneText; typedForRef.current=sceneText; setTypedDone(true) }
    // Vo vzduchu bez padáka klik len dovypíše text; smrť a noviny potom idú samy, menu by viselo nad koncom.
    if(game.loc==='vzduch'&&!game.inventory.includes('padak')) return
    let title='', options=[]
    if(kind==='go'){ title='Choď'; options=DIRS.map(([dir,label])=>({label,dir})) }
    else if(kind==='take'){
      title='Vezmi'
      options=[...visible.map(id=>({label:menuItemLabel(id),id})),...visibleObjects.filter(o=>OBJECTS[o.id].takeMenu)]
      if(!options.length) return showMessage('„Tu nie je nič na vzatie. Som sklamaný, že ti to musím hovoriť.“')
    }
    else if(kind==='drop'){
      title='Polož'
      options=inventoryIds.map(id=>({label:menuItemLabel(id),id}))
      if(!options.length) return showMessage('„Nenesieš nič, čo by sa dalo položiť. Ani bič. To je u teba nezvyčajné a trochu ma to desí.“')
    }
    else if(kind==='examine'){
      title='Preskúmaj'
      options=examineTargets(game).filter(o=>(o.kind==='object'||ITEMS[o.id])&&!heldIds.includes(o.id))
        .map(o=>({id:o.id,label:o.kind==='item'?menuItemLabel(o.id):o.label}))
      if(!options.length) return showMessage('„Tu nie je nič na preskúmanie. Ani pavučina s ambíciami. Hľadal som.“')
    }
    else if(kind==='use'){
      title='Použi'
      options=[...visibleObjects,...visible.map(id=>({label:menuItemLabel(id),id})),...inventoryIds.map(id=>({label:menuItemLabel(id),id}))]
      if(game.loc==='hrobka') options=[{label:game.flags.started?'Ponoriť sa':'Štart',finale:true},...options]
      if(!options.length) return showMessage('„Nenesieš a nevidíš nič použiteľné. Ruky máš, ale tie ti do menu nedám.“')
    }
    setModal({kind:'menu',menuKind:kind,title,options,index:-1})
  }

  const choose=(opt)=>{
    if(!modal||modal.kind!=='menu') return
    if(opt.finale){ doAction({type:game.flags.started?'dive':'start'}); return }
    if(((modal.menuKind==='examine'&&opt.id==='skrinka')||(modal.menuKind==='use'&&opt.id==='slovnik'&&game.loc==='chodba'))&&game.flags.kombinacia&&!game.flags.skrinka){
      setModal({kind:'menu',menuKind:'code',title:'Kombinácia',options:CODE_OPTIONS.map(code=>({label:code,id:code})),index:-1})
      return
    }
    if(modal.menuKind==='code'){ doAction({type:'code',id:opt.id}); return }
    const type={go:'go',take:'take',drop:'drop',use:'use',examine:'examine'}[modal.menuKind]
    doAction({type,dir:opt.dir,id:opt.id})
  }

  const closeMessage=()=>{
    if(modal?.kind==='message'&&modal.followup){
      // Objavný modál ešte príde o 300 ms – objavené veci zostávajú skryté.
      const followup=modal.followup
      setModal(null)
      setTimeout(()=>setModal({kind:'message',text:followup,followup:'',alert:true}),300)
    } else {
      setModal(null)
      if(pendingGameRef.current){
        const pending=pendingGameRef.current; pendingGameRef.current=null
        if(locationText(pending)!==sceneText){ typedForRef.current=null; typedSceneRef.current=null; setTypedDone(false) }
        setGame(pending)
      }
      if(heldIds.length){
        // Po OK je zmena stavu aj zoznam akcií aktuálny v tom istom
        // okamihu – objavené veci sú hneď vo Vidíš:/Máš u seba: aj v menu,
        // fade-in animácia beží nezávisle od toho.
        const ids=heldIds
        setHeldIds([])
        startFadeIn(ids)
      }
    }
  }

  const hudbaRef=useRef(null)
  useEffect(()=>{
    // Hudba na úvodnej aj koncovej (novinovej) obrazovke; prehliadač ju bez
    // prvého ťuknutia nepustí, preto štartuje pri prvom dotyku/klávese.
    // Vypne sa po Začať hru aj po Hrať znovu.
    const hudbaMaHrat=game.screen==='title'||endPhase==='news'
    if(!hudbaMaHrat){
      hudbaRef.current?.pause(); hudbaRef.current=null
      return
    }
    const start=()=>{
      if(!hudbaRef.current){
        const audio=new Audio(uvodHudba); audio.loop=true; audio.volume=0.7
        hudbaRef.current=audio
        // Ak prehliadač prehrávanie bez ťuknutia odmietne, uvoľni ref,
        // aby to prvé ťuknutie mohlo skúsiť znova.
        audio.play()?.catch(()=>{ if(hudbaRef.current===audio) hudbaRef.current=null })
      }
    }
    start()
    document.addEventListener('pointerdown',start)
    document.addEventListener('keydown',start)
    return ()=>{ document.removeEventListener('pointerdown',start); document.removeEventListener('keydown',start) }
  },[game.screen,endPhase])
  const prevModalRef=useRef(null)
  useEffect(()=>{
    // Zvuk pri otvorení každého modálu; objavné modály, ktoré sa otvárajú
    // samy po sekunde ako alerty, majú iný, výraznejší efekt.
    const kluc=modal?(modal.kind==='menu'?modal.title:modal.text):null
    if(modal&&kluc!==prevModalRef.current) prehrajZvuk(modal.alert?modalZvuk:objavZvuk)
    prevModalRef.current=kluc
  },[modal])
  useEffect(()=>{
    // Haptika: každé ťuknutie na tlačidlo, ikonu či položku menu zavibruje.
    // Capture fáza – modál si kliky stopPropagation-uje, v bubble fáze by
    // položky menu a OK tlačidlo k documentu nikdy nedorazili.
    const onClick=e=>{
      const btn=e.target.closest?.('button')
      if(btn&&!btn.disabled) navigator.vibrate?.(20)
    }
    document.addEventListener('click',onClick,true)
    return ()=>document.removeEventListener('click',onClick,true)
  },[])
  useEffect(()=>{
    const onKey=(e)=>{
      const k=e.key.toLowerCase()
      if(game.screen==='title'&&e.key==='Enter'){ e.preventDefault(); setGame(g=>({...g,screen:'game'})); return }
      if(game.screen!=='game'&&e.key==='Enter'&&!modal){ setGame(initialState()); setModal(null); return }
      if(modal?.kind==='message'){ if(e.key==='Enter'||k==='z') closeMessage(); return }
      if(modal?.kind==='menu'){
        if(k==='p'||e.key==='ArrowUp') setModal(m=>({...m,index:m.index<0?m.options.length-1:(m.index-1+m.options.length)%m.options.length}))
        else if(k==='l'||e.key==='ArrowDown') setModal(m=>({...m,index:(m.index+1)%m.options.length}))
        else if(e.key==='Escape') setModal(null)
        else if(k==='z'||e.key==='Enter'){ const opt=modal.options[modal.index]; if(opt) choose(opt) }
      }
    }
    window.addEventListener('keydown',onKey)
    return ()=>window.removeEventListener('keydown',onKey)
  })

  useEffect(()=>{ headingRef.current?.focus({preventScroll:true}) },[game.loc,game.screen])

  const resetGame=()=>{
    setModal(null); pendingGameRef.current=null; setFadingOut(null); setFadingIn([]); setHeldIds([]); setEndPhase(null); setTypedDone(false); typedForRef.current=null; typedSceneRef.current=null
    setGame({...initialState(),screen:'game'})
  }

  useEffect(()=>{
    if(game.screen!=='game'||game.loc!=='vzduch'||game.inventory.includes('padak')||!typedDone) return
    const timer=setTimeout(()=>{
      setGame(g=>(g.screen==='game'&&g.loc==='vzduch'&&!g.inventory.includes('padak'))
        ? act(g,{type:'go',dir:'juh'}) : g)
    },0)
    return ()=>clearTimeout(timer)
  },[game.screen,game.loc,game.inventory,typedDone])

  useEffect(()=>{
    if(game.screen==='game'||game.screen==='title'){ setEndPhase(null); return }
    if(modal) return // koniec čaká, kým hráč dočíta modál s dôvodom a klikne Ok
    if(!typedDone) return
    const fadeTimer=setTimeout(()=>setEndPhase('fadeout'),1000)
    const newsTimer=setTimeout(()=>setEndPhase('news'),1900)
    return ()=>{ clearTimeout(fadeTimer); clearTimeout(newsTimer) }
  },[game.screen,typedDone,modal])

  useEffect(()=>{
    if(game.screen==='title'||!typedRef.current) return
    if(typedForRef.current===sceneText) return
    // Koniec v tej istej scéne nevypisuje už prečítaný opis odznova;
    // len ponorenie v prototype má vlastný koncový text, ten sa vypíše.
    const sceneKey=(game.loc==='hrobka'?game.screen+':':'')+game.loc
    if(typedSceneRef.current===sceneKey){
      // Tá istá scéna, len sa zmenil stavový text (napr. varovanie
      // v lietadle po 5. akcii) – prepíš ho okamžite, nevypisuj znova.
      typedInstanceRef.current?.destroy()
      typedRef.current.textContent=sceneText
      typedForRef.current=sceneText
      setTypedDone(true)
      return
    }
    typedSceneRef.current=sceneKey
    typedInstanceRef.current?.destroy()
    typedForRef.current=sceneText
    setTypedDone(false)
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const typed=new Typed(typedRef.current,{
      strings:[sceneText],
      typeSpeed:reduced?0:12,
      showCursor:!reduced,
      cursorChar:'▌',
      onComplete:()=>setTypedDone(true),
    })
    typedInstanceRef.current=typed
    return ()=>{}
  },[sceneText,game.screen,game.loc])

  if(game.screen==='title') return <main className="flex h-dvh max-w-[560px] mx-auto px-4 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2 text-center justify-center gap-[14px] py-[10px]">
    <h1 ref={headingRef} tabIndex={-1} className="sr-only">INDIANA JONES A OSTROV, KTORÝ NEEXISTUJE</h1>
    <img className="w-full max-h-[calc(100dvh-110px)] object-contain [image-rendering:pixelated]" src={uvodnaObrazovka} alt="Indiana Jones a ostrov, ktorý neexistuje. Prebudíš sa v nákladnom priestore lietadla nad morom. Posádka zmizla, motory stoja a ostrov pod tebou na žiadnej mape neexistuje. Aspoň oficiálne." />
    <button className="font-[inherit] bg-gold text-[#111] border-0 rounded-[10px] px-[22px] py-[14px] font-bold cursor-pointer min-h-[52px]" autoFocus onClick={()=>setGame(g=>({...g,screen:'game'}))} aria-keyshortcuts="Enter">Začať hru</button>
  </main>

  const ended=game.screen!=='game'
  if(ended&&endPhase==='news') return <main className="flex h-dvh max-w-[560px] mx-auto px-4 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2 bg-black justify-center gap-[18px] py-[14px]">
    <article className="bg-news text-news-ink font-pixel px-5 pt-[22px] pb-[18px] shadow-[0_0_0_4px_#000,0_0_0_8px_#e8dfc8] [image-rendering:pixelated] [background-image:repeating-conic-gradient(#e8dfc8_0%_25%,#e2d7ba_0%_50%)] [background-size:6px_6px] animate-fade-in motion-reduce:animate-none overflow-y-auto" aria-label="Novinová správa o konci príbehu">
      <p className="text-center text-[30px] tracking-[3px] m-0 leading-none border-b-4 border-double border-news-ink pb-2">STREDOMORSKÉ NOVINY</p>
      <p className="text-center text-[15px] mt-1.5 mb-3 border-b-2 border-news-ink pb-2">Stredomorie · mimoriadne vydanie · strana 5</p>
      <h1 className="text-2xl leading-[1.05] text-center m-0 mb-3.5 tracking-[1px] font-bold">{game.screen==='win'?'HRDINA SA VRÁTIL Z MORA':'ZÁHADA NA OSTROVE, KTORÝ NEEXISTUJE'}</h1>
      <p className="text-[19px] leading-[1.45] m-0 mb-3.5 text-justify">{game.message}</p>
      <p className="text-xl text-center m-0 border-t-2 border-news-ink pt-2.5">Skóre: {game.score} %</p>
    </article>
    <button className="font-[inherit] bg-gold text-[#111] border-0 rounded-[10px] px-[22px] py-[14px] font-bold cursor-pointer min-h-[52px] self-center animate-fade-in motion-reduce:animate-none" autoFocus onClick={resetGame}>Hrať znovu</button>
  </main>
  return <main className={'flex h-dvh max-w-[560px] mx-auto px-4 flex-col overflow-hidden bg-night text-paper font-mono transition-opacity duration-900 ease-in-out motion-reduce:transition-none [&_:focus-visible]:outline-3 [&_:focus-visible]:outline-[#7df9ff] [&_:focus-visible]:outline-offset-2'+(ended&&endPhase==='fadeout'?' opacity-0':'')}>
    <section data-testid="scene" className="flex-1 min-h-0 flex flex-col mt-1 px-0.5" aria-label="Popis situácie">
      <div className="relative flex-none w-full aspect-[2.6] overflow-hidden rounded-md">
        <img className="w-full h-full object-cover block [image-rendering:pixelated]" src={sceneImage(game.loc)} alt="" aria-hidden="true" />
        <h1 ref={headingRef} tabIndex={-1} className="absolute left-0 right-0 bottom-0 m-0 px-2.5 pt-3.5 pb-1.5 text-gold text-xl font-bold bg-gradient-to-b from-transparent to-black/80 focus:outline-none">{loc.name}</h1>
      </div>
      <p data-testid="loc" className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] text-base leading-[1.55] mt-2 mb-0 [&_.typed-cursor]:text-gold" aria-label={sceneText}><span ref={typedRef} aria-hidden="true"></span></p>
    </section>
    {endPhase!=='news' && <p data-testid="seen" className="flex-none h-24 overflow-y-auto m-0 pt-2.5 text-[15px] leading-[1.4]"><span className="text-seen font-bold">Vidíš:</span> {seenParts.length?seenParts.map((part,i)=><span key={part.id+i}>{i>0?', ':''}<span className={''+(fadingOut===part.id?' animate-fade-out-item motion-reduce:animate-none':fadingIn.includes(part.id)?' animate-fade-in-item motion-reduce:animate-none':'')}>{part.label}</span></span>):emptyVisibleText(game)}</p>}
    {endPhase!=='news' && <p data-testid="inventory" className="flex-none h-24 overflow-y-auto m-0 pt-2 text-[15px] leading-[1.4]"><span className="text-inv font-bold">Máš u seba:</span> {inventoryIds.length?[...inventoryIds].reverse().map((id,i)=><span key={id}>{i>0?', ':''}<span className={''+(fadingOut===id?' animate-fade-out-item motion-reduce:animate-none':fadingIn.includes(id)?' animate-fade-in-item motion-reduce:animate-none':'')}>{itemLabel(id)}</span></span>):'nič u seba nemáš'}</p>}
    {endPhase!=='news' && <nav data-testid="icons" className="flex-none h-12 grid grid-cols-5 gap-1.5 pb-2" aria-label="Akcie">
      {ICONS.map(icon=><button key={icon.kind} className="font-[inherit] bg-icon text-paper border border-[#555] rounded-[10px] px-0.5 py-1 min-h-0 h-full flex flex-col items-center justify-center gap-[3px] cursor-pointer active:bg-gold active:text-[#111] disabled:opacity-45 disabled:cursor-default" disabled={ended||!!fadingOut} onClick={()=>openMenu(icon.kind)} aria-label={icon.label}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon.path}</svg>
        <span className="text-xs">{icon.label}</span>
      </button>)}
    </nav>}
    {modal && <div className="fixed inset-0 bg-black/55 flex items-end justify-center px-4 pt-4 pb-[104px] z-10" onClick={modal.kind==='menu'?()=>setModal(null):undefined}>
      <div className="w-[min(440px,100%)] max-h-[calc(100dvh-140px)] overflow-y-auto bg-panel border-2 border-gold rounded-[14px] p-3.5 shadow-[0_14px_36px_rgba(0,0,0,.55)]" role="dialog" aria-modal="true" aria-label={modal.kind==='menu'?modal.title:'Správa'}
        onClick={e=>e.stopPropagation()}>
        {modal.kind==='menu' ? <>
          <h2 className="text-gold m-0 mb-2.5 text-lg font-bold">{modal.title}</h2>
          <ul className="list-none m-0 p-0 flex flex-col" role="listbox" aria-label={modal.title}>
            {modal.options.map((opt,i)=><li key={i} role="option" aria-selected={i===modal.index}>
              <button className={'font-[inherit] w-full min-h-[52px] border-0 border-b border-[#333] last:border-b-0 text-left px-2.5 py-3 cursor-pointer text-base '+(i===modal.index?'bg-gold text-[#111] font-bold':'bg-transparent text-paper')} aria-current={i===modal.index?'true':undefined}
                onFocus={()=>setModal(m=>m&&m.kind==='menu'?{...m,index:i}:m)}
                onClick={()=>choose(opt)}>{opt.label}</button>
            </li>)}
          </ul>
        </> : <>
          <p className="leading-[1.55] text-base m-0 mb-3.5" role={ended?'alert':'status'} aria-live={ended?'assertive':'polite'}>{modal.text}</p>
          <button className="font-[inherit] w-full min-h-[52px] bg-gold text-[#111] border-0 rounded-[10px] font-bold cursor-pointer" autoFocus onClick={closeMessage}>OK</button>
        </>}
      </div>
    </div>}
  </main>
}
