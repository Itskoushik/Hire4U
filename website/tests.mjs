import {seed} from './test-data/samples.js'
import assert from 'node:assert/strict'
import {similar,companyKey,extract,background} from './app/model.js'
assert(similar('Sr. Software Engineer','Senior Software Developer'))
assert(!similar('Recruiter','Software Developer'))
assert.notEqual(companyKey('Dev Inc.'),companyKey('Developer Inc.'))
assert.equal(companyKey('  ACME  '),'acme')
let v=extract('Requirements:\nPython and SQL\nPreferred: AWS\nResponsibilities:\nBuild APIs','Senior Engineer')
assert.equal(v['Mandatory skills'],'Python, SQL')
assert.equal(v['Preferred skills'],'AWS')
assert.equal(v.Location,undefined)
assert.equal(v.Experience,undefined)
assert.equal(extract('Python is not required','Analyst')['Mandatory skills'],'')
assert.equal(background('https://example.org',[{label:'Founded',value:'2001[2]'}]).Founded,'2001')
assert(seed.every(s=>s.facts.every(f=>new URL(f.Source).protocol==='https:')))
import {parseNotes} from './app/model.js'
assert.deepEqual(parseNotes('HQ: Delhi\nRevenue: 5','Overview'),{Headquarters:'Delhi'})
assert.equal(extract('Required: Python; Preferred: AWS','Engineer')['Mandatory skills'],'Python')
import {website} from './app/website.js'
import {scan} from './app/research.js'
import {tables} from './app/files.js'
assert.equal(website('Example.com'),'https://example.com/')
for(let s of ['127.0.0.1','file:///x','user:pass@example.com','localhost','https://127.0.0.1','10.0.0.1:8080','http://a.internal','https://[::1]'])assert.throws(()=>website(s))
let fixture={
'/robots.txt':'User-agent: *\nDisallow: /investors',
'/':'<title>Example Labs</title><a href="/company/about">About</a><a href="/careers">Careers</a><a href="/investors">Investors</a><a href="/team">Team</a><a href="https://outside.com/about">About</a><script type="application/ld+json">{"@type":"Organization","foundingDate":"2012","founder":{"name":"Alex Smith"}}</script>',
'/company/about':'<p>Our revenue grew in 2023.</p><p>We build software.</p>',
'/team':'<p>Jane Doe — CTO</p>',
'/careers':'<a href="https://boards.greenhouse.io/example">Apply</a><script type="application/ld+json">{"@type":"JobPosting","jobLocation":{"address":{"addressLocality":"Greater Bengaluru Area"}},"title":"Engineer","description":"Required: SQL","url":"https://example.com/job/1"}</script>'}
let accessed=[]
let result=await scan('example.com','Example',async url=>{
accessed.push(url)
return new Response(fixture[new URL(url).pathname],{headers:{'content-type':'text/html'}})})
assert(result.match)
assert(!accessed.some(x=>/outside|investors/.test(x)))
assert(result.findings.some(x=>x.Founders==='Alex Smith'))
assert(result.findings.some(x=>x.Name==='Jane Doe'))
assert(result.findings.some(x=>x['Revenue & period']&&x.Source.endsWith('/about')))
assert(result.findings.some(x=>x.Status==='Needs review'&&x['Mandatory skills']==='SQL'))
assert.deepEqual(result.boards,['example'])
assert.equal(tables({...seed[0],website:'https://example.com/'},null,true).Overview[1][1],'https://example.com/')
let down=await scan('example.com','Other',async()=>{throw Error('Unavailable')})
assert(!down.match&&!down.findings.length&&down.pages[0].error)
console.log('Research, export and role checks passed')
import {bio} from './app/evidence.js'
import {jobRows,newsResults,wikidata} from './app/internet.js'
import {coverage,compact,pending} from './app/profile.js'
import {excel,ppt} from './app/files.js'
import {archive} from './test-data/reference.js'
let leader=bio('Riya Rai','CTO','Previously served as VP at Alpha from 2016 to 2020. Before that, she worked as Director at Beta from 2012 to 2015. She holds an MBA.')
assert.equal(leader['Previous organisation'],'Alpha')
assert.equal(leader['Earlier organisation'],'Beta')
assert(leader.Education)
assert.equal(leader.Competitors,undefined)
assert(similar('Senior Embedded Software Engineer','Senior Software Engineer'))
assert.equal(extract('We have 20 years of history. Remote sensing technology.','Designer')['Work mode'],undefined)
assert.equal(extract('Required: Python or Java','Engineer')['Mandatory skills'],'')
let data=jobRows('lever',[{text:'Principal Specialist',categories:{location:'Pune'},hostedUrl:'https://jobs.lever.co/example/1',lists:[{text:'Required skills',content:'<li>VHDL</li><li>FPGA</li>'},{text:'Preferred',content:'<p>MATLAB</p>'}]}])
assert.equal(data[0]['Mandatory skills'],'VHDL, FPGA')
assert.equal(data[0]['Preferred skills'],'MATLAB')
assert.equal(data[0].Status,'Needs review')
assert.equal(newsResults('<rss><channel><item><title>Report</title><link>https://news.google.com/rss/articles/1</link></item></channel></rss>').length,1)
let w=await wikidata('Example','https://example.com',async u=>Response.json(u.includes('wbsearchentities')?{search:[{id:'Q1'}]}:{entities:{Q1:{id:'Q1',claims:{P856:[{mainsnak:{datavalue:{value:'https://other.com'}}}]}}}}))
assert.equal(w.findings.length,0)
let depth=await scan('example.com','Example',async url=>{
let path=new URL(url).pathname
let value={'/robots.txt':'User-agent: *\nAllow: /','/':'<a href="/about">About</a>','/about':'<a href="/leadership">Leadership</a>','/leadership':'<a href="/leadership/riya">Riya</a>','/leadership/riya':'<section><h2>Riya Rai</h2><p>CTO</p><p>Previously served as Director at Beta from 2011 to 2019.</p></section>'}[path]
return new Response(value,{headers:{'content-type':'text/html'}})})
assert(depth.findings.some(x=>x.Name==='Riya Rai'&&x['Previous organisation']==='Beta'))
let sample={...seed[0],report:{...result,online:[],date:'2026-12-23',website:'https://stripe.com/'}}
assert.equal(archive('Wrong','stripe.com').length,0)
assert(compact(sample,sample.report))
assert(coverage(sample).some(x=>x.suggested.length))
assert(pending(sample).length)
assert(tables(sample).Financials[1].includes('Draft · verify'))
let bytes=await excel(sample,null,true,true)
let X=await import('xlsx'),book=X.read(bytes)
assert.equal(book.SheetNames.length,8)
assert.equal(book.Sheets.Overview.B2.v,'https://stripe.com')
let slides=await ppt(sample,true)
assert(slides.byteLength>10000)
console.log('Multi-level scan, web, skills, job board, leadership, draft, XLSX and PPTX checks passed.')
import {readText} from './app/research.js'
import {linkFor} from './app/website.js'
assert.equal(linkFor(undefined),'')
let paste=readText('Founded in 2015 by Andrea Smith. We build software.\nIndustry: Engineering\nJob title: Engineer\nLocation: Chennai\nRequirements:\nPython\nPreferred: AWS','https://example.com/')
assert(paste.findings.some(f=>f.Founded))
assert(paste.findings.some(f=>f.Sector==='Engineering'))
assert(paste.findings.some(f=>f['JD technology']==='Python, AWS'))
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {initialize,removeCompany,appendSQL} from './app/company-store.js'
const sql=new DatabaseSync(':memory:')
for(let f of ['0000_clumsy_la_nuit','0001_sharp_tyger_tiger'])sql.exec(readFileSync('drizzle/'+f+'.sql','utf8'))
const db={prepare(q){let stmt=sql.prepare(q),args=[];return {bind(...a){args=a;return this},first(){return stmt.get(...args)},run(){return {meta:stmt.run(...args)}}}},batch(items){return items.map(i=>i.run())}}
function append(key,rev,item,token,old=''){
return sql.prepare(appendSQL).run(key,rev,JSON.stringify(item),token,key,old).changes
}
let item={id:'test co',name:'Test Co',roles:[{Title:'Engineer','Full JD':'Private job'}],facts:[{Name:'Private leader'}],report:{findings:[{Title:'Private draft'}]}}
assert.equal(append('test co',1,item,'v1'),1)
assert.equal(append('test co',2,item,'v2','v1'),1)
assert.equal(append('test co',3,item,'v3','v2'),1)
let count=k=>sql.prepare('SELECT COUNT(*) AS n FROM versions WHERE company=?').get(k).n
await initialize(db)
assert.equal(count('stripe'),0)
for(let s of seed)append(companyKey(s.name),1,s,'example')
assert.equal(count('stripe'),1)
let target={...item,token:'v3',rev:3}
assert.equal(await removeCompany(db,{...target,rev:2,token:'v2'}),false)
assert.equal(await removeCompany(db,{...target,id:'other'}),false)
assert.equal(count('test co'),3)
assert(await removeCompany(db,target))
assert.equal(count('test co'),0)
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM versions WHERE body LIKE '%Private job%'").get().n,0)
assert.equal(append('test co',4,item,'v4','v3'),0)
assert.equal(await removeCompany(db,target),false)
assert.equal(count('stripe'),1)
for(let s of seed){
let stamp=sql.prepare('SELECT stamp FROM versions WHERE company=?').get(companyKey(s.name)).stamp
assert(await removeCompany(db,{...s,token:stamp,rev:1}))
}
await initialize(db)
assert.equal(sql.prepare('SELECT count(*) n FROM versions').get().n,0)
assert.equal(append('test co',1,{id:'test co',name:'Test Co',facts:[],roles:[]},'fresh'),1)
assert.equal(await removeCompany(db,{...target,rev:1,token:'v1'}),false)
assert.equal(count('test co'),1)
sql.close()
console.log('Deletion, cross-company isolation, seed suppression, stale writes and clean recreation passed')
import {matchCities,cleanEntries,careerLocation,matchesDraft} from './app/clean.js'
import {expertResearch} from './test-data/experts.js'
const testJob={Title:'Platform engineer',Location:'Bengaluru',Source:'https://example.com/jobs/88'}
for(const place of ['Greater Bengaluru','Bangalore','Bengaluru Urban','Greater Bangalore Metropolitan Area','Bangalore Urban','Bengaluru, KA','BLR','ಬೆಂಗಳೂರು']){
assert.deepEqual(matchCities(place),['Bengaluru'])
assert(matchesDraft(testJob,place))
assert.equal(cleanEntries([testJob,{...testJob,Location:place}]).length,1)
}
assert(!matchesDraft({...testJob,Location:'Chennai','Full JD':'Bangalore office'},'Greater Bengaluru'))
for(const place of ['Delhi NCR','India','Remote','Bengaluru Rural','excluding Pune','Hyderabad','Chennaiish']){
assert.equal(cleanEntries([{...testJob,Location:place}]).length,0)
}
assert.equal(careerLocation({Location:'India','Full JD':'Location: Gurgaon, Chennai, Mumbai, BLR, Pune'}),'Bengaluru, Chennai, Pune, Gurugram')
assert.equal(cleanEntries([{Customers:'Sky, Visa',Source:'https://other.org'}],[{Customers:'Visa'}])[0].Customers,'Sky')
assert.equal(cleanEntries([{Customers:'Sky',Source:'https://example.org'},{Customers:'sky',Source:'https://other.org'}])[0].MoreSources,'https://other.org')
let jobs=jobRows('greenhouse',{jobs:Array.from({length:130},(_,i)=>({title:'Engineer',absolute_url:'https://boards.example.org/'+i,location:{name:i===129?'Greater Bengaluru Area':'London'}}))})
assert.equal(jobs.length,1)
let ee={...sample,name:'Equal Experts',website:'https://www.equalexperts.com',facts:[],report:{...sample.report,network:[{name:'Thoughtworks',website:'https://www.thoughtworks.com/',records:thoughtworks()}],findings:[...expertResearch(),{...testJob,Location:'London'}]}}
assert.equal(expertResearch({boardChecked:true}).filter(x=>x.Title).length,0)
let eeBook=X.read(await excel(ee,null,true))
let openRows=X.utils.sheet_to_json(eeBook.Sheets.Openings)
assert.deepEqual(openRows.map(x=>x.Location),['Bengaluru','Bengaluru, Chennai, Pune, Gurugram'])
assert((await ppt(ee,true)).byteLength>10000)
console.log('City aliases, duplicate suppression, board filtering and Equal Experts exports passed.')
import {sourceLinks} from './app/clean.js'
let primaryURL='https://equalexperts.com/about/'
let sourceRow={Founded:'2007',Source:primaryURL,MoreSources:[primaryURL,'https://www.equalexperts.com/about?utm_source=news','https://equalexperts.com/team/','https://equalexperts.com/team/#people','javascript:void(0)'].join('\n')}
assert.deepEqual(sourceLinks(sourceRow),[primaryURL,'https://equalexperts.com/team/'])
assert.equal(cleanEntries([sourceRow])[0].MoreSources,'https://equalexperts.com/team/')
assert.equal(cleanEntries([{...sourceRow,MoreSources:primaryURL}])[0].MoreSources,undefined)
assert.equal(sourceLinks(cleanEntries([sourceRow,{Founded:'2007',Source:'https://equalexperts.com/history/'}])[0]).length,3)
console.log('Unique source URLs, saved evidence cleanup and same-domain paths passed.')
import {chooseDrafts,included,exportCompany} from './app/profile.js'
let researched=expertResearch()
assert(researched.every(included))
let onlyOne=chooseDrafts({...ee.report,findings:researched},researched.filter(x=>x.Title?.includes('DevOps')),false)
assert.equal(pending(ee,onlyOne).filter(x=>x.Title&&included(x)).length,1)
assert.equal(chooseDrafts(onlyOne,researched,true).findings.filter(included).length,researched.length)
let selection={...ee,report:onlyOne}
for(let links of [false,true]){
let file=X.read(await excel(selection,null,true,links))
assert.equal(file.SheetNames.includes('Source log'),links)
let rows=X.utils.sheet_to_json(file.Sheets.Openings)
assert.equal(rows.length,1)
assert.equal(rows[0].Title,'Lead Gen-AI Engineer')
assert.equal('JD link' in rows[0],links)
assert.equal('Website' in rows[0],links)
assert.equal('Source' in rows[0],links)
if(!links)for(let sheet of Object.values(file.Sheets))for(let cell of Object.values(sheet)){
assert(!cell.l)
assert(!/https?:\/\/|www\./i.test(cell.v))
}
}
assert.equal(exportCompany({...ee,report:chooseDrafts(onlyOne,researched,false)}).report.findings.length,0)
console.log('Opt-out draft selection and both Excel formats passed')
import {cityList,cleanCompany} from './app/clean.js'
import {grouped,recruiting,combined,sourceGroup} from './app/grouping.js'
import {employmentHistory} from './app/internet.js'
assert.deepEqual(cityList(['Greater Bengaluru','Bangalore','Pune','Hyderabad','India']),['Bengaluru','Pune','Hyderabad'])
const remoteJob={...testJob,Location:'Hyderabad, Pune',Experience:'4–6 years'}
assert.equal(cleanEntries([remoteJob],[],['Hyderabad'])[0].Location,'Hyderabad')
assert.equal(cleanEntries([remoteJob],[],['Chennai']).length,0)
assert.equal(jobRows('greenhouse',{jobs:[{title:'Engineer',location:{name:'Mumbai'},content:'Minimum 6 years of experience',absolute_url:'https://jobs.example.com/m'}]},['Mumbai'])[0].Experience,'6+ years')
let eeClean=cleanCompany(ee),review=eeClean.report.findings
let targets=recruiting(ee,review)
assert.equal(targets[0].employer,'Thoughtworks')
assert.equal(targets[0].names.length,4)
assert.equal(recruiting(ee,review.filter(x=>x.Name!=='Sagar Yadav'))[0].names.length,3)
assert.equal(recruiting(ee,[...review,...review])[0].names.length,4)
assert.equal(recruiting(ee,[{Sector:'Aerospace'},...review.filter(x=>x.Name)]).length,0)
let mockPeople={Q1:{labels:{en:{value:'Person One'}},claims:{P108:['Q2','Q3','Q4'].map((id,i)=>({mainsnak:{datavalue:{value:{id}}},qualifiers:{P582:[{datavalue:{value:{time:'+'+(2021-i)+'-01-01'}}}]}}))}}}
let earlier=await employmentHistory('Q5',{Q1:{role:'CEO',start:'2022'}},async({ids})=>({entities:ids==='Q1'?mockPeople:Object.fromEntries(ids.split('|').map(id=>[id,{labels:{en:{value:id}},claims:{P452:[{mainsnak:{datavalue:{value:{id:'Q7'}}}}]}}]))}))
assert.equal(earlier[0]['Previous organisation'],'Q2')
assert.equal(earlier[0]['Earlier organisation'],'Q3')
let overview=grouped(review,'Overview')
assert.equal(overview.filter(g=>g.label==='Focus areas').length,1)
assert.equal(combined('Focus areas',[{'Focus areas':'Cloud, AI'},{'Focus areas':'AI, Data'}]),'Cloud · AI · Data')
assert.equal(sourceLinks(sourceGroup([{Source:primaryURL},{Source:primaryURL+'?utm_source=foo'}])).length,1)
let sheet=tables(eeClean)
assert.equal(sheet.Overview.filter(row=>row[2]==='Focus areas').length,1)
assert.equal(sheet['Recruiting targets'][1][1],'4')
console.log('Company city filters, experience, evidence grouping, two-employer history and sector checks passed.')
import {employerSectors} from './app/internet.js'
let profiles=[{Name:'Example','Previous organisation':'AeroTest','Earlier organisation':'Generic'}]
await employerSectors(profiles,async url=>{
let p=new URL(url).searchParams
let data=p.has('search')?{search:p.get('search')==='AeroTest'?[{label:'AeroTest',description:'Aircraft manufacturing company',id:'Q50'}]:[]}:
p.get('ids')==='Q50'?{entities:{Q50:{claims:{P452:[{mainsnak:{datavalue:{value:{id:'Q100'}}}}],P856:[{mainsnak:{datavalue:{value:'https://example.com/'}}}]}}}}:{entities:{Q100:{labels:{en:{value:'Aerospace'}}}}}
return Response.json(data)
})
assert.equal(recruiting(ee,[{Sector:'Aerospace'},...profiles])[0].employer,'AeroTest')
assert.equal(profiles[0]['Earlier sector'],undefined)
let narrowed=cleanEntries([remoteJob],[],['Hyderabad'])
assert.equal(cleanEntries(narrowed,[],['Pune'])[0].Location,'Pune')
import {thoughtworks} from './test-data/history.js'
import {targetTree,marketPoints,currentEmployer} from './app/targets.js'
let tree=targetTree(eeClean,review)
assert.equal(tree.length,1)
assert.equal(tree[0].people.length,3)
assert.equal(tree[0].matches[0].employer,'Accenture')
assert.deepEqual(tree[0].matches[0].names,['Mike Sutcliff','John Elliott'])
assert.equal(tree[0].people[2]['Earlier organisation'],'IBM')
assert.equal(tree[0].people[2]['Previous organisation'],'Amazon Web Services')
let fewer={...eeClean,omissions:[tree[0].people[0].choice]}
assert.equal(tables(fewer)['Next targets'][1][2],'1')
assert.equal(tables(fewer)['Target employees'].length,3)
assert.equal(tables(eeClean)['Target employees'][1][2],'Thoughtworks')
assert.equal(currentEmployer({Name:'Alex','Current role':'Former Director',Source:'https://www.equalexperts.com/team'},eeClean),'')
assert.deepEqual(marketPoints('Customers',[{Customers:'Visa, Sky'},{Customers:'Visa'}]),['Visa','Sky'])
let separate={id:'other',name:'Thoughtworks',website:'https://www.thoughtworks.com',facts:thoughtworks().filter(p=>p.Name!=='Mike Sutcliff')}
assert.equal(targetTree(eeClean,review,[separate])[0].matches[0].names.length,1)
let history=bio('Alex Example','CEO','Before joining Example, I was a partner at Alpha, where I consulted. Earlier, as a managing director at Beta, I managed a team.')
assert.equal(history['Previous organisation'],'Alpha')
assert.equal(history['Earlier organisation'],'Beta')
for(let withLinks of [true,false]){
let wb=X.read(await excel(eeClean,null,true,withLinks))
let next=X.utils.sheet_to_json(wb.Sheets['Next targets'])
assert.equal(next[0]['Target company'],'Accenture')
assert.equal('Source' in next[0],withLinks)
assert(X.utils.sheet_to_json(wb.Sheets.Market).some(x=>x.Details.includes('• Visa')))
}
console.log('Employee histories, source links, two levels of targets, selections and market bullet exports passed.')
import {targetList,checkNetwork,shortLine} from './app/targets.js'
const mockEmployer=(name,site,industry='Aerospace')=>({id:name,name,website:site,facts:[{Sector:industry,Source:site}],roles:[]})
const rootOrg=mockEmployer('Summit Air','https://summit.example.com/')
const alpha=mockEmployer('Alpha Air','https://alpha.example.com/')
const beta=mockEmployer('Beta Space','https://beta.example.com/')
const sourceCo=mockEmployer('Sky Services','https://sky.example.com/')
const offSector=mockEmployer('Retail Co','https://retail.example.com/','Retail')
function staff(company,name,employer,earlier){
return {Source:company.website,Name:name,'Current employer':company.name,'Current role':'Director','Previous organisation':employer.name,'Earlier organisation':earlier.name}
}
rootOrg.facts.push(staff(rootOrg,'First Person',alpha,beta))
alpha.facts.push(staff(alpha,'Second Person',sourceCo,rootOrg))
beta.facts.push(staff(beta,'Third Person',sourceCo,offSector))
let exampleWorkspace=[rootOrg,alpha,beta,sourceCo,offSector]
let chains=targetTree(rootOrg,rootOrg.facts,exampleWorkspace)
let directory=targetList(rootOrg,chains)
assert.equal(chains.length,2)
assert.equal(directory.length,3)
assert.equal(directory[0].employer,sourceCo.name)
assert.equal(directory[0].paths.length,2)
assert.equal(directory[0].names.length,2)
assert.equal(shortLine(rootOrg.facts),'Aerospace')
assert(!directory.some(t=>[rootOrg.name,offSector.name].includes(t.employer)))
let autoRows=[rootOrg.facts[0],{...rootOrg.facts[1],'Previous sector':'Aerospace','Previous sector source':alpha.website,'Previous website':alpha.website}]
let network=await checkNetwork(rootOrg,autoRows,[],async (name,site)=>{
assert.equal(site,alpha.website)
return [alpha.facts[0],{...alpha.facts[1],'Previous sector':'Aerospace','Previous sector source':sourceCo.website}]
})
assert.equal(network.length,1)
assert.equal(targetTree({...rootOrg,report:{network}},autoRows)[0].matches[0].employer,'Sky Services')
assert.equal(tables({...rootOrg,workspace:exampleWorkspace})['Recruiting targets'],undefined)
console.log('Cross-industry fixtures, automatic secondary lookup, shared paths, exclusions and cycles passed.')
import {sitemap,publicIndex} from './app/discovery.js'
const indexRoot='https://example.org/'
let discovered=sitemap('<urlset><url><loc>https://example.org/about/management/team</loc></url><url><loc>https://another.example.org/careers</loc></url></urlset>',indexRoot)
assert.equal(discovered.pages.length,1)
assert.equal(discovered.pages[0].rank,1)
const indexed=await publicIndex(indexRoot,async url=>url.endsWith('json')?Response.json([{'cdx-api':'https://index.commoncrawl.org/CC-MAIN-2026-20-index'}]):new Response('{"url":"https://example.org/investors"}\n{"url":"https://other.org/about"}'))
assert.deepEqual(indexed.map(x=>x.url),['https://example.org/investors'])
let failed=await scan(indexRoot,'Any organisation',async()=>{throw Error('offline')})
assert.equal(failed.findings.length,0)
assert(failed.channels.every(x=>!x.ok))
const importedProfile=readText('Jane Example\nChief Executive Officer and Managing Director\nPrior to Example, Jane was a board member at Alpha and a partner at consulting practice Beta & Gamma LLP.',indexRoot)
assert(importedProfile.findings.some(x=>x['Previous organisation']==='Alpha'&&x['Earlier organisation']==='Beta & Gamma LLP'))
let crawl=await scan(indexRoot,'Example',async url=>new Response(({'/robots.txt':'User-agent: *\nAllow: /','/':'<title>Example</title>','/sitemap.xml':'<urlset><url><loc>https://example.org/about/history</loc></url></urlset>','/about/history':'<p>Established in 2016, Example is an IT services company with more than 88K employees.</p>'})[new URL(url).pathname]||'',{headers:{'content-type':'text/html'}}))
assert(crawl.findings.some(f=>f.Founded==='2016'&&f.Sector==='IT services'))
console.log('Public index discovery, same-site sitemap traversal, source failure and multi-employer parsing passed.')

