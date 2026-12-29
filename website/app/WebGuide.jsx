import {useState,useEffect,useRef} from 'react'
import {Globe,ExternalLink} from 'lucide-react'

const cache=new Map()
export default function WebGuide({name,source,select}){
 const [result,set]=useState(()=>cache.get(name)),[busy,wait]=useState(false)
 const current=useRef()
 useEffect(()=>()=>current.current?.abort(),[])
 async function search(){
  const controller=new AbortController()
  current.current=controller
  wait(true)
  try{
   const response=await fetch('/api/skill',{method:'POST',headers:{'Content-Type':'application/json','X-Hire4U':'research'},body:JSON.stringify({skill:name}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10500)])})
   if(!response.ok)throw Error()
   const data=await response.json()
   if(controller.signal.aborted)return
   if(data.sources.length){
    if(cache.size>=50)cache.delete(cache.keys().next().value)
    cache.set(name,data)
   }
   set(data)
  }catch{if(!controller.signal.aborted)set({sources:[],unavailable:2})}
  finally{wait(false)}
 }
 const query=encodeURIComponent('"'+name+'" basics examples official documentation')
 return <div className="qbWeb">
 <b><Globe/> Web research</b>
 <p>Look up “{name}” on Wikipedia and MDN Web Docs. Only the skill name is shared. No API key needed.</p>
 {busy?<><p role="status">Checking public references…</p><button onClick={()=>current.current?.abort()}>Cancel</button></>:!result?.sources.length&&<button onClick={search}>{result?'Try again':'Search the web'}</button>}
 <a href={'https://www.google.com/search?q='+query} target="_blank" rel="noreferrer">Search Google <ExternalLink/></a>
 {result&&!busy&&!result.sources.length&&<p role="status">{result.unavailable?'Some sources were unavailable. Try again or use Google to find documentation.':'No matching article found. Try searching for the full skill name on Google.'}</p>}
 {!!result?.sources.length&&<>
 <h3>Which meaning fits the JD?</h3><p>Choose a reference to read its topics here and use them in Q&A for this visit.</p>
 {result.sources.map(s=><div className="qbSource" key={s.url}>
 <a href={s.url} target="_blank" rel="noreferrer">{s.title} · {s.source} <ExternalLink/></a><p>{s.body}</p>
 {s.topics.length>0&&<details><summary>Explore {s.topics.length} topics</summary>{s.topics.map(t=><div key={t.title}><h3>{t.title}</h3><p>{t.body}</p></div>)}</details>}
 <button aria-pressed={source?.url===s.url} onClick={()=>select(source?.url===s.url?null:s)}>{source?.url===s.url?'Remove reference':'Use in Research & Q&A'}</button>
 </div>)}
 <p>Excerpts are shortened. Wikipedia contributors · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · MDN contributors · <a href="https://creativecommons.org/licenses/by-sa/2.5/" target="_blank" rel="noreferrer">CC BY-SA 2.5</a></p>
 </>}
 </div>
}
