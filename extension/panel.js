import {setupExcelDesk} from './excelDesk.js'
import {excluded} from './exclusions.js'
function showExclusion(){
 const banner=el('excludedAlert')
 const hit=excluded(el('current').value,fixed?.exclusions??el('exclusions').value)
 banner.hidden=!hit
 banner.textContent=!hit?'':hit.possible?'⚠ Possible excluded company — '+hit.employer+' may match “'+hit.match+'”. Verify the employer.':'⚠ Excluded Company Alert — This candidate currently works at '+hit.employer+'. Matched your exclusion list ('+hit.match+').'
}
import {resolveReview} from './score.js'
import {database,connect,verifyAccount} from './account.js'
import {backgrounds,backgroundForm,skillLinks} from './review.js'
import {companyKey} from './company.js'
import {historyView} from './history.js'
import {lookup,validCompany,domains,employersFor,secondPast} from './industry.js'
import {checksFor,showScore} from './score.js'
import {readVisibleProfile} from './profile.js'
import {loadCompanies} from './catalog.js'
import {profileUrl,assess} from './match.js'
import {record,workbook,importRows} from './workbook.js'
const el=id=>document.getElementById(id)
const tabId=Number(new URL(location.href).searchParams.get('tab'))
const local=database
let catalogCache=null
const session={
 async get(k){return k==='catalog'?{catalog:catalogCache}:k==='recentReviews'?database.get(k):chrome.storage.session.get(k)},
 async set(v){if(v.catalog){catalogCache=v.catalog;return}return v.recentReviews?database.set(v):chrome.storage.session.set(v)},
 async remove(k){if(k==='catalog'){catalogCache=null;return}return database.remove(k)}
}
let ready=false

let source=null,url='',catalog=null,output=null,revision=0
const fields=['candidateMode','candidateCity','person','current','previous','older','experience','phone','mail']
const company=()=>catalog?.companies.find(c=>c.id===el('company').value)
const role=()=>company()?.roles.find(r=>r.id===el('role').value)
const values=async()=> (await local.get('reviews')).reviews||[]
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
let search=null
const targets=()=>employersFor(source?.jobs||[],el('current').value,el('previous').value,el('older').value)
function resetEmployers(saved=backgrounds(el('background'))){
 backgroundForm(targets(),source,el('background'),node,saved)
 renderLinkedEmployers()
 search?.abort();search=null
 el('industryResults').replaceChildren()
 el('employers').replaceChildren()
 el('lookupStatus').textContent=''
 const names=targets()
 for(const {employer:name,label} of names){
  const item=node('label',''),box=node('input','')
  box.type='checkbox';box.value=name;box.checked=validCompany(name);box.disabled=!box.checked
  item.className='tick'
  item.append(box,document.createTextNode(label+' · '+name))
  el('employers').append(item)
 }
 el('lookup').disabled=!el('employers').querySelector(':checked')
 if(!names.length)el('lookupStatus').textContent='Enter or read a current or previous employer first.'
 else if(el('lookup').disabled)el('lookupStatus').textContent='Check the company names. Remove contact information or links.'
}
function reference(url,label){
 const a=node('a',label+' ↗')
 a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 return a
}
function confirmIndustry(name,tag){
     const use=node('button','Confirm project · '+tag)
     use.type='button'
     use.onclick=()=>{
      if(!confirm('Have you verified that the candidate personally worked in '+tag+' at '+name+'? This adds it to the domain field and requires a new analysis.'))return
      const input=el('domain')
      const terms=input.value.split(',').map(s=>s.trim()).filter(Boolean)
      if(!terms.some(s=>s.toLowerCase()===tag.toLowerCase()))terms.push(tag)
      if(terms.join(', ').length>input.maxLength){el('lookupStatus').textContent='Review the domain field. It is full.';return}
      input.value=terms.join(', ')
      input.dispatchEvent(new Event('input',{bubbles:true}))
      input.focus()
     }
 return use
}
function renderLinkedEmployers(){
 const view=el('linkedEmployers')
 view.replaceChildren()
 const employers=targets()
 const linked=employers.filter(t=>t.link)
 el('readDomains').hidden=linked.length<2
 el('readDomains').textContent='Check '+linked.length+' linked employers in new tabs ↗'
 el('readDomains').onclick=()=>view.querySelectorAll('button[data-read]').forEach(b=>b.click())
 for(const {employer,link,label,titles} of employers){
  const box=node('article',''),button=node('button','Read LinkedIn industry ↗'),result=node('div','')
  box.append(node('strong',label+' · '+employer))
  const account=source?.jobs?.find(j=>j.employer===employer&&j.industry)
  if(account){
   box.append(node('p','Sales Navigator industry · '+account.industry))
   for(const tag of domains(account.industry))box.append(confirmIndustry(employer,tag))
  }
  const hints=domains(titles.join(' '))
  if(hints.length)box.append(node('p','Role title suggests '+hints.join(' · ')))
  const saved=catalog?.companies.filter(c=>c.name.trim().toLowerCase()===employer.trim().toLowerCase()&&c.context.Sector)||[]
  if(saved.length===1)box.append(node('p','Saved research · '+saved[0].context.Sector))
  view.append(box)
  const publicKey='sector:'+employer.toLowerCase()
  session.get(publicKey).then(values=>{
   const match=values[publicKey]
   if(match&&box.isConnected)box.append(node('p','Public source suggests '+match.tags.join(' · ')),reference(match.link,match.title))
  })
  if(!link){
   box.append(node('p','No company link. Verify the domain using the public lookup below.'))
   continue
  }
  button.type='button';button.dataset.read='1'
  box.append(button,result)
  const key=companyKey(link)
  session.get(key).then(values=>{
   const info=values[key]
   if(!info||!box.isConnected)return
   if(info.message){result.append(node('p',info.message));return}
   result.append(node('p',info.name+' · '+info.industry),reference(info.url,'LinkedIn source'))
   if(info.name.trim().toLowerCase()!==employer.trim().toLowerCase())
    result.append(node('p','The page name differs. Verify this is the same employer before using the industry.'))
   const suggestions=domains(info.industry)
   result.append(node('p','Employer domain · '+(suggestions.join(' · ')||info.industry)))
   for(const tag of suggestions.length?suggestions:[info.industry])result.append(confirmIndustry(info.name,tag))
  })
  button.onclick=async()=>{
   result.textContent='Opening the company page…'
   try{
    if(!await chrome.runtime.sendMessage({type:'companyIndustry',link}))throw Error()
   }catch{result.textContent='Unable to read this page. Check LinkedIn access and retry.'}
  }
 }
}
async function research(){
 const names=[...el('employers').querySelectorAll('input:checked')].map(box=>box.value)
 if(!names.length)return
 search?.abort()
 const controller=search=new AbortController()
 const view=el('industryResults')
 view.replaceChildren()
 el('lookup').disabled=true
 el('lookupStatus').textContent='Checking public sources…'
 const timer=setTimeout(()=>controller.abort(),12000)
 try{
  for(const name of names){
   if(search!==controller)return
   const box=node('article','')
   box.append(node('strong',name))
   view.append(box)
   const saved=catalog?.companies.filter(c=>c.name.trim().toLowerCase()===name.toLowerCase()&&c.context.Sector)||[]
   if(saved.length===1)box.append(node('p','Task 1 · '+saved[0].context.Sector))
   let data,error=false
   try{data=await lookup(name,controller.signal)}catch{error=true}
   if(search!==controller)return
   if(data){
    const tags=data.industries.length?data.industries:data.tags
    const mapped=domains(tags.join(' '))
    if(tags.length)session.set({['sector:'+name.toLowerCase()]:{link:data.link,title:data.title,tags:mapped.length?mapped:tags}}).catch(()=>{})
    if(mapped.length)box.append(node('p','Employer domain · '+mapped.join(' · ')))
    box.append(node('p',tags.length?(data.industries.length?'Listed industries · ':'Possible sectors · ')+tags.join(' · '):'Check the source for the company’s industry.'))
    const more=node('details','')
    more.append(node('summary','Review company match'),node('p',data.description),node('p','Wikipedia contributors · CC BY-SA'))
    box.append(more,reference(data.link,data.title))
    if(data.dataLink)box.append(reference(data.dataLink,'Wikidata'))
    if(data.official)box.append(reference(data.official,'Company site'))
    for(const tag of new Set([...mapped,...tags])){
     box.append(confirmIndustry(name,tag))
    }
   }else box.append(node('p',error?'Source unavailable. Retry or check manually.':'No clear company match. Check the name or search manually.'))
   box.append(reference('https://www.google.com/search?q='+encodeURIComponent('"'+name+'" official company industry'),'Search web'))
  }
 }finally{
  clearTimeout(timer)
  if(search===controller){
   search=null;el('lookup').disabled=!el('employers').querySelector(':checked')
   el('lookupStatus').textContent='Company descriptions are context only. Confirm project work separately.'
  }
 }
}
el('lookup').onclick=research
el('research').onclick=()=>{el('evidenceEdit').open=true;el('industry').parentElement.open=true;el('industry').scrollIntoView({block:'start'})}
el('employers').onchange=()=>{el('lookup').disabled=!el('employers').querySelector(':checked')||!!search}

