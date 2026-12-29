import {employers} from './manual-targets.js'
import {quality} from './marketQuality.js'
import {orgKey,recruiting,combined} from './grouping.js'
import {included,pending} from './profile.js'
import {host,linkFor} from './website.js'
import {words,uniqueRows} from './clean.js'


export function currentEmployer(person,company){
if(person['Current employer'])return person['Current employer']
if(!company||!person.Name||!person['Current role']||/^(?:former|past|ex[- ])|\balumni\b/i.test(person['Current role']))return ''
if(/^founder$/i.test(person['Current role'])||/\b(?:alumni|former employee)\b/i.test(person.Origin||''))return ''
try{
let h=host(person.Source),own=host(linkFor(company))
if(h===own||h.endsWith('.'+own)||h==='wikidata.org'&&person['Current role']==='CEO'||person.Origin?.startsWith('Public directory · verify employment'))return company.name
}catch{}
return ''
}
function companyByName(name,workspace){
let matches=workspace.filter(c=>orgKey(c.name)===orgKey(name))
return matches.length===1?matches[0]:null
}
function selected(c){return [...c.facts,...pending(c).filter(included)]}
function enrich(rows,workspace){
return rows.map(p=>{
if(!p.Name)return p
let copy={...p}
for(let prefix of ['Previous','Earlier']){
let employer=p[prefix+' organisation']
if(!employer||p[prefix+' sector']&&p[prefix+' sector source'])continue
let company=companyByName(employer,workspace)
if(!company)continue
let sources=selected(company).filter(x=>x.Sector&&x.Source)
if(new Set(sources.map(x=>words(x.Sector))).size!==1)continue
copy[prefix+' sector']=sources[0].Sector
copy[prefix+' sector source']=sources[0].Source
}
return copy
})
}
export function shortLine(rows,fallback=''){
let raw=rows.find(f=>f.Sector)?.Sector||fallback||rows.find(f=>f['Focus areas'])?.['Focus areas']||marketPoints('Products & services',rows)[0]||''
let phrase=raw.split(/[;·.!?]/)[0].replace(/^(?:we (?:are|provide|specialise in)|a leading|a global|an international) /i,'').trim()
let tokens=phrase.split(/\s+/)
return tokens.length>9?tokens.slice(0,9).join(' ')+'…':phrase
}
export function targetTree(company,rows,workspace=company.workspace||[]){
return recruiting(company,enrich(rows,workspace)).map(target=>{
let key=orgKey(target.employer)
let linked=companyByName(target.employer,workspace)
let snapshot=company.report?.network?.find(x=>orgKey(x.name)===key)
let child=linked||{name:target.employer,website:snapshot?.website||target.website||''}
let data=linked?selected(linked):snapshot?.records||[]
data=enrich(data,workspace)
let profiles=data.filter(x=>x.Name&&orgKey(currentEmployer(x,child))===key)
let names=uniqueRows(profiles,p=>words(p.Name)).map(p=>{
let all=profiles.filter(x=>words(x.Name)===words(p.Name))
let best=all.slice().sort((a,b)=>['Previous organisation','Earlier organisation'].filter(k=>b[k]).length-['Previous organisation','Earlier organisation'].filter(k=>a[k]).length)[0]
return {...best,'Current employer':currentEmployer(best,child)}
})
names=names.map(p=>{
let choice=JSON.stringify([key,words(p.Name)])
return {...p,choice,omit:company.omissions?.includes(choice)||false}
})
let sectors=data.filter(x=>x.Sector)
if(!sectors.length)sectors.push({Sector:target.domain,Source:target.url})

let matches=recruiting(child,[...sectors,...names.filter(p=>!p.omit)]).filter(x=>orgKey(x.employer)!==orgKey(company.name)&&x.domain===target.domain)
return {...target,linked,website:linkFor(child),description:shortLine(sectors,target.domain),people:names,matches,records:[...names,...sectors]}
})
}
export const marketKeys=['Products & services','Customers','Public-sector clients','Client industries','Problems solved','Competitors']
export function marketPoints(key,items){
let parts=items.flatMap(x=>{
let raw=quality(x)[key]?.trim()
if(!raw)return []
let list=['Customers','Competitors','Public-sector clients','Client industries'].includes(key)
let split=list?raw.split(/\s*[,;•\n]\s*/):raw.split(/\s*[;•\n]\s*|(?<=[.!?])\s+(?=[A-Z])/)
return split.flatMap(s=>key==='Products & services'&&s.includes(',')&&!/(\bnot\b|\bwithout\b|including|such as)/i.test(s)?s.split(/,\s*(?:and )?/):[s])
})
return uniqueRows(parts.map(v=>v.trim().replace(/^(?:[-–•]\s*|and\s+|(?:we|our team) (?:provide|offer|deliver|help clients|speciali[sz]e in)\s+)/i,'').replace(/\.$/,'')).filter(Boolean),words)
}
export function digest(label,items){
return marketKeys.includes(label)?marketPoints(label,items).map(s=>'• '+s).join('\n'):combined(label,items)
}

