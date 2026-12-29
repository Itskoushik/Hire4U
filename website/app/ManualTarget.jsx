import {useState} from 'react'
import {manualTarget} from './manual-targets'
import './manual-target.css'
export default function ManualTarget({company,all,saveTargets,busy}){
 const [opened,open]=useState(false),[saving,setSaving]=useState(false),[error,fail]=useState(''),[message,notify]=useState('')
 async function submit(e){
  e.preventDefault()
  if(saving||busy)return
  fail('')
  try{
   const fields=new FormData(e.currentTarget)
   const target=manualTarget(company,all,fields.get('employer'),fields.get('site'))
   setSaving(true)
   await saveTargets([...(company.manualTargets||[]),target])
   open(false);notify('Target company added.')
  }catch(err){fail(err.message)}finally{setSaving(false)}
 }
 return <div className="manualTarget">
 <div className="title"><h2>Target companies <small>({all.length})</small></h2>
 {!opened&&<button type="button" className="primary" disabled={busy} onClick={()=>{notify('');fail('');open(true)}}>+ Add manually</button>}</div>
 {opened&&<form onSubmit={submit}>
 <label>Which target company would you like to add?<input name="employer" autoFocus required maxLength={120} placeholder="Company name"/></label>
 <label>Website (optional)<input name="site" inputMode="url" maxLength={500} placeholder="example.com"/></label>
 <div className="row"><button type="submit" className="primary" disabled={saving||busy}>{saving?'Saving…':'OK'}</button>
 <button type="button" disabled={saving} onClick={()=>open(false)}>Cancel</button></div>
 {error&&<div role="alert">{error}</div>}</form>}
 {message&&<div role="status">{message}</div>}
 </div>
}
