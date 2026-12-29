import {useState,useId} from 'react'
import {ArrowUpRight,ChevronDown} from 'lucide-react'
import {sourceLinks,canonical} from './clean.js'
import {host} from './website.js'

export default function SourceLinks({entry}){
const [expanded,toggle]=useState(false)
const id=useId()
const [primary,...others]=sourceLinks(entry)
if(!primary)return null
const jd=entry['JD link']&&canonical(entry['JD link'])===canonical(primary)
return <div className="sourceLinks">
  <div className="sourceHead">
    <a href={primary} title={primary} target="_blank" rel="noreferrer">
      {jd?'Open JD · ':''}{host(primary)} <ArrowUpRight aria-hidden="true"/>
    </a>
    {others.length>0&&<button type="button" aria-expanded={expanded} aria-controls={id}
      aria-label={(expanded?'Hide ':'Show ')+others.length+' additional source'+(others.length===1?'':'s')}
      onClick={()=>toggle(!expanded)}>+{others.length}<ChevronDown aria-hidden="true"/></button>}
  </div>
  {others.length>0&&<div id={id} hidden={!expanded} className="sourceList">
    {others.map(url=><a key={url} href={url} title={url} target="_blank" rel="noreferrer">
      <span>{url.replace(/^https?:\/\//i,'')}</span><ArrowUpRight aria-hidden="true"/>
    </a>)}
  </div>}
</div>
}