import {optionalSearch} from './app/searchClient.js'
import {searchProvider} from './app/provider.js'
{
const key='not-a-real-test-token'
let x={name:'Example',website:'https://example.com/',cities:['Pune'],roles:[{'Full JD':'confidential'}],facts:[{Name:'confidential'}]}
let calls=0
assert.equal(await optionalSearch('none','',x,()=>calls++),null)
assert.equal(calls,0)
let request
await optionalSearch('openai',key,x,async(url,opts)=>{
assert.equal(url,'/api/provider')
request=JSON.parse(opts.body)
assert.deepEqual(Object.keys(request).sort(),['cities','key','name','provider','website'])
return Response.json({})
})
let source='https://example.com/about'
let row={company:x.name,section:'Overview',Source:source,fields:{Founded:'2007'}}
let result=await searchProvider(request,async(url,o)=>{
calls++
assert.equal(url,'https://api.openai.com/v1/responses')
assert.equal(o.headers.Authorization,'Bearer '+key)
assert(!o.body.includes('confidential')&&!o.body.includes(key))
assert.equal(JSON.parse(o.body).store,false)
return Response.json({output:[{type:'web_search_call',action:{sources:[{url:source}]}},{type:'message',content:[{type:'output_text',text:[row,{...row,Source:'https://uncited.org/',fields:{Founded:'2009'}},{...row,section:'Openings',fields:{Location:'Delhi',Title:'Analyst'}}].map(r=>JSON.stringify(r)).join('\n'),annotations:[]}]}]})
})
assert.equal(calls,1)
assert.equal(result.findings.length,1)
assert.equal(result.findings[0].Founded,'2007')
assert(!JSON.stringify(result).includes(key))
for(let status of [200,401,429]){
let fail=await searchProvider(request,async()=>Response.json({message:key},{status}))
assert(!fail.channels[0].ok&&!JSON.stringify(fail).includes(key))
}
let other=await searchProvider({...request,provider:'tavily'},async(url,o)=>{
calls++
assert.equal(url,'https://api.tavily.com/search')
return Response.json({results:[{url:source,content:'Founded: 2007'},{url:'https://unrelated.org',content:'Founded: 1990'}]})
})
assert.equal(calls,4)
assert.equal(other.online.length,2)
assert.deepEqual(other.findings.map(x=>x.Founded),['2007'])
console.log('No-key bypass, research-only payloads, citations, job filters, credential redaction and Tavily excerpts passed.')
}
{
const key='mock-gemini-secret'
const x={provider:'gemini',key,name:'Example',website:'https://example.com/',cities:['Pune'],roles:[{Title:'private-role'}],facts:[{Name:'private-data'}]}
let url='https://example.com/about'
let line=JSON.stringify({company:'Example',section:'Overview',Source:url,fields:{Founded:'2007'}})
let text=line+'\n'+line.replace('2007','1998')
let parts=[{type:'text',text,annotations:[{type:'url_citation',url,start_index:0,end_index:line.length}]}]
let steps=[{type:'google_search_result',result:[{search_suggestions:'<div>Example</div>'}]},{type:'model_output',content:parts}]
let calls=[]
const request=async(endpoint,o)=>{calls.push([endpoint,o]);return Response.json({steps})}
let result=await searchProvider(x,request)
assert.equal(calls.length,1)
let [endpoint,o]=calls[0]
assert.equal(endpoint,'https://generativelanguage.googleapis.com/v1beta/interactions')
assert.equal(o.headers['x-goog-api-key'],key)
assert(!o.headers.Authorization&&!o.body.includes(key)&&!o.body.includes('private-'))
assert.equal(JSON.parse(o.body).store,false)
assert.equal(JSON.parse(o.body).tools[0].type,'google_search')
assert.deepEqual(result.findings.map(f=>f.Founded),['2007'])
assert.equal(result.online[0].kind,'Gemini web search')
assert.equal(result.googleSuggestions.length,1)
steps.shift()
assert(!(await searchProvider(x,request)).channels[0].ok)
for(let status of [200,403,429]){
let failure=await searchProvider(x,async()=>Response.json({error:key},{status}))
assert(!failure.channels[0].ok&&!JSON.stringify(failure).includes(key))
}
console.log('Gemini search, line-level citations, suggestions, key redaction and missing-source handling passed.')
}

