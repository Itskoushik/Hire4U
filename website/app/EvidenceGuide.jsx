import {grouped,orgKey} from './grouping'
import {firstPages} from './references'
import {linkFor} from './website'
import {isTeamPage} from './evidence'
import {marketPoints,targetTree} from './targets'
import {included} from './profile'
import {useState} from 'react'
const web=q=>'https://www.google.com/search?q='+encodeURIComponent(q)
export default function EvidenceGuide({group,rows,company,workspace,report,openImport}){
const [selection,pick]=useState('')
const site=linkFor(company)
if(!site||!URL.canParse(site)||!['Leadership','Market','Financials'].includes(group))return null
const people=grouped(rows,'Leadership').filter(g=>g.items.some(p=>p.Name))
const refs=[...new Set([...(report?.referencePages||[]),...firstPages(site),...(report?.pages||[]).map(p=>p.url)])].filter(url=>/^https:\/\//.test(url)&&URL.canParse(url)).filter(url=>group==='Leadership'?isTeamPage(url):group==='Financials'?/investor|annual-report|financial|funding|earning|acquisition|series-/i.test(url):/case-stud|customers|clients|services|who-we-work-with|solutions|products/.test(url)).slice(0,6)
const news=(report?.online||[]).filter(x=>x.kind===(group==='Financials'?'Financial news':'Market news')&&/^https:\/\/news\.google\.com\//.test(x.fullurl)).slice(0,5)
const lookup=people.find(g=>g.label===selection)||people[0]
const confirmed=new Set(marketPoints('Competitors',rows.filter(included)).map(orgKey))
const leads=group==='Market'?targetTree(company,rows.filter(included),workspace):[]
return <div className="guideCard">
{group==='Financials'?<>
<strong>Funding & financial records</strong>
<p>Compare the round date, amount and investors with the original announcement. Check revenue and net profit against the same reporting period.</p>
<div className="row">
<a href={web('site:'+new URL(site).hostname+' annual report OR results OR financing OR funding')} target="_blank" rel="noreferrer">Company disclosures ↗</a>
<a href={'https://www.sec.gov/edgar/search/#/q='+encodeURIComponent('"'+company.name+'"')} target="_blank" rel="noreferrer">US SEC filings ↗</a>
<a href={web('site:crunchbase.com/organization/ "'+company.name+'" funding rounds')} target="_blank" rel="noreferrer">Crunchbase search ↗</a>
<a href={web('"'+company.name+'" funding round "led by" investor announcement')} target="_blank" rel="noreferrer">Investor announcements ↗</a>
</div>
</>:group==='Leadership'?<>
<strong>{people.length?people.length+' public profiles':'No leadership profiles found in this scan'}</strong>
<p>{people.length?'Executives appear first. Previous employers require a published work history.':'Research again to check the team directory. If the page is blocked, open the source below and import its text.'}</p>
<div className="row">
{lookup&&<select aria-label="Person for history search" value={lookup.label} onChange={e=>pick(e.target.value)}>{people.map(g=><option value={g.label} key={g.label}>{g.items[0].Name}</option>)}</select>}
<a target="_blank" rel="noreferrer" href={web('"'+company.name+'" '+(lookup?'"'+lookup.items[0].Name+'" "previously" OR "prior to" OR "before joining"':'CEO CTO leadership team executive profiles'))}>{lookup?'Find previous employers':'Find leadership sources'} ↗</a></div>
</>:<>
<strong>Market evidence</strong>
<p>Select a linked customer to visit its website. Source opens the evidence for the relationship. Former employers in the same sector are leads for comparison. A separate source must establish competition.</p>
<div className="row"><a href={web('site:'+new URL(site).hostname+' "clients" OR "customers" OR "case study"')} target="_blank" rel="noreferrer">Customer stories ↗</a><a href={web('"'+company.name+'" site:g2.com alternatives')} target="_blank" rel="noreferrer">Compare on G2 ↗</a><a href={web('"'+company.name+'" site:clutch.co reviews')} target="_blank" rel="noreferrer">Client reviews on Clutch ↗</a></div>
{leads.map(t=><div className="row" key={t.employer}><b>{t.employer}</b><span>{t.names.length} shared profiles · {confirmed.has(orgKey(t.employer))?'Also listed as competitor':'Possible peer'}</span><a target="_blank" rel="noreferrer" href={web('"'+company.name+'" "'+t.employer+'" competitors services markets')}>Compare services ↗</a></div>)}
</>}
{group!=='Leadership'&&news.length>0&&<details><summary>News to verify · {news.length}</summary><p>These headlines are research leads. Check the original source before adding evidence.</p>{news.map(x=><div className="row" key={x.fullurl}><a href={x.fullurl} target="_blank" rel="noreferrer">{x.title} ↗</a><small>{x.extract}</small></div>)}</details>}
{refs.length>0&&<details open={group==='Leadership'&&!people.length||undefined}><summary>Official reference pages · {refs.length}</summary>{refs.map(url=><div className="row" key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).pathname} ↗</a><button type="button" onClick={()=>openImport(url)}>Import page</button></div>)}</details>}
</div>
}