function message(text){el('feedback').textContent=text}
function invalidate(){
 activeReview=null;revision++;output=null;el('restored').textContent=''
 el('fit').value='';el('includeFit').checked=false;el('includeFit').disabled=true;el('preview').textContent=''
 el('candidate').replaceChildren();el('reviewing').textContent='';el('results').hidden=true;el('actions').hidden=true;el('add').disabled=true
 el('findings').replaceChildren();message('')
}
function options(id,label,items){
 el(id).replaceChildren(new Option(label,''),...items.map(([value,text])=>new Option(text,value)))
}
function changeCompany(){
 invalidate()
 options('role','Select role',(company()?.roles||[]).map(r=>[r.id,r.Title+' · v'+r.version]))
 el('role').disabled=!company()
 changeRole()
}
function changeRole(){
 invalidate()
 el('decision').hidden=true;el('work').hidden=false
 el('status').value=''
 el('conflict').checked=false
 el('absent').replaceChildren()
 const r=role()
 el('criteria').replaceChildren()
 for(const item of r?checksFor(r):[]){
  const label=node('label',item.field+' · '+item.text)
  const select=node('select','')
  for(const [v,t] of [['','Auto-match'],['yes','Confirmed'],['no','Confirmed unmet'],['skip','Not applicable']])select.append(new Option(t,v))
  label.append(select);el('criteria').append(label)
 }
 el('manual').hidden=!el('criteria').childElementCount
 destinations()
 el('read').disabled=!r
 el('details').hidden=!r
 el('jd').textContent='';el('facts').replaceChildren();el('tags').replaceChildren()
 if(!r)return
 el('tags').replaceChildren(...[r.Seniority,r.Experience,r.Department].filter(Boolean).map(s=>node('span',s)))
 el('facts').replaceChildren(...Object.entries({...company().context,'Mandatory skills':r['Mandatory skills'],'Preferred skills':r['Preferred skills'],'Experience':r.Experience,Location:r.Location,'Work mode':r['Work mode']}).filter(([,v])=>v).map(([k,v])=>node('p',k+' · '+v)))
 el('jd').textContent=r['Full JD']
 for(const term of new Set(r['Mandatory skills'].split(/[,;\n]/).map(s=>s.trim()).filter(Boolean))){
  const label=node('label',''),input=node('input','')
  label.className='tick';input.type='checkbox';input.value=term
  label.append(input,document.createTextNode('Confirmed missing · '+term));el('absent').append(label)
 }
}
async function current(){
 const tab=await chrome.tabs.get(tabId)
 if(!tab.active||tab.status==='loading'||tab.pendingUrl)return ''
 return profileUrl(tab.url)
}
let fixed=null,refreshSeq=0
const savedLock=async()=> (await local.get('selection')).selection||null
el('pinEdit').onclick=()=>el('lock').click()
function drawLock(){
 const locked=!!fixed
 document.body.classList.toggle('pinned',locked)
 el('pinBar').hidden=!locked
 const values=locked?[company()?.name,role()?.Title,selectedBook()?.name+'.xlsx']:[]
 const valueKey=JSON.stringify(values)
 if(el('pinBar').dataset.key!==valueKey){
  el('pinBar').open=false
  el('pinBar').dataset.key=valueKey
 }
 if(locked&&el('notice').textContent.startsWith('Roles synced'))el('notice').textContent=''
 el('selectedRole').textContent=role()?[company().name,role().Title,locked?'Locked':''].filter(Boolean).join(' · '):'Choose a company and role'
 el('pinText').replaceChildren()
 el('fullLock').replaceChildren()
 values.forEach((value,i)=>{
  const label=['Company','Role','Excel file'][i]
  const compact=node('span',value)
  compact.title=label+' · '+value
  el('pinText').append(compact)
  el('fullLock').append(node('dt',label),node('dd',value))
 })
 el('pinText').setAttribute('aria-label','Locked selection · '+values.join(' · '))
 el('selectors').hidden=locked
 el('lockSummary').hidden=!locked
 el('lock').disabled=!locked&&!(role()&&selectedBook())
 el('nextExcel').disabled=!role()
 el('lock').textContent=locked?'Unlock':'Lock selection'
 el('nextExcel').title=role()?'Create '+suggested(files)+'.xlsx':'Select a role first'
 el('lockSummary').textContent=locked?[company()?.name,role()?.Title+' · v'+role()?.version,selectedBook()?.name+'.xlsx'].join('\n'):''
 if(fixed?.exclusions)el('lockSummary').textContent+='\nExcluded companies · '+fixed.exclusions
 showExclusion()
 el('review').classList.toggle('locked',locked)
 el('create').disabled=el('import').disabled=locked
 el('manage').textContent=locked?'Change locked selection ↑':'Choose another Excel file ↑'
}
function restoreLock(item){
 fixed=null
 if(!item||!catalog){drawLock();return}
 const c=catalog.companies.find(c=>c.id===item.company)
 const r=c?.roles.find(r=>r.id===item.role&&r.version===item.version&&r.locked===item.locked)
 if(!r||!files.some(f=>f.id===item.book)){
  el('notice').textContent='Saved selection unavailable. Check the company, role version and workbook, then lock again.'
  drawLock();return
 }
 el('company').value=c.id
 changeCompany()
 el('role').value=r.id
 changeRole()
 el('destination').value=item.book
 fixed=item
 el('exclusions').value=item.exclusions||''
 describe()
 el('capture').textContent='Ready for this profile. Read the visible sections or enter evidence below.'
}
async function configure(nextFile){
 const c=company(),r=role(),selected=selectedBook(),key=roleKey(),before=fixed
 if(!c||!r||(!nextFile&&!selected))return
 el('lock').disabled=el('nextExcel').disabled=true
 try{
  await navigator.locks.request('review-log',async()=>{
   const all=await list(),stored=await savedLock()
   if(stored&&stored.token!==before?.token&&!confirm('Replace the previously locked selection for this Chrome profile?'))return
   if(key!==roleKey()||role()?.id!==r.id)throw Error('Role changed. Try again.')
   let target=all.find(b=>b.id===selected?.id)
   if(nextFile||selected===draft){
    if(!nextFile&&selected.name!==suggested(all))throw Error('Workbook list changed. Check the file name and retry.')
    target={id:crypto.randomUUID(),name:suggested(all),at:Date.now(),rows:[]}
    all.push(target)
   }
   if(!target)throw Error('Workbook no longer available. Choose another one.')
   if(role()?.id!==r.id||company()?.id!==c.id||selectedBook()?.id!==selected?.id)throw Error('Selection changed. Check the role and file again.')
   const lockIt=!nextFile||!!before
   const updates={books:all}
   if(lockIt){
    for(const book of all)book.defaults=(book.defaults||[]).filter(k=>k!==key)
    target.defaults.push(key)
    updates.selection={exclusions:fixed?.exclusions??el('exclusions').value.trim(),company:c.id,role:r.id,version:r.version,locked:r.locked,book:target.id,token:crypto.randomUUID()}
    fixed=updates.selection
   }
   try{await local.set(updates)}catch(e){fixed=before;throw e}
   await renderBooks(target.id)
   stampBook()
   el('selectionNote').textContent=nextFile?'Created '+target.name+'.xlsx'+(fixed?' and updated your lock.':'. Lock to reuse it.'):'Locked for new profiles and tabs.'
  })
 }catch(e){el('selectionNote').textContent=e.message}
 finally{drawLock();if(fixed)window.scrollTo(0,0)}
}
el('nextExcel').onclick=()=>configure(true)
el('lock').onclick=async()=>{
 if(!fixed)return configure(false)
 try{
  await navigator.locks.request('review-log',async()=>{
   const active=await savedLock()
   if(active?.token!==fixed?.token)throw Error('Lock changed in another panel. Refresh roles.')
   const previous=fixed
   fixed=null
   try{await local.remove('selection')}catch(e){fixed=previous;throw e}
   stampBook()
   el('requirements').open=true;el('requirements').scrollIntoView();el('company').focus({preventScroll:true})
   el('selectionNote').textContent='Unlocked. You can change the selection.'
  })
 }catch(e){el('selectionNote').textContent=e.message}
}
const reviewFields=[...fields,'status','notes','years','months','domain']
const recent=async()=> (await session.get('recentReviews')).recentReviews||[]
const showHistory=()=>{historyView(source,node,el);renderLinkedEmployers()}
let activeReview=null
function remember(c,r,results){
 const id=crypto.randomUUID()
 activeReview=id
 const entry={id,results:structuredClone(results),background:backgrounds(el('background')),url,company:c.id,rev:c.revision,role:r.id,version:r.version,locked:r.locked,
  at:Date.now(),source:structuredClone(source),values:Object.fromEntries(reviewFields.map(k=>[k,el(k).value])),
  checks:Array.from(el('checks').querySelectorAll('input'),n=>n.checked),
  criteria:Array.from(el('criteria').querySelectorAll('select'),n=>n.value)}
 const stamp=catalog.at
 return navigator.locks.request('recent-reviews',async()=>{
  const rows=await recent()
  if((await session.get('catalog')).catalog?.at!==stamp)return
  const keep=rows.filter(v=>v.url!==entry.url||v.company!==entry.company||v.role!==entry.role)
  await session.set({recentReviews:[entry,...keep].slice(0,30)})
 })
}
const detailKeys=['person','candidateCity','current','previous','older','experience']
function fillEmpty(data){
 if(!data||data.url!==url)return 0
 const values={...data,candidateCity:data.locationText,older:secondPast(data.jobs||[])}
 let count=0
 for(const key of detailKeys){
  if(!el(key).value.trim()&&values[key]){
   el(key).value=values[key]
   count++
  }
 }
 return count
}
async function repair(stamp){
 const target=url
 if(!target||el('read').dataset.skills==='yes')throw Error('Open the main profile to fill missing details.')
 const status=el('fillStatus')
 status.textContent='Checking profile details…'
 let data
 for(let attempt=0;attempt<5;attempt++){
  if(attempt)await new Promise(resolve=>setTimeout(resolve,550))
  if(await current()!==target||revision!==stamp)throw Error('Profile or review changed. Try again.')
  const [frame]=await chrome.scripting.executeScript({target:{tabId},func:readVisibleProfile,args:[target]})
  const next=frame?.result
  if(next?.url===target&&!next.details&&!next.error){
   data=next
   if(data.jobs?.length&&data.locationText)break
  }
 }
 await verify(stamp)
 if(!data||target!==url||stamp!==revision)throw Error('Expand Experience on the main profile and retry.')
 updateExperience(data,el("training").checked)
 const count=fillEmpty(data)
 if(!source||data.jobs.length>=(source.jobs?.length||0)){
  source={...source,...data,skills:[...new Set([...(source?.skills||[]),...data.skills])]}
 }
 if(!el('notes').value.trim())el('notes').value=data.notes
 resetEmployers()
 showHistory()
 const missing=detailKeys.filter(k=>!el(k).value.trim()).length
 status.textContent='Filled '+count+' fields.'+(missing?' '+missing+' still blank. Expand Experience and retry, or enter manually.':'')
}
el('fillMissing').onclick=async()=>{
 const button=el('fillMissing')
 button.disabled=true
 invalidate()
 try{await repair(revision)}catch(err){el('fillStatus').textContent=err.message}
 finally{button.disabled=false}
}

