const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
export async function handle(req,user,db){
 if(!user?.userId)return reply({},401)
 if(req.headers.get('sec-fetch-site')!=='same-origin'||req.headers.get('x-hire4u')!=='panel')return reply({},403)
 const owner=user.userId
 if(req.method==='GET'){
  const meta=new URL(req.url).searchParams.has('meta')
  const row=await db.prepare(meta?'SELECT revision FROM extension_accounts WHERE owner=?':'SELECT revision,payload FROM extension_accounts WHERE owner=?').bind(owner).first()
  const result={owner,email:user.email,revision:row?.revision||0}
  if(!meta)result.data=row?await new Response(new Blob([new Uint8Array(row.payload)]).stream().pipeThrough(new DecompressionStream('gzip'))).json():{}
  return reply(result)
 }
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json')return reply({},400)
 if(+req.headers.get('content-length')>12000000)return reply({},413)
 const body=await req.json().catch(()=>null)
 if(body?.owner!==owner)return reply({},403)
 const {revision,data}=body
 if(!Number.isSafeInteger(revision)||revision<0||!data||Array.isArray(data)||typeof data!=='object'||Object.keys(data).some(k=>!['books','selection','recentReviews'].includes(k)&&!k.startsWith('decision:')))return reply({},400)
 const raw=new Blob([JSON.stringify(data)])
 if(raw.size>11000000)return reply({},413)
 const bytes=await new Response(raw.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
 if(bytes.byteLength>1800000)return reply({},413)
 const action=revision===0?db.prepare('INSERT OR IGNORE INTO extension_accounts(owner,revision,payload) VALUES(?,1,?)').bind(owner,bytes):db.prepare('UPDATE extension_accounts SET revision=revision+1,payload=? WHERE owner=? AND revision=?').bind(bytes,owner,revision)
 const saved=await action.run()
 return saved.meta.changes===1?reply({revision:revision+1}):reply({},409)
}
