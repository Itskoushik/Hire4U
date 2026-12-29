import {requestJSON} from '../../provider.js'
import {validLink} from '../../citedResearch.js'
import {buildInstructions,guideSchema,validateGuide} from '../../guideBuilder.js'
import {master} from '../../guideMaster.js'

const send=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
export async function generate({provider,key,skill,meaning=''},request=fetch){
 if(!['openai','gemini'].includes(provider)||typeof key!=='string'||!/^[!-~]{12,1024}$/.test(key)||
  ![skill,meaning].every(x=>typeof x==='string'&&x.length<=160&&!/[\r\n@]|https?:/i.test(x))||!skill.trim())return send({error:'Check the skill and provider settings.'},400)
 const instructions=master.replace('[SUBJECT]','the subject in the input data')+'\n\nFor the embedded application, apply the following rendering instructions. Use web search to check facts against authoritative references. The no-links rule applies inside JSON. Put your web citations in a short sources section AFTER the JSON. Never put citations inside JSON.\n'+buildInstructions(skill,meaning)+'\nJSON schema: '+JSON.stringify(guideSchema)
 const body=provider==='openai'?{model:'gpt-5.4-mini',store:false,input:instructions,tools:[{type:'web_search'}],tool_choice:'required',include:['web_search_call.action.sources'],max_tool_calls:3,max_output_tokens:6500}:{model:'gemini-helium',store:false,input:instructions,tools:[{type:'google_search'}]}
 const {payload,error}=await requestJSON(provider,key,body,request)
 if(error)return send({error},502)
 const steps=payload?.output||payload?.steps||[]
 const parts=steps.filter(s=>['message','model_output'].includes(s.type)).flatMap(s=>s.content||[])
 const text=parts.map(p=>p.text||'').join('\n')
 const links=[...parts.flatMap(p=>p.annotations||[]),...steps.flatMap(s=>s.action?.sources||[]),...steps.filter(s=>s.type==='google_search_result').flatMap(s=>s.result||[])]
 const refs=[]
 for(const link of links){
  const url=link?.url||link?.uri
  if(validLink(url)&&!refs.some(r=>r.url===url))refs.push({url,title:new URL(url).hostname})
 }
 if(!refs.length)return send({error:'The provider returned no linked sources. Try a more specific skill or use web research.'},422)
 try{
  const json=text.slice(text.indexOf('{'),text.lastIndexOf('}')+1)
  const data=validateGuide(JSON.parse(json),skill)
  const googleSuggestions=provider==='gemini'?steps.filter(s=>s.type==='google_search_result').flatMap(s=>s.result||[]).map(x=>x.search_suggestions).filter(x=>typeof x==='string'&&x.length<50000).slice(0,4):[]
  return send({data,refs:refs.slice(0,6),googleSuggestions})
 }catch{return send({error:'The provider returned an incomplete or ambiguous guide. Choose the intended subject under Web research and retry.'},422)}
}
export async function POST(req){
 if(req.headers.get('sec-fetch-site')!=='same-origin'||req.headers.get('x-hire4u')!=='research'||!req.headers.get('content-type')?.startsWith('application/json'))return send({},403)
 try{
  const text=await req.text()
  if(text.length>2400)return send({},413)
  return await generate(JSON.parse(text))
 }catch{return send({error:'Unable to build this guide. Web research is still available.'},502)}
}
