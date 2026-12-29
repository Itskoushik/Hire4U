'use client'
import {companyType} from './manual-targets'
import LeaderImport from './LeaderImport'
import JDImport from './JDImport'
import Welcome from './Welcome'
import Intro from './Intro'
import Features from './Features'
import {LayoutGrid as FeaturesIcon} from 'lucide-react'
import Sourcing from './Sourcing'
import QuestionBank from './QuestionBank'
import SidebarResize from './SidebarResize'
import WorkModeSelect from './WorkModeSelect'
import SkillReview from './SkillReview'
import {catalogueLinks} from './catalogues'
import {roleTagEntries,departmentTag,experienceInfo} from './requirements'
import SourceFinder from './SourceFinder'
import {companySite} from './customerSites'
import Registry from './Registry'
import FinanceSummary from './FinanceSummary'
import {filingRows,financeFields} from './accounts'
import {LoaderCircle} from 'lucide-react'
import Brand from "./Brand"
import {sourceList} from './references'
import EvidenceGuide from './EvidenceGuide'
import SearchSettings,{modes} from './SearchSettings'
import {optionalSearch} from './searchClient'
import {orgKey} from './grouping'
import {Settings2} from 'lucide-react'
import Locations,{ChangeLocations,RoleLocations} from './Locations'
import {ResearchTable,Targets,SectionSources} from './ResearchTable'
import {useState as S,useEffect,useRef} from 'react'
import {Building2,BriefcaseBusiness,ScanSearch,BookOpen,ArrowRight,ArrowLeft,Search,SlidersHorizontal,ChevronDown,ChevronRight,Plus,Clock3,PanelLeft,LockKeyhole,CircleHelp,FileSpreadsheet,Presentation,ExternalLink,X,Layers3,Menu,Library,FileText,Globe,Ellipsis,ArrowUpRight,Check,Link2,Trash2,SquarePen,FolderOpen,History,UsersRound,ShieldCheck} from 'lucide-react'
import {hints} from './concepts.js'
import {parseNotes,schema,background,fields,today,companyKey,extract,skillList,similar} from './model'
import {excel,ppt,tables} from './files'
import {pending,compact,coverage,chooseDrafts,included,draftKey} from './profile'
import {eligible,cityQuery,defaults,cleanReport,cleanEntries,canonical} from './clean'
import {checkNetwork,shortLine,currentEmployer} from './targets'
import ResearchProgress from './ResearchProgress'
import Report from './Report'
import {evidenceURL,website,linkFor,host} from './website'
import City from './city'
function ExperienceNote({draft}){
const info=experienceInfo(draft['Full JD']||'')
if(!info.lines.length)return null
return <details className="experienceNote" open={!info.value||undefined}><summary>{info.value?'Experience in the JD · '+info.value:'Check experience requirements'}</summary>
{!info.value&&<p>No single overall requirement could be confirmed. Check the wording before filling in years of experience.</p>}
{info.lines.map(line=><p key={line}>{line}</p>)}</details>
}
function Logo({c}){
return <span className="logo">{c.name[0].toUpperCase()}</span>}
const url=s=>{try{return /^https?:$/.test(new URL(s).protocol)}catch{return false}}
const facts=(c,k)=>[...new Set(c.facts.map(f=>f[k]).filter(Boolean))].join(' · ')
const active=c=>{const roles=Array.isArray(c.roles)?c.roles:Object.values(c.roles||{}).filter(v=>v?.id);return roles.filter(r=>!roles.some(v=>v.parent===r.id))}
const tags=(r,sidebar=false)=>roleTagEntries(r).map(({label,value})=>{
 let text=label==='Department'?departmentTag(value):value
 if(sidebar&&label==='Exp')text=text.replace(/\s*(?:years?|yrs?)$/i,'y').replace(/(\d)\s*[-–]\s*(\d)/,'$1–$2')
 if(sidebar&&label==='Department'&&text.length<=3)text=text.toUpperCase()
 const short=sidebar&&({'Department':'Dept','Work mode':'Mode'}[label])
 return <span className="roleMeta" key={value} title={label+' · '+value}>
 <span className={short?'fullLabel':undefined}>{label}</span>
 {short&&<span className="shortLabel">{short}</span>}
 <small title={value} aria-label={value}>{text}</small></span>
})
const fmt=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const nav=['Company research','Role analysis','Profile sourcing']

