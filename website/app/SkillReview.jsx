import {useMemo} from 'react'
import {skillSignals} from './skillSignals'
import {skillList} from './model'

export default function SkillReview({draft,change}){
 const signals=useMemo(()=>skillSignals(draft['Full JD'],draft.Title),[draft['Full JD'],draft.Title])
 const must=skillList(draft['Mandatory skills']),pref=skillList(draft['Preferred skills'])
 const contains=(list,name)=>list.some(x=>x.toLowerCase()===name.toLowerCase())
 const more=signals.suggestions.filter(n=>!contains(must,n)&&!contains(pref,n))
 function choose(name,value){
 change(old=>{
 const next={...old}
 for(const k of ['Mandatory skills','Preferred skills']){
 const list=skillList(old[k]).filter(n=>n.toLowerCase()!==name.toLowerCase())
 if(k===value)list.push(name)
 next[k]=list.join(', ')
 }
 return next
 })
 }
 if(!signals.evidence.length&&!more.length&&!signals.options.length)return null
 return <details className="skillReview">
 <summary>Review skill evidence <span>{must.length} mandatory · {pref.length} preferred</span></summary>
 <p>Check each suggestion against the JD. Core stack skills come from the tools and tasks described in the role.</p>
 {signals.evidence.map(({name,line,kind})=><div key={name} className="skillEvidence">
 <div><strong>{name}</strong> <small>{kind}</small><p>{line}</p></div>
 <select aria-label={'Classification for '+name} value={contains(must,name)?'Mandatory skills':contains(pref,name)?'Preferred skills':''} onChange={e=>choose(name,e.target.value)}>
 <option value="Mandatory skills">Mandatory</option><option value="Preferred skills">Preferred</option><option value="">Exclude</option>
 </select></div>)}
 {signals.options.length>0&&<><h3>Alternatives in the JD</h3><p>Keep these options together when reviewing qualifications.</p>{signals.options.map(t=><p key={t}>{t}</p>)}</>}
 {more.length>0&&<><h3>Common skills to check</h3><p>These suggestions come from the role title. They stay out of the requirements, Excel and question bank unless you confirm them in the form.</p><div className="skillIdeas">{more.map(t=><span key={t}>{t}</span>)}</div></>}
 </details>
}
