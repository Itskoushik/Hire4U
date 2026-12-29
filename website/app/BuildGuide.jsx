import {useState,useEffect,useRef} from 'react'
import {BookOpen} from 'lucide-react'
import {browserGuide,browserOptions,validateGuide} from './guideBuilder.js'

export function BuildGuide({name,source,provider,providerKey,settings,save}){
 const [availability,ready]=useState('checking'),[status,report]=useState(''),[error,fail]=useState('')
 const job=useRef(null)
 const remote=provider==='openai'?'OpenAI':provider==='gemini'?'Gemini':''
 useEffect(()=>{
  let here=true
  async function check(){
   try{
    const result=await globalThis.LanguageModel?.availability(browserOptions)
    if(here)ready(result||'unavailable')
   }catch{if(here)ready('unavailable')}
  }
  check()
  return ()=>{here=false;job.current?.abort()}
 },[])
 const local=['available','downloadable','downloading'].includes(availability)
 async function start(cloud){
  if(job.current)return
  const controller=new AbortController()
  job.current=controller
  const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(cloud?115000:180000)])
  fail('');report(cloud?'Researching '+name+' with '+remote+'…':'Preparing browser AI…')
  try{
   let result
   if(cloud){
    const res=await fetch('/api/guide',{method:'POST',headers:{'Content-Type':'application/json','X-Hire4U':'research'},signal,
     body:JSON.stringify({skill:name,meaning:source?.title||'',provider,key:providerKey.current})})
    const body=await res.json()
    if(!res.ok)throw Error(body.error||'Guide generation failed.')
    result={data:validateGuide(body.data,name),refs:body.refs,engine:remote,googleSuggestions:body.googleSuggestions}
   }else{
    const data=await browserGuide(globalThis.LanguageModel,name,source,signal,report)
    result={data,refs:source?[{title:source.title,url:source.url}]:[],engine:'Browser AI'}
   }
   signal.throwIfAborted()
   save(result)
  }catch(e){
   if(!controller.signal.aborted)fail(signal.aborted?'Generation timed out. You can still use web references.':cloud&&e.name==='Error'?e.message:'No complete guide was produced. Choose a reference to clarify the skill, or try another provider.')
  }finally{job.current=null;report('')}
 }
 return <div className="qbWeb">
 <b><BookOpen/>Build a guide for {name}</b>
 <p>Use the master prompt to create lessons, a glossary, practical exercises and interview topics here. {source?'Selected meaning · '+source.title:'If this skill has several meanings, choose a reference below first.'}</p>
 {status?<><p role="status">{status}</p><button onClick={()=>job.current?.abort()}>Cancel</button></>:<>
 {availability==='checking'&&<p>Checking browser AI…</p>}
 {local&&<><p>Browser AI uses your device without an API key. {availability!=='available'?'The browser model needs a download that can take several gigabytes. ':''}Check generated claims against original sources.</p>
 <button className="primary" onClick={()=>start(false)}>{availability==='available'?'Build on this device':'Download browser model and build'}</button></>}
 {!local&&availability!=='checking'&&<p>Browser AI is unavailable here. Use free Web research below for source excerpts, or connect a model to generate full lessons.</p>}
 {remote?<><p>{remote} receives the skill, any selected reference title and guide instructions. Web search and API charges may apply. Your JD stays here.</p>
 <button onClick={()=>start(true)}>Build with {remote}</button></>:<button onClick={settings}>Set up Gemini or OpenAI</button>}
 {error&&<p role="alert">{error}</p>}</>}
 </div>
}