import {sourceList,firstPages} from './app/references.js'
import {readPage as readOfficial} from './app/research.js'
import {grouped as sectionGroups} from './app/grouping.js'
{
const website='https://www.example.org/'
assert.throws(()=>sourceList('https://other.org/bio',website))
assert.deepEqual(sourceList(website+'directory\n'+website+'directory',website),[website+'directory'])
let fixtures={
'/robots.txt':'User-agent: *\nAllow: /',
'/':'<title>Example</title><a href="/customers">Customers</a><a href="/case-studies">Case studies</a><a href="/services">Services</a>',
'/directory':'<main><h1>Our team</h1><div><a href="https://linkedin.com/in/example">Anu Das</a><div>Chief Technology Officer &amp; Managing Director – APAC</div></div><div><p>Joe Ralph</p><p>Head of Data</p></div><div><a href="/leadership/sam">Sam Jones</a><p>CEO and founder</p></div></main>',
'/leadership/sam':'<main><h1>Sam Jones</h1><p>CEO and founder</p><p>Previously served as VP at Alpha from 2016 to 2020. Before that, she worked as Director at Beta from 2012 to 2015.</p></main>',
'/customers':'<section><h2>Some of our clients</h2><img alt="Cobalt logo"><img alt="Sky logo"><img alt="UK Home Office logo"></section><section class="customer-stories"><img alt="finance, financial services, trading, investing"><img alt="Trading"></section><p>Our competitors include Alpha and Blue Co.</p>',
'/case-studies':'<p>How Cobalt reduced deployment delays by half</p><p>We help businesses thrive.</p>',
'/services':'<a href="/services/software/">Software engineering</a><p>We provide cloud migration.</p>'
}
let visits=[]
let r=await scan(website,'Example',async url=>{
visits.push(url)
const html=fixtures[new URL(url).pathname]
return new Response(html||'',{status:html?200:404,headers:{'content-type':'text/html'}})
},undefined,false,true,[website+'directory'])
assert(visits.indexOf(website+'directory')<visits.indexOf(website+'customers'))
let people=sectionGroups(r.findings,'Leadership')
assert.deepEqual(people.map(p=>p.label),['sam jones','anu das','joe ralph'])
assert(people[1].items[0]['Current role'].includes('APAC'))
assert(people[0].items.some(p=>p['Previous organisation']==='Alpha'&&p['Earlier organisation']==='Beta'))
assert.deepEqual(marketPoints('Customers',r.findings).sort(),['Cobalt','Sky'])
assert.deepEqual(marketPoints('Public-sector clients',r.findings),['UK Home Office'])
assert.deepEqual(marketPoints('Competitors',r.findings),['Alpha','Blue Co'])
assert.deepEqual(marketPoints('Problems solved',r.findings),['reduced deployment delays by half'])
assert(marketPoints('Products & services',r.findings).includes('Software engineering'))
assert(!marketPoints('Competitors',r.findings).includes('Beta'))
assert(!marketPoints('Customers',[{Customers:'Trading, Finance, Investing, Insurance, A major bank'}]).length)
assert(!firstPages(website).length)
const team=firstPages('https://www.equalexperts.com/')[0]
assert(!readOfficial('<p>Directory unavailable</p>',team).findings.length)
console.log('Priority pages, linked executives, regional scope, work history, market evidence and independent competitors passed.')
}

