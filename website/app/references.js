import {host,website} from './website.js'
// Only discovery links live here. All facts require a successful page read.
const sources=new Map([
['careerxperts.com',['/about-us/','/rpo/']],
['zingtec.com',['/pages/about.html','/products/Avionics.html','/pages/catalog.html','/pages/careers.html','/pages/contact.html']],
['bottomline.com',['/about','/about/leadership','/about/careers/jobs','/resources/how-paymode-helped-3-organizations-reduce-costs-earn-rebates-and-boost-efficiency']],
['equalexperts.com',['/about-us/our-team/','/who-we-work-with/','/our-services/','/case-studies/']],
['infosys.com',['/about/management-profiles.html','/about/management-profiles/salil-parekh.html']]
])
export function firstPages(start){
try{return (sources.get(host(start))||[]).map(path=>new URL(path,start).href)}catch{return []}
}
export function sourceList(raw,start){
const urls=[...new Set(raw.split(/\n/).map(s=>s.trim()).filter(Boolean).map(website))]
if(urls.length>4||urls.some(url=>host(url)!==host(start)))throw Error('Add up to four pages on the company website, one per line.')
return urls
}

// These are discovery leads. A search result alone never counts as evidence.
const directory={
 Overview:[['Company background','about history headquarters founding'],['The Company Check','company profile','thecompanycheck.com'],['Zauba Corp','directors incorporation','zaubacorp.com'],['OpenCorporates','registration','opencorporates.com'],['Wikidata','company','wikidata.org']],
 Financials:[['Investor relations','annual report financial results funding'],['SEC EDGAR','annual report acquisition','sec.gov'],['Companies House','filing history','find-and-update.company-information.service.gov.uk'],['Crunchbase','funding investors','crunchbase.com'],['The Company Check','financials','thecompanycheck.com'],['Business Wire','investment raises acquisition','businesswire.com']],
 Leadership:[['Company biographies','executive leadership CEO CTO'],['The Org','leadership team','theorg.com'],['LinkedIn public profiles','previous experience','linkedin.com/in'],['Zauba Corp','directors','zaubacorp.com'],['PR Newswire','appointed previously','prnewswire.com']],
 Market:[['Customer stories','customers case studies clients'],['Clutch','client reviews','clutch.co'],['G2','alternatives competitors','g2.com'],['Gartner Peer Insights','alternatives','gartner.com'],['Business Wire','customer selected','businesswire.com']],
 Technology:[['Engineering articles','engineering platform architecture'],['GitHub','organization repositories','github.com'],['StackShare','technology stack','stackshare.io'],['Built In','software engineer','builtin.com'],['Greenhouse','engineering requirements','job-boards.greenhouse.io']],
 Openings:[['Careers','jobs careers'],['Greenhouse','jobs','job-boards.greenhouse.io'],['Lever','jobs','jobs.lever.co'],['Ashby','jobs','jobs.ashbyhq.com'],['Workday','jobs','myworkdayjobs.com'],['LinkedIn jobs','jobs','linkedin.com/jobs'],['Built In','jobs','builtin.com']],
 Targets:[['Leadership biographies','previously joined from'],['LinkedIn public profiles','experience','linkedin.com/in'],['The Org','previous role','theorg.com'],['The Company Check','industry','thecompanycheck.com']]
}
export function sourceOptions(c,section){
 const name=c.name.replace(/["\n]/g,' ').trim(),own=c.website&&URL.canParse(c.website)?host(c.website):''
 const cities=(c.cities||[]).map(city=>/Bengaluru/i.test(city)?'Bengaluru OR Bangalore':/Gurugram/i.test(city)?'Gurugram OR Gurgaon':city)
 return (directory[section]||[]).flatMap(([title,terms,domain])=>{
 if(!domain&&!own)return []
 const location=section==='Openings'&&cities.length?' ('+cities.join(' OR ')+')':''
 const q='site:'+(domain||own)+(domain?' "'+name+'"':'')+' '+terms+location
 return [{title,domain:domain||own,href:'https://www.google.com/search?q='+encodeURIComponent(q)}]
 })
}
export function referenceBrief(c){
 return Object.keys(directory).map(section=>section+' — '+sourceOptions(c,section).slice(1).map(x=>x.domain).join(', ')).join('\n')
}
export function officialBoard(site){
 return host(site)==='bottomline.com'?'bottomlinetechnologies':''
}
