import {skillWeb} from '../../skillWeb.js'
const send=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export async function POST(req){
 if(req.headers.get('sec-fetch-site')!=='same-origin'||req.headers.get('x-hire4u')!=='research'||!req.headers.get('content-type')?.startsWith('application/json'))return send({},403)
 try{
  const raw=await req.text()
  if(raw.length>600)return send({},413)
  const {skill}=JSON.parse(raw)
  if(typeof skill!=='string'||!skill.trim()||skill.length>100||/[\r\n@]|https?:/i.test(skill))return send({},400)
  const signal=AbortSignal.timeout(8500)
  return send(await skillWeb(skill.trim(),(url,opts)=>fetch(url,{...opts,signal})))
 }catch{return send({},502)}
}