import {companySite,resolveSites} from './app/customerSites.js'
import {datedAccounts} from './app/financials.js'
{
const root='https://www.equalexperts.com/'
const clients=readOfficial('<main><h2>Some of our clients</h2><div><img alt="Visa logo"><img alt="John Lewis &amp; Partners Logo"><img alt="ebay logo"><img alt="UK Home Office logo"></div><h2>Partners</h2><img alt="Apple logo"></main>',root+'who-we-work-with/').findings
assert.deepEqual(marketPoints('Customers',clients),['Visa','John Lewis & Partners','eBay'])
assert(clients.find(x=>x.Customers==='John Lewis & Partners').CustomerSite.includes('johnlewis.com'))
assert.deepEqual(marketPoints('Public-sector clients',clients),['UK Home Office'])
const example=readOfficial('<h2>Our customers</h2><a href="https://www.lodestar.com/"><img alt="Lodestar logo"></a><p>Customers: Apple, Nike, Accenture, Trading, Stock Trading, Finance, Investing</p>','https://example.com/clients').findings
assert.deepEqual(marketPoints('Customers',example).sort(),['Accenture','Apple','Lodestar','Nike'])
assert(example.some(x=>x.CustomerSite==='https://www.lodestar.com/'))
assert(!companySite('javascript:alert(1)',root))
const records=[{Customers:'Moonshore'}]
await resolveSites(records,root,async()=>({entities:{Q1:{id:'Q1',labels:{en:{value:'Moonshore'}},descriptions:{en:{value:'Software company'}},claims:{P856:[{mainsnak:{datavalue:{value:'https://moonshore.com/'}}}]}}}}))
assert.equal(records[0].CustomerSite,'https://moonshore.com/')
const exampleCase=readOfficial('<h2>How IG accelerated application modernisation and upgraded 145 applications using AI-native engineering</h2><p>Revenue: £150 million</p>',root+'case-studies/').findings
assert(exampleCase.some(x=>x.Customers==='IG'&&x.CustomerSite))
assert(!exampleCase.some(x=>x['Revenue & period']))
const results=readOfficial('<main><p>We raised $15 million in a Series B led by New Fund.</p><p>We secured £4 million in funding.</p><p>Our customers raised $8 million.</p><table><tr><th>USD millions</th><th>FY 2025</th><th>FY 2024</th></tr><tr><td>Revenue</td><td>123</td><td>115</td></tr><tr><td>Net profit</td><td>5</td><td>3</td></tr></table></main>',root+'investors/').findings
assert.equal(results.filter(x=>x.Funding).length,2)
assert(results.some(x=>x.Investors)&&results.some(x=>x.Rounds))
assert(results.some(x=>x['Revenue & period']==='FY 2025 · Revenue 123 USD millions'))
assert(results.some(x=>x['Profit & period']==='FY 2024 · Net profit 3 USD millions'))
assert(!datedAccounts({claims:{P2139:[{}]}},root).length)
console.log('Customer rosters, website resolution, case attribution, funding rounds and financial periods passed.')
}

