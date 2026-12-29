import {searchRegister} from './ukRegistry.js'
import {datedAccounts} from './financials.js'
import {cleanEntries,eligible} from './clean.js'
import {load} from 'cheerio/slim'
import {host} from './website.js'
import {extract,skillList} from './model.js'
export async function remote(url,request=fetch,max=3500000){
const response=await request(url,{signal:AbortSignal.timeout(10500),redirect:'error',headers:{'User-Agent':'Hire4UResearch/2.0 (company research; https://hire4u-research-studio.sunnydumpling2.chatgpt.site/)'}})
if(!response.ok)throw Error('HTTP '+response.status)
let text='',size=0,d=new TextDecoder()
for await(const v of response.body){size+=v.length;if(size>max)throw Error('Source exceeded size limit');text+=d.decode(v,{stream:true})}
return text+d.decode()
}
export function newsResults(xml){
let $=load(xml,{xmlMode:true})
if(!$('channel').length)throw Error('No feed')
return $('item').slice(0,10).toArray().map(el=>{
let item=$(el),title=item.find('title').text(),fullurl=item.find('link').text().trim()
return {title,fullurl,extract:[item.find('source').text(),item.find('pubDate').text().slice(0,16)].filter(Boolean).join(' · '),kind:'News'}
}).filter(x=>/^https:\/\/news\.google\.com\//.test(x.fullurl)&&x.title)
}
const properties={P112:'Founders',P159:'Headquarters',P452:'Sector',P31:'Type',P749:'Parent',P355:'Subsidiaries',P1056:'Products & services',P2541:'Presence'}
function claims(e,key){return (e.claims?.[key]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)}
export async function wikidata(name,url,request){
let query=async params=>JSON.parse(await remote('https://www.wikidata.org/w/api.php?format=json&origin=*&'+new URLSearchParams(params),request))
let ids=(await query({action:'wbsearchentities',search:name,language:'en',limit:5})).search.map(x=>x.id)
if(!ids.length)return {findings:[],online:[]}
let candidates=Object.values((await query({action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|descriptions',languages:'en'})).entities)
let related=candidates.filter(e=>claims(e,'P856').some(v=>{try{return host(v)===host(url)}catch{return false}}))
let online=candidates.map(e=>({title:e.labels?.en?.value||e.id,kind:'Wikidata',extract:e.descriptions?.en?.value||'',fullurl:'https://www.wikidata.org/wiki/'+e.id}))
if(related.length!==1)return {findings:[],online}
let e=related[0],data={},labels={},refs=[...new Set([...Object.keys(properties),'P169'].flatMap(k=>claims(e,k).map(v=>v.id).filter(Boolean)))].slice(0,48)
if(refs.length)labels=(await query({action:'wbgetentities',ids:refs.join('|'),props:'labels',languages:'en'})).entities
let values=k=>claims(e,k).map(x=>labels[x.id]?.labels?.en?.value).filter(Boolean)
let founded=claims(e,'P571')[0]
if(founded?.precision>=9&&/^\+\d{4}-/.test(founded.time))data.Founded=founded.time.slice(1,5)
for(let [p,key] of Object.entries(properties))if(values(p).length)data[key]=values(p).join(', ')
let Source='https://www.wikidata.org/wiki/'+e.id,findings=[]
findings.push(...datedAccounts(e,Source))
if(data['Products & services']){findings.push({'Products & services':data['Products & services'],Source});delete data['Products & services']}
if(Object.keys(data).length)findings.push({...data,Source})
for(let Name of values('P169'))findings.push({Name,'Current role':'CEO',Source})
let people={}
for(let [key,role] of [['P112','Founder'],['P169','CEO']])for(let claim of e.claims?.[key]||[]){
let id=claim.mainsnak?.datavalue?.value?.id
if(id&&claim.rank!=='deprecated'&&!claim.qualifiers?.P582)people[id]={role,start:claim.qualifiers?.P580?.[0]?.datavalue?.value?.time?.slice(1,5)}
}
try{findings.push(...await employmentHistory(e.id,people,query))}catch{}
return {findings,online}
}
export async function internet(name,url,request=fetch){
let news='https://news.google.com/rss/search?hl=en-IN&gl=IN&ceid=IN:en&q='+encodeURIComponent('"'+name+'" (funding OR acquisition OR results OR appoints OR investors)')
let params=new URLSearchParams({query:'"'+name.replaceAll('"','')+'" (earnings OR funding OR acquisition OR CEO OR partnership OR hiring)',mode:'artlist',format:'json',maxrecords:'12',sort:'datedesc'})
let articles=remote('https://api.gdeltproject.org/api/v2/doc/doc?'+params,request,800000).then(raw=>{
let feed=JSON.parse(raw).articles
if(!Array.isArray(feed))throw Error('No news index')
return feed.filter(x=>x.title&&URL.canParse(x.url)&&x.url.startsWith('https://')).map(x=>({kind:'GDELT',fullurl:x.url,title:String(x.title).slice(0,300),extract:[x.domain,x.seendate?.slice(0,8)].filter(Boolean).join(' · ')}))
})
function leads(topic,kind){
const query='"'+name.replaceAll('"','')+'" ('+topic+')'
return remote('https://news.google.com/rss/search?hl=en-US&gl=US&ceid=US:en&q='+encodeURIComponent(query),request).then(newsResults).then(rows=>rows.filter(x=>x.title.toLowerCase().includes(name.toLowerCase())).map(r=>({...r,kind})))
}
let [wiki,press,index,finance,market,register,refs]=await Promise.allSettled([wikidata(name,url,request),remote(news,request).then(newsResults),articles,leads('raises OR financing OR "series A" OR valuation OR "annual results" OR revenue OR "net profit"','Financial news'),leads('selects OR chooses OR "case study" OR deploys OR "customer story" OR competitor','Market news'),searchRegister(name,request),referenceSearch(name,url,request)])
return {findings:wiki.value?.findings||[],online:[...(refs.value?.online||[]),...(register.value||[]),...(finance.value||[]),...(market.value||[]),...(press.value||[]),...(index.value||[]),...(wiki.value?.online||[])],channels:[...(refs.value?[refs.value.channel]:[]),...([['Wikidata',wiki],['Google News',press],['GDELT',index],['Financial news',finance],['Market news',market],['Companies House',register]].map(([name,r])=>({name,ok:r.status==='fulfilled'})))]}
}
export function jdText(s){
let raw=String(s||'')
if(/&lt;\/?(p|div|ul|li|br|h\d)/i.test(raw))raw=load(raw).root().text()
let $=load(raw)
$('script,style').remove()
$('p,li,br,div,h1,h2,h3,h4,strong').each((_,el)=>$(el).after('\n'))
return $.root().text().replace(/\xa0/g,' ').split('\n').map(x=>x.trim()).filter(Boolean).join('\n')
}
export function jobRows(provider,data,scope){
let rows=provider==='lever'?data:data.jobs
if(!Array.isArray(rows))throw Error('No listings')
return cleanEntries(rows.flatMap(x=>{
let Source=x.absolute_url||x.hostedUrl||x.jobUrl,Title=x.title||x.text
if(!/^https:\/\//i.test(Source)||!Title)return []
let jd=provider==='lever'?[x.descriptionPlain||jdText(x.description),...(x.lists||[]).map(l=>l.text+'\n'+jdText(l.content)),x.additionalPlain].filter(Boolean).join('\n'):x.descriptionPlain||jdText(x.content||x.descriptionHtml)
let info=extract(jd.slice(0,40000),Title)
let place=[x.location?.name,x.categories?.location,typeof x.location==='string'?x.location:'',...(x.categories?.allLocations||[]),...(x.secondaryLocations||[]).map(y=>y.location),info.Location].filter(Boolean).join(', ')
if(!eligible({Title,Location:place,'Full JD':jd},scope))return []
return [{...info,Source,Title,Location:place,Department:x.departments?.map(d=>d.name).join(', ')||x.department||x.categories?.department||info.Department||'','Work mode':x.workplaceType&&x.workplaceType!=='unspecified'?x.workplaceType:info['Work mode']||'','Full JD':jd,'JD link':Source,Status:'Needs review'}]
}),[],scope).slice(0,100)
}
export async function postings(provider,token,request=fetch,scope){
if(!/^[\w-]+$/.test(token))throw Error('Invalid board')
let url={greenhouse:'https://boards-api.greenhouse.io/v1/boards/'+token+'/jobs?content=true',lever:'https://api.lever.co/v0/postings/'+token+'?mode=json',ashby:'https://api.ashbyhq.com/posting-api/job-board/'+token}[provider]
if(typeof url!=='string')throw Error('Unsupported board')
let data=JSON.parse(await remote(url,request,6500000))
return {jobs:jobRows(provider,data,scope),total:(provider==='lever'?data:data.jobs).length}
}
export function jdTechnology(f,scope){
if(!eligible(f,scope))return null
let skills=skillList([f['Mandatory skills'],f['Preferred skills']].filter(Boolean).join(', ')).filter(x=>!/^(communication|leadership|negotiation|recruiting|agile|scrum)$/i.test(x))
return skills.length?{'JD technology':skills.join(', '),Source:f.Source}:null
}

// Only follow a person's entity from the matched organisation, never a name search.
export async function employmentHistory(org,people,query){
let ids=Object.keys(people).slice(0,12)
if(!ids.length)return []
async function get(ids,props='claims|labels'){
if(!ids.length)return {}
return (await query({action:'wbgetentities',ids:ids.join('|'),props,languages:'en'})).entities
}
let profiles=await get(ids),selected=[],companies=new Set()
let date=q=>q?.[0]?.datavalue?.value?.time?.match(/^\+(\d{4})/)?.[1]
for(let id of ids){
let person=profiles[id],Name=person?.labels?.en?.value
if(!Name)continue
let jobs=(person.claims?.P108||[]).filter(x=>x.rank!=='deprecated').map(x=>({id:x.mainsnak?.datavalue?.value?.id,start:date(x.qualifiers?.P580),end:date(x.qualifiers?.P582),role:x.qualifiers?.P39?.[0]?.datavalue?.value?.id}))
let current=jobs.find(j=>j.id===org&&!j.end)
let before=current?.start||people[id].start
if(!before)continue
let past=jobs.filter(j=>j.id&&j.id!==org&&j.end&&j.end<=before).sort((a,b)=>b.end-a.end)
let distinct=past.filter((j,i)=>past.findIndex(v=>v.id===j.id)===i).slice(0,2)
if(!distinct.length)continue
distinct.forEach(j=>companies.add(j.id))
selected.push({id,Name,jobs:distinct})
}
let employers=await get([...companies])
let refs=[...new Set([...Object.values(employers).flatMap(x=>claims(x,'P452').map(y=>y.id)),...selected.flatMap(x=>x.jobs.map(j=>j.role))].filter(Boolean))].slice(0,50)
let labels=await get(refs,'labels')
let label=id=>labels[id]?.labels?.en?.value
return selected.map(({id,Name,jobs})=>{
let row={Source:'https://www.wikidata.org/wiki/'+id,Name,'Current role':people[id].role,Origin:'Wikidata · dated employer records'}
jobs.forEach((j,i)=>{
let prefix=i?'Earlier':'Previous',e=employers[j.id]
if(!e?.labels?.en?.value)return
row[prefix+' organisation']=e.labels.en.value
row[prefix+' role & dates']=[label(j.role),j.start?j.start+' – '+j.end:'Ended '+j.end].filter(Boolean).join(' · ')
let industry=claims(e,'P452').map(v=>label(v.id)).filter(Boolean)
if(industry.length){
row[prefix+' sector']=industry.join(', ')
let site=claims(e,'P856')[0];if(site)row[prefix+' website']=site
row[prefix+' sector source']='https://www.wikidata.org/wiki/'+j.id
}
})
return row
}).filter(x=>x['Previous organisation'])
}

// Enrich only unambiguous, exact employer names with a published industry.
export async function employerSectors(rows,request=fetch){
let names=[...new Set(rows.filter(x=>x.Name).flatMap(x=>['Previous','Earlier'].map(p=>!x[p+' sector']&&x[p+' organisation'])).filter(n=>n&&n.length<=80))].slice(0,6)
if(!names.length)return
let query=async params=>JSON.parse(await remote('https://www.wikidata.org/w/api.php?format=json&origin=*&'+new URLSearchParams(params),request))
let found=await Promise.allSettled(names.map(async name=>{
let data=await query({action:'wbsearchentities',search:name,language:'en',limit:6})
let exact=data.search.filter(x=>x.label?.toLowerCase()===name.toLowerCase())
if(exact.length===1&&/company|consultancy|enterprise|firm|manufacturer|corporation|business/i.test(exact[0].description||''))return [name,exact[0].id]
}))
let map=new Map(found.map(x=>x.value).filter(Boolean))
if(!map.size)return
let records=(await query({action:'wbgetentities',ids:[...map.values()].join('|'),props:'claims'})).entities
let ids=[...new Set(Object.values(records).flatMap(e=>claims(e,'P452').map(x=>x.id)).filter(Boolean))].slice(0,50)
if(!ids.length)return
let labels=(await query({action:'wbgetentities',ids:ids.join('|'),props:'labels',languages:'en'})).entities
for(let row of rows)for(let p of ['Previous','Earlier']){
let id=map.get(row[p+' organisation']),entity=records[id]
if(!entity||row[p+' sector']||!claims(entity,'P856').length)continue
let industries=claims(entity,'P452').map(v=>labels[v.id]?.labels?.en?.value).filter(Boolean)
if(industries.length){
row[p+' sector']=industries.join(', ')
row[p+' website']=claims(entity,'P856')[0]
row[p+' sector source']='https://www.wikidata.org/wiki/'+id
}
}
}

// A search hit provides a review link only. Never infer a job or a client from its title.
export async function referenceSearch(name,url,request=fetch){
 const {sourceOptions}=await import('./references.js')
 const sections=['Overview','Leadership','Financials','Market','Technology','Openings','Targets']
 const signal=AbortSignal.timeout(5500)
 const lookup=async section=>{
 const domains=sourceOptions({name,website:url},section).slice(1).map(x=>x.domain)
 const terms={Overview:'company profile',Leadership:'CEO CTO executives',Financials:'funding acquisition',Market:'customers reviews',Technology:'technology engineering',Openings:'jobs hiring',Targets:'previous employers leadership'}
 const query='"'+name.replaceAll('"','')+'" '+terms[section]+' ('+domains.slice(0,4).map(d=>'site:'+d).join(' OR ')+')'
 const xml=await remote('https://www.bing.com/search?format=rss&q='+encodeURIComponent(query),(u,o)=>request(u,{...o,signal}),400000)
 const $=load(xml,{xmlMode:true})
 if(!$('channel').length)throw Error('No feed')
 return $('item').toArray().flatMap(item=>{
 const title=$(item).find('title').text().trim(),fullurl=$(item).find('link').text().trim()
 if(!title.toLowerCase().includes(name.toLowerCase())||!fullurl.startsWith('https://')||!URL.canParse(fullurl))return []
 const u=new URL(fullurl)
 if(u.username||u.password||u.port||!domains.some(d=>{const [site,path]=d.split('/');return (u.hostname===site||u.hostname.endsWith('.'+site))&&(!path||u.pathname.startsWith('/'+path+'/'))}))return []
 return [{title:title.slice(0,230),fullurl,extract:'',kind:'Reference / '+section}]
 }).slice(0,3)
 }
 const results=[]
 for(let i=0;i<sections.length&&!signal.aborted;i+=3)results.push(...await Promise.allSettled(sections.slice(i,i+3).map(lookup)))
 const hits=results.flatMap(r=>r.value||[])
const online=[...new Map(hits.map(hit=>[hit.fullurl,hit])).values()]
 return {online,channel:{name:'Section references · '+online.length+' links',ok:results.some(r=>r.status==='fulfilled')}}
}
