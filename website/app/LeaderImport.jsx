import {useState} from 'react'
import {words} from './clean'
import {orgKey} from './grouping'
export default function LeaderImport({entry,change,company}){
 const [note,say]=useState('')
 async function lookup(){
  try{
   const name=words(entry.Name)
   if(!name)throw Error('Enter the person’s name first.')
   const res=await fetch('/api/extension',{headers:{'x-hire4u':'panel'},cache:'no-store'})
   if(!res.ok)throw Error('Open your signed-in workspace and try again.')
   const reviews=(await res.json()).data?.recentReviews||[]
   const matches=reviews.filter(r=>words(r.values?.person)===name&&r.source?.jobs?.some(j=>j.current&&orgKey(j.employer)===orgKey(company.name)))
   const urls=new Set(matches.map(r=>r.url))
   if(!urls.size)throw Error('No reviewed profile for this person and current employer. Review the profile in Hire4U for Chrome or enter the companies below.')
   const match=urls.size===1?matches[0]:matches.find(r=>r.url===entry.Source)
   if(!match)throw Error('Multiple profiles match. Enter the exact LinkedIn profile URL in Source.')
   const jobs=match.source.jobs
   const seen=new Set(jobs.filter(j=>j.current).map(j=>orgKey(j.employer)))
   const past=[]
   for(const j of jobs.filter(j=>j.valid&&!j.current).sort((a,b)=>b.end-a.end)){
    const key=orgKey(j.employer)
    if(!key||seen.has(key))continue
    seen.add(key);past.push(j.employer)
    if(past.length===2)break
   }
   if(!past.length)throw Error('No dated past employers visible in the reviewed profile.')
   if(!confirm('Use '+past.join(' and ')+' from '+match.url+'? Saving will share these employers with the workspace.'))return
   const next={...entry,Source:entry.Source||match.url}
   if(next.Source!==match.url)next.MoreSources=[...new Set([...(entry.MoreSources||'').split('\n'),match.url].filter(Boolean))].join('\n')
   past.forEach((value,i)=>{
    const prefix=i?'Earlier':'Previous'
    if(orgKey(next[prefix+' organisation'])!==orgKey(value))for(const suffix of [' role & dates',' sector',' sector source',' website'])delete next[prefix+suffix]
    next[prefix+' organisation']=value
   })
   change(next);say('Check the employer names below before saving.')
  }catch(e){say(e.message)}
 }
 return <div><button type="button" onClick={lookup}>Use reviewed LinkedIn history</button><p role="status">{note}</p></div>
}
