import {quality} from './marketQuality.js'
import {schema} from './model.js'
import {cityAliases as cities,canonicalCity} from './places.js'
export const defaults=cities.slice(0,4).map(([n])=>n)
export function cityList(input){
if(!Array.isArray(input))return defaults
let names=new Map()
for(let item of input){
let n=String(item).trim().replace(/\s+/g,' ')
if(!/^[\p{L}][\p{L}\p{M} .’'-]{0,54}$/u.test(n)||/^(india|remote|anywhere|hybrid|all|onsite|worldwide)$/i.test(n))continue
n=canonicalCity(n)
names.set(n.toLowerCase(),n)
}
return [...names.values()].slice(0,40)
}
export const cityQuery=list=>cityList(list).map(v=>'&city='+encodeURIComponent(v)).join('')

export function matchCities(raw='',scope=defaults){
let s=String(raw).normalize('NFKC').replace(/\b(?:except|excluding|not in|not based in)\s+(?:greater\s+)?[a-z]+/gi,'').replace(/\b(?:bangalore|bengaluru)\s+rural\b/gi,'')
return cityList(typeof scope==="string"?scope.split(/[,;|]/):scope).filter(name=>{
let known=cities.find(([v])=>v===name)
if(known)return known[1].test(s)
let simple=v=>' '+v.toLowerCase().replace(/[^\p{L}\p{M}]+/gu,' ').trim()+' '
return simple(s).includes(simple(name))
})
}
export function matchesDraft(row,query){
let text=Object.values(row).join(' ').toLowerCase()
if(!row.Title)return text.includes(query.toLowerCase())
let cities=matchCities(query)
if(!cities.length)return text.includes(query.toLowerCase())
let rest=query.replace(/\b(?:greater|urban|metropolitan|metro|area|region|KA|Karnataka|India)\b/ig,'')
for(let part of rest.split(/[\s,;/]+/))if(part&&!matchCities(part).length&&!text.includes(part.toLowerCase()))return false
return cities.every(c=>matchCities(row.Location).includes(c))
}
export function careerLocation(x,scope){
let loc=x.ListedLocations||x.Location||''
let named=matchCities(loc,scope)
if(!named.length&&/^(?:india|remote|india remote|remote \(india\)|)$/i.test(loc.trim())){
named=matchCities([...(x['Full JD']||'').matchAll(/^(?:job )?(?:locations?|based in|work location|office location)\s*[:–-]\s*(.{1,160})$/gim)].map(m=>m[1]).join(';'),scope)
}
return named.join(', ')
}
export const eligible=(x,scope)=>!x.Title||!!careerLocation(x,scope)&&!/(?:submit (?:your )?(?:cv|resume)|talent (?:pool|network|community)|general application|expression of interest|speculative application)/i.test(x.Title)
export function canonical(s){
try{let u=new URL(s);u.hash='';for(let k of [...u.searchParams.keys()])if(/^(utm_|ref$|source$|gh_src$|trk$|tracking)/i.test(k))u.searchParams.delete(k)
u.searchParams.sort();u.hostname=u.hostname.replace(/^www\./,'');return u.href.replace(/\/$/,'')}catch{return String(s||'')}
}
export const words=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘'"]/g,'').replace(/\s+/g,' ').trim().replace(/[.;]+$/,'')
export function uniqueRows(items,key){
let seen=new Set()
return items.filter(x=>{let k=key(x);if(seen.has(k))return false;seen.add(k);return true})
}
export function sourceLinks(entry){
let links=[entry.Source,...(entry.MoreSources||'').split('\n')]
return uniqueRows(links.map(s=>s?.trim()).filter(s=>/^https?:\/\//i.test(s)&&URL.canParse(s)),canonical)
}
function credits(to,x){
let urls=uniqueRows([...sourceLinks(to),...sourceLinks(x)],canonical).slice(1)
if(urls.length)to.MoreSources=urls.join('\n')
else delete to.MoreSources
}
function similarJobs(a,b){
if(words(a.Title)!==words(b.Title))return false
if(canonical(a['JD link']||a.Source)===canonical(b['JD link']||b.Source)&&a.Location===b.Location)return true
if(a.Location!==b.Location||words(a.Department)!==words(b.Department)||words(a['Work mode'])!==words(b['Work mode']))return false
let left=words(a['Full JD']),right=words(b['Full JD'])
if(!left||!right)return false
if(left===right)return true
let tokens=new Set(left.split(' ')),other=new Set(right.split(' '))
return tokens.size>60&&[...tokens].filter(t=>other.has(t)).length/Math.max(tokens.size,other.size)>.97
}
export function cleanEntries(items,existing=[],scope){
let out=[],rows=new Map(),seen=new Map(),jobs=[],customers=new Set()
for(let item of [...existing,...items])if(item.Customers)for(let n of item.Customers.split(/[,;\n]/))customers.add(words(n))
let suppressed=new Set([...items,...existing].filter(x=>x.Title&&!eligible(x,scope)).map(x=>canonical(x.Source)))
for(let [list,save] of [[existing,false],[items,true]])for(let item of list){
if(!eligible(item,scope)||item['JD technology']&&suppressed.has(canonical(item.Source)))continue
if(!item.id)for(const k of ['Customers','Competitors']){
if(item[k])for(const v of item[k].split(/[,;\n]/)){
const old=seen.get(k+':'+words(v))
if(old)credits(old,item)
}}
let f=item.id?{...item}:quality(item)
if(f.MoreSources)credits(f,{})
if(f.Title){
if(f.Location&&!f.ListedLocations)f.ListedLocations=f.Location
f.Location=careerLocation(f,scope)
let prior=jobs.find(x=>similarJobs(x,f))
if(prior){credits(prior,f);continue}
jobs.push(f)
}else if(f.Name){
let key=words(f.Name)+'|'+words(f['Current role'])
let prior=rows.get(key)
if(prior&&schema.Leadership.every(k=>!prior[k]||!f[k]||words(prior[k])===words(f[k]))){
if(out.includes(prior)||!schema.Leadership.some(k=>!prior[k]&&f[k])){
for(let k of schema.Leadership)if(!prior[k]&&f[k])prior[k]=f[k]
credits(prior,f);continue
}}
rows.set(key,f)
}else{
if(f['Potential target']&&customers.has(words(f['Potential target'])))continue
for(let k of Object.values(schema).flat()){
if(!f[k])continue
let key=k+':'+words(f[k])
if(k==='Founded'&&/^(?:(?:founded|established) (?:in )?)?\d{4}\.?$/i.test(f[k]))key=k+':'+f[k].match(/\d{4}/)[0]
if(k==='Customers'||k==='Competitors'){
let unique=[]
for(let name of f[k].split(/[,;\n]/).map(n=>n.trim()).filter(Boolean)){
let tag=k+':'+words(name).replace(/\s+logo$/,'')
if(seen.has(tag))credits(seen.get(tag),f)
else{unique.push(name);seen.set(tag,f)}
}
if(!unique.length)delete f[k];else f[k]=unique.join(', ')
continue
}
if(seen.has(key)){credits(seen.get(key),f);delete f[k]}else seen.set(key,f)
}
if(!Object.values(schema).flat().some(k=>f[k]))continue
}
if(save)out.push(f)
}
return out
}
export function cleanReport(report,facts=[],scope){
return {...report,findings:splitFields(cleanEntries(report.findings,facts,scope)),pages:uniqueRows(report.pages,x=>canonical(x.url)),links:uniqueRows(report.links,x=>canonical(x.url)),boards:[...new Set(report.boards)],online:uniqueRows(uniqueRows(report.online,x=>canonical(x.fullurl)),x=>words(x.title)+'|'+(x.kind||''))}
}
export function cleanCompany(c){
let facts=cleanEntries(c.facts,[],c.cities)
return {...c,facts,...(c.report?{report:cleanReport(c.report,facts,c.cities)}:{})}
}
export function splitFields(rows){
const keys=Object.values(schema).flat()
return rows.flatMap(f=>{
if(f.Title||f.Name||f['Potential target'])return [f]
let meta=Object.fromEntries(Object.entries(f).filter(([k])=>!keys.includes(k)))
return keys.filter(k=>f[k]).map(k=>({...meta,[k]:f[k]}))
})
}
