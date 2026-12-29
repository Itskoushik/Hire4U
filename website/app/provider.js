import {sourceList} from './references.js'
import {schema,today} from './model.js'
import {host,website} from './website.js'
import {eligible,cleanEntries,canonical,cityList,uniqueRows} from './clean.js'
import {readText} from './research.js'
import {parseOpenAI,validLink,spec} from './citedResearch.js'
const endpoints={gemini:'https://generativelanguage.googleapis.com/v1beta/interactions',openai:'https://api.openai.com/v1/responses',tavily:'https://api.tavily.com/search'}
export async function requestJSON(provider,key,body,request){
try{
let r=await request(endpoints[provider],{method:'POST',redirect:'error',signal:AbortSignal.timeout(['gemini','openai'].includes(provider)?110000:28000),headers:{'Content-Type':'application/json',...(provider==='gemini'?{'x-goog-api-key':key,'Api-Revision':'2026-05-20'}:{Authorization:'Bearer '+key})},body:JSON.stringify(body)})
if(!r.ok)return {error:[401,403].includes(r.status)?'Key rejected or access denied':r.status===429?'Rate or credit limit reached':r.status===400?'Provider rejected search settings':'Provider unavailable'}
let payload=await r.json()
if(JSON.stringify(payload).includes(key))return {error:'Unsafe provider response discarded'}
return {payload}
}catch{return {error:'Provider request failed or timed out'}}
}
export async function searchProvider(input,request=fetch){
const {provider,key,name}=input
if(!['openai','tavily','gemini'].includes(provider)||typeof key!=='string'||!/^[!-~]{12,1024}$/.test(key)||typeof name!=='string'||!name.trim()||name.length>120)throw Error('Invalid search settings')
const c={name,website:website(input.website),cities:cityList(input.cities)}
if(input.references?.length)c.references=sourceList(input.references.join('\n'),c.website)
const label={gemini:'Gemini',openai:'OpenAI',tavily:'Tavily'}[provider]
let fail=message=>({findings:[],online:[],network:[],channels:[{name:label+' · '+message,ok:false}]})
if(provider==='gemini'){
const body={model:'gemini-helium',store:false,tools:[{type:'google_search'}],input:spec(c)+'\nUse Google Search. Cite each line with a URL annotation. Company data follows.\n'+JSON.stringify(c)}
const {payload,error}=await requestJSON(provider,key,body,request)
if(error)return fail(error)
const steps=Array.isArray(payload?.steps)?payload.steps:[]
const searches=steps.filter(s=>s?.type==='google_search_result')
if(!searches.length)return fail('No Google Search results returned')
const parts=steps.filter(s=>s?.type==='model_output').flatMap(s=>s.content||[]).filter(p=>p?.type==='text'&&typeof p.text==='string').map(p=>({type:'output_text',text:p.text,annotations:(p.annotations||[]).filter(a=>a?.type==='url_citation'&&validLink(a.url))}))
const result=parseOpenAI({output:[{type:'message',content:parts}]},c,'Gemini')
result.googleSuggestions=[...new Set(searches.flatMap(s=>s.result||[]).map(r=>r?.search_suggestions).filter(v=>typeof v==='string'&&v.length<=50000))].slice(0,4)
if(!result.findings.length)result.channels=[{name:result.online.length?'Gemini · sources only, see Internet results':'Gemini · no cited evidence',ok:!!result.online.length}]
return result
}
if(provider==='openai'){
let body={model:'gpt-5.4-mini',store:false,tools:[{type:'web_search'}],tool_choice:'required',include:['web_search_call.action.sources'],max_tool_calls:6,max_output_tokens:8500,instructions:spec(c),input:JSON.stringify(c)}
let {payload,error}=await requestJSON(provider,key,body,request)
return error?fail(error):parseOpenAI(payload,c)
}
let queries=['official client list case studies customer problems products services competitors funding financial results','official team CEO CTO executives employee profiles prior employers biographies','careers job openings experience required skills '+c.cities.join(' ')]
let hits=await Promise.all(queries.map(q=>requestJSON(provider,key,{query:(name+' '+host(c.website)+' '+q).slice(0,390),max_results:6,...(provider==='tavily'?{search_depth:'basic',include_answer:false}:{})},request)))
let online=[],findings=[]
for(let {payload} of hits)for(let result of payload?.results||[]){
if(!validLink(result.url)||typeof result.content!=='string')continue
let text=result.content.slice(0,3500)
online.push({fullurl:result.url,title:String(result.title||host(result.url)).slice(0,250),extract:text.slice(0,370),kind:label})
if(host(result.url)!==host(c.website)&&!host(result.url).endsWith('.'+host(c.website)))continue
let rows=readText(text,result.url,c.cities).findings
for(let f of rows)if(!f.Title||eligible(f,c.cities))findings.push({...f,Source:result.url,Origin:label+' · official site excerpt',Checked:today()})
}
if(!online.length)return fail(hits.find(h=>h.error)?.error||'No results')
return {network:[],online:uniqueRows(online,x=>canonical(x.fullurl)),findings:cleanEntries(findings,[],c.cities),channels:[{name:label+' · '+hits.filter(x=>x.payload).length+'/3 queries',ok:true}]}
}