import {filingRows,financeFields} from './app/accounts.js'
import {searchRegister,fetchAccounts} from './app/ukRegistry.js'
{
 const source='https://www.equalexperts.com/'
 const cached=filingRows(source)
 assert.equal(cached.length,4)
 assert.equal(financeFields(cached).length,2)
 assert(!filingRows('https://another-company.com').length)
 assert(!readOfficial('<p>How AI solutions and machine learning made light work of a complex head office move for John Lewis Partnership.</p>',source).findings.some(r=>r.Headquarters))
 assert(readOfficial('<p>Our headquarters are in Pune.</p>',source).findings.some(r=>r.Headquarters==='Pune'))
 const stub=async url=>new Response(url.endsWith('/robots.txt')?'User-agent: *\nAllow: /':url.includes('/search/')?'<li><a href="/company/01234567">Orbit Labs Limited</a></li><li><a href="/company/12345678">Unrelated PLC</a></li>':url.endsWith('/filing-history')?'<h1>Orbit Labs Limited</h1><table><tr><td>Full accounts</td><td><a href="/company/01234567/filing-history/abc/document?format=xhtml&amp;download=1">Download</a></td></tr></table>':'<xbrl><context id="y"><period><startDate>2024-01-01</startDate><endDate>2024-12-31</endDate></period></context><unit id="gbp"><measure>iso4217:GBP</measure></unit><ix:nonFraction name="uk:TurnoverRevenue" contextRef="y" unitRef="gbp" scale="3">200</ix:nonFraction><uk:ProfitLoss contextRef="y" unitRef="gbp">100</uk:ProfitLoss></xbrl>')
 assert.equal((await searchRegister('Orbit Labs',stub)).length,1)
 const imported=await fetchAccounts('01234567',stub)
 assert(imported.some(r=>r['Revenue & period']?.includes('GBP 200,000')))
 assert(imported.some(r=>r['Profit & period']?.includes('GBP 100')))
 await assert.rejects(fetchAccounts('../foo',stub))
 console.log('UK legal entity search, accounts, date and currency, filing archive and HQ checks passed.')
}
{
 const Zip=(await import('jszip')).default
 const zip=await Zip.loadAsync(await ppt({...ee,report:{...ee.report,findings:[...ee.report.findings,{Sector:'UNSELECTED_DECK_VALUE',Source:'https://example.org/',Excluded:'yes'}]}},true))
 const contents=(await Promise.all(zip.file(/^ppt\/(?:slides|notesSlides)\/[^/]+\.xml$/).map(file=>file.async('string')))).join('')
 assert(zip.file(/^ppt\/media\/.+\.(?:jpg|jpeg|png)$/i).length>=4)
 assert(contents.includes('Research coverage')&&contents.includes('<a:tbl>')&&contents.includes('Recruiting targets'))
 assert(!contents.includes('UNSELECTED_DECK_VALUE'))
 assert(contents.includes('Previous employer')&&contents.includes('Earlier employer'))
 console.log('PowerPoint imagery, editable tables, evidence selection and employment history passed.')
}

