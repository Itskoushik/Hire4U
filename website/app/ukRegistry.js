import {load} from 'cheerio/slim'
import robots from 'robots-parser'
const root='https://find-and-update.company-information.service.gov.uk'
const clean=s=>s.replace(/\s+/g,' ').trim()
const key=s=>clean(s.toUpperCase().replace(/\bLIMITED\b/g,'LTD').replace(/[^A-Z0-9]/g,' '))
const code=/^[A-Z0-9]{8}$/
async function reader(request){
 const signal=AbortSignal.timeout(9500)
 const get=async(url,allowDocument=false)=>{
 let res=await request(url,{signal,redirect:'manual',headers:{'User-Agent':'Hire4UResearch/1.0'}})
 if(allowDocument&&res.status>=300&&res.status<400){
 const dest=new URL(res.headers.get('location'),url)
 if(dest.protocol!=='https:'||dest.username||dest.password||dest.port||!/^s3[.-]eu-west-2\.amazonaws\.com$/.test(dest.hostname)||!dest.pathname.startsWith('/document-api-images-live.ch.gov.uk/'))throw Error('Unrecognised document host')
 res=await request(dest.href,{signal,redirect:'error'})
 }
 if(!res.ok)throw Error('Registry unavailable')
 let result='',size=0
 const decoder=new TextDecoder()
 for await(const buf of res.body){
 if((size+=buf.length)>6000000)throw Error('Document too large')
 result+=decoder.decode(buf,{stream:true})
 }
 return result+decoder.decode()
 }
 const url=root+'/robots.txt'
 const rules=robots(url,await get(url))
 return (url,document=false)=>{
 if(!url.startsWith(root+'/')||rules.isAllowed(url,'Hire4UResearch')===false)throw Error('Restricted registry page')
 return get(url,document)
 }
}
export async function searchRegister(name,request=fetch){
 if(!name.trim()||name.length>120)return []
 const get=await reader(request)
 const $=load(await get(root+'/search/companies?q='+encodeURIComponent(name)))
 const entries=new Map()
 $('a[href^="/company/"]').each((_,el)=>{
 const a=$(el),id=a.attr('href').split('/')[2],title=clean(a.text())
 if(!code.test(id)||!title||!key(title).includes(key(name))||entries.has(id))return
 const context=clean(a.closest('li').text()).replace(title,'').trim()
 entries.set(id,{kind:'Companies House',title,extract:id+' · '+context.slice(0,185),fullurl:root+'/company/'+id+'/filing-history'})
 })
 if(!entries.size&&!/no results|no matches|could not find|no companies found/i.test($.root().text()))throw Error('Search unavailable')
 return [...entries.values()].slice(0,6)
}
export function parseAccounts(xml,entity,source){
 const $=load(xml,{xmlMode:true}),contexts=new Map(),currencies=new Map(),out=new Map()
 const tag=el=>el.name.split(':').pop().toLowerCase()
 const attr=(el,k)=>Object.entries(el.attribs||{}).find(([name])=>name.toLowerCase()===k)?.[1]
 $('*').each((_,el)=>{
 const t=tag(el)
 if(t!=='unit'&&t!=='context')return
 const children=$(el).find('*').toArray()
 const value=k=>clean($(children.find(v=>tag(v)===k)).text())
 if(t==='unit'){
 const cur=value('measure').split(':').pop()
 if(/^[A-Z]{3}$/.test(cur)&&children.filter(c=>tag(c)==='measure').length===1)currencies.set(attr(el,'id'),cur)
 return
 }
 const dims=children.filter(c=>/member$/.test(tag(c))).map(c=>$(c).text().split(':').pop())
 if(dims.some(d=>!/^group|^consolidated|^companyonly$/i.test(d)))return
 const start=value('startdate'),end=value('enddate')
 const days=(Date.parse(end)-Date.parse(start))/86400000
 if(days>=330&&days<=380)contexts.set(attr(el,'id'),[start,end,dims.join(' ')])
 })
 $('*').each((_,el)=>{
 const metric=(attr(el,'name')||el.name).split(':').pop().toLowerCase()
 const field=/^(turnoverrevenue|turnover|revenue|revenuefromcontractswithcustomers)$/.test(metric)?'Revenue & period':/^(profitloss|profitlossforperiod|profitlossforfinancialyear|profitlossaftertax)$/.test(metric)?'Profit & period':''
 const period=contexts.get(attr(el,'contextref')),unit=currencies.get(attr(el,'unitref'))
 if(!field||!period||!unit)return
 let raw=clean($(el).text()).replace(/[\s,]/g,'')
 if(!/^-?\d+(?:\.\d+)?$/.test(raw)||/num-comma-decimal|numcommadecimal/.test(attr(el,'format')||''))return
 const amount=Number(raw)*10**Number(attr(el,'scale')||0)*(attr(el,'sign')==='-'?-1:1)
 if(!Number.isSafeInteger(amount))return
 const label=unit+' '+amount.toLocaleString('en-US')+' · '+period[0]+' to '+period[1]+' · '+entity+(period[2]?' · '+period[2]:'')
 out.set(field+label,{[field]:label,Source:source,Origin:'Companies House · filed accounts'})
 })
 return [...out.values()].slice(0,12)
}
export async function fetchAccounts(id,request=fetch){
 if(!code.test(id))throw Error('Invalid registration number')
 const get=await reader(request),url=root+'/company/'+id+'/filing-history'
 const $=load(await get(url))
 const entity=clean($('#company-name, .company-header-name, h1').first().text())||'UK company '+id
 let doc
 $('a[href]').each((_,el)=>{
 const u=new URL($(el).attr('href'),url)
 if(doc||u.origin!==root||!u.pathname.startsWith('/company/'+id+'/filing-history/')||!u.pathname.endsWith('/document')||u.searchParams.get('format')!=='xhtml'||!/accounts/i.test($(el).closest('tr').text()))return
 doc=u
 })
 if(!doc)return []
 return parseAccounts(await get(doc.href,true),entity+' ('+id+')',doc.origin+doc.pathname)
}
