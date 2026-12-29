import {employers} from './manual-targets'
import ManualTarget from './ManualTarget'
import ClientList from './ClientList'
import {uniqueRows,words} from './clean'
import {targetTree,targetList,shortLine,currentEmployer,marketKeys,marketPoints} from './targets'
import {grouped,sourceGroup,combined} from './grouping'
import {schema,today} from './model'
import {included} from './profile'
import SourceLinks from './SourceLinks'
import {useState} from 'react'
import {ChevronDown} from 'lucide-react'

export function Targets({company,rows,openTarget,togglePerson,saveTargets,busy}){
const targets=targetTree(company,rows)
const all=targetList(company,targets,rows)
const competition=marketPoints('Competitors',rows)
return <section className="targets">
<ManualTarget company={company} all={all} busy={busy} saveTargets={saveTargets}/>
<p>We count each person once across their last two employers. Two or more people from the same employer make it a target.</p>
{!all.length?<p>No shared employers yet. Add a company manually or complete the employment history under Leadership &amp; employees.</p>:<>
<SectionSources rows={all.flatMap(t=>t.sources)}/>
<div className="tableScroll"><table className="matrix targetList"><thead><tr><th>Target company</th><th>How it connects</th><th>People</th><th>Profiles</th></tr></thead>
<tbody>{all.map(t=><tr key={t.employer}><td><b>{t.employer}</b>{t.website&&<div><a href={t.website} target="_blank" rel="noreferrer">{t.website}</a></div>}<div className="companyLine">{t.description}</div></td><td>{t.paths.map(p=><div key={p.manual?'manual-entry':'auto-'+p.from} className="pathTag">{p.manual?'Manual':p.direct?'Direct':'Via '+p.from}</div>)}</td><td><strong>{t.names.length}</strong></td><td>{t.names.join(', ')}</td></tr>)}</tbody></table></div>
</>}
{targets.length>0&&<details><summary>Additional research · same-sector connections</summary>
{targets.map(t=><article className="branch" key={t.employer}>
<div className="title"><div><h3>{t.employer} <small>Direct target</small></h3><div className="companyLine">{t.description}</div></div>
<button onClick={()=>openTarget(t)}>{t.linked?'Open research':'Research'} {t.employer} ↗</button></div>
<h3>Where {t.employer} employees worked before</h3>
{t.people.length?<><p>{t.linked?'From saved research and checked drafts.':'Public profiles · '+[...new Set(t.people.map(p=>p.Checked).filter(Boolean))].join(', ')} Roles outside the shared sector appear only as employment history.</p>
<div className="tableScroll"><table className="matrix"><thead><tr><th>Include</th><th>Person</th><th>Current employer</th><th>Current role</th><th>Previous employer</th><th>Earlier employer</th></tr></thead>
<tbody>{t.people.map(p=><tr key={p.Name} className={p.omit?'excluded':''}>
<td><input type="checkbox" checked={!p.omit} aria-label={'Include '+p.Name+' at '+t.employer} onChange={()=>togglePerson(p.choice)}/></td>
<td><b>{p.Name}</b></td><td>{p['Current employer']}</td><td>{p['Current role']||'Not stated'}</td>
{['Previous','Earlier'].map(key=><td key={key}><b>{p[key+' organisation']||'Not stated'}</b>{p[key+' role & dates']&&<div className="pastRole">{p[key+' role & dates']}</div>}</td>)}</tr>)}</tbody></table></div>
<h3>Same-sector targets from {t.employer}</h3>
{t.matches.length?t.matches.map(m=><div className="nextEmployer" key={m.employer}><div><strong>{m.employer}</strong><div className="companyLine">{m.domain}</div></div><small>{m.names.length} {m.names.length===1?'person':'people'}</small><span>{m.names.join(', ')}</span></div>):<p>No qualifying employers in the selected profiles.</p>}</>:<p>{t.linked?'No selected employee profiles with current employment evidence. Open the company to review its research.':'Research this company to add its employees and their previous employers here.'}</p>}
</article>)}
</details>}
{competition.length>0&&<><h3>Competitors of {company.name}</h3><ul className="keywords">{competition.map(x=><li key={x}>{x}</li>)}</ul></>}
</section>
}
function Choice({items,choose,busy,label}){
items=items.filter(x=>!x.id)
if(!items.length)return <small className="savedFlag">Saved</small>
let n=items.filter(included).length
return <input type="checkbox" aria-label={'Include '+label} disabled={busy} checked={n===items.length} ref={el=>{if(el)el.indeterminate=n>0&&n<items.length}} onChange={e=>choose(items,e.target.checked)}/>
}
export function ResearchTable({rows,company,group,openFact,saved=false,analyze,choose,busy,date}){
const [expanded,expand]=useState('')
if(!rows.length)return null
const jobs=group==='Openings',people=group==='Leadership'
let headers=jobs?['Role','Location','Experience','Seniority','Mode']:people?['Person','Current employer','Current role','Previous employer','Earlier employer']:['Field','Details']
return <div className="dataBlock">
<div className="tableScroll"><table className="matrix"><thead><tr>{!saved&&<th className="choiceCol"><Choice items={rows} choose={choose} busy={busy} label="all visible rows"/></th>}{headers.map(h=><th key={h}>{h}</th>)}<th>Review</th></tr></thead>
<tbody>{grouped(rows,group).filter(g=>group!=='Overview'||g.label!=='Business model').map(({label,items})=>{
let get=k=>combined(k,items)||'Not stated'
let cols=jobs?['Title','Location','Experience','Seniority','Work mode'].map(get):people?[get('Name'),[...new Set(items.map(p=>currentEmployer(p,company)).filter(Boolean))].join(' · ')||'Not stated',...['Current role','Previous organisation','Earlier organisation'].map(get)]:[label.startsWith('Prospect ·')?'Sales prospect':label,label.startsWith('Prospect ·')?get('Potential target')+' · '+get('Reason to research'):get(label)]
if(people){
const prior=employers(company,items)
cols[3]=prior[0]||"Not stated";cols[4]=prior[1]||"Not stated"
const role=cols[2]
if(/chief technology officer/i.test(role)&&!/(?:^|\W)CTO\b/i.test(role))cols[2]='CTO · '+role
if(/chief executive officer/i.test(role)&&!/(?:^|\W)CEO\b/i.test(role))cols[2]='CEO · '+role
}
if(group==='Market'&&marketKeys.includes(label))cols[1]=!marketPoints(label,items).length?'Saved entry needs review. Open Review to correct it.':<ul className="keywords">{marketPoints(label,items).map(x=><li key={x}>{x}</li>)}</ul>
if(['Customers','Public-sector clients'].includes(label)&&marketPoints(label,items).length)cols[1]=<ClientList {...{items,label,company}}/>
if(label==='Headquarters'&&items.some(x=>/head office move|office relocation|case stud/i.test(x.Headquarters)))cols[1]=<strong>Check this saved address. The source appears to describe a client project. Open Review to correct it.</strong>
if(group==='Financials')cols[1]=<ul className="accountLines">{items.map((x,i)=><li key={i}>{x[label]} <a href={x.Source} target="_blank" rel="noreferrer">Source ↗</a></li>)}</ul>
let open=expanded===label
return <SectionRow key={label} {...{saved,items,cols,choose,busy,open,group,openFact,date,analyze}} toggle={()=>expand(open?'':label)}/>
})}</tbody></table></div></div>
}
function SectionRow({saved,items,cols,choose,busy,open,group,openFact,date,analyze,toggle}){
let muted=!saved&&!items.some(included)
return <><tr className={muted?'excluded':''}>
{!saved&&<td className="choiceCol"><Choice items={items} choose={choose} busy={busy} label={cols[0]}/></td>}
{cols.map((v,i)=><td key={i}>{i===0?<b>{v}</b>:v}{i===1&&[...new Set(items.filter(x=>/^(OpenAI|Gemini)/.test(x.Origin)).map(x=>x.Source))].map((url,j)=><a key={url} href={url} target="_blank" rel="noreferrer"> [{j+1}]</a>)}</td>)}
<td><button className="inspect" aria-label={'Review '+cols[0]} aria-expanded={open} onClick={toggle}>{items.length>1?items.length+' entries':'Review'}<ChevronDown/></button></td></tr>
{open&&<tr className="rowDetail"><td colSpan={cols.length+(saved?1:2)}>{items.map((x,i)=><div className="detailEntry" key={i}>
<div className="row">{!saved&&!x.id&&items.length>1&&<Choice items={[x]} choose={choose} busy={busy} label={cols[0]+' entry '+(i+1)}/>}<small>{x.id?'Saved · ':''}{x.Origin||'Evidence'} · {x.Checked||date}</small>
<button disabled={busy} onClick={()=>x.id?openFact(group,x):openFact(group,{...x,Checked:x.Checked||date},x)}>Review & edit</button>
{x.id&&x.Status==='Open'&&x.Checked===today()&&<button onClick={()=>analyze(x)}>Analyze role</button>}</div>
{schema[group].filter(k=>x[k]&&!k.endsWith('sector source')).map(k=><div key={k} className="line"><strong>{k}</strong>{k==='JD link'?<a href={x[k]} target="_blank" rel="noreferrer">Open job description ↗</a>:k==='Full JD'?<details><summary>Read JD</summary>{x[k]}</details>:x[k]}</div>)}
{x.id&&x.Status==='Open'&&x.Checked!==today()&&<p>Recheck this posting before using it.</p>}
</div>)}</td></tr>}</>
}
export function SectionSources({rows}){
if(!rows.length)return null
return <div className="allSources"><strong>Section sources</strong><SourceLinks entry={sourceGroup(rows)}/></div>
}
