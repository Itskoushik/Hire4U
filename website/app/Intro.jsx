'use client'
import {useEffect,useRef,useState} from 'react'
import './intro.css'
import {animateIntro} from './introMotion'

export default function Intro(){
 const dialog=useRef(null)
 const [run,start]=useState(0)
 useEffect(()=>{
  const modal=dialog.current
  function play(){
   if(!modal?.showModal || modal.open)return
   modal.showModal()
   start(n=>n+1)
  }
  window.addEventListener('hire4u-replay',play)
  play()
  return ()=>window.removeEventListener('hire4u-replay',play)
 },[])
 useEffect(()=>{
  if(!run)return
  const modal=dialog.current
  const finish=()=>modal.close()
  const still=modal.querySelector('img')
  let fallbackTimer
  const fallback=()=>{
   still.hidden=false
   fallbackTimer=setTimeout(finish,2300)
  }
  const stop=matchMedia('(prefers-reduced-motion: reduce)').matches
   ? (fallback(),()=>{})
   : animateIntro(modal.querySelector('canvas'),finish,()=>{still.hidden=true},fallback)
  const id=setTimeout(finish,10500)
  return ()=>{stop();clearTimeout(id);clearTimeout(fallbackTimer)}
 },[run])
 return <dialog ref={dialog} className="hfilm" aria-label="Hire4U introduction" onClose={()=>start(0)}>
 {run>0&&<img key={"still"+run} src="/hire4u-studio.webp" alt="Hire4U"/>}
 {run>0&&<canvas key={run} width="3000" height="1100" role="img" aria-label="A woman types as the Hire4U letters land. A man puts his phone away and rests his arm on the U as she smiles."/>}
 <button type="button" onClick={()=>dialog.current.close()}>Skip intro <span aria-hidden="true">›</span></button>
 </dialog>
}
