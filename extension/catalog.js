const keys=['Sector','Company type','Company Type','Business model','Focus areas','Products & services','Client industries','Official technology']
const fields=['id','Title','locked','version','Seniority','Experience','Department','Domain','Required domain','Location','Work mode','Mandatory skills','Preferred skills','Qualifications','Responsibilities','Full JD']
function lineage(r,roles){
 const ids=new Set()
 while(r.parent&&!ids.has(r.id)){
  ids.add(r.id)
  const parent=roles.find(p=>p.id===r.parent)
  if(!parent)return r.parent
  r=parent
 }
 return r.id
}
export function matchSnapshot(companies){
 return companies.flatMap(c=>{
  const roles=c.roles.filter(r=>r.id&&r.locked&&r.Title&&r['Full JD']&&!c.roles.some(n=>n.locked&&n.parent===r.id)).map(r=>({...Object.fromEntries(fields.map(k=>[k,r[k]||''])),root:lineage(r,c.roles)}))
  if(!roles.length||!c.facts.length)return []
  const context=Object.fromEntries(keys.map(k=>[k,[...new Set(c.facts.map(f=>f[k]?.trim()).filter(Boolean))].slice(0,5).join(' · ').slice(0,800)]))
  if(c.businessType)context["Company type"]=c.businessType
  return [{id:c.id,name:c.name,revision:c.rev,context,roles}]
 })
}

export const home='https://hire4u-research-studio.sunnydumpling2.chatgpt.site'
export async function loadCompanies(){
 let saved
 try{
  const res=await fetch(home+'/api',{method:'GET',credentials:'include',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)})
  if(res.ok)saved=await res.json()
 }catch{}
 if(!Array.isArray(saved)){
  const tabs=await chrome.tabs.query({url:home+'/*'})
  for(const tab of tabs){
   try{
    saved=await chrome.tabs.sendMessage(tab.id,{type:'readSavedRoles'},{frameId:0})
    if(Array.isArray(saved))break
   }catch{}
  }
 }
 if(!Array.isArray(saved))throw Error('Open Hire4U in this Chrome profile, sign in and refresh its tab. Then load roles again.')
 return matchSnapshot(saved)
}
