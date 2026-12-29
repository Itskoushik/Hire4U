import {useState,useRef,useEffect} from 'react'
import {readJD,roleName} from './jdImport'
export default function JDImport({draft,change,busy}){
 const picker=useRef(null),alive=useRef(true)
 const [message,say]=useState(''),[loading,setLoading]=useState(false)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 async function pick(e){
  const file=e.target.files?.[0]
  e.target.value=''
  if(!file)return
  setLoading(true);say('Reading document…')
  try{
   const text=await readJD(file)
   if(!alive.current)return
   if(draft['Full JD']?.trim()&&!confirm('Replace the current JD with the imported text?')){say('Current text kept.');return}
   change(old=>({...old,Title:old.Title?.trim()||roleName(text),'Full JD':text}))
   say(file.name+' · Review the text, then run extraction.')
  }catch(e){say(e.message||'Unable to import. Paste the text instead.')}
  finally{setLoading(false)}
 }
 return <div className="jdPicker"><input ref={picker} type="file" hidden style={{display:'none'}} accept=".pdf,.docx,.txt,.md" onChange={pick}/><button type="button" disabled={busy||loading} onClick={()=>picker.current.click()}>Import from computer</button> <small>PDF, DOCX, TXT or MD · 10 MB</small><div role="status">{message}</div></div>
}
