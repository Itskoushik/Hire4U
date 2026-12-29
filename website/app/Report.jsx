
import {matchesDraft} from './clean'
import {ResearchTable} from './ResearchTable'
import {useState} from 'react'
import {schema} from './model'
import {pending,coverage,included} from './profile'

import {ExternalLink,Search,BookOpen,Globe,Check,ArrowUpRight} from 'lucide-react'
export default function Report({c,report,openFact,board,group,choose,confirm,busy,analyze}){
let {pages,findings,online,boards,links,match,date,channels=[]}=report
let [query,Q]=useState('')
let ok=pages.filter(p=>!p.error&&!p.local).length
let imported=pages.some(p=>p.local)
let all=pending(c,report)
let leads=all.filter(x=>schema[group].some(k=>x[k])&&matchesDraft(x,query))
let saved=c.facts.filter(x=>schema[group].some(k=>x[k])&&matchesDraft(x,query))
let stats=coverage(c,report),current=stats.find(x=>x.name===group)
let sources=new Set([...findings,...c.facts].map(f=>f.Source)).size
let picks=leads.filter(included)
return <div className="research">
<div className="insights"><div><strong>{ok} / {pages.filter(p=>!p.local).length}</strong><span>Website pages read</span></div><div><strong>{sources}</strong><span>Evidence sources</span></div><div><strong>{all.length}</strong><span>Draft entries</span></div><div><strong>{c.facts.length}</strong><span>Saved entries</span></div></div>
{(!ok||channels.some(x=>/^(OpenAI|Tavily|Gemini)/.test(x.name)))&&<div className="searchStatus">{channels.filter(x=>!ok||/^(OpenAI|Tavily|Gemini)/.test(x.name)).map((channel,i)=><span key={i} className={channel.ok?'available':''}>{channel.name} · {channel.ok?'Checked':'Unavailable'}</span>)}</div>}
{report.googleSuggestions?.map((html,i)=><iframe key={i} title={'Google Search suggestions '+(i+1)} sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" style={{border:0,width:'100%',height:110}} srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><base target="_blank">`+html}/>)}
<div className="sources">
<details><summary><Globe/> Internet results · {online.length}</summary><div className="row">{channels.map(x=><small key={x.name}>{x.name} · {x.ok?'Checked':'Unavailable'}</small>)}</div>
{online.map((x,i)=><p key={i}><a href={x.fullurl} target="_blank" rel="noreferrer">{x.title} ↗</a><br/>{x.kind||'Wikipedia'} · {x.extract?.slice(0,210)}</p>)}
{!online.length&&<p>No public matches returned. Try the targeted web search below.</p>}</details>
<details><summary><BookOpen/> Source log · {date}</summary>{pages.map((p,i)=><p key={i}><a href={p.url} target="_blank" rel="noreferrer">{p.url} ↗</a> · {p.local?'Imported page · ':''}{p.error||p.count+' entries'}</p>)}
{links.filter(x=>!pages.some(p=>p.url===x.url)).map(x=><p key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.label} ↗</a> · Further reading</p>)}</details></div>
{!ok?<p className="alert">Website scan failed. {channels.some(x=>x.name.startsWith('Retained earlier'))?'Showing earlier drafts with their original dates.':imported?'Showing imported evidence.':all.length?'Other public sources returned drafts.':'No company facts were retrieved.'} Check the source log, retry, or import a public page.</p>:!match&&<p className="alert">The page titles did not match the company name. Verify the domain before confirming evidence.</p>}
{report.omitted>0&&<p className="alert">{report.omitted} large entries could not fit in this saved scan. Review their original pages.</p>}
{group==='Openings'&&boards.map(b=><button key={b} onClick={()=>board(b)}>Browse {b} jobs <Search/></button>)}
<div className="title"><div><h2>{group==='Leadership'?'Leadership and employees':group} <small>{leads.length} drafts · {saved.length} saved</small></h2><p>Uncheck anything to leave it out of exports and confirmation. Review each source before confirming.</p></div>{(leads.length+saved.length>3||query||(group==='Openings'&&leads.length))&&<div className="find"><Search/><input placeholder="Filter entries" value={query} onChange={e=>Q(e.target.value)}/></div>}</div>
{leads.length>0&&<div className="row batch">
<span aria-live="polite">{picks.length} of {leads.length} {query?'shown ':''}selected</span>
<button disabled={busy||picks.length===leads.length} onClick={()=>choose(leads,true)}>Select {query?'shown':'all'}</button>
<button disabled={busy||!picks.length} onClick={()=>choose(leads,false)}>Clear{query?' shown':''}</button>
<button className="primary" disabled={busy||!picks.length} onClick={()=>confirm(picks)}><Check/>Confirm checked evidence</button></div>}
<ResearchTable company={c} rows={[...saved,...leads]} saved={!leads.length} {...{group,choose,openFact,busy,date,analyze}}/>
{group!=='Financials'&&current.missing.length>0&&<p>Still missing · {current.missing.join(' · ')}</p>}
<a className="websearch" target="_blank" rel="noreferrer" href={'https://www.google.com/search?q='+encodeURIComponent('"'+c.name+'" '+group+' '+current.missing.slice(0,3).join(' '))}>Search the web for {group.toLowerCase()} <ExternalLink/></a>
</div>}