function restore(rows){
 const entry=rows.find(v=>v.results?.savedScore&&v.url===url&&(!role()||v.company===company().id&&v.role===role().id)&&
  catalog.companies.some(c=>c.id===v.company&&c.revision===v.rev&&c.roles.some(r=>r.id===v.role&&r.version===v.version&&r.locked===v.locked)))
 if(!entry)return
 if(!role()){
  el('company').value=entry.company
  changeCompany()
  el('role').value=entry.role
  changeRole()
 }
 source=structuredClone(entry.source)
 el("training").checked=!!source?.includeTraining
 for(const id of reviewFields)el(id).value=entry.values[id]??(id==='candidateCity'?source?.locationText||'':'')
 el('checks').querySelectorAll('input').forEach((n,i)=>n.checked=!!entry.checks[i])
 el('criteria').querySelectorAll('select').forEach((n,i)=>n.value=entry.criteria[i]||'')
 fillEmpty(source)
 resetEmployers(entry.background)
 el('capture').textContent='Saved review · Read again only to update evidence.'
 analyse(true,entry.results)
 activeReview=entry.id
 el('fit').value=entry.fit||''
 el('includeFit').disabled=!entry.fit
 el('includeFit').checked=!!entry.include
 el('preview').textContent='Excel Status · '+(finalStatus()||'Blank')
 if(fixed)window.scrollTo(0,0)
 el('restored').textContent='Restored analysis from '+new Date(entry.at).toLocaleString()+'.'
 el('requirements').open=!fixed
}
async function clearSession(){
 await session.remove('catalog')
 
}
async function refresh(reset=false){
 const seq=++refreshSeq
 const tab=await chrome.tabs.get(tabId).catch(()=>null)
 if(seq!==refreshSeq)return
 const next=profileUrl(tab?.url)
 const loading=!!tab&&(tab.status==='loading'||!!tab.pendingUrl)
 const onSkills=!!next&&/\/details\/skills\/?$/i.test(new URL(tab.url).pathname)
 el('read').textContent=onSkills?'Merge visible skills & analyse':'Read open profile & analyse'
 el('read').dataset.skills=onSkills?'yes':'no'
 if(reset||!next||next!==url){
  invalidate();const dest=el('destination').value;el('review').reset();el('fillStatus').textContent='';source=null;resetEmployers([]);el('destination').value=dest;el('person').value='';el('notes').value=''
  el('capture').textContent='Select a role to read the visible profile, or enter evidence below.'
  url='';source=null;fixed=null;el('exclusions').value='';el('selectionNote').textContent=''
  el('profile').value=next
  el('review').hidden=true
  showHistory();el('history').open=false;el('requirements').open=true
  const [cache,item,books,rows]=await Promise.all([session.get('catalog'),savedLock(),list(),recent()])
  if(seq!==refreshSeq)return
  catalog=cache.catalog;files=books;url=next
  el('empty').hidden=!!catalog||!url
  el('connection').hidden=!url
  el('disconnect').hidden=!catalog
  el('sync').textContent=catalog?'Refresh roles':'Load saved roles'
  el('review').hidden=!catalog||!url
  el(el('review').hidden?'books':'decision').before(el('excelBar'))
  el('notice').textContent=!url?'Open a LinkedIn member profile to continue.':catalog?'Roles synced at '+new Date(catalog.at).toLocaleTimeString()+'. Refresh after editing Hire4U.':''
  el('url').textContent=url?url.split('/').at(-2).replace(/\/$/,'')+(url.includes('/sales/')?' · Sales Navigator':' · LinkedIn'):''
  options('company','Select company',(catalog?.companies||[]).map(c=>[c.id,c.name]))
  changeCompany()
  restoreLock(item)
  if(url&&catalog&&fixed&&!await showDecision()&&seq===refreshSeq)restore(rows)
 }
 el('read').disabled=loading||!role()
 if(loading)el('read').textContent='Waiting for profile…'
}
el('sync').onclick=async()=>{
 const button=el('sync')
 button.disabled=true
 el('notice').textContent='Loading the latest saved roles…'
 try{
  const companies=await loadCompanies()
  if(!companies.length){
   await clearSession()
   await refresh(true)
   throw Error('No locked roles with saved company facts. Save Task 1 evidence and finalize a role in Task 2.')
  }
  await session.set({catalog:{companies,at:Date.now()}})
  await refresh(true)
 }catch(e){el('notice').textContent=e.message}
 finally{button.disabled=false}
}
el('disconnect').textContent='Disconnect panel';el('disconnect').onclick=async()=>{await chrome.storage.session.remove('connectedPanel');location.reload()}
async function verify(stamp){
 await verifyAccount()
 const c=(await session.get('catalog')).catalog
 if(!url||!catalog||await current()!==url||c?.at!==catalog.at||revision!==stamp){
  await refresh(c?.at!==catalog?.at)
  throw Error('Wait for the profile to finish loading and check the selected role before retrying.')
 }
}
el('edit').onclick=()=>{el('evidenceEdit').open=true;el('evidenceEdit').scrollIntoView()}
el('read').onclick=()=>scanProfile(false)
async function scanProfile(fresh){
 if(!role()||!url||el('work').hidden)return
 const merging=el('read').dataset.skills==='yes'
 if(fresh&&merging){message('Open the main profile to run Analyze Again.');return}
 if(fresh){
  invalidate()
  source=null
  for(const key of [...fields,'notes','years','months','domain'])el(key).value=''
  el('fillStatus').textContent=''
  resetEmployers([])
  showHistory()
 }
 if(merging&&!source){el('capture').textContent='Read the main profile first. Then open Show all skills in this tab.';return}
 if(!fresh&&!merging&&[...fields,'notes','domain','years','months'].some(k=>el(k).value)&&!confirm('Replace your current evidence and clear the conflict checks with a fresh profile read?'))return
 const stamp=revision,target=url,button=el('read')
 button.disabled=true
 el('capture').textContent='Reading the open profile…'
 try{
  if(await current()!==target||revision!==stamp)throw Error('Profile or role changed. Try again.')
  let data
  for(let attempt=0;attempt<4;attempt++){
   if(attempt){
    el('capture').textContent='Waiting for the profile to load…'
    await new Promise(resolve=>setTimeout(resolve,450))
    if(stamp!==revision||await current()!==target)throw Error('Profile changed. Review the open tab and try again.')
   }
   const [frame]=await chrome.scripting.executeScript({target:{tabId},func:readVisibleProfile,args:[target]})
   data=frame?.result
   if(!data?.pending&&(data?.error||data?.details||(data?.jobs?.length&&data.locationText)))break
  }
  if(stamp!==revision)throw Error('Review changed. Click Read again when ready.')
  await verify(stamp)
  if(data?.error)throw Error(data.error)
  if(data?.url!==url||!!data.details!==merging)throw Error('Page changed. Wait for it to load and retry.')
  if(merging){
   if(!source||source.url!==target)throw Error('Read the main profile again before merging.')
   const combined=new Map()
   for(const label of [...source.skills,...data.skills])combined.set(label.toLowerCase(),label)
   const known=new Set(el('notes').value.split('\n').map(t=>t.trim().toLowerCase()))
   const extra=[...combined.values()].filter(label=>!known.has(label.toLowerCase()))
   const notes=[el('notes').value,...extra].join('\n')
   if(notes.length>el('notes').maxLength)throw Error('Shorten the evidence notes before merging. No changes made.')
   invalidate()
   source.skills=[...combined.values()]
   if(!source.sections.includes('Skills'))source.sections.push('Skills')
   el('notes').value=notes
   for(const box of el('absent').querySelectorAll('input'))box.checked=false
   el('capture').textContent=source.skills.length+' distinct skills in this review. Recheck any previously marked missing skills.'
   showHistory();el('review').requestSubmit()
   return
  }
  if(data?.url!==url||!data.notes)throw Error('Could not verify the open profile. Refresh LinkedIn and retry.')
  invalidate()
  for(const item of el('criteria').querySelectorAll('select'))item.value=''
  updateExperience(data,el("training").checked)
  source=data
  el("profile").value=data.url
  el('fillStatus').textContent=data.jobs?.length&&data.locationText?'':'Some details unavailable. Expand Experience and click Fill missing details.'
  data.candidateCity=data.locationText||""
  data.older=secondPast(data.jobs||[])
  for(const key of fields)el(key).value=data[key]||(['phone','mail'].includes(key)?el(key).value:'')
  resetEmployers([])
  el('notes').value=data.notes
  el('months').value=el('years').value=el('domain').value=''
  for(const box of el('checks').querySelectorAll('input'))box.checked=false
  el('capture').textContent='Read '+data.sections.join(', ')+'. '+(data.limited?'Some text was clipped. ':'')+(data.durations.length?'Profile mentions '+data.durations.join(', ')+'. ':'')+'Verify relevant years and domain before entering them.'
  showHistory();el('review').requestSubmit()
 }catch(err){
  if(url===target)el('capture').textContent=err.message||'Check site access and refresh the LinkedIn tab.'
 }finally{button.disabled=!role()}
}
function clearCandidate(){
 source=null
 for(const k of reviewFields)el(k).value=''
 resetEmployers([]);showHistory()
 el('capture').textContent='Ready to read this profile.'
}
el('exclusions').oninput=showExclusion
for(const id of ['company','role'])el(id).addEventListener('change',()=>{if(!fixed)el('exclusions').value=''})
el('company').onchange=()=>{changeCompany();clearCandidate()}
el('role').onchange=async()=>{
 changeRole()
 const stamp=revision
 clearCandidate()
 if(!role()||await showDecision())return
 const rows=await recent()
 if(stamp===revision)restore(rows)
}
function updateExperience(data,include){
 data.includeTraining=include
 const months=new Set()
 for(const job of data.jobs){
  job.training??=!!job.excluded
  job.omitted=job.training&&!include
  if(job.omitted||!job.valid)continue
  for(let i=job.firstMonth;i<=job.lastMonth;i++)months.add(i)
 }
 const roles=data.jobs.filter(j=>!j.omitted)
 data.experienceMonths=months.size
 const y=Math.floor(months.size/12),m=months.size%12
 data.experience=months.size?[y&&y+' year'+(y===1?'':'s'),m&&m+' month'+(m===1?'':'s')].filter(Boolean).join(' '):data.jobs.length&&!data.incomplete&&!roles.length?'0 months':''

}
el('review').oninput=e=>{
 if(e.target.id==='training'){
  if(!source?.jobs?.length)return
  invalidate()
  updateExperience(source,e.target.checked)
  el('experience').value=source.experience
  showHistory()
  el('review').requestSubmit()
  return
 }
 if(['phone','mail','status'].includes(e.target.id)&&output){
  const key={phone:'Ph No.',mail:'Mail id',status:'Status'}[e.target.id]
  output.candidate[key]=e.target.value.trim()
  const id=activeReview,field=e.target.id,value=e.target.value
  if(id)navigator.locks.request('recent-reviews',async()=>{
   const rows=await recent(),row=rows.find(x=>x.id===id)
   if(row){row.values[field]=value;await session.set({recentReviews:rows})}
  })
  return
 }
 if(e.target.id==='destination'||el('employers').contains(e.target))return
 invalidate()
 if(e.target.id==='person'){source=null;showHistory()}
 if(['current','previous','older','person'].includes(e.target.id))resetEmployers()
 if(e.target.id==='notes'||e.target.id==='domain'){
  for(const input of el('checks').querySelectorAll('input'))input.checked=false
 }
}
el('review').onsubmit=async e=>{
 e.preventDefault()
 if(e.submitter?.hasAttribute('data-rescan'))return scanProfile(true)
 invalidate()
 const stamp=revision
 try{
  await verify(stamp)
  analyse(false)
 }catch(err){message(err.message);el('feedback').scrollIntoView()}
}
function analyse(restoring,snapshot){
  const r=role(),c=company()
  if(!r)throw Error('Select a locked role.')
  const extra=el('months').value
  const entered=el('years').value
  if(extra!==''&&entered!==''&&!Number.isInteger(Number(entered)))throw Error('Use whole years when adding months.')
  const evidence={years:extra===''?entered:String(Number(entered)+Number(extra)/12),domain:el('domain').value.trim(),notes:el('notes').value.trim(),conflict:el('conflict').checked,absent:Array.from(el('absent').querySelectorAll('input:checked'),n=>n.value)}
  if(!evidence.notes)throw Error('Enter professional evidence to review.')
  if(evidence.conflict&&!evidence.domain)throw Error('Enter the reported domain before marking a conflict.')
  if(source?.experience&&el('experience').value===source.experience)evidence.totalMonths=source.experienceMonths
  evidence.education=source?.education
  evidence.checks=Array.from(el('criteria').querySelectorAll('select'),s=>s.value)
  if(Number.isFinite(evidence.totalMonths)&&evidence.years!==''&&Number(evidence.years)*12>evidence.totalMonths+0.061){
   throw Error('Relevant experience exceeds the visible total. Verify and correct Total experience or relevant years before analysing.')
  }
  evidence.employers=[el('current').value,el('previous').value,el('older').value,...(source?.jobs||[]).map(j=>j.employer)].filter(Boolean)
  evidence.background=backgrounds(el('background'))
  evidence.profile=source
  evidence.mode=el('candidateMode').value
  evidence.location=el('candidateCity').value.trim()
  const results=snapshot?.savedScore?.confirmed!==undefined?snapshot:assess(c,r,evidence)
  el('reviewing').textContent=c.name+' · '+r.Title+' · v'+r.version+' / '+(el('person').value.trim()||url.split('/').at(-2))
  const wrap=el('findings'),summary=node('section','')
  summary.className='coverage'
  summary.append(node('h3',(el('person').value||url.split('/').at(-2))+' · '+(restoring?'Saved review':'Fit analysis')))
  showScore(summary,results,node)
  wrap.append(summary)
  const skillMap=new Map()
  for(const [type,items] of Object.entries(results.coverage)){
   for(const item of items)skillMap.set(type+' · '+item.term,{item,share:results.savedScore.rows.find(r=>r.title===type+' skills').share})
  }
  for(const [key,label,empty] of [
   ['flags','Missing / Not Matched','No missing or unmet requirements.'],
   ['matches','Green flags','No supporting evidence found yet.'],
   ['gaps','Needs verification','']
  ]){
   const entries=results[key]
   if(!entries.length&&!empty)continue
   const card=node('article','')
   card.className=key
   card.append(node('h3',label+' · '+entries.length))
   if(!entries.length)card.append(node('p',empty))
   for(const item of entries){
    const row=node('div','')
    row.className='evidence'
    row.append(node('strong',item.title))
    const skill=skillMap.get(item.title)
    if(skill){
     const {share,item:criterion}=skill
     const fmt=n=>String(Number(n.toFixed(2)))
     const sources=[...new Set(criterion.links.map(l=>l.section))]
     const label=key==='gaps'?fmt(share/2)+' / '+fmt(share)+' points pending':fmt(share*criterion.credit)+' / '+fmt(share)+' points'
     row.append(node('p',[label,...sources].join(' · ')))
     if(key!=='matches')row.append(node('p',item.reason))
     if(criterion.links.length)skillLinks(row,[criterion],node)
    }else{
     const scoring=results.savedScore.rows.find(r=>r.items.some(i=>i.group===key&&(
       item.title===r.title+' · '+i.term||item.title===r.title||
       r.title==='Relevant experience'&&['Verify relevant experience','Experience shortfall','Experience minimum met'].includes(item.title)||
       r.title==='Required domain'&&(item.title===i.term||item.title==='Domain conflict'))))
     if(scoring){
      const points=scoring.share
      const amount=key==='matches'?points*(scoring.items.find(i=>item.title===scoring.title+' · '+i.term)?.credit??scoring.items[0]?.credit??1):key==='gaps'?points/2:0
      row.append(node('p',Number(amount.toFixed(2))+' / '+Number(points.toFixed(2))+' points'+(key==='gaps'?' pending · included':'')))
     }else if(key==='gaps')row.append(node('p','Review only · 0 points'))
     row.append(node('p',item.reason))
     if(item.quote){
      const proof=node('details','')
      proof.className='citation'
      proof.append(node('summary','View evidence'),node('blockquote',item.quote))
      row.append(proof)
     }
    }
    if(key==='gaps'||item.reviewable){
     const select=document.createElement('select')
     select.setAttribute('aria-label','Review '+item.title)
     for(const [value,text] of [['gaps','Pending'],['matches','Confirmed'],['flags','Not Matched']])select.add(new Option(text,value))
     select.value=key
     select.oninput=e=>e.stopPropagation()
     select.onchange=e=>{
      e.stopPropagation()
      resolveReview(results,item,select.value)
      el('findings').replaceChildren()
      el('candidate').replaceChildren()
      analyse(false,results)
     }
     row.append(select)
    }
    card.append(row)
   }
   wrap.append(card)
  }
  const candidate={'Location':el('candidateCity').value.trim(),'Second previous company':el('older').value.trim(),'Work preference':el('candidateMode').value.trim(),'Current working company':el('current').value.trim(),'Previous working company':el('previous').value.trim(),'Experience':el('experience').value.trim(),'Status':el('status').value.trim(),'Ph No.':el('phone').value.trim(),'Mail id':el('mail').value.trim()}
  const card=el('candidate')
  card.append(node('h3',el('person').value.trim()||'Candidate details'))
  if(source?.headline)card.append(node('p',source.headline))
  if(source?.mentions&&!source.jobs?.length)card.append(node('p','Mentioned in About · '+source.mentions+'\nConfirm employment dates before assigning companies.'))
  if(source){
   if(source.jobs?.length){
    const history=node('details','')
    history.append(node('summary','Work history · '+source.jobs.length+' positions'))
    for(const job of source.jobs)history.append(node('p',job.employer+' · '+job.title+'\n'+job.dates+((job.omitted??job.excluded)?' · Excluded from total':!job.valid?' · Check dates':'')))
    if(!source.current)card.append(node('p','No visible role marked Present. Latest ended position · '+source.jobs[0].employer+' · '+source.jobs[0].dates))
    card.append(history)
    card.append(node('p','Visible work history · '+(source.experience||'Check dates')+'. Shared months count once. Internships and apprenticeships '+(source.includeTraining?'included.':'excluded.')+(source.incomplete?' Some dates or roles are missing. Verify the total before saving.':'')))
   }
   if(source.skills?.length){
    const list=node('details','')
    list.append(node('summary','Skills · '+source.skills.length+(source.skillCount>=source.skills.length?' of '+source.skillCount:'')+' shown'),node('p',source.skills.join(' · ')))
    card.append(list)
    if(source.skillCount>source.skills.length)card.append(node('p','Open Show all skills in this tab. Select All, scroll to load the list, then click Merge visible skills & analyse above.'))
   }
   if(source.education?.length)card.append(node('p','Education\n'+source.education.join('\n')))
   const missing=['Experience','Skills'].filter(s=>!source.sections.includes(s))
   if(missing.length){
    const hint=node('p','Not loaded · '+missing.join(' and ')+'. Scroll to these sections on LinkedIn, expand About and read again before interpreting gaps.')
    hint.className='hint';card.append(hint)
   }
  }
  for(const [k,v] of Object.entries({...candidate,'LinkedIn ID':url})){
   const row=node('p','')
   row.append(node('strong',k),document.createElement('br'),document.createTextNode(v||'—'))
   el('candidate').append(row)
  }
  output=record(c,r,url,el('person').value.trim(),evidence.years,evidence.domain,results,candidate)
  showHistory()
  route();showExclusion();el('results').hidden=false;el('actions').hidden=false;el('add').disabled=!selectedBook();el('evidenceEdit').open=false
  if(!restoring){
   remember(c,r,results).catch(()=>message('Analysis ready. Could not save this review for reload.'))
   el('results').focus({preventScroll:true});if(fixed)window.scrollTo(0,0);else el('excelBar').scrollIntoView()
  }
}
function finalStatus(){
 return [el('status').value.trim(),el('includeFit').checked?el('fit').value:''].filter(Boolean).join(' · ')
}
el('fit').onchange=el('includeFit').onchange=()=>{
 const id=activeReview,fit=el('fit').value,include=!!fit&&el('includeFit').checked
 if(id)navigator.locks.request('recent-reviews',async()=>{
  const rows=await recent(),row=rows.find(x=>x.id===id)
  if(row){Object.assign(row,{fit,include});await session.set({recentReviews:rows})}
 }).catch(()=>message('Could not remember manual assessment.'))
 el('includeFit').disabled=!el('fit').value
 if(!el('fit').value)el('includeFit').checked=false
 el('preview').textContent='Excel Status · '+(finalStatus()||'Blank')
 stampBook()
}

