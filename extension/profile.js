// Chrome serializes this function into the active tab's isolated world.
export function readVisibleProfile(expected) {
 const details=/^\/in\/[^/]+\/details\/skills\/?$/i.test(location.pathname)
 const url=location.origin+location.pathname.replace(/\/details\/skills\/?$/i,'/').replace(/\/?$/,'/')
 if(url!==expected||!/^https:\/\/www\.linkedin\.com\/(?:in|sales\/lead|sales\/people)\/[^/]+\/$/.test(url)||document.hidden||window!==top)
  return {error:'Return to the same profile and try again.'}
 const sales=url.includes('/sales/')
 const main=document.querySelector('main,[role="main"],#profile-container')||
  (sales&&document.querySelector('[data-x--lead--name],[data-sn-view-name^="feature-lead-"]')?document.body:null)
 if(!main||main.matches('[aria-busy=true]'))return {error:'Wait for the profile to load, then try again.',pending:true}
 const ignored='aside,nav,footer,button,[role=button],[role=dialog],script,style,svg,[hidden],[inert],.visually-hidden,.sr-only,[aria-busy=true],[class*="artdeco-modal"]'
 function visible(e){
  if(!e||e.closest(ignored)||!e.getClientRects().length)return false
  for(let a=e;a&&a!==document.body;a=a.parentElement){
   const s=getComputedStyle(a)
   if(s.visibility!=='visible'||s.opacity==='0'||s.clipPath==='inset(50%)'||s.contentVisibility==='hidden')return false
  }
  return true
 }
 const clean=s=>s.replace(/[\u200b-\u200f]/g,'').replace(/\s+/g,' ').trim()
 const find=(sel)=>[...main.querySelectorAll(sel)].find(visible)
 if(details){
  const root=find('[id^="com.linkedin.sdui.profile.card."][id$="SkillDetails"]')
  if(!root)return {error:'Wait for the Skills list to load and retry.'}
  const owner=[...root.querySelectorAll('a[href*="/details/skills/"]')].map(a=>a.href.split('/details/skills/')[0]+'/')
  if(owner.some(link=>link!==expected))return {error:'The skills page does not match this profile. Return to the profile and retry.'}
  const labels=new Map()
  for(const row of root.querySelectorAll('[componentkey^="entity-collection-item-"]')){
   const p=row.querySelector('[componentkey^="com.linkedin.sdui.profile.skill("] p')
   if(!visible(p)||p.closest('[role=listitem]'))continue
   const label=clean(p.innerText)
   if(label&&label.length<=150)labels.set(label.toLowerCase(),label)
  }
  if(!labels.size)return {error:'No visible skill names. Select All and scroll to load the list.'}
  return {url,details:true,skills:[...labels.values()]}
 }
 const topcard=find('[id^="com.linkedin.sdui.profile.card."][id$="Topcard"] section')||
  find('[componentkey^="ProfileVerificationTriggerRef-"] h2')?.closest('section')||
  find('a[href*="/overlay/contact-info"]')?.closest('section')
 const identity=topcard?.querySelector('a[componentkey^="ProfileVerificationTriggerRef-"][href*="/in/"]')
 if(identity&&url.includes('/in/')&&identity.pathname.replace(/\/?$/,'/').toLowerCase()!==location.pathname.replace(/\/?$/,'/').toLowerCase())
  return {error:'The profile card is still changing. Wait for the new name and retry.'}
 const topName=topcard?.querySelector('h1,h2')
 const leadName=sales&&find('[data-x--lead--name],h1[data-anonymize="person-name"]')
 const salesHeader=leadName&&leadName.closest('section,header')
 const geo=salesHeader?.querySelector?.('[data-x--lead-profile-card--headline]')?.nextElementSibling?.firstElementChild
 const header=salesHeader||topcard||find('h1')?.closest('section,header')||main
 const geoField=[...header.querySelectorAll('[data-anonymize=location],.text-body-small.inline.t-black--light.break-words,[data-field=location],[data-testid=location], [itemprop=address]')].find(visible)
 const geoContact=[...header.querySelectorAll('a[href*="contact-info"]')].find(visible)
 let near=geoContact?.previousElementSibling||geoContact?.parentElement?.previousElementSibling
 if(near&&/^[·•|\s]*$/.test(clean(near.innerText)))near=near.previousElementSibling
 const region=clean((visible(geo)?geo:geoField||(visible(near)&&near.matches('span,p')?near:null))?.innerText||'').replace(/[·•]\s*$/,'').trim()
 const locationText=region.length<=150&&!/connections|followers|message/i.test(region)?region:''
 const name=leadName||(visible(topName)&&topName)||find('h1 [data-anonymize=person-name],h1[data-anonymize=person-name]')||[...main.querySelectorAll('h1')].find(h=>visible(h)&&!h.closest('[data-sn-view-name^="feature-"],#about-section')&&!/^(about|experience|education|skills)$/i.test(clean(h.innerText)))||[...main.querySelectorAll('[data-anonymize=person-name]')].find(n=>visible(n)&&!n.closest('li,[data-sn-view-name^=feature-],#experience-section'))||find('[data-view-name="profile-top-card"] h2, a[href*="overlay/contact-info"] h2')
 const person=clean(name?.innerText||'').slice(0,120)
 if(sales&&!person&&find('[data-sn-view-name^="feature-lead-"],[data-sn-view-name="feature-about-lead"]'))
  return {error:'Waiting for the candidate header. Return to the full lead profile and retry.',pending:true}
 const employers=[],contacts=[],jobs=[],education=[],skills=[]
 let skillCount=0
 const entries=card=>[...card.querySelectorAll('[componentkey^="entity-collection-item-"]')].filter(visible).map(row=>[...row.querySelectorAll('p')].filter(visible).map(p=>clean(p.innerText)).filter(Boolean)).filter(lines=>lines.length)
 const training=/\b(?:interns?|internships?|apprentices?|apprenticeships?)\b/i
 const months=new Set()
 const now=new Date(),today=now.getFullYear()*12+now.getMonth()
 let incomplete=false
 function month(value){
  if(/^(present|current|now)$/i.test(value))return today
  const match=value.match(/^([a-z]+) ((?:19|20)\d{2})$/i)
  if(!match)return NaN
  const index='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(match[1].slice(0,3).toLowerCase())
  return index<0?NaN:Number(match[2])*12+index
 }
 function addJob(employer,title,start,finish,type){
  const current=/^(present|current|now)$/i.test(finish)
  const a=month(start),b=month(finish)
  const end=Number.isFinite(b)?b:Number(finish.slice(-4))*12
  const excluded=training.test(title+' '+type)
  const valid=Number.isFinite(a)&&Number.isFinite(b)&&a<=b&&a<=today
  if(!excluded&&valid){
   for(let i=a;i<=Math.min(b,today);i++)months.add(i)
  }else if(!excluded)incomplete=true
  jobs.push({employer,title,dates:start+' – '+finish,current,end,excluded,valid,firstMonth:a,lastMonth:Math.min(b,today)})
  if(!excluded)employers.push({employer,current,end})
 }
 function positions(lines){
  const dates=/^((?:[A-Za-z]{3,9} )?(?:19|20)\d\d)\s*[-–—]\s*((?:[A-Za-z]{3,9} )?(?:19|20)\d\d|present|current|now)(?:\s*[·•]|$)/i
  const first=lines.findIndex(t=>dates.test(t))
  if(first<2)return
  const duration=/^\d+\s*(?:yrs?|years?|mos?|months?)\b/i
  const kind=/^(?:full.time|part.time|contract|freelance|internship|temporary|self.employed|apprenticeship|seasonal)(?:\s*·|$)/i
  const group=first>2&&(duration.test(lines[1])||kind.test(lines[1]))
  if(first>2&&!group)return
  const employer=(group?lines[0]:lines[1]).split(/\s*[·•]\s*/)[0]
  if(!employer||kind.test(employer)||duration.test(employer)||employer.length>150)return
  for(let i=first;i<lines.length;i++){
   const m=dates.exec(lines[i])
   if(!m)continue
   const title=group?lines[i-(kind.test(lines[i-1])?2:1)]:lines[0]
   const type=group?(kind.test(lines[i-1])?lines[i-1]:lines[1]):lines[1].split(/[·•]/).slice(1).join(' ')
   const prior=jobs.length
   addJob(employer,title,m[1],m[2],type)
   const next=lines.findIndex((t,k)=>k>i&&dates.test(t))
   if(jobs.length>prior)jobs.at(-1).description=lines.slice(i+1,next<0?undefined:next-(kind.test(lines[next-1])?2:1)).join('\n').slice(0,3000)
   if(!group)break
  }
 }
 function contact(root){
  if(!visible(root))return
  for(const line of root.innerText.split('\n')){
   const value=clean(line)
   if(value.length<180)contacts.push(value)
  }
 }
 for(const region of main.querySelectorAll('[data-anonymize=email],[data-anonymize=phone],[data-anonymize=phone-number],[data-view-name=contact-info],.pv-contact-info,a[href^="mailto:"],a[href^="tel:"]')){
  if(!region.closest('aside,nav,footer,li,article'))contact(region)
 }
 function companyPage(row){
  for(const link of row.querySelectorAll('a[href]')){
   const account=link.pathname.match(/^\/sales\/company\/(\d+)\/?$/)
   if(account&&link.origin===location.origin)return location.origin+'/company/'+account[1]+'/'
   if(link.origin!==location.origin||!/^\/(company|school)\/[a-z0-9_.%-]+\/(?:home\/|about\/)?$/i.test(link.pathname.replace(/\/?$/,'/')))continue
   return link.origin+link.pathname.split('/').slice(0,3).join('/')+'/'
  }
  return ''
 }
 function employment(card){
  if([...card.querySelectorAll('a,button')].some(e=>visible(e.parentElement)&&/show all.*experience/i.test(e.innerText)))incomplete=true
  for(const row of card.querySelectorAll('[componentkey^="entity-collection-item-"]')){
   if(!visible(row))continue
   const lines=[...row.querySelectorAll('p')].filter(visible).map(p=>clean(p.innerText)).filter(Boolean)
   const count=jobs.length
   positions(lines)
   const link=companyPage(row)
   for(const job of jobs.slice(count))job.link=link
   if(jobs.length===count)incomplete=true
  }
  if(jobs.length)return
  const selector='[data-anonymize=company-name],[data-field=company],a[href*="/company/"],.t-14.t-normal:not(.t-black--light)'
  const added=new Set()
  for(const item of card.querySelectorAll(selector)){
   if(!visible(item))continue
   const row=item.closest('li,[data-view-name="experience-item"],article,.profile-position')
   if(!row||!card.contains(row)||added.has(row))continue
   const text=row.innerText
   const current=/[–—-]\s*(?:present|current|now)\b/i.test(text)
   const end=text.match(/(?:19|20)\d{2}\s*[–—-]\s*(?:[a-z]+\s+)?((?:19|20)\d{2})/i)
   if(!current&&!end)continue
   const line=item.innerText.split('\n').map(clean).find(Boolean)||''
   if(item.matches('a')&&item.querySelector('img'))continue
   if(item.matches('.t-14')&&!/·/i.test(line)&&item.closest('li')?.parentElement.closest('li'))continue
   const employer=clean(line.split(/\s*[·•]\s*/)[0])
   if(!employer||employer.length>150||/@|https?:|\b(?:yrs?|mos?|years?|months?|present)\b/i.test(employer))continue
   added.add(row)
   const date=text.match(/\b((?:[a-z]{3,9} )?(?:19|20)\d\d)\s*[–—-]\s*((?:[a-z]{3,9} )?(?:19|20)\d\d|present|current|now)\b/i)
   if(date){
    const prefix=text.slice(0,date.index).split('\n').map(clean).filter(Boolean)
    addJob(employer,prefix.find(t=>t!==line)||'Position',date[1],date[2],prefix.join(' '))
    jobs.at(-1).link=companyPage(row)
    jobs.at(-1).description=text.slice(date.index+date[0].length).split('\n').slice(1).join('\n').slice(0,3000)
   }else incomplete=true
  }
 }
 const sections=[],parts=[],seen=new Set()
 let limited=false
 function collect(label,root,heading,limit){
  if(!root||!visible(root))return
  const lines=[]
  // Keep inline text together, while separating lines of employment history.
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT)
  let block=null,buffer=''
  function flush(){
   const line=clean(buffer);buffer=''
   if(!line||line===person||seen.has(line)||/^(about|experience|skills|more|see more|show all.*|….*more|\d+ endorsements?|endorse|message|connect)$/i.test(line))return
   if(label==='About'&&line.length<180&&/^(?:(?:my )?(?:email|e-mail|phone|mobile|tel|contact|call|whatsapp)\s*[:.-]?\s*)?(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d ().-]{7,}\d)$/i.test(line))contacts.push(line)
   if(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/|(?:\+?\d[\s().-]*){9,}/i.test(line))return
   seen.add(line);lines.push(line)
   if(label==="Skills"&&line.length<=150&&!/^skills\s*\(|^endorsed by|^\d+ experiences? at/i.test(line))skills.push(line)
  }
  while(walker.nextNode()){
   const t=walker.currentNode,e=t.parentElement
   if(t.nodeType===1){if(t.tagName==='BR')flush();continue}
   if(heading?.contains(t)||!t.textContent.trim()||!visible(e))continue
   const range=document.createRange();range.selectNodeContents(t)
   const box=range.getBoundingClientRect()
   if(!box.width||!box.height)continue
   let a=e,clipped=false
   while(a&&root.contains(a)){
    const s=getComputedStyle(a)
    if(['hidden','clip'].includes(s.overflowY)&&box.bottom>a.getBoundingClientRect().bottom+2){clipped=true;break}
    a=a.parentElement
   }
   if(clipped){limited=true;continue}
   let b=e
   while(b!==root&&getComputedStyle(b).display.startsWith('inline'))b=b.parentElement
   if(b!==block){flush();block=b}
   if(/[\p{L}\p{N}]$/u.test(buffer)&&/^[\p{L}\p{N}]/u.test(t.textContent))buffer+=' '
   buffer+=t.textContent
  }
  flush()
  if(!lines.length)return
  const text=lines.join('\n')
  if(text.length>limit)limited=true
  sections.push(label);parts.push(text.slice(0,limit))
 }
 // Sales Navigator includes related people and account summaries inside the
 // profile. Read named fields within each lead section, never the whole card.
 const shown=(root,selector)=>[...(root?.querySelectorAll(selector)||[])].filter(visible)
 const value=e=>visible(e)?clean(e.innerText):''
 function salesSection(label){
  if(!sales)return false
  const selectors={
   About:'#about-section,[data-sn-view-name="feature-about-lead"]',
   Experience:'#scroll-to-experience-section,[data-sn-view-name="feature-lead-experience"]',
   Education:'[data-sn-view-name="feature-lead-education"],#education-section',
   Skills:'[data-sn-view-name="feature-lead-skills"],#skills-section'
  }
  const cards=shown(main,selectors[label])
  if(!cards.length)return false
  const rows=new Set()
  if(label==='About'){
   const blurb=shown(cards[0],'[data-anonymize="person-blurb"],p')[0]
   if(!blurb)return false
   collect(label,blurb,null,2700)
   return sections.includes(label)
  }
  if(label==='Education'){
   for(const card of cards)for(const school of shown(card,'[data-anonymize="education-name"],li h3')){
    const record=[value(school),...shown(school.closest('li'),'p').map(value)].filter(Boolean).join(' · ')
    if(record&&!education.includes(record))education.push(record)
   }
   if(!education.length)return false
   sections.push(label)
   return true
  }
  if(label==='Skills'){
   for(const card of cards)for(const row of shown(card,'li')){
    const skill=value(shown(row,'p,[data-anonymize="skill-name"]')[0])
    if(skill&&skill.length<=150&&!/^\d+ endorsements?$/i.test(skill))rows.add(skill)
   }
   if(!rows.size)return false
   skills.push(...new Map([...rows].map(s=>[s.toLowerCase(),s])).values())
   const controls=cards.flatMap(card=>[...card.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.innerText))
   const more=controls.some(t=>/show (?:all|more)/i.test(t))&&!controls.some(t=>/show less/i.test(t))
   if(!more&&controls.some(t=>/show less/i.test(t)))skillCount=skills.length
   if(more)limited=true
   rows.clear()
   for(const skill of skills)rows.add(skill)
  }
  if(label==='Experience'){
   const card=cards[0]
   const dated=/^((?:[a-z]{3,9} )?(?:19|20)\d\d)\s*[–—-]\s*((?:[a-z]{3,9} )?(?:19|20)\d\d|present|current|now)\b/i
   const titles=shown(card,'[data-anonymize="job-title"]')
   if(!titles.length)return false
   for(const title of titles){
    const role=title.closest('li')
    if(!role)continue
    const entry=role.closest('[class*="_experience-entry_"]')||
     (role.querySelector('[data-anonymize="company-name"]')?role:role.parentElement.closest('li'))
    if(!entry||!card.contains(entry))continue
    const employer=value(shown(entry,'[data-anonymize="company-name"]')[0])
    const position=value(title)
    if(!employer||!position)continue
    const own=sel=>shown(role,sel).filter(e=>e.closest('li')===role&&!e.closest('[data-sn-view-name^="feature-account"],[class*="_insights-container_"]'))
    const date=own('p,span,time').map(e=>({e,m:dated.exec(value(e))})).find(d=>d.m)
    const place=date?.e.closest('p')?.nextElementSibling
    const city=place?.matches('p:not([data-anonymize])')?value(place):''
    const description=own('[data-anonymize="person-blurb"]').map(value).filter(s=>s&&!/@|https?:|(?:\+?\d[\s().-]*){9,}/.test(s)).join('\n')
    const industry=value(shown(entry,'[data-sn-view-name="feature-account-iq-insight"] [class*="_company-info-container_"] > span')[0])
    const link=companyPage(entry)
    if(date)addJob(employer,position,date.m[1],date.m[2],'')
    else{
     incomplete=true
     jobs.push({employer,title:position,dates:'Dates unavailable',valid:false,current:false,end:0,excluded:training.test(position)})
    }
    const job=jobs.at(-1)
    Object.assign(job,{link,city,description,industry})
    rows.add([position,employer,job.dates,city,description].filter(Boolean).join('\n'))
   }
   const count=Number(card.innerText.match(/worked for (\d+) different companies/i)?.[1])
   if(count>new Set(jobs.map(j=>j.employer)).size||jobs.length<titles.length)incomplete=true
   if(!rows.size)return false
  }
  const text=[...rows].join('\n'),limit=label==='Skills'?2700:9000
  sections.push(label);parts.push(text.slice(0,limit))
  if(text.length>limit)limited=true
  return true
 }
 const intro=[...(topcard?.querySelectorAll('p')||[])].find(e=>visible(e)&&!e.closest('video,[class*="vjs-"],[role=dialog]')&&/^[\p{L}\p{N}]/u.test(clean(e.innerText))&&!/modal window|dialog window|followers|connections|contact info/i.test(e.innerText)&&e.nextElementSibling?.querySelector('p'))
 collect('Headline',(salesHeader&&shown(salesHeader,'[data-anonymize=headline],[data-x--lead-profile-card--headline]')[0])||intro||find('[data-anonymize=headline],.text-body-medium.break-words,[data-view-name="profile-headline"],[data-field="headline"]'),null,300)
 for(const label of ['About','Experience','Skills','Education']){
  if(salesSection(label))continue
  const id=label.toLowerCase()
  const heading=[...main.querySelectorAll('h2,h3,[role=heading]')].find(h=>visible(h)&&(clean(h.innerText).toLowerCase().replace(/\s*\([\d,]+\)$/,'')===id||id==='experience'&&/^(?:.+[’']s |work |professional )experience$/i.test(clean(h.innerText))))
  const marker=main.querySelector('#'+id+',#profile-'+id+',[data-view-name=profile-'+id+']')||heading
  if(!marker)continue
  let card=marker.closest('section,#profile-experience,#profile-about,#profile-skills,[data-view-name="profile-card"],[data-view-name="profile-'+id+'"]')
  if(!card&&heading){
   card=heading.parentElement
   while(card&&card!==main&&clean(card.innerText).toLowerCase()===id)card=card.parentElement
  }
  if(!card||card===main||!main.contains(card)||card.querySelector('h1')||[...card.querySelectorAll('h2')].filter(visible).length>1)continue
  if(id==='experience')employment(card)
  if(id==='education'){
   for(const row of entries(card))education.push(row.slice(0,3).join(' · '))
   if(!education.length){
    for(const row of shown(card,'li')) {
     const school=shown(row,'[data-anonymize="education-name"],a[href*="/school/"],h3,.t-bold').find(e=>value(e))
     if(!school)continue
     const record=[...new Set([value(school),...shown(row,'p,.t-14,time').map(value)].filter(Boolean))].join(' · ')
     if(!education.includes(record))education.push(record)
    }
   }
   if(education.length)sections.push(label)
   continue
  }
  if(id==='skills'){
   skillCount=Number(heading?.innerText.match(/\(([\d,]+)\)/)?.[1]?.replaceAll(',','')||0)
   for(const [skill] of entries(card))if(!skills.includes(skill)&&skill.length<=150)skills.push(skill)
   if(skills.length){sections.push(label);parts.push(skills.join('\n').slice(0,2700));continue}
  }

  collect(label,card,heading,label==='Experience'?9000:2700)
 }
 if(!parts.length&&education.length)parts.push(education.join('\n'))
 if(!parts.length)return {pending:true,error:'No supported profile text found. Expand About, Experience or Skills and retry, or enter evidence manually.'}
 const notes=parts.join('\n\n')
 const durations=[...new Set(notes.match(/\b\d{1,2}(?:\.\d+)?\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:\w+\s+){0,3}experience\b/gi)||[])]
 const current=[...new Set(employers.filter(x=>x.current).map(x=>x.employer))]
 const previous=employers.filter(x=>!x.current&&!current.some(y=>y.toLowerCase()===x.employer.toLowerCase())).sort((a,b)=>b.end-a.end)[0]?.employer||''
 const unique=list=>{const items=[...new Set(list)];return items.length===1?items[0]:''}
 const mail=unique(contacts.flatMap(t=>t.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)||[]))
 const phone=unique(contacts.map(t=>t.match(/^(?:(?:phone|mobile|tel|contact|call|whatsapp)\s*[:.-]?\s*)?(\+?\d[\d ().-]{7,}\d)(?:\s*\(\w+\))?$/i)?.[1]).filter(t=>t&&/^\d{9,15}$/.test(t.replace(/\D/g,''))))
 const about=parts[sections.indexOf('About')]||''
 const mention=about.match(/\b(?:most recently at|previously at|formerly at|previously worked at)\s+([^.!?\n]{2,125})(?:[.!?\n]|$)/i)
 const mentions=mention?.[1]||''
 const headline=parts[sections.indexOf('Headline')]||''
 const years=Math.floor(months.size/12),rest=months.size%12
 const experience=!jobs.length||(!months.size&&incomplete)?'':[years?years+' year'+(years===1?'':'s'):'',rest||!years?rest+' month'+(rest===1?'':'s'):''].filter(Boolean).join(' ')
 return {about,locationText,jobs:jobs.sort((a,b)=>Number(b.current)-Number(a.current)||b.end-a.end),education,skills,skillCount,headline,mentions,current:current.join(' / ').slice(0,300),previous,phone,mail,experience,incomplete,experienceMonths:months.size,url,person,notes,sections,limited,durations:durations.slice(0,3)}
}

