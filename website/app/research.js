import {productPage} from './catalogues.js'
import {financialEvidence} from './financials.js'
import {referenceSite,linkedSites,resolveSites} from './customerSites.js'
import {orgKey} from './grouping.js'
import {remote} from './internet.js'
import {firstPages,sourceList,officialBoard} from './references.js'
import {quality} from './marketQuality.js'
import {businessSignals,customerNames,marketEvidence} from './market.js'

import {cleanEntries,eligible,canonical} from './clean.js'
import {profileData,bio,teamCards,isTeamPage,personName} from './evidence.js'
import {jdText,jdTechnology,postings,employerSectors} from './internet.js'
import {category,within,sitemap,publicIndex} from './discovery.js'
import {load} from 'cheerio/slim'
import robots from 'robots-parser'
import {website,host} from './website.js'
import {schema,extract} from './model.js'
const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
function plain(x){
if(Array.isArray(x))return x.map(plain).filter(Boolean).join(', ')
if(x&&typeof x==='object')return plain(x.address||x.name||x.value||[x.streetAddress,x.addressLocality,x.addressRegion,x.addressCountry])
return clean(x)
}
const clues={
Founded:/\b(founded|established|incorporated|launched) (?:in |on )?\w* ?\d{4}/i,Founders:/\b(?:co-)?founded by\b/i,Presence:/offices in|operates in|locations across/i,'Team size':/\d[\d,+]* (?:employees|team members|people worldwide)/i,Parent:/subsidiary of|parent company/i,Subsidiaries:/our subsidiaries/i,Milestones:/milestone|went public|initial public offering/i,'Formation context':/founded to|started as|began as/i,
'Products & services':/^we (build|provide|develop|offer) /i,'Problems solved':/^(?:we help|we enable|designed to help) /i,'Official technology':/our tech(nology)? stack|we use (python|java|react|aws)|built (with|on) (aws|azure|react|python)/i
}
export function readPage(html,source,scope,name=''){
let $=load(html),findings=[],links=[],catalogues=[],boards=[],feeds=[],data={}
function add(obj){
let values=Object.fromEntries(Object.entries(quality(obj)).filter(([k,v])=>typeof v==='string'&&v.trim()).map(([k,v])=>[k,v.slice(0,24000)]))
if(Object.keys(values).length)findings.push({...values,Source:source})
}
function structured(o,depth=0){
if(!o||depth>6||typeof o!=='object')return
if(Array.isArray(o)){o.slice(0,60).forEach(x=>structured(x,depth+1));return}
let t=String(o['@type'])
if(/Organization|Corporation|LocalBusiness/.test(t)){
for(let [key,v] of Object.entries({Founded:o.foundingDate,Founders:o.founder||o.founders,Presence:o.address,'Team size':o.numberOfEmployees,Sector:o.industry,Parent:o.parentOrganization,Subsidiaries:o.subOrganization,'Products & services':o.makesOffer}))if(plain(v))data[key]=plain(v)
}
if(t==='Person'&&o.name&&o.jobTitle)add({Name:plain(o.name),'Current employer':plain(o.worksFor),'Current role':plain(o.jobTitle),Education:plain(o.alumniOf),Achievements:plain(o.award)})
if(t==='JobPosting'&&o.title){
let jd=jdText(o.description)
let parsed=extract(jd.slice(0,24000),plain(o.title))
let url=source;try{if(o.url&&host(website(o.url))===host(source))url=website(o.url)}catch{}
add({...parsed,Title:plain(o.title),Location:plain(o.jobLocation?.address||o.jobLocation)||parsed.Location,Department:plain(o.department)||parsed.Department,Experience:plain(o.experienceRequirements?.monthsOfExperience!=null?o.experienceRequirements.monthsOfExperience+' months':o.experienceRequirements)||parsed.Experience,Qualifications:plain(o.qualifications)||parsed.Qualifications,Responsibilities:plain(o.responsibilities)||parsed.Responsibilities,'Work mode':o.jobLocationType==='TELECOMMUTE'?'Remote':parsed['Work mode'],'Full JD':jd,'JD link':url,Status:o.validThrough&&Date.parse(o.validThrough)<Date.now()?'Closed':'Needs review'})
}
for(let k of ['@graph','mainEntity','itemListElement','item','employee'])structured(o[k],depth+1)
}
$('script[type="application/ld+json"]').slice(0,35).each((_,el)=>{try{structured(JSON.parse($(el).text()))}catch{}})
let description=clean($('meta[name="description"]').attr('content'))
$('script,style,noscript,svg,template').remove()
profileData($,source,add)
let blocks=teamCards($,source,add)
marketEvidence($,source,blocks,add)
let names=customerNames($)
for(const customer of names)add({Customers:customer})
const sites=linkedSites($,source,names)
for(const row of findings)if(row.Customers){
const url=sites.get(orgKey(row.Customers))||referenceSite(row.Customers,source)
if(url){row.CustomerSite=url;row.SiteReference=sites.has(orgKey(row.Customers))?source:url}
}
financialEvidence($,source,[description,...blocks],add,name)
let lines=[description,...$('p,li,h1,h2,h3,h4,dt,dd,tr').slice(0,700).toArray().map(el=>clean($(el).text()))]
add(businessSignals(lines))
for(let l of lines){
if(!l||l.length>750)continue
if(!data.Sector&&/\b(?:is (?:a|an|the)|established in|we are|founded in)\b/i.test(l)){
let sector=l.match(/\b(?:IT services|technology consulting|technology consultancy|information technology services|software engineering|aerospace|financial services|cybersecurity|artificial intelligence|enterprise software|semiconductor|pharmaceutical|healthcare)(?= (?:and )?(?:company|provider|firm|business|consultancy|manufacturer|group|corporation|enterprise|leader)\b)/i)
if(sector)data.Sector=sector[0]
}
if(!data.Sector&&!/case-stud|customer-stor|careers|jobs/i.test(new URL(source).pathname)){
const identity=l.match(/\b(?:is (?:an? |the )?|we are (?:an? )?)(?:indian |global |leading )?(talent research|recruitment|staffing|business payments|financial technology|fintech|embedded systems|engineering|defence electronics|avionics|payment processing) (?:organization|organisation|company|firm|provider|specialist|platform|leader|agency)\b/i)
if(identity)data.Sector=identity[1]
}
if(!data.Founded){
let year=l.match(/\b(?:founded|established|incorporated) in ((?:18|19|20)\d{2})\b/i)
if(year)data.Founded=year[1]
}
if(!data['Team size']){
let headcount=l.match(/\b(?:(?:over|more than|approximately|nearly|about)\s+)?\d[\d,]*(?:\.\d+)?[kKmM]?\+?\s+(?:employees|team members|people worldwide)\b/i)
if(headcount)data['Team size']=headcount[0]
}
if(!data.Headquarters&&!/case-stud|customer-stor|success-stor|careers?|jobs|clients/i.test(new URL(source).pathname)){
const location=l.match(/^(?:(?:our|global|corporate|registered|company|the company.s|our global) )?(?:headquarters|head office|HQ)\s*(?:[:–-]|(?:is |are )?(?:located |based )?(?:in|at) )\s*(.{2,120})$/i)||l.match(/^(?:we are |the company is )?headquartered in (.{2,90})$/i)
if(location&&!/\b(?:move|relocat\w*|project|client|customer)\b/i.test(location[1]))data.Headquarters=location[1].replace(/\.$/,'')
}
if(!data.Sector&&/^(?:we |.{1,40} operates in )/i.test(l)&&/\b(?:operates in|in the) [\w &-]{3,55} (industry|sector)\b/i.test(l))data.Sector=l
if(!data.Type&&/\b(?:NYSE|NASDAQ|BSE|NSE)[- ]listed\b/i.test(l))data.Type=l.match(/\b(?:NYSE|NASDAQ|BSE|NSE)[- ]listed\b/i)[0]
if(!data.Type&&/\b(privately held|publicly traded|listed on|nonprofit organization|state-owned enterprise)\b/i.test(l))data.Type=l
if(!data.Founders&&/\bfounded in (?:19|20)\d{2} by\b/i.test(l))data.Founders=l
if(!data['Formation context']&&/\b(founded|started|formed|established)\b.{0,125}\b(to solve|to help|with the (mission|aim|goal)|in response to)\b/i.test(l))data['Formation context']=l
for(let [key,re] of Object.entries(clues))if(!data[key]&&re.test(l)&&!(key==='Revenue & period'&&/revenue streams|new revenue|your revenue/i.test(l)))data[key]=l
if(l.length<115&&/\b(CEO|CTO|CFO|COO|Chief [a-z]+ Officer)\b/i.test(l)&&/[,|–—-]/.test(l)){
let parts=l.split(/\s*[,|–—]\s*|\s+-\s+/)
if(parts.length===2&&personName(parts[0])&&/^(CEO|CTO|CFO|COO|Chief [a-z]+ Officer)$/i.test(parts[1]))add({Name:parts[0],'Current role':parts[1]})
}}
for(let keys of Object.values(schema))add(Object.fromEntries(keys.map(k=>[k,data[k]])))
$('a[href],iframe[src]').slice(0,800).each((_,el)=>{
try{
let a=$(el),u=new URL(a.attr('href')||a.attr('src'),source)
if(u.protocol!=='https:'||u.username||u.password||u.port)return
if(/^(job-)?boards\.greenhouse\.io$/.test(u.hostname)&&/^\/[\w-]+/.test(u.pathname))boards.push(u.pathname.split('/')[1])
let provider=({'jobs.lever.co':'lever','jobs.ashbyhq.com':'ashby','boards.greenhouse.io':'greenhouse','job-boards.greenhouse.io':'greenhouse'})[u.hostname]
if(provider==='greenhouse'&&u.pathname.startsWith('/embed/')){
let slug=u.searchParams.get('for')
if(slug&&/^[\w-]+$/.test(slug)){boards.push(slug);feeds.push(provider+':'+slug)}
return
}
if(provider&&/^\/[\w-]+(?:\/|$)/.test(u.pathname))feeds.push(provider+':'+u.pathname.split('/')[1])
const page=productPage(u.href,source,clean(a.text()).slice(0,95))
if(page&&page.url!==source)catalogues.push(page)
if(!within(u,source)||u.search||/\.(pdf|zip|png|jpg)$/i.test(u.pathname))return
let label=clean(a.text()).slice(0,95)||u.pathname
let rank=category(label+' '+u.pathname)
if(isTeamPage(source)&&personName(label))rank=1
u.hash=''
if(rank!==-1&&u.href!==source)links.push({rank,label,url:website(u.href)})
}catch{}})
if(/\/(?:career|careers|jobs|openings|positions|job)\//i.test(new URL(source).pathname)&&!findings.some(f=>f.Title)){
let title=clean($('h1').first().text())
let jd=$('main,article,[class*="job-description"]').first().find('p,li,h2,h3,h4').toArray().map(e=>clean($(e).text())).join('\n')
if(title&&title.length<130&&!/^(careers|openings|jobs|current opportunities|vacancies)/i.test(title)&&/responsibilities|qualifications|requirements/i.test(jd)){
let obj={...extract(jd,title),Title:title,'JD link':source,'Full JD':jd,Status:'Needs review'}
if(eligible(obj,scope))add(obj)
}}
let excerpt=blocks.filter(l=>l.length>1&&l.length<900).join('\n')
return {catalogues,excerpt:excerpt.slice(0,4200)+(excerpt.length>4200?'\n'+excerpt.slice(-1800):''),title:clean($('title').first().text()).slice(0,150),findings,links,boards,feeds}
}
export async function scan(raw,name,request=fetch,scope,peopleOnly=false,excerpts=false,refs=[]){
let catalogues=[],mapURLs=new Set(),start=website(raw),rules=new Map(),pages=[],findings=[],links=[],boards=[],feeds=[],channels=[],signal=AbortSignal.timeout(peopleOnly?13500:29000),requests=0
async function read(url,xml=false){
if(++requests>39)throw Error('Request limit reached')
let res=await request(url,{redirect:'manual',headers:{'User-Agent':'Hire4UResearch/1.0','Accept':xml?'application/xml,text/xml,text/plain':'text/html,text/plain,application/xhtml+xml'},signal:AbortSignal.any([signal,AbortSignal.timeout(xml?4200:8500)])})
if(res.status>=300&&res.status<400){let next=website(new URL(res.headers.get('location'),url).href);if(!within(next,start))throw Error('Redirected to another domain. Confirm its official address.');return {next}}
if(!res.ok)throw Error('HTTP '+res.status)
if(!xml&&!/text\/(html|plain)|application\/xhtml/i.test(res.headers.get('content-type')||''))throw Error('Not an HTML page')
let len=0,d=new TextDecoder(),text=''
for await(let bytes of res.body){len+=bytes.length;if(len>1600000)throw Error('Page exceeds scan limit');text+=d.decode(bytes,{stream:true})}
return {text:text+d.decode()}
}
async function visit(url){
try{
for(let i=0;i<4;i++){
let origin=new URL(url).origin
if(!rules.has(origin)){
let path=origin+'/robots.txt',rule=''
try{let r=await read(path);if(r.next)r=await read(r.next);if(r.next)throw Error('Unresolved robots redirect');rule=r.text}catch(e){if(e.message!=='HTTP 404')throw e}
rules.set(origin,robots(path,rule))
if(host(origin)===host(start)){
for(let m of rule.matchAll(/^sitemap:\s*(https?:\/\/\S+)/gim))try{let url=website(m[1]);if(within(url,start)&&!url.endsWith('.gz'))mapURLs.add(url)}catch{}
if(!mapURLs.size)mapURLs.add(origin+'/sitemap.xml')
}
}
if(rules.get(origin).isAllowed(url,'Hire4UResearch')===false)throw Error('Excluded by robots.txt')
let r=await read(url)
if(r.next){url=r.next;continue}
let p=readPage(r.text,url,scope,name)
pages.push({url,...(excerpts?{excerpt:p.excerpt}:{}),title:p.title||new URL(url).hostname,count:p.findings.length})
catalogues.push(...p.catalogues);findings.push(...p.findings);links.push(...p.links.filter(x=>within(x.url,start)));boards.push(...p.boards);feeds.push(...p.feeds);return
}
throw Error('Too many redirects')
}catch(e){pages.push({url,error:signal.aborted?'Timed out':e.message.slice(0,110)})}
}
async function discoverMaps(){
let found=0,ok=false
let queue=[...mapURLs]
for(let i=0;i<Math.min(queue.length,3);i++){
let url=queue[i],rule=rules.get(new URL(url).origin)
if(!rule||!rule.isAllowed(url,'Hire4UResearch'))continue
try{
let r=await read(url,true)
if(r.next||!/<(?:urlset|sitemapindex)\b/i.test(r.text))continue
let tree=sitemap(r.text,start)
ok=true;found+=tree.pages.length
for(let group=0;group<=6;group++)links.push(...tree.pages.filter(p=>p.rank===group).slice(0,30))
queue.push(...tree.maps.filter(v=>!queue.includes(v)))
}catch{}
}
channels.push({name:'Sitemaps · '+found+' relevant pages',ok})
}
let index=publicIndex(start,request).then(hits=>{
channels.push({name:'Common Crawl · '+hits.length+' candidate pages',ok:true})
return hits
}).catch(()=>{channels.push({name:'Common Crawl',ok:false});return []})
await visit(start)
if(!peopleOnly&&officialBoard(start))feeds.push('greenhouse:'+officialBoard(start))
const root=pages.find(p=>!p.error&&host(p.url)===host(start))?.url||start
const initial=[...new Set([...sourceList(refs.join('\n'),start),...firstPages(root)])].filter(url=>url!==start&&(!peopleOnly||isTeamPage(url)))
for(let i=0;i<initial.length;i+=3)await Promise.all(initial.slice(i,i+3).map(visit))
let [indexed]=await Promise.all([index,discoverMaps()])
links.push(...indexed)

let visited=new Set([start,...pages.map(p=>p.url)]),counts=new Map()
for(let rank of (peopleOnly?[1]:[1,4,2])){
if(!links.some(l=>l.rank===rank)&&!pages.some(p=>p.error===undefined&&category(new URL(p.url).pathname)===rank)){
for(let path of rank===2?['/investors/','/financial-results/']:rank===1?['/leadership/','/about-us/our-team/','/team/']:['/customers/','/case-studies/','/services/'])links.push({rank,url:new URL(path,start).href,label:path})
}}
let limit=peopleOnly?12:26
while(visited.size<limit&&!signal.aborted&&requests<37){
let batch=[]
for(let i=0;i<3&&visited.size<limit;i++){
let priority=x=>/\/(?:our-team|leadership|team|executive-team|management-profiles|who-we-work-with|our-services|customers|case-studies|clients|services)\/?(?:\.html)?$/i.test(x.url)?-1:/history|management-profiles|our-team|executive-leadership|annual-report|financial-results|funding|series-[a-h]|jobdesc|case-stud|leadership|our-leaders|chief-executive|company-profile/i.test(x.url)?0:1
let next=links.filter(x=>!visited.has(x.url)&&(!peopleOnly||x.rank<2)).sort((a,b)=>(counts.get(a.rank)||0)-(counts.get(b.rank)||0)||[1,2,4,0,3,5,6][a.rank]-[1,2,4,0,3,5,6][b.rank]||priority(a)-priority(b))[0]
if(!next)break
visited.add(next.url);counts.set(next.rank,(counts.get(next.rank)||0)+1);batch.push(next.url)
}
if(!batch.length)break
await Promise.all(batch.map(visit))
for(let page of pages)visited.add(page.url)
}
if(!peopleOnly)await Promise.all([...new Set(feeds)].slice(0,3).map(async key=>{
let [provider,token]=key.split(':')
try{
let {jobs,total}=await postings(provider,token,request,scope)
findings.push(...jobs)
channels.push({name:key+' · '+jobs.length+' of '+total+' listings',ok:true})
}catch{channels.push({name:key,ok:false})}
}))
if(!signal.aborted&&request===fetch){
try{await employerSectors(findings,(url,options)=>request(url,{...options,signal:AbortSignal.any([options.signal,signal])}))}catch{}
}
if(!peopleOnly&&request===fetch&&!signal.aborted){
try{
await resolveSites(findings,start,async params=>JSON.parse(await remote('https://www.wikidata.org/w/api.php?format=json&'+new URLSearchParams(params),(url,options)=>request(url,{...options,signal:AbortSignal.any([signal,AbortSignal.timeout(4000)])}))))
}catch{}
}
let seen=new Set(),unique=[]
for(let x of cleanEntries(findings,[],scope)){
if(x.Name&&x['Current employer']&&name&&!(x['Current employer'].toLowerCase().includes(name.toLowerCase())||name.toLowerCase().includes(x['Current employer'].toLowerCase())))continue
if(x.Name&&name&&!x['Current employer']&&x['Current role']&&!/^(?:former |past |ex-|founder$)/i.test(x['Current role']))x['Current employer']=name
if(!x.Source||x.Status==='Closed')continue
let k=JSON.stringify(x)
if(seen.has(k))continue
seen.add(k);unique.push(x)
if(x.Title){let tech=jdTechnology(x,scope);if(tech)unique.push(tech)}
}
return {pages,findings:cleanEntries(unique,[],scope).sort((a,b)=>Number(!!b.Name)-Number(!!a.Name)).slice(0,230),channels,boards:[...new Set(boards)],links:[...new Map([...catalogues.sort((a,b)=>a.rank-b.rank).slice(0,18),...links].map(x=>[x.url,x])).values()].slice(0,55),match:pages.some(p=>p.title?.toLowerCase().includes(name.toLowerCase()))}
}
export function readText(text,source,scope){
let parts=text.split(/\n+|(?<=[.!?])\s+(?=[A-Z])/).map(s=>clean(s).replace(/^#+ +/,"")).filter(Boolean)
let html=parts.map(l=>'<p>'+l.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</p>').join('')
let result=readPage(html,source,scope)
for(let i=1;i<parts.length;i++){
if(/^(?:CEO|CTO|COO|CFO|chief .{1,40} officer|managing director|president|chairperson)(?:$| and |,| & )/i.test(parts[i])&&/^\p{Lu}[\p{L}.'’-]+(?: [\p{L}.'’-]+){1,5}$/u.test(parts[i-1])&&!/^(?:management profiles|executive team|our team|leadership team)$/i.test(parts[i-1])){
let end=parts.findIndex((v,j)=>j>i&&personName(v)&&/^(?:CEO|CTO|COO|CFO|chief |head |director|managing director|president)/i.test(parts[j+1]||''))
let person=bio(parts[i-1],parts[i],parts.slice(i+1,Math.min(i+12,end<0?parts.length:end)).join('\n'))
result.findings.push({...person,Source:source})
}
}

let title=parts.find(x=>/^(job title|role|position)\s*:/i.test(x))?.split(':').slice(1).join(':').trim()
if(title&&/responsibilities|qualifications|requirements/i.test(text)){
let job={Title:title,Source:source,'JD link':source,'Full JD':text,Status:'Needs review',...extract(text,title)}
if(!eligible(job,scope))return result
result.findings.push(job)
let tech=jdTechnology(job,scope)
if(tech)result.findings.push(tech)
}
return result
}