function download(bytes,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
 link.download=name+'.xlsx'
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
let files=[]
const list=async()=> (await local.get('books')).books||[]
setupExcelDesk({list,verifyAccount,download,companies:()=>catalog?.companies||[]})
function roleKey(){
 const r=role()
 return r?JSON.stringify([company().id,r.root||r.id]):''
}
const bound=(all,key)=>all.find(b=>b.defaults?.includes(key))
function suggested(all){
 const part=t=>t.trim().replace(/[\s\\/:*?"<>|\x00-\x1f]+/g,'_').slice(0,36).replace(/^[._]+|[._]+$/g,'')||'Candidates'
 const base=part(company().name)+'_'+part(role().Title)
 const prefix=base.toLowerCase()+'_'
 let i=1
 for(const b of all){
  const suffix=b.name.slice(prefix.length)
  if(b.name.toLowerCase().startsWith(prefix)&&/^\d{1,7}$/.test(suffix))i=Math.max(i,Number(suffix)+1)
 }
 let name=base+'_'+i
 while(all.some(b=>b.name.toLowerCase()===name.toLowerCase()))name=base+'_'+(++i)
 return name
}
let draft=null
const selectedBook=()=>el('destination').value==='new-role'?draft:files.find(b=>b.id===el('destination').value)
function destinations(preferred){
 const key=roleKey(),saved=bound(files,key)
 draft=key&&!saved?{id:'new-role',name:suggested(files),rows:[]}:null
 const choices=files.map(b=>[b.id,b.name+'.xlsx · '+b.rows.length+(b===saved?' · Default':'')])
 if(draft)choices.push([draft.id,draft.name+'.xlsx · New default'])
 options('destination','Select workbook',choices)
 el('destination').value=choices.some(([id])=>id===preferred)?preferred:saved?.id||draft?.id||''
 describe()
}
function describe(){
 drawLock()
 const b=selectedBook(),key=roleKey()
 el('bookName').placeholder=key?suggested(files):'e.g. Pune engineering'
 const custom=key&&b&&b!==draft&&b!==bound(files,key)
 el('pin').hidden=!custom
 el('bookHint').textContent=!b?'':!key?'Select a role to see its default.':custom?'One-time choice. The default stays unchanged.':b===draft?'Created on the first Add to Excel for this role.':'Default for this company and role.'
}
el('pin').onclick=async()=>{
 const key=roleKey(),id=selectedBook()?.id
 if(!key||!id||id==='new-role')return
 try{
  await navigator.locks.request('review-log',async()=>{
   const all=await list(),target=all.find(b=>b.id===id)
   if(!target||roleKey()!==key||selectedBook()?.id!==id)throw Error('Selection changed. Choose the file again.')
   for(const b of all)b.defaults=(b.defaults||[]).filter(k=>k!==key)
   target.defaults.push(key)
   await local.set({books:all})
   await renderBooks(roleKey()===key?id:undefined)
   stampBook()
  })
 }catch(e){el('bookHint').textContent=e.message}
}
const stampBook=()=>{describe();el('add').disabled=!output||!selectedBook();route()}
function route(){
 el('route').textContent=[company()?.name,role()&&role().Title+' · v'+role().version,selectedBook()?'→ '+selectedBook().name+'.xlsx · Candidates':'Choose a workbook to save'].filter(Boolean).join('\n')
}
el('manage').onclick=()=>{el('requirements').open=true;if(fixed){el('lock').focus();el('lock').scrollIntoView({block:'center'});return}el('books').open=true;el('destination').focus();el('destination').scrollIntoView({block:'center'})}
el('destination').onchange=()=>{stampBook();el('bookMsg').textContent=''}
function selectFile(id){
 el('destination').value=id
 stampBook()
 el('bookMsg').textContent=selectedBook()?selectedBook().name+'.xlsx selected.':'Select or create a workbook.'
}
async function renderBooks(preferred){
 files=await list()
 const old=el('destination').value
 destinations(preferred??old)
 if(old!==el('destination').value)stampBook()
 el('count').textContent=files.length
 el('files').replaceChildren()
 for(const book of files){
  const box=node('article',''),controls=node('div','')
  controls.className='controls'
  const contexts=[...new Set(book.rows.map(r=>r.context||[r.values.Company,r.values.Role].filter(Boolean).join(' · ')).filter(Boolean))]
  box.append(node('strong',book.name+'.xlsx'),node('p',book.rows.length+' rows · '+new Date(book.at).toLocaleDateString()),node('p',contexts.slice(0,3).join('\n')+(contexts.length>3?'\n+'+(contexts.length-3)+' more':'')),controls)
  for(const label of ['Use','Download','Delete']){
   const btn=node('button',label)
   controls.append(btn)
   btn.onclick=async()=>{
    try{
     if(fixed&&(label==='Use'||(label==='Delete'&&book.id===fixed.book)))throw Error('Unlock the selection before changing its workbook.')
     if(label==='Use'){selectFile(book.id);return}
     if(label==='Delete'&&!confirm('Delete '+book.name+'.xlsx and all '+book.rows.length+' account rows? Downloaded copies remain.'))return
     await navigator.locks.request('review-log',async()=>{
      const all=await list(),fresh=all.find(f=>f.id===book.id)
      if(!fresh||fresh.at!==book.at)throw Error('File changed. Check the list and retry.')
      if(label==='Download')download(workbook(globalThis.XLSX,fresh.rows),fresh.name)
      else{
       if((await savedLock())?.book===book.id)throw Error('Unlock this workbook first.')
       await local.set({books:all.filter(f=>f.id!==book.id)})
       await renderBooks()
       el('bookMsg').textContent='Deleted '+book.name+'.xlsx from this browser.'
      }
     })
    }catch(e){el('bookMsg').textContent=e.message}
   }
  }
  el('files').append(box)
 }
}
async function create(file){
 if(fixed)return
 try{
  const name=(el('bookName').value.trim()||file?.name||(role()?suggested(await list()):'')).replace(/\.xlsx$/i,'').trim()
  if(!name||name.length>80||/[\\/:*?"<>|]/.test(name))throw Error('Enter a valid file name up to 80 characters.')
  const rows=file?await importRows(file):[]
  if(file&&!confirm('Copy '+rows.length+' candidate rows to '+name+'.xlsx in this browser? Only candidate column values will be imported.'))return
  await navigator.locks.request('review-log',async()=>{
   const all=await list()
   if(fixed)return
   if(all.some(b=>b.name.toLowerCase()===name.toLowerCase()))throw Error('Name already exists. Use the existing file or choose another name.')
   const id=crypto.randomUUID()
   await local.set({books:[...all,{id,name,rows,at:Date.now()}]})
   await renderBooks(id);selectFile(id);el('bookName').value=''
  })
 }catch(e){el('bookMsg').textContent=e.message}
}
el('create').onclick=()=>create()
el('import').onclick=()=>el('file').click()
el('file').onchange=()=>{const file=el('file').files[0];if(file)create(file);el('file').value=''}
async function initBooks(){
 await navigator.locks.request('review-log',async()=>{
  if(!(await local.get('books')).books){
   const rows=await values()
   await local.set({books:[{id:'initial',name:'Hire4U Candidates',rows,at:Date.now()}]})
   if(rows.length)await local.remove('reviews')
  }
  await renderBooks()
 })
}
function decisionId(){
 if(!role()||!url)return ''
 const canonical=url.replace(/(\/sales\/(?:lead|people)\/[^,]+),.*$/,'$1/')
 return 'decision:'+JSON.stringify([company().id,role().id,canonical])
}
async function showDecision(){
 const key=decisionId()
 if(!key)return false
 let d=(await local.get(key))[key]
 if(!d){
  const old=files.find(b=>b.rows.some(row=>row.key===JSON.stringify([company()?.id,role()?.id,url])))
  if(old)d={accepted:true,book:old.name,at:old.at}
 }
 if(key!==decisionId())return true
 if(!d)return false
 invalidate()
 el('work').hidden=true;el('actions').hidden=true
 el('decision').hidden=false
 const card=el('decision')
 card.className=d.accepted?'accepted':'rejected'
 const art=node('div','')
 art.className='illustration'
 const image=node('img','')
 image.src=d.accepted?'celebrate.png':'robot.png'
 image.alt=''
 art.append(image)
 if(d.accepted)for(let i=0;i<14;i++){
  const dot=node('i','')
  dot.style.left=(5+i*7)+'%'
  dot.style.animationDelay=(i%5)*.11+'s'
  art.append(dot)
 }
 card.replaceChildren(art,node('h2',d.accepted?'✓ Accepted':'✕ Rejected'),node('strong',company().name+' · '+role().Title),node('p',url.split('/').at(-2)),node('p',d.accepted?'Added to '+d.book+'.xlsx':'Rejected for this role only'),node('small',new Date(d.at).toLocaleDateString()))
 window.scrollTo(0,0)
 return true
}
el('reject').onclick=async()=>{
 const key=decisionId(),stamp=revision
 if(!output||!key)return
 try{
  await navigator.locks.request('review-log',async()=>{
   await verify(stamp)
   if(key!==decisionId()||(await local.get(key))[key])throw Error('Review changed. Check this profile again.')
   if((await savedLock())?.token!==fixed?.token||stamp!==revision)throw Error('Selection changed. Refresh first.')
   await local.set({[key]:{accepted:false,at:Date.now()}})
   if(decisionId()===key)await showDecision()
  })
 }catch(e){message(e.message)}
}
el('add').onclick=async()=>{
 if(!output||!el('review').reportValidity())return
 const decisionKey=decisionId()
 const stamp=revision,entry=output,dest=selectedBook()?.id,key=roleKey(),destName=selectedBook()?.name
 if(!dest)return
 el('add').disabled=true
 try{
  await navigator.locks.request('review-log',async()=>{
   if((await local.get(decisionKey))[decisionKey])throw Error('Already reviewed for this role.')
   const selected=company(),locked=role()
   const latest=(await loadCompanies()).find(c=>c.id===selected?.id)
   if(!latest||latest.revision!==selected.revision||!latest.roles.some(r=>r.id===locked?.id&&r.version===locked.version&&r.locked===locked.locked)){
    throw Error('Company or role changed. Refresh roles and review again before saving.')
   }
   const all=await list()
   let book=all.find(b=>b.id===dest)
   if(dest==='new-role'){
    if(!key||key!==roleKey()||bound(all,key)||suggested(all)!==destName)throw Error('Destination changed. Check the selected workbook and retry.')
    book={id:crypto.randomUUID(),name:destName,rows:[],defaults:[key]}
    all.push(book)
   }
   if(!book)throw Error('Select an existing workbook.')
   const identity=s=>profileUrl(s).replace(/(\/sales\/(?:lead|people)\/[^,]+),.*$/,'$1/')
   if(book.rows.some(r=>r.key===entry.key||(r.key&&JSON.stringify([selected.id,locked.id,r.values['LinkedIn profile']])===r.key&&identity(r.values['LinkedIn profile'])===identity(url))||(!r.key&&r.values.Role?.trim().toLowerCase()===locked.Title.toLowerCase()&&identity(r.values['LinkedIn profile'])===identity(url))))throw Error('Profile already listed for this role in '+book.name+'.xlsx.')
   const serial=book.rows.reduce((n,r,i)=>Math.max(n,Number(r.candidate?.['Sl. No'])||i+1),0)+1
   book.rows.push({...entry,candidate:{...entry.candidate,Status:finalStatus(),'Sl. No':serial}})
   book.at=Date.now()
   const bytes=workbook(globalThis.XLSX,book.rows)
   await verify(stamp)
   const active=await savedLock()
   if(active&&!fixed)throw Error('Another selection is locked. Refresh roles or lock your current selection before saving.')
   if(fixed&&(fixed.token!==active?.token||dest!==fixed.book||locked.id!==fixed.role||selected.id!==fixed.company))throw Error('Locked selection changed. Check the destination again.')
   if(decisionKey!==decisionId()||selectedBook()?.id!==dest)throw Error('Confirm this destination and review again.')
   if(revision!==stamp)throw Error('Profile changed. Review again.')
   await local.set({books:all,[decisionKey]:{accepted:true,book:book.name,at:Date.now()}})
   if(decisionKey===decisionId())await showDecision()
   download(bytes,book.name)
  })
 }catch(err){message(err.message);el('add').disabled=!output||!selectedBook()}
 el('feedback').scrollIntoView()
}

function block(reason){
 el('excelDesk').close()
 ready=false
 el('app').hidden=true
 el('welcome').hidden=false
 el('authMsg').textContent=reason
 el('enter').textContent='Reconnect'
 el('enter').onclick=()=>location.reload()
}
el('logout').onclick=async()=>{
 block('Signed out of the panel.')
 await chrome.storage.session.remove('connectedPanel');await chrome.tabs.create({url:'https://hire4u-research-studio.sunnydumpling2.chatgpt.site/signout-with-chatgpt?return_to=%2F'})
 location.reload()
}
el('enter').onclick=async()=>{
 el('enter').disabled=true
 el('authMsg').textContent='Checking your workspace…'
 try{
  el('email').textContent=await connect(block,t=>el('syncState').textContent=t)
  el('syncState').textContent='Connected'
  const companies=await loadCompanies()
  if(companies.length)catalogCache={companies,at:Date.now()}
  await initBooks()
  await refresh(true)
  el('welcome').hidden=true
  el('app').hidden=false
  ready=true;await chrome.storage.session.set({connectedPanel:true})
  window.scrollTo(0,0)
 }catch(e){el('authMsg').textContent=e.message}
 finally{el('enter').disabled=false}
}
async function resume(reset=false){
 if(!ready)return
 try{await verifyAccount();if(ready)await refresh(reset)}catch(e){block(e.message)}
}
chrome.storage.onChanged.addListener((changes,area)=>{
 if(ready&&area==='session'&&Object.keys(changes).some(k=>k.startsWith('employer:')||k.startsWith('sector:')))renderLinkedEmployers()
})
chrome.tabs.onUpdated.addListener((id,change)=>{if(id===tabId&&(change.url||change.status)&&ready)refresh().catch(e=>block(e.message))})
chrome.tabs.onActivated.addListener(({tabId:id})=>{if(id===tabId)resume()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume()})
setInterval(()=>{if(ready&&!document.hidden)verifyAccount().catch(e=>block(e.message))},60000)
chrome.storage.session.get('connectedPanel').then(x=>{if(x.connectedPanel)el('enter').click()})
