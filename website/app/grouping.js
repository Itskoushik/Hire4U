import {schema} from './model.js'
import {canonical,words,sourceLinks,uniqueRows} from './clean.js'
export const sourceGroup=rows=>{
let [Source,...extra]=uniqueRows(rows.flatMap(x=>[...sourceLinks(x),x['JD link'],x['Previous sector source'],x['Earlier sector source']].filter(s=>/^https?:\/\//i.test(s)&&URL.canParse(s))),canonical)
return {Source,MoreSources:extra.join('\n')}
}
export function grouped(rows,section){
let result=new Map()
for(let key of schema[section])for(let x of rows){
if(!x[key])continue
let label=section==='Leadership'?words(x.Name||x.Source):section==='Openings'?words(x.Title)+'|'+canonical(x['JD link']||x.Source)+'|'+x.Location:x['Potential target']?'Prospect · '+x['Potential target']:key
if(!result.has(label))result.set(label,[])
if(!result.get(label).includes(x))result.get(label).push(x)
}
const groups=Array.from(result,([label,items])=>({label,items}))
if(section==='Leadership'){
const rank=g=>{
const r=g.items.map(x=>x['Current role']).join(' ')
return /\bCEO\b|chief executive officer/i.test(r)?0:/\bCTO\b|chief technology officer/i.test(r)?1:/\bchief |\bC[A-Z]{1,3}O\b|founder/i.test(r)?2:3
}
groups.sort((a,b)=>rank(a)-rank(b))
}
return groups
}
export function combined(key,items){
let values=items.map(x=>x[key]?.trim()).filter(Boolean)
let list=['Focus areas','Customers','Competitors','Client industries','Founders','Official technology','JD technology'].includes(key)
let parts=values.flatMap(v=>list&&!/[.!?]\s[A-Z]|\bincluding\b|\bfounded\b/.test(v)?v.split(/\s*[,;\n]\s*/):[v]).filter(Boolean)
let id=v=>{
let t=words(v).replace(/(\d),(\d)/g,'$1$2')
if(key==='Team size')t=t.replace(/^more than |^over /,'').replace(/(\d)\+/,'$1').replace(/\s+(?:employees|people|team members)$/,'')
if(key==='Focus areas')t=t.replace(/\bcyber security\b/g,'cybersecurity').replace(/artificial intelligence/g,'ai')
return t
}
let unique=uniqueRows(parts,id)
if(['Founders','Focus areas','Team size'].includes(key))unique=unique.filter(v=>!unique.some(z=>id(z).length>id(v).length&&(' '+id(z).replace(/[.,]/g,' ')+' ').includes(' '+id(v)+' ')))
return unique.join(list?' · ':'\n')
}
export const orgKey=s=>words(s).replace(/\s+(pvt\.? ltd|private limited|ltd|limited|inc|llc|plc)$/,'').replace(/[\s.]+/g,'')
const domains=[
['Aerospace',/aerospace|aeronautic|aircraft manufactur|spacecraft/i],
['Defence',/\bdefen[cs]e\b/i],
['Healthcare',/healthcare|health care|hospital services/i],
['Financial services',/\bfintech|financial services|banking\b/i],
['Automotive',/automotive|automobile/i],
['Cybersecurity',/cyber ?security|information security/i],
['Technology consulting',/(?:technology|software|it|information technology|digital) consult|custom software (?:engineering|development)|it services/i],
['Software products',/software (?:product|publisher)|software as a service|\bsaas\b/i],
['Telecommunications',/telecom/i]]
function sector(s){
let matches=domains.filter(([,re])=>re.test(s))
if(matches.length===1)return matches[0][0]
if(matches.length>1)return ''
return s&&s.length<65&&!/^(?:unknown|technology|other|services|engineering|software|it|n\/a|not stated)$/i.test(s.trim())?words(s):''
}
export function recruiting(company,rows){
let evidence=rows.filter(x=>x.Sector)
let context=[...new Set(evidence.map(x=>sector(x.Sector)).filter(Boolean))]
if(context.length!==1)return []
let groups=new Map()
for(let p of rows.filter(x=>x.Name&&(!x['Current employer']||orgKey(x['Current employer'])===orgKey(company.name))&&!/^(?:former|past|ex[- ])/i.test(x['Current role']||'')))for(let prefix of ['Previous','Earlier']){
let employer=p[prefix+' organisation'],domain=p[prefix+' sector'],url=p[prefix+' sector source']
if(!employer||!orgKey(employer)||orgKey(employer)===orgKey(company.name)||!domain||!/^https?:\/\//.test(url)||!URL.canParse(url)||sector(domain)!==context[0])continue
let id=orgKey(employer)
if(!groups.has(id))groups.set(id,{employer,domain:context[0],names:[],sources:[],url})
let g=groups.get(id)
if(p[prefix+' website'])g.website=p[prefix+' website']
if(!g.names.some(n=>words(n)===words(p.Name)))g.names.push(p.Name)
g.sources.push(p,...evidence)
}
return [...groups.values()].sort((a,b)=>b.names.length-a.names.length||a.employer.localeCompare(b.employer))
}