export default function Page(){return <><Intro/><Welcome>{(viewer,account)=><Workspace viewer={viewer} account={account}/>}</Welcome></>}
function Workspace({viewer,account}){
const providerKey=useRef(''),[provider,setProvider]=S('none'),[queued,queue]=S(null)
function configure(mode,value){providerKey.current=value;setProvider(mode);show()}
let [list,L]=S([]),[id,I]=S(''),[page,P]=S('home'),[modal,M]=S(''),[query,Q]=S(''),[filter,F]=S('All companies'),[name,N]=S(''),[group,G]=S('Overview'),[entry,E]=S({}),[draft,D]=S({}),[rid,R]=S(''),[error,err]=S(''),[busy,B]=S(false),[results,A]=S([]),[term,T]=S(''),[side,U]=S(false),[loaded,ready]=S(false),[dup,V]=S(null)
let c=list.find(x=>x.id===id)||list[0],r=c?.roles.find(x=>x.id===rid),task=page==='sourcing'?2:['home','company'].includes(page)?0:1
let [removing,setRemoving]=S(null),[deleted,notifyDeleted]=S(false)
let [editing,editDraft]=S(null)
let [withLinks,setLinks]=S(false)
function choose(items,checked){
setReports(prev=>({...prev,[c.id]:chooseDrafts({...report,findings:visibleDrafts},items,checked)}))
L(prev=>prev.map(x=>x.id===c.id?{...x,report:chooseDrafts(x.report,items,checked)}:x))
}
let [filterCities,setCities]=S(null)
let knownCompany=list.find(x=>companyKey(x.name)===companyKey(name))
let selectedCities=filterCities?.company===companyKey(name)?filterCities.value:knownCompany?.cities||defaults
let [omissions,omit]=S({})
let [progress,scanState]=S(null)
const [extracting,setExtracting]=S(false)
let [refsText,setRefsText]=S('')
let [site,setSite]=S(''),[reports,setReports]=S({}),[scanning,setScanning]=S(''),[newLink,setNewLink]=S('')
let top=useRef(null),notes=useRef(null)
function show(m=''){err('');if(m!=='remove')setRemoving(null);M(m)}
useEffect(()=>{if(!deleted)return;let t=setTimeout(()=>notifyDeleted(false),5000);return ()=>clearTimeout(t)},[deleted])
useEffect(()=>{if(!removing)return;function escape(e){if(!busy&&e.key==='Escape')show()}window.addEventListener('keydown',escape);return ()=>window.removeEventListener('keydown',escape)},[removing,busy])
function erase(){run(async()=>{
let {name,id,rev,token}=removing
let res=await fetch('/api',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,id,rev,token,confirm:'remove-company'})})
let result=await res.json().catch(()=>null)
if(!res.ok||!result?.removed)throw Error(result?.error||'Could not confirm removal. Refresh the list to check.')
L(old=>old.filter(x=>x.id!==id))
omit(old=>{let next={...old};delete next[id];return next})
setReports(old=>{let copy={...old};delete copy[id];return copy})
E({});D({});editDraft(null);V(null);A([]);T('');setNewLink('');N('');setSite('');Q('');F('All companies');G('Overview')
go('home',null);notifyDeleted(true)
})}
function go(p,x=c,y){show();P(p);I(x?.id||'');R(y?.id||'');U(false);window.scrollTo(0,0)}
async function run(fn){if(busy)return;B(true);err('');try{await fn()}catch(e){err(e.message||'Could not complete the request. Try again.')}finally{B(false)}}
async function api(path='',data){let res=await fetch('/api'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});let j=await res.json();if(!res.ok)throw Error(j.error||'Could not save. Check your entries.');return j}
useEffect(()=>{run(async()=>{L(await api());ready(true)})},[])
async function save(x,p,y){let saved=await api('',{...x,date:today()});L(old=>[saved,...old.filter(a=>a.id!==saved.id)]);if(p)go(p,saved,y);return saved}
function newRole(x,old){D(old?{...old,parent:old.id}:{Title:'','Full JD':''});go(old?'review':'input',x)}
function openFact(k,item,sourceDraft=null){editDraft(sourceDraft);G(k);E(item||{Checked:today(),Source:''});show('fact')}
function lookup(type){A([]);T(type==='jobs'?c.name.toLowerCase().replace(/\W/g,''):c.name);show(type)}
function selectSource(x){
if(modal==='jobs'){
openFact('Openings',{...x,Checked:today()})
}else run(async()=>{
let rows=await api('?article='+encodeURIComponent(x.fullurl))
let f=background(x.fullurl,rows)
if(group==='Overview')f['Formation context']=x.extract
openFact(group,f)
})
}
function proceed(allow=false){
if(page==='review'&&skillList(draft['Mandatory skills']).some(k=>skillList(draft['Preferred skills']).some(v=>v.toLowerCase()===k.toLowerCase())))return err('A skill cannot be both mandatory and preferred. Review the two lists.')
if(!draft.Title.trim()||!draft['Full JD'].trim())return err('Enter both a role name and the full job description.')
let same=active(c).find(v=>v.id!==draft.parent&&similar(v.Title,draft.Title))
if(same&&!allow){V(same);return show('duplicate')}
if(page==='input')return run(async()=>{
show()
setExtracting(true)
try{
// Yield for the loading view and avoid a flash on very short JDs.
const started=performance.now()
await new Promise(resolve=>setTimeout(resolve,32))
let parsed=extract(draft['Full JD'],draft.Title)
await new Promise(resolve=>setTimeout(resolve,Math.max(0,550-(performance.now()-started))))
let base=c.roles.find(v=>v.id===draft.parent)
D({...draft,...Object.fromEntries(fields.map(k=>[k,base&&base['Full JD']===draft['Full JD']&&base.Title===draft.Title&&draft[k]?.trim()?draft[k]:parsed[k]||'']))})
go('review')
}finally{setExtracting(false)}
})
show('lock')
}
function lock(){run(async()=>{
let next={...draft,id:crypto.randomUUID(),locked:today(),version:String(Number(draft.version||0)+1)}
await save({...c,roles:[...c.roles,next]},'deliver',next)
})}
function verify(){run(async()=>{
let f={...entry,id:entry.id||crypto.randomUUID()};delete f.Excluded;if(f.Title&&entry.id&&entry.Location!==c.facts.find(x=>x.id===entry.id)?.Location)delete f.ListedLocations;if(!entry.id)for(let k of Object.values(schema).flat())if(!schema[group].includes(k))delete f[k]
if(!url(f.Source)||!f.Checked||f.Checked>today()||!schema[group].some(k=>f[k]?.trim()))throw Error('Enter evidence, an HTTP(S) source and a valid check date.')
if(group==='Market'&&f.CustomerSite){
if(!f.Customers?.trim()||/[,;|\n]/.test(f.Customers))throw Error('Use a separate entry for each customer website.')
f.CustomerSite=companySite(f.CustomerSite,linkFor(c)||f.Source)
if(!f.CustomerSite)throw Error('Enter the customer’s public company website.')
}
if(group==='Leadership')for(let prefix of ['Previous','Earlier']){
let source=f[prefix+' sector source']
if(source&&!url(source))throw Error('Enter a valid employer sector source link.')
}
if(group==='Openings'&&(!f.Title?.trim()||!url(f['JD link'])||!f.Status))throw Error('Add the title, JD link and opening status.')
if(group==='Openings'&&!eligible(f,c.cities))throw Error('Select a job in one of the company’s hiring locations.')
if(group==='Openings'&&f.Status==='Open'&&f.Checked!==today())throw Error('Verify the listing today and update its check date, or keep it under review.')
if(group==='Openings'&&c.facts.some(v=>v.id!==f.id&&canonical(v['JD link'])===canonical(f['JD link'])&&v.Title===f.Title))throw Error('This JD is already saved. Edit the existing opening.')
let remove=editing?x=>draftKey(x)!==draftKey(editing):()=>true
let updated=c.report&&editing?{...c.report,findings:c.report.findings.filter(remove)}:c.report
await save({...c,report:updated,facts:[...c.facts.filter(v=>v.id!==f.id),f]},'company')
if(editing)setReports(prev=>({...prev,[c.id]:{...report,findings:report.findings.filter(remove)}}))
})}
function input(obj,set,k,ro=false){
let props={value:obj[k]||'',readOnly:ro,onChange:e=>set({...obj,[k]:e.target.value}),placeholder:ro?'Not stated':k==='Full JD'?'Paste the complete job description here…':k==='Title'?'e.g. Senior Software Engineer':k==='Location'?'Bengaluru, Pune (comma-separated)':k==='Experience'?'e.g. 3–5 years or 5+ years':/link|Source/.test(k)?'https://…':'',maxLength:k==='Title'?150:60000}
if(k==='Location'&&modal!=='fact'&&!ro)return <RoleLocations key={k} cities={c?.cities||[]} value={props.value} onChange={v=>set({...obj,[k]:v})}/>
if(k==='Preferred skills'&&modal!=='fact')return <div key={k}><label>Preferred skills<textarea {...props} rows={3}/></label>{hints(obj).length>0&&<details><summary>Preferred evidence · examples only</summary><small>These examples support the core skill. They carry no separate penalty.</small>{hints(obj).map(([n,words])=><p key={n}><strong>{n}</strong> · {words.join(', ')}</p>)}</details>}</div>
if(k==='Qualifications'&&modal!=='fact'&&!ro)return <div key={k}><label>Qualifications<textarea {...props} rows={2}/></label><button type="button" onClick={()=>set({...obj,[k]:'Not mentioned'})}>Not mentioned</button></div>
return <label key={k}>{k==='Title'&&modal!=='fact'?'Role name':k==='Experience'?'Experience (years)':k}{k==='Work mode'?<WorkModeSelect {...props}/>:k==='Status'?<select {...props}><option value="">Choose status</option><option>Needs review</option><option>Open</option><option>Closed</option></select>:k==='Checked'?<input type="date" max={today()} {...props}/>:['Title','Source','JD link','Department','Seniority','Experience','Location'].includes(k)?<input {...props}/>:<textarea rows={k==='Full JD'?10:2} {...props}/>}</label>
}
const roleForm=(v,ro=false)=><>{input(v,D,'Title',ro)}{input(v,D,'Full JD',ro)}<div className="two roleFields">{fields.map(k=>input(v,D,k,ro))}</div></>
const tools=()=>{let x={...c,workspace:list,omissions:omissions[c.id],report:report||undefined},disabled=busy||!(c.facts.length||visibleDrafts.some(included))
return <div className="row">
<select aria-label="Excel format" value={withLinks?'sources':'details'} onChange={e=>setLinks(e.target.value==='sources')}>
<option value="details">Excel without links</option><option value="sources">Excel with sources</option></select>
<button disabled={disabled} onClick={()=>run(()=>excel(x,null,false,withLinks))}><FileSpreadsheet/>Excel</button>
<button disabled={disabled} onClick={()=>run(()=>ppt(x))}><Presentation/>PowerPoint</button></div>}
let shown=list.filter(x=>(x.name+' '+linkFor(x)+' '+facts(x,'Sector')).toLowerCase().includes(query.toLowerCase())&&(filter==='All companies'||(filter==='With evidence'?x.facts.length:filter==='With roles'?x.roles.length:!x.facts.length)))
let chosen=c?.facts.filter(f=>(schema[group]||[]).some(k=>f[k]))
let heading=page==='features'?'Features':nav[task]
let alert=error&&<div className="alert">{error} {!loaded&&<button onClick={()=>location.reload()}>Retry</button>}</div>
let crumbs=page==='features'||page==='sourcing'||page==='home'||page==='roles'?null:<><ChevronRight/>{c?.name}{r&&<> <ChevronRight/>{r.Title}</>}</>
let back=(p,label)=><button className="link" onClick={()=>go(p,c,p==='role'?r:null)}><ArrowLeft/>{label}</button>
async function research(x,mode,refPages=[]){
setScanning(x.id)
try{
let update=(id,status)=>scanState(p=>p&&({...p,[id]:status}))
update('started',true)
async function check(id,path){
try{
let response=await api(path)
let ok=id==='site'?response.pages.some(p=>!p.error)||response.channels?.some(x=>x.ok&&/^(greenhouse|lever|ashby):/.test(x.name)):id==='news'?response.channels.some(x=>x.ok):true
if(id!=='wiki')update(id,ok?'Checked':'Unavailable')
return response
}catch(e){update(id,'Unavailable');throw e}}
let [web,refs,extra,response]=await Promise.allSettled([check('site','?website='+encodeURIComponent(linkFor(x))+refPages.map(u=>'&ref='+encodeURIComponent(u)).join('')+cityQuery(x.cities)+'&name='+encodeURIComponent(x.name)),check('wiki','?q='+encodeURIComponent(x.name)),check('news','?online='+encodeURIComponent(linkFor(x))+cityQuery(x.cities)+'&name='+encodeURIComponent(x.name)),optionalSearch(mode,providerKey.current,{...x,references:refPages}).finally(()=>{if(mode!=='none')update('provider','Done')})])
let supplement=response.value||(mode==='none'?null:{channels:[{name:modes[mode]+' · request failed',ok:false}]})
if(supplement&&!supplement.channels.some(ch=>ch.ok))update('provider','Unavailable')
let result=web.value||{pages:[{url:linkFor(x),error:'Website scan unavailable'}],findings:[],links:[],boards:[]}
let online=(refs.value||[]).filter(x=>x.fullurl&&x.title).map(({title,extract,fullurl})=>({title,extract:extract||'',fullurl}))
result.match=!!result.match
result.channels=[...(supplement?.channels||[]),...(result.channels||[]),{name:'Wikipedia',ok:refs.status==='fulfilled'},...(extra.value?.channels||[{name:'Internet search',ok:false}])]
result.findings.push(...filingRows(linkFor(x)),...(extra.value?.findings||[]),...(supplement?.findings||[]))
if(online.length){
let ref=online.find(v=>v.title.toLowerCase().split(' (')[0]===x.name.toLowerCase())
if(ref){
let rows=await api('?article='+encodeURIComponent(ref.fullurl)).catch(()=>[])
let values=background(ref.fullurl,rows)
if(ref.extract&&/founded|formed|established/i.test(ref.extract))values['Formation context']=ref.extract
for(let keys of Object.values(schema)){
let items=keys.filter(k=>values[k])
if(items.length)result.findings.push({Source:ref.fullurl,...Object.fromEntries(items.map(k=>[k,values[k]]))})
}
}}
update('wiki',refs.status==='fulfilled'?'Checked':'Unavailable')
online.push(...(extra.value?.online||[]),...(supplement?.online||[]))
let next={...result,referencePages:refPages,online,googleSuggestions:supplement?.googleSuggestions,website:linkFor(x),date:today()}
for(let person of next.findings.filter(f=>f.Name&&!f['Current employer'])){
let employer=currentEmployer(person,x)
if(employer)person['Current employer']=employer
}
next=cleanReport(next,x.facts,x.cities)
update('merge','Done')
if(x.report?.findings?.length&&next.website===x.report.website&&!next.pages.some(p=>!p.error)){
next.findings.push(...x.report.findings.map(f=>({...f,Checked:f.Checked||x.report.date})))
next.channels.push({name:'Retained earlier drafts after failed scan',ok:false})
}
let network=await checkNetwork({...x,report:next},[...x.facts,...next.findings.filter(included)],list,async(name,url)=>{
let result=await api('?people='+encodeURIComponent(url)+'&name='+encodeURIComponent(name))
return result.records
})
next.network=network.length?network:next.channels.some(x=>x.name.startsWith("Retained earlier"))?x.report?.network||[]:[]
for(let entry of supplement?.network||[]){
let prior=next.network.find(v=>orgKey(v.name)===orgKey(entry.name))
if(prior)prior.records=cleanEntries([...prior.records,...entry.records],[],x.cities)
else next.network.push(entry)
}
update('people',next.network.length?next.network.length+' checked':'No extra records')

await storeDrafts(x,next)
update('save','Done')
}finally{setScanning('')}
}
async function appendAccounts(rows){
const prev=report||{pages:[],findings:[],online:[],links:[],boards:[],website:linkFor(c),match:false,date:today()}
await storeDrafts(c,{...prev,findings:[...prev.findings,...rows.map(row=>({...row,Checked:row.Checked||today()}))]})
}
async function storeDrafts(x,next){
next=cleanReport(next,x.facts,x.cities)
setReports(old=>({...old,[x.id]:next}))
let report=compact(x,next)
if(!report)throw Error('Scan shown for this session only. The saved company is near its storage limit.')
let saved=await api('',{...x,report,date:today()})
L(old=>[saved,...old.filter(v=>v.id!==saved.id)])
if(report.omitted)err('Some large drafts are available only until refresh. Confirm the ones you need now.')
}
function confirmResearchItems(items){run(async()=>{
let additions=items.filter(included).map(x=>{
if(x.Title&&(!url(x['JD link'])||!eligible(x,c.cities)))throw Error('Review the job location and JD link before confirming.')
return {...x,...(x.Title?{Status:'Needs review'}:{}),Checked:x.Checked||report.date,id:crypto.randomUUID()}
})
let facts=[...c.facts,...additions]
let remaining={...report,findings:pending({...c,facts},report)}
let stored=compact({...c,facts},remaining)
if(!stored||stored.omitted&&stored.omitted>(c.report?.omitted||0))throw Error('These drafts exceed the storage limit. Confirm a smaller selection.')
await save({...c,report:stored,facts},'company')
setReports(prev=>({...prev,[c.id]:remaining}))
})}
let fileInput=useRef(null),pasted=useRef(null)
function importPage(){run(async()=>{
let file=fileInput.current?.files[0],text=pasted.current?.value?.trim()
if(text&&file)throw Error('Choose a file or paste text, one source at a time.')
if(!text&&(!file||!/[.]html?$/i.test(file.name)||file.size>3000000))throw Error('Paste page text or choose an HTML file up to 3 MB.')
let source=evidenceURL(newLink)
let own=host(source)===host(linkFor(c))||host(source).endsWith('.'+host(linkFor(c)))
let {readPage,readText}=await import('./research')
let extracted=text?readText(text,source,c.cities):readPage(await file.text(),source,c.cities)
extracted.findings=cleanEntries(extracted.findings,[],c.cities)
extracted.findings=extracted.findings.map(f=>{
if(!own)delete f['Official technology']
if(f.Name&&own&&!f['Current employer'])f['Current employer']=currentEmployer(f,c)
return {...f,Origin:own?'Imported company page':'Imported external source'}
}).filter(f=>Object.values(schema).flat().some(k=>f[k]))
if(!extracted.findings.length)throw Error('No supported fields detected. Use Add evidence to record the facts manually.')
let prev=report||{pages:[],findings:[],online:[],boards:[],links:[],website:linkFor(c),match:false}
let pages=[...prev.pages.filter(p=>p.url!==source),{url:source,title:extracted.title,count:extracted.findings.length,local:true}]
let findings=[...prev.findings.filter(f=>!extracted.findings.some(x=>x.Source===f.Source&&Object.values(schema).flat().every(k=>x[k]===f[k]))).map(f=>({...f,Checked:f.Checked||prev.date})),...extracted.findings]
await storeDrafts(c,{...prev,pages,findings,boards:[...new Set([...prev.boards,...extracted.boards])],date:today(),match:prev.match||extracted.title.toLowerCase().includes(c.name.toLowerCase())})
show()
})}
function start(){
if(!selectedCities.length)return err("Select at least one city.")
let key=companyKey(name)
if(!key||!/[\p{L}\p{N}]/u.test(key))return err('Enter a company name.')
let existing=list.find(x=>companyKey(x.name)===key)
let target
try{target=website(site)}catch(e){return err(e.message)}
if(!existing)existing=list.find(x=>linkFor(x)&&host(linkFor(x))===host(target)&&(companyKey(x.name).replace(/[^a-z0-9]/g,'')===key.replace(/[^a-z0-9]/g,'')))
G('Overview')
if(existing&&linkFor(existing)&&host(linkFor(existing))!==host(target)){
setNewLink(target);I(existing.id);show('replace');return
}
launch(existing||{name:name.trim(),id:key,domain:'',roles:[],facts:[]},target,selectedCities)
}
function launch(x,target,cities=x.cities||defaults,mode){
if(!mode&&provider!=='none'){queue([x,target,cities]);show('searchChoice');return}
mode=mode||'none'
queue(null)
run(async()=>{
let clean=website(target)
let refPages=page==='home'?(refsText.trim()?sourceList(refsText,clean):x.website===clean?x.report?.referencePages||[]:[]):x.report?.referencePages||[]
if(clean!==x.website&&page!=='home')refPages=[]
show();U(false)
scanState({name:x.name,url:clean,providerName:mode==='none'?'':modes[mode]})
let started=Date.now()
try{
let record=x.website===clean?{...x,cities}:await save({...x,cities,website:clean,report:undefined})
await research(record,mode,refPages)
await new Promise(done=>setTimeout(done,Math.max(180,1000-(Date.now()-started))))
G(page==='company'&&['Leadership','Market','Financials'].includes(group)?group:'Overview');go('company',record);N('');setSite('');setRefsText('');setCities(null)
}finally{scanState(null)}
})
}
function openTarget(t){
if(t.linked){G('Leadership');go('company',t.linked);return}
N(t.employer);setSite(t.website||'');setCities(null);G('Overview');go('home',null)
}
function togglePerson(key){
omit(old=>{let set=new Set(old[c.id]);if(set.has(key))set.delete(key);else set.add(key);return {...old,[c.id]:[...set]}})
}
if(extracting)return <main className="scanScreen"><section className="scanBox jdProgress" role="status" aria-live="polite">
<Brand/><div className="scanIcon"><LoaderCircle className="rotate" aria-hidden="true"/></div>
<h1>Extracting data from JD…</h1>
<p><strong>{draft.Title}</strong> at {c.name}</p>
<p className="scanHint">Checking department, experience, skills and responsibilities before review.</p>
</section></main>
if(progress)return <ResearchProgress scan={progress}/>
let report=c&&reports[c.id]?.website===linkFor(c)?reports[c.id]:c?.report?.website===linkFor(c)?c?.report:null
let visibleDrafts=report?pending(c,report):[]
let details=c?[...c.facts,...visibleDrafts]:[]
let catalog=group==='Market'&&c?catalogueLinks(linkFor(c),report):[]
let model=details.find(x=>x['Business model'])?.['Business model']

