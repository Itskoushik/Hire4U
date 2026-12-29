import {remote} from './internet.js'

const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu,' ').trim()
function matches(skill,title){
 const key=norm(skill),label=norm(title)
 if(!key||!label)return false
 return (' '+label+' ').includes(' '+key+' ')||label.split(' ').map(w=>w[0]).join('')===key
}
const text=s=>String(s||'').replace(/\s+/g,' ').trim()
const excerpt=s=>{
 const raw=text(s)
 const sentences=raw.split(/(?<=[.!?])\s+(?=[A-Z])/)
 let short=sentences.slice(0,2).join(' ')
 for(let i=2;i<4&&short.length<175&&i<sentences.length;i++)short+=' '+sentences[i]
 return short.length<=450?short:short.slice(0,445).replace(/\s+\S*$/,'')+'…'
}
export function sections(content){
 const parts=content.split(/^={2,}\s*(.+?)\s*={2,}\s*$/m)
 const rows=[]
 for(let i=1;i<parts.length&&rows.length<12;i+=2){
  const title=text(parts[i]),body=excerpt(parts[i+1])
  if(/^(history|references|external links|see also|further reading|notes|bibliography|citations|etymology|awards|sources|footnotes|release history|versions)$/i.test(title)||body.length<50||title.length>85)continue
  if(rows.some(r=>r.title===title||r.body===body))continue
  rows.push({title,body})
 }
 return rows
}
export async function skillWeb(skill,request=fetch){
 const read=async(url)=>JSON.parse(await remote(url,request,750000))
 const wiki=params=>read('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:2,...params})).then(res=>{
  if(res.error)throw Error('Lookup failed')
  return res.query?.pages||[]
 })
 const lookup=async()=>{
  const pages=await wiki({generator:'search',gsrsearch:skill,gsrnamespace:0,gsrlimit:6,prop:'extracts|pageprops',ppprop:'disambiguation',exintro:1,explaintext:1,exlimit:6})
  const choices=pages.filter(p=>p.pageid>0&&matches(skill,p.title)&&p.pageprops?.disambiguation===undefined&&p.extract?.length>45&&!/may refer to|can refer to/i.test(p.extract.slice(0,100)))
   .sort((a,b)=>Number(norm(b.title)===norm(skill))-Number(norm(a.title)===norm(skill))||a.index-b.index)
   .slice(0,4).map(p=>({title:p.title,body:excerpt(p.extract),source:'Wikipedia',url:'https://en.wikipedia.org/?curid='+p.pageid,topics:[]}))
  if(choices.length){
   try{
    const [page]=await wiki({titles:choices[0].title,prop:'extracts',explaintext:1,exsectionformat:'wiki'})
    if(page?.title===choices[0].title&&page.extract)choices[0].topics=sections(page.extract)
   }catch{}
  }
  return choices
 }
 const docs=async()=>{
  const data=await read('https://developer.mozilla.org/api/v1/search?'+new URLSearchParams({q:skill,locale:'en-US'}))
  return data.documents.filter(x=>/^\/en-US\/docs\//.test(x.mdn_url)&&matches(skill,x.title)&&x.summary?.length>35).slice(0,3)
   .map(x=>({source:'MDN Web Docs',title:x.title,url:'https://developer.mozilla.org'+x.mdn_url,body:excerpt(x.summary),topics:[]}))
 }
 const results=await Promise.allSettled([lookup(),docs()])
 return {sources:results.flatMap(r=>r.value||[]),unavailable:results.filter(r=>r.status==='rejected').length}
}