import {sourceOptions,officialBoard} from './app/references.js'
import {referenceSearch} from './app/internet.js'
{
 const companies=[['CareerXperts','https://careerxperts.com/'],['Zing Technologies','https://zingtec.com/'],['Bottomline','https://www.bottomline.com/'],['Future Company','https://futureco.com/']]
 for(const [name,website] of companies){
 for(const section of ['Overview','Financials','Market','Technology','Openings','Leadership','Targets']){
 const options=sourceOptions({name,website,cities:['Bengaluru']},section)
 assert(options.length>=4)
 assert(options.slice(1).every(o=>decodeURIComponent(o.href).includes(name)))
 if(section==='Openings')assert(options.every(o=>decodeURIComponent(o.href).includes('Bangalore')))
 }
 }
 const career=readOfficial('<p>Founded in 2006, CareerXperts™ is a Talent Research Organization based in Bangalore.</p>',firstPages(companies[0][1])[0]).findings
 assert(career.some(x=>x.Founded==='2006'&&x.Sector==='Talent Research'))
 const zing=readOfficial('<p>Zing Technologies is an Indian engineering organization specializing in the design of rugged embedded systems.</p>',firstPages(companies[1][1])[0]).findings
 assert(zing.some(x=>x.Sector==='engineering'))
 assert(readOfficial('<h1>Avionics Products</h1>',firstPages(companies[1][1])[1]).findings.some(x=>x['Products & services']==='Avionics Products'))
 assert.equal(officialBoard(companies[2][1]),'bottomlinetechnologies')
 assert(!officialBoard(companies[3][1]))
 const results=await referenceSearch('Bottomline',companies[2][1],async()=>new Response('<rss><channel><item><title>Bottomline software jobs</title><link>https://job-boards.greenhouse.io/bottomlinetechnologies</link></item><item><title>Bottomline jobs</title><link>https://greenhouse.io.badsite.com/jobs</link></item></channel></rss>'))
 assert.equal(results.online.length,1)
 assert.equal(results.online[0].kind,'Reference / Openings')
 console.log('CareerXperts, Zing Technologies, Bottomline, new domains and search result filtering passed.')
}

import {roleTags} from './app/requirements.js'
import {catalogueLinks,productPage} from './app/catalogues.js'
{
 const jd='Job Location: Pune (Hybrid) | Department: Engineering\nTotal Experience: 5 to 8 years\n2 years in Python\nMinimum qualifications:\nB.Tech in Computer Science\nMandatory skills: Python, C++, React.js and SQL\nNice-to-have: AWS, Docker\nKey responsibilities:\nBuild services\nMentor engineers\nBenefits:\nAnnual leave'
 const r=extract(jd,'Sr. Software Engineer')
 assert.equal(r.Experience,'5–8 years')
 assert.deepEqual(roleTags(r),['senior','5–8 years','Engineering'])
 assert.equal(extract('Dept.: Product Development\nTeam: Mobile').Department,'Product Development')
 assert.equal(extract('You will join the Finance department.').Department,'Finance')
 assert.equal(extract('Required: Python','Senior Developer').Department,undefined)
 assert.deepEqual(roleTags({Seniority:'Senior',Experience:'5 years',Location:'Pune'}),['Senior','5 years'])
 assert.deepEqual(roleTags({Department:'Design',Experience:'3 years',Location:'Pune'}),['3 years','Design'])
 assert.equal(r.Location,'Pune')
 assert.equal(r.Department,'Engineering')
 assert.equal(r.Qualifications,'B.Tech in Computer Science')
 assert.equal(r['Mandatory skills'],'Python, C++, React.js, SQL')
 assert.equal(r['Preferred skills'],'AWS, Docker')
 assert.equal(r.Responsibilities,'Build services\nMentor engineers')
 assert.equal(extract('Minimum of five years of professional experience').Experience,'5+ years')
 assert.equal(extract('Experience: 2.5–4 yrs').Experience,'2.5–4 years')
 assert.equal(extract('Experience: 5 years+').Experience,'5+ years')
 assert.equal(extract('Experience: 18 months').Experience,'1.5 years')
 assert.equal(extract('No prior experience required').Experience,'0 years')
 assert.equal(extract('3 years in Python').Experience,undefined)
 assert.equal(extract('We have 25 years of experience').Experience,undefined)
 assert.equal(extract("Bachelor’s with 5 years of experience or Master’s with 3 years of experience").Experience,undefined)
 assert.equal(extract('Preferred qualifications:\n5 years of experience').Experience,undefined)
 assert.equal(extract('Requirements:\n5+ years of experience\n2 years using SQL').Experience,'5+ years')
 assert.equal(extract('Required: Python, SQL; Preferred: SQL, AWS')['Preferred skills'],'AWS')
 assert.deepEqual(roleTags({Experience:'3+ years',Location:'Pune'}),['3+ years','Pune'])
 const root='https://example.com/'
 const {catalogues}=readOfficial('<a href="/media/catalogue.pdf?utm_source=test">Download catalogue</a><a href="/products/">Products</a>',root)
 assert.equal(catalogues[0].url,root+'media/catalogue.pdf')
 assert.equal(catalogueLinks(root,{links:[...catalogues,...catalogues] }).length,2)
 assert.equal(catalogueLinks('https://zingtec.com/')[0].url,'https://zingtec.com/pages/catalog.html')
 assert(!productPage('https://another.com/catalog.pdf',root))
 assert(!productPage('javascript:alert(1)',root,'Products'))
 assert(!productPage('/catalogue?token=private',root))
 const roleBook=X.read(await excel({name:'Sample'},{...r,Title:'Sr. Software Engineer','Full JD':jd,locked:'2026-12-24',version:'1'},true))
 const rows=X.utils.sheet_to_json(roleBook.Sheets['Role requirements'],{header:1})
 assert.deepEqual(rows.filter(x=>x[0]==='Experience'),[['Experience','5–8 years']])
 console.log('Catalogue fallbacks, experience, role tags, qualifications, skills and Excel passed.')
}
import {skillSignals} from './app/skillSignals.js'
import {jobLocation} from './app/places.js'
{
 assert.equal(jobLocation('Location: Greater Bangalore, BLR, hyderbasd, Chennai, Gurgaon / gurgoan and Gurugram'), 'Bengaluru, Hyderabad, Chennai, Gurugram')
 assert.equal(jobLocation('We are hiring in Hyderabad or Bangalore. Our HQ is in Pune.'),'Hyderabad, Bengaluru')
 assert.equal(jobLocation('Based in Bangalore, working with teams in London'),'Bengaluru')
 assert.equal(jobLocation('Bengaluru | 5 years | Hybrid'),'Bengaluru')
 assert.equal(jobLocation('Work location:\nJamshedpur, Jharkhand'),'Jamshedpur')
 assert.equal(jobLocation('Work Location - New Delhi / Greater Noida / Navi Mumbai'),'New Delhi, Greater Noida, Navi Mumbai')
 assert.equal(jobLocation('Our offices are in Mumbai and Pune. Travel to Delhi.'),undefined)
 assert.equal(jobLocation('Our clients are in Bangalore. Remote.'),undefined)
 assert.equal(jobLocation('Location: Remote (India)'),undefined)
 assert.equal(jobLocation('Location: Pune, excluding Bangalore'),'Pune')
 assert.deepEqual(cityList(['Gurgoan','Hyderbasd','HYD','Bangalore']),['Gurugram','Hyderabad','Bengaluru'])
 assert.deepEqual(matchCities('Based in HYD',['Hyderabad']),['Hyderabad'])
 assert.deepEqual(matchCities('Hyderabad'),[])
 const full=extract('Work Location: Hyderabad, Bengaluru\nCore tech stack: Java, Spring Boot, REST APIs, SQL\nPreferred: AWS, Kafka\nResponsibilities:\nDevelop microservices using Java.\nBenefits:\nFree Excel classes','Java Developer')
 assert.equal(full['Mandatory skills'],'Java, Spring Boot, REST APIs, SQL, Microservices')
 assert.equal(full['Preferred skills'],'AWS, Kafka')
 assert.equal(full.Location,'Hyderabad, Bengaluru')
 const mixed=extract('Must have Python, SQL and AWS is a plus')
 assert.equal(mixed['Mandatory skills'],'Python, SQL')
 assert.equal(mixed['Preferred skills'],'AWS')
 assert.equal(extract('Required: NodeJS, ReactJS, K8s, Postgres')['Mandatory skills'],'Node.js, React.js, Kubernetes, PostgreSQL')
 assert.equal(extract('Tech stack: Python, Docker\nDocker is not required')['Mandatory skills'],'Python')
 assert.equal(extract('Preferred skills:\nStrong experience with SQL')['Preferred skills'],'SQL')
 assert.equal(extract('Required: Python or Java')['Mandatory skills'],'')
 assert.equal(extract('Required skills: Embedded C++, RTOS, ARINC 429, DO-178C')['Mandatory skills'],'Embedded C++, RTOS, ARINC 429, DO-178C')
 const hints=skillSignals('Required: Java\nOptional: AWS','Java Developer')
 assert(hints.suggestions.includes('Spring Boot')&&!hints.must.includes('Spring Boot'))
 assert.equal(hints.evidence[1].line,'Optional: AWS')
 console.log('JD location evidence, alternate spellings, mixed skill requirements and role suggestions passed.')
}
assert.equal(jobLocation('Location: Bangalore | Hyderabad | Chennai'),'Bengaluru, Hyderabad, Chennai')
assert.equal(extract('Location: Remote (India)').Location,undefined)
assert.equal(extract('We are headquartered in Delhi. The position is based in Bengaluru.').Location,'Bengaluru')
assert.equal(extract('3 years in Python. Docker is preferred.')['Mandatory skills'],'Python')
import {workModes,matchMode} from './app/workMode.js'
assert.deepEqual(workModes,['Hybrid','Onsite','Remote','Freelance','Hybrid or Remote'])
for(const value of workModes)assert.equal(extract('Work mode: '+value.toLowerCase())['Work mode'],value)
assert.equal(matchMode('on-site'),'Onsite')
assert.equal(matchMode('Work from office'),'Onsite')
assert.equal(matchMode('WFH'),'Remote')
assert.equal(matchMode('Hybrid cloud and remote sensing'),'')
assert.equal(matchMode('Remote or onsite'),'')
assert.equal(extract('Skills: Python')['Work mode'],undefined)
console.log('Work mode options and JD aliases passed.')
import {roleTagEntries} from './app/requirements.js'
assert.deepEqual(roleTagEntries({Seniority:'Lead',Experience:'3–5 years',Department:'IT'}),[{label:'Seniority',value:'Lead'},{label:'Exp',value:'3–5 years'},{label:'Department',value:'IT'}])
assert.deepEqual(roleTagEntries({Experience:'5 years',Location:'Pune'}).map(x=>x.label),['Exp','Location'])
import {departmentTag} from './app/requirements.js'
assert.equal(departmentTag('Information Technology'),'IT')
assert.equal(departmentTag('Human Resources (HR)'),'HR')
assert.equal(departmentTag('Research & Development'),'R&D')
assert.equal(departmentTag('Quality Assurance'),'QA')
assert.equal(departmentTag('Avionics Systems'),'Avionics Systems')
assert.equal(departmentTag('Enterprise Platform Engineering'),'EPE')
assert.equal(departmentTag('Systems Integration and Testing'),'SIT')
assert.equal(departmentTag('Global Payments Operations (GPO)'),'GPO')
assert.equal(departmentTag('Sales'),'Sales')
console.log('Department labels and long name abbreviations passed.')

