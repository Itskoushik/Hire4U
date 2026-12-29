function duration(n){
 const y=Math.floor(n/12),m=n%12
 return [y&&y+' yr'+(y===1?'':'s'),m&&m+' mo'].filter(Boolean).join(' ')
}
export function historyView(data,node,el){
 const groups=new Map(),timeline=el('timeline')
 timeline.replaceChildren()
 for(const job of data?.jobs||[]){
  const key=job.employer.trim().toLowerCase()
  if(!groups.has(key))groups.set(key,{name:job.employer,roles:[],months:new Set(),partial:false})
  const group=groups.get(key)
  group.roles.push(job)
  if(job.valid)for(let i=job.firstMonth;i<=job.lastMonth;i++)group.months.add(i)
  else group.partial=true
 }
 const skills=[...new Map((data?.skills||[]).map(s=>[s.toLowerCase(),s])).values()]
 el('counts').textContent=data?[groups.size+' '+(groups.size===1?'company':'companies'),skills.length+' skills'].join(' · '):''
 if(!data){
  timeline.append(node('p','Read the open profile below to see the positions and skills listed on it.'))
  return
 }
 timeline.append(node('h3',data.person||'Work history'),node('p','Total experience · '+(data.experience||'Verify dates')+(data.includeTraining?' (includes internships and apprenticeships)':' (excludes internships and apprenticeships)')))
 if(data.headline)timeline.append(node('p',data.headline))
 if(data.locationText)timeline.append(node('p',data.locationText))
 if(data.about)timeline.append(node('h3','About'),node('p',data.about))
 if(groups.size)timeline.append(node('h3','Experience'))
 for(const group of groups.values()){
  const block=node('article','')
  block.append(node('strong',group.name),node('b',group.months.size?duration(group.months.size)+(group.partial?' · partial':''):'Dates need verification'))
  for(const job of group.roles){
   const length=job.valid?duration(job.lastMonth-job.firstMonth+1):'Verify dates'
   block.append(node('p',job.title+'\n'+job.dates+' · '+length+((job.omitted??job.excluded)?' · Excluded from total':'')))
   if(job.city)block.append(node('p',job.city))
   if(job.description)block.append(node('p',job.description))
  }
  timeline.append(block)
 }
 if(!groups.size||data.incomplete)timeline.append(node('p','Some work history may be missing. Expand Experience and read the profile again.'))
 timeline.append(node('h3','Listed skills · '+skills.length+(data.skillCount>skills.length?' of '+data.skillCount:'')))
 const list=node('ul','')
 for(const skill of skills)list.append(node('li',skill))
 timeline.append(list)
 if(!skills.length||data.skillCount>skills.length||!data.skillCount)timeline.append(node('p',data.url?.includes('/sales/')?'Expand Featured skills and endorsements in Sales Navigator, then read the profile again.':'For more skills, open Show all skills in this tab, select All, scroll to load the list and merge below.'))
 if(data.education?.length)timeline.append(node('h3','Education'),...data.education.map(entry=>node('p',entry)))
}
