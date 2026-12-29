import {firstPages,sourceOptions} from './references'
import {linkFor,host} from './website'
const tags={Overview:/about|history|contact|company|story/i,Financials:/financial|investor|annual|earnings|funding|acquisition/i,Leadership:/team|leader|management|directors|board|profile/i,Market:/products?|solutions?|customer|case-stud|clients?|services|rpo|paymode|testimonial/i,Technology:/engineering|tech-stack|developer|architecture|avionics|design_development|github/i,Openings:/careers?|openings?|jobs?|positions|hiring/i,Targets:/team|leader|people|executive|profile/i}
export default function SourceFinder({company,group,report}){
 const site=linkFor(company)
 const options=sourceOptions({...company,website:site},group)
 if(!options.length)return null
 const leads=(report?.online||[]).filter(x=>x.kind==='Reference / '+group)
 const pages=[...new Set([...firstPages(site),...(report?.pages||[]).filter(x=>!x.error).map(x=>x.url)])].filter(url=>URL.canParse(url)&&tags[group]?.test(new URL(url).pathname)).slice(0,5)
 return <details className="sourceFinder" key={group}>
 <summary>Research references for {group==='Targets'?'target companies':group.toLowerCase()} <span>{leads.length?leads.length+' results · ':''}{options.length} searches</span></summary>
 {pages.length>0&&<><h4>Company pages</h4>{pages.map(url=><a key={url} target="_blank" rel="noreferrer" href={url}>{host(url)+new URL(url).pathname} ↗</a>)}</>}
 {leads.length>0&&<><h4>Results to verify</h4>{leads.map(row=><a key={row.fullurl} href={row.fullurl} target="_blank" rel="noreferrer">{row.title} ↗</a>)}</>}
 <h4>Search by source</h4>
 <p>Check the company domain and legal entity before adding evidence. {group==='Technology'?'Keep job requirements separate from published engineering information.':group==='Openings'?'Confirm the employer and check that the posting is still open.':group==='Targets'?'Verify the previous employer and sector for each person.':''}</p>
 <div className="row">{options.map(x=><a key={x.title} href={x.href} target="_blank" rel="noreferrer">{x.title} ↗</a>)}</div>
 </details>
}