{
 const {reviewed,questions,titleGuide,relevant}=await import('./app/bank.js')
 const role={Title:'Lead Gen-AI Engineer','Mandatory skills':'Python, SQL, C++','Preferred skills':'python, RAG; Excel, Custom Tool','Full JD':'Work with C++ and Python. Other duties.'}
 const items=reviewed(role)
 assert.equal(items.length,6)
 assert.equal(items[0].kind,'Mandatory')
 assert.equal(items[3].kind,'Preferred')
 assert.match(titleGuide(role.Title),/generate content/)
 assert.match(relevant(role,'C++'),/C\+\+/)
 assert.equal(relevant(role,'Java'),undefined)
 assert.equal(reviewed({}).length,0)
 const pythonText=JSON.stringify(items[0].lesson)
 for(const term of ['Data types','Loops','Conditional statements','arguments','OOP','map()','filter()'])assert(pythonText.includes(term))
 for(const {name,lesson} of [...items,...reviewed({'Mandatory skills':'React, JavaScript, Java, Machine Learning, Docker, Kubernetes, AWS, Recruiting, GenAI'})]){
  const set=questions(role,name,lesson)
  assert.deepEqual(set.map(x=>x.length),[10,10,10])
  assert.equal(new Set(set.flat().map(x=>x[0])).size,30)
  assert(set.flat().every(([q,a])=>q&&a&&!a.includes('undefined')))
 }
 console.log('Question Bank role, skill groups, 30 unique prompts and answers passed.')
}