let careerLink=report?.links.find(x=>/careers?|current.opportunities|jobs|openings|join-us/i.test(x.url))
return <div className={side?'app expanded':'app'}>
{side&&<div className="shade" onClick={()=>U(false)}/>}
<aside inert={!!removing}><SidebarResize/><Brand/>
<div className="cap">Workspace</div>
<button type="button" className={page==='features'?'nav on':'nav'} onClick={()=>go('features')}><FeaturesIcon/>Features</button>
{[Building2,BriefcaseBusiness,ScanSearch].map((Icon,i)=><button key={i} className={page!=='features'&&task===i?'nav on':'nav'} onClick={()=>go(['home','roles','sourcing'][i])}><Icon/>{nav[i]}</button>)}
<hr/><div className="cap">{task?'Companies & roles':'Recent companies'}</div>
<div className="scroll">{(task?list:list.slice(0,6)).map(x=><div key={x.id}><button className="nav recent" onClick={()=>{G('Overview');go(task?'roles':'company',x)}}><Logo c={x}/><span>{x.name}</span>{!!task&&<small>{active(x).length}</small>}</button>
{!!task&&active(x).map(v=><button className={'mini '+(rid===v.id?'on':'')} key={v.id} onClick={()=>go('role',x,v)}>{v.Title}<div>{tags(v,true)}</div></button>)}</div>)}</div>
<button className="nav" disabled={busy} onClick={()=>{U(false);show('settings')}}><Settings2/>Settings<small>{modes[provider]}</small></button>
<button className="nav" onClick={()=>show('help')}><CircleHelp/>Help & guide</button>
<button type="button" className="account" onClick={account} title={viewer.email}><b>{viewer.email[0].toUpperCase()}</b><div style={{overflow:"hidden",textOverflow:"ellipsis"}}>{viewer.email.split("@")[0]}<div>Manage account</div></div><LockKeyhole/></button></aside>
<main inert={!!removing}><header><button className="flat" aria-label="Toggle navigation" onClick={()=>U(!side)}><PanelLeft/></button><i/> Workspace <ChevronRight/><strong>{heading}</strong>{crumbs}<span/><button className="flat" onClick={()=>show('guide')}><BookOpen/> Quick guide</button></header>
<section ref={top}>{!modal&&page!=='review'&&page!=='input'&&alert}
{!loaded&&!error&&<p>Loading workspace…</p>}
{page==='features'&&<Features/>}
{page==='sourcing'&&<Sourcing/>}
{loaded&&page==='home'&&<>
<div className="title"><div><h1>Company research</h1><p>Research companies, compare evidence and export reports.</p></div></div>
{provider!=='none'&&<button className="link" onClick={()=>show('settings')}><Settings2/>{modes[provider]} available · Ask before each search</button>}
<div className="hero"><City/><div className="front"><h2>Research a company</h2><p>Check company pages, public records and news. Choose hiring cities for this company.</p>
<form className="researchForm" onSubmit={e=>{e.preventDefault();start()}}>
<label>Company name<div><Building2/><input required placeholder="Enter a company" value={name} maxLength={120} onChange={e=>{N(e.target.value);if(!knownCompany&&!list.some(x=>companyKey(x.name)===companyKey(e.target.value))&&filterCities?.company===companyKey(name))setCities({...filterCities,company:companyKey(e.target.value)})}}/></div></label>
<label>Company website<div><Globe/><input required inputMode="url" autoCapitalize="none" placeholder="company.com" value={site} maxLength={500} onChange={e=>setSite(e.target.value)}/></div></label>
<Locations key={knownCompany?.id||'new'} value={selectedCities} onChange={value=>setCities({value,company:companyKey(name)})}/>
<button disabled={busy||!selectedCities.length} className="primary">{scanning?'Researching…':'Start deep research'} <ArrowRight/></button></form>
<details className="refPages"><summary>Priority research pages · Optional</summary><p>Start with up to four official team, employee bio, services or customer pages. Enter one URL per line on this company’s domain.</p><textarea rows={3} aria-label="Priority research pages" placeholder="https://company.com/leadership/" value={refsText} onChange={e=>setRefsText(e.target.value)}/></details></div></div>
{deleted&&<p className="removed" role="status"><Check/> Company and related records deleted.</p>}<div className="title shelf"><h2>My companies <small>{list.length}</small></h2><div className="row"><div className="find"><Search/><input placeholder="Search companies" value={query} onChange={e=>Q(e.target.value)}/></div><div className="filter"><SlidersHorizontal/>{filter==='All companies'?'Filter':filter}<select aria-label="Filter companies" value={filter} onChange={e=>F(e.target.value)}>{['All companies','With evidence','With roles','No evidence'].map(a=><option key={a}>{a}</option>)}</select></div></div></div>
<div className="panel companyList"><table><thead><tr>{['Company','Industry','Research status','Last updated',''].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>
{shown.map(x=><tr key={x.id} onClick={()=>{G('Overview');go('company',x)}}><td><button className="flat"><Logo c={x}/><div>{x.name}<p>{linkFor(x)?host(linkFor(x)):x.facts.length+' sources'}</p></div></button></td><td>{facts(x,'Sector')||x.report?.findings.find(f=>f.Sector)?.Sector||'—'}</td><td><small className={'status '+(x.facts.length?'started':'')}><b/>{pending(x).length?'Review drafts':x.facts.length?'In progress':'New'}</small></td><td>{fmt(x.date)}</td><td className="rowActions"><button disabled={busy} aria-label={'Remove '+x.name} title="Remove company" className="removeAction" onClick={e=>{e.stopPropagation();notifyDeleted(false);setRemoving(x);show('remove')}}><Trash2/></button><ChevronRight/></td></tr>)}
</tbody></table>{!shown.length&&<p className="pad">{list.length?'No companies match. Change your search or filter.':'No companies yet. Enter a name and website above to start research.'}</p>}</div>
</>}
{page==='company'&&<>{back('home','My companies')}<div className="title"><div><h1><Logo c={c}/>{c.name}</h1><p className="companyLine">{shortLine(details.filter(included))}</p></div>{tools()}</div>
<div className="title siteLink">{linkFor(c)&&<a href={linkFor(c)} target="_blank" rel="noreferrer">{linkFor(c)} ↗</a>}<div className="row"><button disabled={busy} onClick={()=>{setNewLink(linkFor(c));show('replace')}}>{linkFor(c)?'Edit website':'Add website'}</button>{linkFor(c)&&<button disabled={busy} onClick={()=>{setNewLink(linkFor(c));show('importPage')}}>Import page</button>}{linkFor(c)&&<button disabled={busy} onClick={()=>launch(c,linkFor(c))}><ScanSearch/>Research again</button>}</div></div>
<div className="title"><div className="row">{group==='Overview'&&<label className="bizChoice">Company type <select disabled={busy} value={c.businessType||''} onChange={e=>{const businessType=e.target.value;run(()=>save({...c,businessType}))}}><option value="">Auto · {companyType({...c,businessType:''},details.filter(included))}</option>{['Service-based','Product-based','Hybrid'].map(t=><option key={t}>{t}</option>)}</select></label>}<span>{c.facts.length} saved · {visibleDrafts.filter(included).length} of {visibleDrafts.length} drafts selected for export</span></div><button className="primary" disabled={!c.facts.length} onClick={()=>newRole(c)}><Plus/>Add role</button></div>
<div className="tabs">{Object.keys(schema).map(k=><button key={k} className={k===group?'on':''} onClick={()=>G(k)}>{k==='Leadership'?'Leadership & employees':k}{report&&' · '+(k==='Leadership'?new Set(details.filter(f=>f.Name).map(f=>f.Name.trim().toLowerCase())).size:k==='Financials'?financeFields(details).length:details.filter(f=>schema[k].some(t=>f[t])).length)}</button>)}<button className={group==='Targets'?'on':''} onClick={()=>G('Targets')}>Target companies</button></div>
 {catalog.length>0&&<div className="productLinks">
<div><strong>Products &amp; services</strong>{!details.some(x=>x['Products & services'])&&<p>Product details weren’t available as text. Check the company’s listing.</p>}</div>
<a href={catalog[0].url} target="_blank" rel="noopener noreferrer">{catalog[0].label} ↗</a>
{catalog.length>1&&<details><summary>+{catalog.length-1} more</summary>{catalog.slice(1).map(x=><a key={x.url} href={x.url} target="_blank" rel="noopener noreferrer">{new URL(x.url).pathname.split('/').filter(Boolean).pop()?.replace(/[-_]/g,' ').slice(0,46)||x.label} ↗</a>)}</details>}
</div>}
<SourceFinder company={c} group={group} report={report}/>
 {group==='Targets'?<Targets key={c.id} busy={busy} saveTargets={manualTargets=>save({...c,manualTargets})} company={{...c,workspace:list,omissions:omissions[c.id]}} rows={[...c.facts,...visibleDrafts.filter(included)]} openTarget={openTarget} togglePerson={togglePerson}/>:<>
 {group==='Openings'&&<div className="cityNotice"><div><ChangeLocations key={c.id+JSON.stringify(c.cities)} company={c} busy={busy} apply={cities=>launch(c,linkFor(c),cities)}/><p>City aliases are included. Country-only postings are excluded.</p></div>{careerLink&&<a href={careerLink.url} target="_blank" rel="noreferrer">Careers page ↗</a>}</div>}
 {group==='Financials'&&<>
 <FinanceSummary company={c} rows={details} busy={busy} add={rows=>run(()=>appendAccounts(rows))}/>
 <Registry key={c.id} company={c} api={api} busy={busy} report={report} add={appendAccounts} run={run}/>
 </>}
<EvidenceGuide group={group} company={c} workspace={list} rows={details} report={report} openImport={url=>{setNewLink(url);show('importPage')}}/>
{group==='Financials'&&model&&/product/i.test(model)&&<div className="cityNotice"><p>Check round amounts, cumulative funding and valuation separately. An undisclosed figure is unknown.</p></div>}
 <SectionSources rows={[...chosen,...visibleDrafts.filter(f=>schema[group].some(k=>f[k]))]}/>
 {group==='Leadership'&&<div className="cityNotice"><p>Employers shared by at least two people appear in Target companies.</p><button onClick={()=>G('Targets')}>View target companies →</button></div>}
 {scanning===c.id?<article role="status">Scanning company pages, public references, job listings and news…</article>:report&&<Report analyze={v=>{newRole(c);D({Title:v.Title,'Full JD':v['Full JD']||''})}} key={group+c.id} choose={choose} confirm={confirmResearchItems} busy={busy} report={report} group={group} c={c} openFact={openFact} board={b=>{G('Openings');T(b);A([]);show('jobs');run(async()=>A(await api('?type=jobs&q='+encodeURIComponent(b)+cityQuery(c.cities))))}}/>}
<div className="title"><h2>{report?'Add evidence':'Saved '+group.toLowerCase()}</h2><div className="row"><button onClick={()=>lookup(group==='Openings'?'jobs':'lookup')}><Search/>{group==='Openings'?'Import jobs':'Find background'}</button><button className="primary" onClick={()=>openFact(group)}><Plus/>Add {group==='Openings'?'opening':'evidence'}</button></div></div>
{!chosen.length&&!report&&<article><h3>No evidence recorded yet</h3><p>{schema[group].join(' · ')}</p><button onClick={()=>window.open('https://www.google.com/search?q='+encodeURIComponent(c.name+' '+group+' official '+schema[group].slice(0,4).join(' ')),'_blank','noopener,noreferrer')}>Search the web <ExternalLink/></button></article>}
{!report&&<ResearchTable company={c} rows={chosen} group={group} openFact={openFact} saved analyze={v=>{newRole(c);D({Title:v.Title,'Full JD':v['Full JD']||''})}}/>}</>}</>}
{loaded&&page==='roles'&&!c&&<article><h2>No companies yet</h2><p>Research a company before creating a role.</p><button className="primary" onClick={()=>go('home')}>Company research</button></article>}
{page==='roles'&&c&&<><h1>Role analysis</h1><p>Choose a researched company, then add a role or open a saved version.</p><article><label>Company<select value={c.id} onChange={e=>I(e.target.value)}>{list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>{c.facts.length?<button className="primary" onClick={()=>newRole(c)}><Plus/>New role</button>:<button onClick={()=>go('company')}>Add company evidence first</button>}</article>{active(c).map(v=><button className="card" key={v.id} onClick={()=>go('role',c,v)}>{v.Title}{tags(v)}<ChevronRight/></button>)}</>}
{['input','review'].includes(page)&&<>{back('roles','Roles')}<h1>{page==='input'?'Enter job description':'Review requirements'}</h1><p>{c.name} · {page==='review'?'Edit the JD and fields here. Saving keeps your edits without running extraction again.':'Only explicitly stated requirements should be saved.'}</p><article>{page==='input'?<><JDImport draft={draft} change={D} busy={busy}/>{input(draft,D,'Title')}{input(draft,D,'Full JD')}</>:<><ExperienceNote draft={draft}/><SkillReview draft={draft} change={D}/>{roleForm(draft)}</>}{alert}<div className="row">{page==='review'&&<button onClick={()=>go('input')}>Back</button>}<button className="primary" disabled={busy} onClick={()=>proceed()}>{page==='input'?'Run extraction':'Save changes'} <ArrowRight/></button></div></article></>}
{r&&page==='role'&&<>{back('roles','Roles')}<h1>{r.Title}</h1><p>{c.name} · Locked {fmt(r.locked)} · Version {r.version}</p>{['View/Edit form','Deliverables','Enter Question Bank'].map((a,i)=><button className="card" key={a} onClick={()=>i?go(i===1?'deliver':'bank',c,r):show('choose')}>{[<FileText/>,<FolderOpen/>,<BookOpen/>][i]}{a}<ChevronRight/></button>)}{r.parent&&<button onClick={()=>{V(c.roles.find(v=>v.id===r.parent));show('readonly')}}>View previous version</button>}</>}
{r&&page==='deliver'&&<>{back('role',r.Title)}<h1>Deliverables</h1><article className="title"><h3><FileSpreadsheet/> {r.Title} · Excel</h3><div className="row"><button onClick={()=>show('view')}>View</button><button className="primary" disabled={busy} onClick={()=>run(()=>excel(c,r))}>Download</button></div></article></>}
{r&&page==='bank'&&<>{back('role',r.Title)}<QuestionBank key={r.id} role={r} company={c.name} provider={provider} providerKey={providerKey} settings={()=>show('settings')}/></>}
</section></main>
{modal&&<div className="overlay"><div role="dialog" aria-modal="true" aria-labelledby="modalTitle" className="dialog"><div className="title"><h2 id="modalTitle">{{settings:'Search settings',searchChoice:'Choose search sources',remove:'Remove company?',importPage:'Import website evidence',replace:'Confirm company website',lookup:'Find background',jobs:'Greenhouse job board',fact:group+' evidence',duplicate:'Similar role found',readonly:'Read-only version',choose:'View/Edit form',view:'Excel preview',form:'Saved requirements',lock:'Lock this version?',guide:'Quick guide',help:'Help & guide'}[modal]}</h2><button className="flat" aria-label="Close" disabled={busy} onClick={()=>show()}><X/></button></div>
{modal==='settings'&&<SearchSettings active={provider} apply={configure}/>}
{modal==='searchChoice'&&queued&&<><p>Research <strong>{queued[0].name}</strong> using built-in sources alone or include {modes[provider]} for this run. {provider==='gemini'?'Gemini API and Google Search charges may apply.':provider==='openai'?'OpenAI API charges may apply.':modes[provider]+' will receive three search queries.'}</p><div className="row"><button disabled={busy} onClick={()=>launch(...queued,'none')}>Built-in only</button><button disabled={busy} className="primary" onClick={()=>launch(...queued,provider)}>Include {modes[provider]}</button></div></>}
{modal==='remove'&&removing&&<>
<div className="target"><Logo c={removing}/><div><strong>{removing.name}</strong><p>{linkFor(removing)}</p></div></div>
<p>This permanently deletes the company profile and all its history from the database, including research drafts, sources, job openings, full job descriptions and every locked role version.</p>
<div className="counts"><span>{removing.facts.length} saved {removing.facts.length===1?'entry':'entries'}</span><span>{pending(removing).length} {pending(removing).length===1?'draft':'drafts'}</span><span>{removing.roles.length} role {removing.roles.length===1?'version':'versions'}</span></div>
<p>Downloaded files will remain on your device. <strong>This cannot be undone.</strong></p>
<div className="row deleteButtons"><button autoFocus disabled={busy} onClick={()=>show()}>Cancel</button><button className="danger" disabled={busy} onClick={erase}><Trash2/>{busy?'Deleting…':'Delete permanently'}</button></div></>}
{modal==='importPage'&&<><p>Paste text from a public page or choose a saved HTML file. Include the original source URL. Hire4U extracts draft fields in your browser and saves the results for review.</p><label>Original page URL<input value={newLink} onChange={e=>setNewLink(e.target.value)}/></label><label>Page text<textarea ref={pasted} maxLength={90000} rows={6} placeholder="Paste a company overview, press release or job posting. For a job, include Job title: …"/></label><label>Or choose saved HTML · up to 3 MB<input ref={fileInput} type="file" accept=".html,.htm"/></label><button disabled={busy} className="primary" onClick={importPage}>Extract suggestions</button></>}
{modal==='replace'&&<><p>Company · {c.name}</p>{linkFor(c)&&<p>Saved website · {linkFor(c)}</p>}<label>Company website<input value={newLink} maxLength={500} onChange={e=>setNewLink(e.target.value)}/></label><p>Confirm this is the same company. Existing evidence and locked roles will be kept. For a different company, use a distinct name.</p><button disabled={busy} className="primary" onClick={()=>launch(c,newLink,page==='home'?selectedCities:c.cities)}>Save & research</button></>}
{['lookup','jobs'].includes(modal)&&<><p>{modal==='jobs'?'Enter the Greenhouse board token. Only jobs in the selected hiring locations are shown.':'Wikipedia introductions and infobox fields are research leads. Confirm the identity and cross-check with official sources.'}</p><div className="row"><input value={term} onChange={e=>T(e.target.value)}/><button className="primary" disabled={busy||!term.trim()} onClick={()=>run(async()=>{A([]);let a=await api('?q='+encodeURIComponent(term)+'&type='+modal+cityQuery(c.cities));if(!a.length)throw Error('No results found.');A(a)})}>Search</button></div>{results.map((x,i)=><article key={i}><h3>{x.Title||x.title}</h3><p>{x.Location||x.extract?.slice(0,300)}</p><button onClick={()=>selectSource(x)} disabled={busy}>Review {group}</button></article>)}<button onClick={()=>openFact(group)}>Enter manually</button></>}
{modal==='fact'&&<>{group==='Leadership'&&<LeaderImport entry={entry} change={E} company={c}/>}{input(entry,E,'Source')}{input(entry,E,'Checked')}<details className="notes"><summary>Extract from source text</summary><p>Paste one labeled fact per line, using the field names below. Existing values are kept.</p><textarea ref={notes} rows={5} placeholder={schema[group].slice(0,3).map(k=>k+': …').join('\n')}/><button onClick={()=>{
let raw=notes.current.value
let a=group==='Openings'?{...extract(raw,entry.Title||''),'Full JD':raw,...parseNotes(raw,group)}:parseNotes(raw,group)
let add=Object.entries(a).filter(([k,v])=>v&&!entry[k])
if(!add.length)return err('No new labeled facts found. Review the field names or enter details directly.')
E({...entry,...Object.fromEntries(add)});err('');notes.current.parentElement.open=false
}}>Fill empty fields</button></details>{schema[group].map(k=>input(entry,E,k))}{group==='Market'&&(entry.Customers||entry.CustomerSite)&&<label>Customer website · optional, one company per entry<input placeholder="https://…" value={entry.CustomerSite||''} onChange={e=>E({...entry,CustomerSite:e.target.value,SiteReference:''})}/></label>}<p>Save only facts you checked at the linked source. Add separate evidence for other sources.</p><button className="primary" disabled={busy} onClick={verify}>Confirm & save evidence</button></>}
{modal==='duplicate'&&<><p>“{dup.Title}” already exists at {c.name}. The saved version will stay unchanged.</p><div className="row"><button onClick={()=>show('readonly')}>View Duplicate</button><button onClick={()=>proceed(true)}>Continue separately</button></div></>}
{modal==='readonly'&&<>{roleForm(dup,true)}{dup.parent&&<button onClick={()=>V(c.roles.find(v=>v.id===dup.parent))}>Earlier version</button>}</>}
{modal==='choose'&&<div className="row"><button onClick={()=>show('form')}>View</button><button className="primary" onClick={()=>newRole(c,r)}>Edit</button></div>}
{modal==='form'&&roleForm(r,true)}
{modal==='view'&&tables(c,r)['Role requirements'].map(([k,v])=><div className="line" key={k}><strong>{k}</strong>{v}</div>)}
{modal==='lock'&&<><p>Confirm that the reviewed fields are supported by the JD. This saves a locked version and creates your Excel deliverable. Later edits require a new finalization.</p><div className="row"><button onClick={()=>show()}>Keep reviewing</button><button className="primary" onClick={lock} disabled={busy}><LockKeyhole/>Lock & finalize</button></div></>}
{['help','guide'].includes(modal)&&<><h3>1 · Research the company</h3><p>Enter a company name and its official website. The scanner discovers URLs from the site, sitemaps and Common Crawl. It checks up to 22 pages and searches Wikipedia, Wikidata, Google News and GDELT. Headlines are leads for review. Review filled drafts against the linked evidence. A new scan refreshes drafts and preserves confirmed evidence. Check each fact at its source and record the date. Unavailable fields stay blank. Use Openings for manual JD entry or Greenhouse import. Exports include saved evidence and checked drafts from all sections. Confirm checked evidence saves the selected rows in the current view and remembers exclusions. A fresh scan selects new drafts by default. Choose Excel with sources to include the links.</p><h3>2 · Analyze a role</h3><p>Select the company under Role analysis. Paste a full JD. Rule-based extraction can miss skills or misread phrasing. Review and correct the fields before locking. Only finalized records are saved. Leaving a form discards unsaved changes.</p><h3>3 · Prepare for interviews</h3><p>Choose a saved role to review earlier versions, download Excel or open the question bank. Questions use reviewed skills and reusable interview prompts.</p></>}
{busy&&<p>Working…</p>}{alert}</div></div>}
</div>}
