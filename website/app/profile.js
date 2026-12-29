import {cleanEntries} from './clean.js'
import {schema} from './model.js'
export const sectionOf=f=>Object.keys(schema).find(k=>schema[k].some(key=>f[key]))
export function reviewed(c,x){
return c.facts.some(f=>f.Source===x.Source&&schema[sectionOf(x)]?.filter(k=>x[k]).every(k=>f[k]===x[k]))
}
export function pending(c,r=c.report){
return cleanEntries(r?.findings||[],c.facts,c.cities).filter(sectionOf)
}
export function coverage(c,r=c.report){
return Object.entries(schema).map(([name,keys])=>{
let saved=keys.filter(k=>c.facts.some(f=>f[k]))
let missing=keys.filter(k=>!saved.includes(k))
let suggested=missing.filter(k=>r?.findings.some(f=>f[k]))
return {name,saved,suggested,missing:missing.filter(k=>!suggested.includes(k)),count:keys.length}
})
}
export function compact(c,report){
let {report:old,...base}=c
let left=545000-JSON.stringify(base).length
let result={...report,online:report.online.map(x=>({...x,extract:x.extract?.slice(0,500)||''})),findings:[],omitted:0}
let network=result.network||[]
if(network.length)result.network=[]
left-=JSON.stringify(result).length
if(left<0)return undefined
for(let x of report.findings){
let size=JSON.stringify(x).length+1
if(size>left){result.omitted++;continue}
left-=size
result.findings.push(x)
}
for(let company of network){
let copy={...company,records:[]}
let size=JSON.stringify(copy).length+2
if(size>=left)break
left-=size
for(let record of company.records){
let length=JSON.stringify(record).length+1
if(length>left)continue
copy.records.push(record);left-=length
}
if(copy.records.length)result.network.push(copy)
}
return result
}

// A new scan starts selected. Store exceptions with the draft, never on a saved fact.
export const included=f=>f.Excluded!=='yes'
export function draftKey(f){
return JSON.stringify([f.Source,...Object.values(schema).flat().map(k=>f[k]||'')])
}
export function chooseDrafts(report,items,checked){
if(!report)return report
const keys=new Set(items.map(draftKey))
return {...report,findings:report.findings.map(f=>{
if(!keys.has(draftKey(f)))return f
let copy={...f}
if(checked)delete copy.Excluded
else copy.Excluded='yes'
return copy
})}
}
export function exportCompany(c){
if(!c.report)return c
let findings=pending(c).filter(included)
let report={...c.report,findings}
if(c.report.findings.some(f=>!included(f))){
report.pages=[]
report.online=[]
}
return {...c,report}
}