{
 const {skillWeb}=await import('./app/skillWeb.js')
 const {questions}=await import('./app/bank.js')
 const {POST}=await import('./app/api/skill/route.js')
 const {optionalSearch}=await import('./app/searchClient.js')
 const term='Terraform'
 const detail='Terraform is a tool for defining infrastructure in text files and applying changes.'
 const mock=async address=>{
  const url=new URL(address)
  if(url.hostname==='developer.mozilla.org')return Response.json({documents:[{title:'Other',mdn_url:'/en-US/docs/test',summary:detail}]})
  assert.equal(url.hostname,'en.wikipedia.org')
  if(url.searchParams.has('titles'))return Response.json({query:{pages:[{title:'Terraform (software)',extract:detail+'\n== Planning ==\nThe plan describes the changes that would be made before any resources are updated.\n== References ==\n'+detail}]}})
  assert.equal(url.searchParams.get('gsrsearch'),term)
  return Response.json({query:{pages:[
   {title:term,pageid:1,extract:detail,pageprops:{disambiguation:''}},
   {title:'Terraforming',pageid:2,extract:detail},
   {title:'Terraform (software)',pageid:3,extract:detail}
  ]}})
 }
 const found=await skillWeb(term,mock)
 assert.equal(found.sources.length,1)
 assert.deepEqual(found.sources[0].topics.map(t=>t.title),['Planning'])
 const sets=questions({Title:'Cloud Engineer'},term,undefined,found.sources[0])
 assert.deepEqual(sets.map(r=>r.length),[10,10,10])
 for(const set of sets)assert(set.some(([q])=>q.includes('Planning')))
 assert.equal((await skillWeb(term,async()=>{throw Error('offline')})).unavailable,2)
 const mdn=await skillWeb('HTML',async url=>url.includes('mozilla.org')?Response.json({documents:[{title:'HTML',mdn_url:'/en-US/docs/Web/HTML',summary:'HTML describes the structure of documents displayed on web pages.'}]}):Response.error())
 assert.equal(mdn.sources[0].source,'MDN Web Docs')
 assert.equal((await POST(new Request('https://example.test/api/skill',{method:'POST'}))).status,403)
 for(const old of ['ollama','local']){
  assert.equal(await optionalSearch(old,'',{},()=>{throw Error('unexpected request')}),null)
  await assert.rejects(searchProvider({provider:old,key:'dummy-not-a-key',name:'Example',website:'example.com'}),/Invalid search settings/)
 }
 console.log('No-key web sources, matching, unavailable sources, retired providers and question counts passed.')
}
{
 const {reviewed}=await import('./app/bank.js')
 const {skillPrompts,universalPrompt}=await import('./app/skillPrompts.js')
 const role={Title:'Data Engineer',Experience:'5 years','Mandatory skills':'Python','Preferred skills':'Terraform','Full JD':'Work on private Python project. Other unrelated duties.'}
 const [py,custom]=reviewed(role)
 const prompts=skillPrompts(py)
 assert.equal(prompts.length,6)
 assert(prompts[2].prompt.includes('Data types'))
 assert(prompts[3].prompt.includes('filter()'))
 assert(prompts[5].prompt.includes('10 easy, 10 medium and 10 hard'))
 assert(prompts.every(p=>!p.prompt.includes('private Python')&&!p.prompt.includes(role.Title)&&!p.query.includes(role.Title)))
 assert.equal(prompts[0].label,'Complete guide')
 assert(universalPrompt().includes('[SKILL]')&&!universalPrompt().includes('[JOB TITLE]')&&!universalPrompt().includes('Python'))
 assert.deepEqual(prompts,skillPrompts(reviewed({Title:'Analyst','Preferred skills':'Python'})[0]))
 const other=skillPrompts(custom,{title:'Terraform',url:'https://example.org',topics:[{title:'Planning'}]})
 assert(other[0].prompt.includes('Planning')&&!other[0].prompt.includes('preferred')&&!other[0].prompt.includes('Python'))
 const {llmGuide}=await import('./app/llmGuide.js')
 const {questions}=await import('./app/bank.js')
 for(const label of ['LLM','LLMs','Large Language Model','Large Language Models (LLMs)']){
  const [item]=reviewed({'Mandatory skills':label})
  assert.equal(item.lesson,llmGuide)
  const guide=skillPrompts(item)[0].prompt
  for(const term of ['Prototype','Tokens','Inference','Fine-tuning','attention','tools'])assert(guide.includes(term))
  assert.equal(new Set(questions(role,label,llmGuide).flat().map(([q])=>q)).size,30)
 }
 console.log('Skill-only prompts, role independence, LLM aliases, prototype and interview coverage passed.')
}
{
 const {lessonFor}=await import('./app/lessons.js')
 const {universalPrompt}=await import('./app/skillPrompts.js')
 let count=0
 for(const name of ['Python','SQL','JavaScript','React','Java','GenAI','RAG','ML','AWS','Docker','Kubernetes','Excel','Recruiting','LLM']){
  const guide=lessonFor(name)
  const topics=guide.slice(3).flat()
  count+=topics.length
  for(const [title,body] of [...guide.slice(0,3).map((text,i)=>[i,text]),...topics]){
   assert(body.length>=120&&body.split(/[.!?] +/).length>=2,name+' '+title)
  }
 }
 assert.equal(count,148)
 assert(universalPrompt().includes('2–4 lines'))
 console.log('Detailed introductions, purposes, examples and all 148 topic descriptions passed.')
}
{
 const {skillPrompts,universalPrompt,followUps}=await import('./app/skillPrompts.js')
 const prompts=skillPrompts({name:'SQL'})
 for(const master of [prompts[0].prompt,universalPrompt()]){
  assert(master.includes('wait for my first instruction'))
  assert(master.includes('next pending subtopic'))
 }
 assert(prompts.slice(1).every(p=>!p.prompt.includes('staged lesson')))
 assert.deepEqual(followUps.map(([label])=>label),['First','Next','Continue'])
 assert(followUps[0][1].includes('Do not start detailed explanations yet.'))
 assert(followUps[1][1].includes('Do not skip any subtopics.'))
 assert(followUps[2][1].includes('completed and pending topic checklist.'))
 console.log('Master prompt staging, checklist and follow-up order passed.')
}
{
 const {studyFor}=await import('./app/study.js')
 const {lessonFor}=await import('./app/lessons.js')
 const seen=new Set()
 for(const key of ['Python','SQL','JS','React','Java','LLMs','GenAI','RAG','ML','AWS','Docker','K8s','Excel','Recruitment']){
  const lesson=lessonFor(key),study=studyFor(lesson)
  assert(study?.url.startsWith('https://'),key)
  assert(study.task&&study.hint&&study.solution&&study.fault)
  assert(study.flow.length>=3&&study.choices.length>=2)
  assert(!seen.has(study.url))
  seen.add(study.url)
  const terms=[...lesson.slice(3).flat(),...study.terms].map(t=>t[0])
  assert.equal(new Set(terms).size,terms.length,key)
 }
 assert.equal(studyFor(lessonFor('K8s')),studyFor(lessonFor('Kubernetes')))
 console.log('Research maps, source links, glossaries and practice data passed for 14 subjects.')
}
{
 const {generate,POST}=await import('./app/api/guide/route.js')
 const {browserGuide,validateGuide,rememberGuide,cachedGuide,clearGuide}=await import('./app/guideBuilder.js')
 const {questions}=await import('./app/bank.js')
 const skill='Ceramics'
 const entry={
  subject:skill,definition:'Ceramics includes objects made from clay that are hardened by firing.',
  purpose:'A potter uses clay to shape a vessel that retains its form after firing.',
  example:'A simple cup begins as soft clay and becomes a rigid object.',
  scope:'Start by learning the properties of clay and how to shape it.',
  flow:['Prepare clay','Shape','Dry','Fire'],explanation:'Water leaves during drying before the piece is fired.',
  choices:[['Pinching','Shape a small pot by hand.'],['Coiling','Stack lengths of clay to build height.']],
  terms:[['Kiln','An insulated chamber used for firing.'],['Clay','A material that can be shaped when wet.']],
  task:'Compare two sketches for a small cup and identify likely failure points.',
  hint:'Consider the handle.',solution:'Check the attachment point and allow for even wall thickness.',
  fault:'A handle cracks. Examine how it was attached and how fast the joint dried.'
 }
 for(const [i,field] of ['basics','important','advanced'].entries()){
  entry[field]=['Clay','Form','Drying','Trimming','Joining','Glaze','Firing','Shrinkage','Porosity'].slice(3*i,3*i+3).map(t=>[t,t+' is a test heading for the ceramics guide. This fixture validates the topic layout and response structure.'])
 }
 const key='dummy-secret-for-mock-only'
 for(const provider of ['openai','gemini']){
  const result=await generate({provider,key,skill,company:'Private Company',jd:'Private details'},async(url,opts)=>{
   assert(!opts.body.includes('Private')&&!opts.body.includes(key))
   assert(opts.body.includes('Ceramics')&&opts.body.includes('Build a complete subject map'))
   const part={text:JSON.stringify(entry),annotations:[{type:'url_citation',url:'https://example.org/ceramics'},{url:'javascript:danger'}]}
   return Response.json(provider==='gemini'?{steps:[{type:'model_output',content:[part]}]}:{output:[{type:'message',content:[part]}]})
  })
  const payload=await result.json()
  assert.equal(result.status,200)
  assert.equal(payload.refs.length,1)
  assert.equal(payload.data.subject,skill)
 }
 assert.equal((await generate({provider:'openai',skill,key},async()=>Response.json({output:[]}))).status,422)
 assert.equal((await POST(new Request('https://example.org/api/guide',{method:'POST'}))).status,403)
 assert.throws(()=>validateGuide(entry,'Different subject'))
 assert.throws(()=>validateGuide({...entry,advanced:entry.basics},skill))
 let destroyed=false
 const model={async create(){return {prompt:async(p,opts)=>{assert(p.includes(skill)&&opts.responseConstraint);return JSON.stringify(entry)},destroy(){destroyed=true}}}}
 const data=await browserGuide(model,skill,null,new AbortController().signal,()=>{})
 assert(destroyed)
 const memory=new Map()
 globalThis.sessionStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
 const guide=rememberGuide(skill,{data,refs:[],engine:'Browser AI',key})
 assert(![...memory.values()][0].includes(key))
 assert.deepEqual(cachedGuide(skill),guide)
 const rows=questions({Title:'Artist'},skill,guide.lesson)
 assert.deepEqual(rows.map(x=>x.length),[10,10,10])
 assert(rows.flat().some(([q])=>q.includes('Glaze')))
 clearGuide(skill)
 assert.equal(cachedGuide(skill),null)
 delete globalThis.sessionStorage
 console.log('Dynamic guide pipeline, no-key browser model, provider mocks, privacy, validation, caching and Q&A passed.')
}
