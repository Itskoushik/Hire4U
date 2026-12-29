import {searchProvider} from '../../provider.js'
const send=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
export async function POST(req){
if(req.headers.get('sec-fetch-site')!=='same-origin'||req.headers.get('x-hire4u')!=='research'||!req.headers.get('content-type')?.startsWith('application/json'))return send({error:'Use the private workspace.'},403)
try{
const body=await req.text()
if(body.length>7000)return send({error:'Request is too large.'},413)
const input=JSON.parse(body)
const result=await searchProvider(input)
return send(result)
}catch{return send({error:'Search was unavailable. Check your provider settings.'},502)}
}