export function targetList(company,branches,leadership){
if(leadership){
 const people=new Map(),groups=new Map()
 for(const row of leadership){
  const name=words(row.Name)
  if(!name||/^(?:former|past|ex[- ])/i.test(row['Current role']||'')||row['Current employer']&&orgKey(row['Current employer'])!==orgKey(company.name))continue
  if(!people.has(name))people.set(name,[])
  people.get(name).push(row)
 }
 for(const rows of people.values())for(const employer of employers(company,rows)){
  const key=orgKey(employer)
  if(!groups.has(key))groups.set(key,{employer,names:[],sources:[],matches:[]})
  const group=groups.get(key)
  group.names.push(rows[0].Name.trim())
  group.sources.push(...rows.filter(r=>employers(company,[r]).some(v=>orgKey(v)===key)))
 }
 const manual=new Set((company.manualTargets||[]).map(t=>orgKey(t.employer)))
 branches=[...groups.values()].filter(t=>t.names.length>=2||manual.has(orgKey(t.employer)))
}

let byName=new Map()
function add(match,from,direct){
let key=orgKey(match.employer)
if(!key||key===orgKey(company.name))return
let entry=byName.get(key)||{employer:match.employer,description:match.description||match.domain||'',paths:[],names:[],sources:[]}
if(!leadership||match.names.length>=2)entry.paths.push({from,direct,names:match.names})
entry.sources.push(...match.sources)
entry.names=uniqueRows([...entry.names,...match.names],words)
byName.set(key,entry)
}
for(let t of branches)add(t,company.name,true)
for(let t of branches)for(let next of t.matches)add(next,t.employer,false)
for(const manual of company.manualTargets||[]){
 const key=orgKey(manual.employer)
 if(!key||key===orgKey(company.name))continue
 const entry=byName.get(key)||{employer:manual.employer,description:'',paths:[],names:[],sources:[]}
 entry.website=manual.website
 if(!entry.paths.some(p=>p.manual))entry.paths.push({manual:true,from:'manual',names:[]})
 byName.set(key,entry)
}
return [...byName.values()].sort((a,b)=>b.names.length-a.names.length||a.employer.localeCompare(b.employer))
}
export async function checkNetwork(company,rows,workspace,lookup){
let eligible=targetTree(company,rows,workspace).filter(t=>!t.linked&&t.website)
let results=[]
for(let i=0;i<eligible.length;i+=3){
let batch=await Promise.allSettled(eligible.slice(i,i+3).map(async t=>{
let records=await lookup(t.employer,t.website)
return {name:t.employer,website:t.website,records}
}))
for(let result of batch)if(result.value?.records?.length)results.push(result.value)
}
return results
}
