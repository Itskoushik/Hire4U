import {searchRegister,fetchAccounts} from '../ukRegistry'
import {internet,jobRows,wikidata} from '../internet'
import {website} from '../website'
import {scan} from '../research'
import {env} from 'cloudflare:workers'
import {initialize,latestSQL,appendSQL,removeCompany} from '../company-store'
import {cleanCompany,cityList,cleanEntries} from '../clean'
import {companyKey} from '../model'
import {z} from 'zod'
const link=z.string().url().regex(/^https?:\/\//i)
const fact=z.record(z.string(),z.string()).and(z.object({id:z.string(),Source:link,Checked:z.string().date().refine(d=>d<=new Date(Date.now()+86400000).toISOString().slice(0,10))}))
const role=z.record(z.string(),z.string()).and(z.object({id:z.string(),Title:z.string().max(150).refine(v=>!!v.trim()),'Full JD':z.string().refine(v=>!!v.trim())}))
const report=z.object({
referencePages:z.array(link).max(4).optional(),
googleSuggestions:z.array(z.string().max(50000)).max(4).optional(),
network:z.array(z.object({name:z.string(),website:link.optional(),records:z.array(z.record(z.string(),z.string()).and(z.object({Source:link}))) })).optional(),
website:link,date:z.string().date(),match:z.boolean(),omitted:z.number().optional(),
findings:z.array(z.record(z.string(),z.string()).and(z.object({Source:link}))),
pages:z.array(z.object({url:link,title:z.string().optional(),count:z.number().optional(),local:z.boolean().optional(),error:z.string().optional()})),
links:z.array(z.object({url:link,label:z.string()})),boards:z.array(z.string()),
online:z.array(z.object({title:z.string(),fullurl:link,extract:z.string(),kind:z.string().optional()})),
channels:z.array(z.object({name:z.string(),ok:z.boolean()})).optional()
})
const manualTargets=z.array(z.object({employer:z.string().trim().min(1).max(120),website:z.string().refine(s=>{try{return !s||website(s)===s}catch{return false}})}))
const company=z.object({businessType:z.enum(['Service-based','Product-based','Hybrid','']).optional(),manualTargets:manualTargets.optional(),cities:z.array(z.string().max(55)).min(1).max(40).transform(cityList).refine(x=>x.length>0).optional(),report:report.optional(),name:z.string().trim().min(1).max(120),id:z.string().min(1),domain:z.string(),website:z.string().optional().refine(s=>{try{return !s||website(s)===s}catch{return false}}),roles:z.array(role),facts:z.array(fact),rev:z.number().int().nonnegative().optional(),date:z.string().date()})
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export async function GET(req){
const p=new URL(req.url).searchParams
const scope=p.has("city")?cityList(p.getAll("city")):undefined
if(p.has('register')||p.has('accounts')){
if(req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
try{return json(p.has('accounts')?{rows:await fetchAccounts(p.get('accounts'))}:{entries:await searchRegister(p.get('register'))})}
catch{return json({error:'Companies House lookup unavailable.'},502)}
}
if(p.has('people')){
if(req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
try{
let url=website(p.get('people')),name=p.get('name')?.trim()
if(!name||name.length>120)throw Error()
let [site,publicData]=await Promise.allSettled([scan(url,name,fetch,undefined,true),wikidata(name,url,fetch)])
let records=[...(site.value?.findings||[]),...(publicData.value?.findings||[])]
let date=new Date().toISOString().slice(0,10)
records=cleanEntries(records.filter(x=>x.Name||x.Sector)).map(x=>({...x,Checked:x.Checked||date}))
return json({records:records.slice(0,60)})
}catch{return json({error:'Could not check the target company.'},400)}
}
if(p.has('online')){
if(req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
return json(await internet((p.get('name')||'').slice(0,120),website(p.get('online'))))
}
if(p.has('website')){
if(req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
try{return json(await scan(p.get('website'),(p.get('name')||'').slice(0,120),fetch,scope,false,p.get('excerpts')==='1',p.getAll('ref')))}catch{return json({error:'Unable to read the company website.'},400)}
}
if(p.has('article')){
let page=p.get('article')
if(!page.startsWith('https://en.wikipedia.org/wiki/'))return json([],400)
try{
let res=await fetch(page,{redirect:'error',signal:AbortSignal.timeout(8000)})
if(!res.ok)return json([])
let rows=[],row
let transform=new HTMLRewriter().on('table.infobox tr',{element(){row={label:'',value:''};rows.push(row)}})
for(let [tag,key] of [['th','label'],['td','value']])transform.on('table.infobox tr '+tag,{text(t){if(row)row[key]+=t.text},element(e){if(row)row[key]+=' '}}).on('table.infobox tr '+tag+' li',{element(){if(row)row[key]+=' '}})
await transform.transform(res).body.pipeTo(new WritableStream({write(){}}))
return json(rows.slice(0,90))
}catch{return json([])}
}
if(p.has('q')){
try{
let q=p.get('q').slice(0,120),board=p.get('type')==='jobs'
let url=board?'https://boards-api.greenhouse.io/v1/boards/'+encodeURIComponent(q.replace(/[^\w-]/g,''))+'/jobs?content=true':'https://en.wikipedia.org/w/api.php?origin=*&action=query&generator=search&gsrsearch='+encodeURIComponent(q+' company')+'&gsrlimit=3&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=3&format=json'
let r=await fetch(url,{signal:AbortSignal.timeout(9000),headers:{'User-Agent':'Hire4U/1.0 (company research)'}})
if(!r.ok)throw Error()
let j=await r.json()
return json(board?jobRows('greenhouse',j,scope):Object.values(j.query.pages).sort((a,b)=>a.index-b.index))
}catch{return json({error:'Source unavailable or no results. Check the name or add evidence manually.'},502)}
}
await initialize(env.DB)
const {results}=await env.DB.prepare('SELECT body, stamp, MAX(revision) AS rev FROM versions GROUP BY company ORDER BY stamp DESC').all()
const saved=results.map(x=>({...JSON.parse(x.body),rev:x.rev,token:x.stamp}))
return json(saved.map(cleanCompany))
}
export async function POST(req){
if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
let body=await req.text()
if(body.length>700000)return json({error:'Record too large. Shorten source notes.'},413)
let input=JSON.parse(body)
let parsed=company.safeParse(input)
if(!parsed.success)return json({error:'Check the company, source links, dates and role details.'},400)
let c=parsed.data,key=companyKey(c.name),rev=c.rev||0
let old=await env.DB.prepare(latestSQL).bind(key).first()
let prev=old?JSON.parse(old.body):{roles:[]}
if(c.businessType===undefined&&prev.businessType)c.businessType=prev.businessType
if(!c.manualTargets&&prev.manualTargets)c.manualTargets=prev.manualTargets
if(!key||c.id!==(old?prev.id:key))return json({error:'Company changed. Refresh before saving.'},409)
if((old?.stamp||'')!==(input.token||'')||(old?.revision||0)!==rev||prev.roles.some((r,i)=>JSON.stringify(r)!==JSON.stringify(c.roles[i]))||new Set(c.roles.map(r=>r.id)).size!==c.roles.length)return json({error:'A newer version exists. Refresh before saving.'},409)
// Preserve older, out-of-scope evidence when a filtered profile is saved.
let shown=new Set(cleanCompany(prev.facts?prev:{facts:[]}).facts.map(x=>x.id))
let hidden=(prev.facts||[]).filter(f=>!shown.has(f.id)&&!c.facts.some(x=>x.id===f.id))
c.facts.push(...hidden)
let stamp=new Date().toISOString()+'-'+crypto.randomUUID()
let result=await env.DB.prepare(appendSQL).bind(key,rev+1,JSON.stringify(c),stamp,key,old?.stamp||'').run()
return result.meta.changes?json(cleanCompany({...c,rev:rev+1,token:stamp})):json({error:'Company changed. Refresh before saving.'},409)
}
export async function DELETE(req){
if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return json({},403)
let input=z.object({name:z.string().min(1).max(120),id:z.string().min(1),rev:z.number().int().positive(),token:z.string().min(1),confirm:z.literal('remove-company')}).safeParse(await req.json().catch(()=>null))
if(!input.success)return json({error:'Missing company or confirmation.'},400)
let removed=await removeCompany(env.DB,input.data)
return removed?json({removed:true}):json({error:'This company changed or was already removed. Refresh the list and check again.'},409)
}
