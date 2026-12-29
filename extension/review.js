export function skillLinks(parent,items,node){
 for(const i of items){
  const box=node('details','')
  box.className='proof'
  const title=node('summary',(i.links.length?'Evidence ('+i.links.length+') · '+Math.round(i.credit*100)+'%':i.group==='flags'?'Missing':'Needs verification'))
  box.append(title)
  if(i.incomplete)box.append(node('p','Partial profile · verify unloaded sections.'))
  if(i.group!=='matches')box.append(node('p','Ask where the candidate used '+i.term+' and what they delivered.'))
  for(const l of i.links){
   const q=node('blockquote',l.before)
   q.append(node('mark',l.hit),document.createTextNode(l.after))
   box.append(node('strong',l.label),q)
  }
  parent.append(box)
 }
}
export function backgroundForm(names,source,root,node,saved=[]){
 root.replaceChildren()
 for(const {employer:name} of names.slice(0,3)){
  const row=node('div','')
  row.dataset.company=name
  const old=saved.find(x=>x.name===name)
  const jobs=(source?.jobs||[]).filter(j=>j.employer===name)
  row.append(node('strong',name))
  const select=node('select','')
  for(const t of ['','Service','Product','Hybrid'])select.append(new Option(t||'Verify company type',t))
  select.value=old?.type||''
  select.setAttribute('aria-label',name+' business type')
  row.append(select)
  for(const key of ['industry','project']){
   const label=node('label',key==='project'?'Verified project domain':'Industry')
   const input=node('input','')
   input.maxLength=150
   input.value=old?.[key]??(key==='industry'?jobs.find(j=>j.industry)?.industry||'':'')
   label.append(input);row.append(label)
  }
  for(const j of jobs)row.append(node('p',j.title+' · '+j.dates+'\n'+(j.description||'No visible work description')))
  root.append(row)
 }
}
export function backgrounds(root){
 return [...root.children].map(row=>{
  const [industry,project]=row.querySelectorAll('input')
  return {name:row.dataset.company,type:row.querySelector('select').value,industry:industry.value.trim(),project:project.value.trim()}
 })
}
