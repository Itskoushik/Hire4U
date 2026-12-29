import {candidateRows,headers,workbook} from './workbook.js'

export function setupExcelDesk({list,verifyAccount,download,companies}){
 const get=id=>document.getElementById(id)
 const desk=get('excelDesk'),body=get('deskContent'),status=get('deskStatus')
 const make=(tag,value='',cls='')=>{
  const e=document.createElement(tag);e.textContent=value;e.className=cls;return e
 }
 function button(label,handler,cls){
  const e=make('button',label,cls);e.type='button';e.onclick=handler;return e
 }
 function save(book){
  const b=button('Download',async()=>{
   b.disabled=true
   try{
    await verifyAccount()
    if(desk.open&&b.isConnected)download(workbook(globalThis.XLSX,book.rows),book.name)
   }catch(e){status.textContent=e.message}
   finally{b.disabled=false}
  },'saveExcel')
  b.setAttribute('aria-label','Download '+book.name+'.xlsx')
  return b
 }
 function preview(book,back){
  status.textContent=''
  const top=make('div','','deskTop')
  top.append(button('← All files',back),save(book))
  const rows=candidateRows(book.rows)
  const input=make('input');input.type='search';input.placeholder='Search candidate rows';input.setAttribute('aria-label',input.placeholder)
  const area=make('div','','sheetArea'),nav=make('div','','deskTop')
  body.replaceChildren(top,make('h3',book.name+'.xlsx'),input,nav,area)
  let page=0,filtered=rows
  function draw(){
   const offset=page*25
   const prev=button('Previous',()=>{page--;draw()}),next=button('Next',()=>{page++;draw()})
   prev.disabled=!page;next.disabled=offset+25>=filtered.length
   nav.replaceChildren(prev,make('small',filtered.length?(offset+1)+'–'+Math.min(offset+25,filtered.length)+' of '+filtered.length:'0 rows'),next)
   area.replaceChildren();area.scrollTop=area.scrollLeft=0
   if(!filtered.length){area.append(make('p',rows.length?'No matching candidates.':'No candidates saved yet.'));return}
   const table=make('table'),head=table.createTHead().insertRow(),data=table.createTBody()
   for(const col of headers)head.append(make('th',col))
   for(const row of filtered.slice(offset,offset+25)){
    const tr=data.insertRow()
    for(const col of headers)tr.insertCell().textContent=row[col]??''
   }
   area.append(table)
  }
  input.oninput=()=>{
   const q=input.value.trim().toLowerCase()
   filtered=q?rows.filter(r=>Object.values(r).some(x=>String(x??'').toLowerCase().includes(q))):rows
   page=0;draw()
  }
  draw();desk.scrollTop=0;top.firstChild.focus()
 }
 function library(books,query='',company='',role=''){
  const input=make('input');input.type='search';input.placeholder='Search files, companies, roles';input.setAttribute('aria-label',input.placeholder);input.value=query
  const results=make('div'),info=make('p'),filters=make('div','','filters')
  const entries=books.map(book=>{
   const pairs=new Map()
   function add(c,r){
    const pair=[String(c||'').trim(),String(r||'').trim()]
    if(pair.some(Boolean))pairs.set(JSON.stringify(pair),pair)
   }
   for(const row of book.rows){
    const title=row.values.Role||row.candidate?.Role
    const context=String(row.context||'')
    const pos=title?context.lastIndexOf(' · '+title+' · v'):-1
    add(row.values.Company||(pos>=0?context.slice(0,pos):context.split(' · ')[0]),title)
   }
   for(const key of book.defaults||[]){
    try{
     const [id,root]=JSON.parse(key),c=companies().find(x=>x.id===id)
     const r=c?.roles.find(x=>(x.root||x.id)===root)
     if(r)add(c.name,r.Title)
    }catch{}
   }
   return [book,[...pairs.values()]]
  })
  function filter(label,index,selected){
   const wrap=make('label',label),select=make('select')
   select.add(new Option(index?'All roles':'All companies',''))
   const options=new Set(entries.flatMap(([,pairs])=>pairs.map(p=>p[index])).filter(Boolean))
   for(const v of [...options].sort((a,b)=>a.localeCompare(b)))select.add(new Option(v,v))
   select.value=selected;wrap.append(select);filters.append(wrap);return select
  }
  const c=filter('Company',0,company),r=filter('Role',1,role)
  const toolbar=make('div','','deskTop')
  const toggle=button('Filters',()=>{filters.hidden=!filters.hidden;toggle.setAttribute('aria-expanded',String(!filters.hidden))})
  filters.hidden=!company&&!role
  toggle.setAttribute('aria-expanded',String(!filters.hidden))
  toolbar.append(toggle,input,button('Reset',()=>library(books)))
  const labels=make('div','','deskTop')
  labels.append(make('strong','File name'),make('strong','Download'))
  body.replaceChildren(toolbar,filters,info,labels,results)
  function show(){
   results.replaceChildren()
   for(const [book,pairs] of entries){

    const matches=pairs.filter(([co,job])=>(!c.value||c.value===co)&&(!r.value||r.value===job))
    if((c.value||r.value)&&!matches.length)continue
    if(![book.name+'.xlsx',...matches.flat()].join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))continue
    const row=make('div','','deskRow')
    const btn=button(book.name+'.xlsx',()=>preview(book,()=>library(books,input.value,c.value,r.value)),'openExcel')
    const summary=matches[0]?.filter(Boolean).join(' · ')||'No role assigned'
    btn.append(make('small',book.rows.length+' rows · '+new Date(book.at).toLocaleDateString()),make('small',summary+(pairs.length>1?' +'+(pairs.length-1)+' more':'')))
    row.append(btn,save(book));results.append(row)
   }
   toggle.textContent='Filters'+([c.value,r.value].filter(Boolean).length?' •':'')
   info.textContent=results.childElementCount+' of '+books.length+' files · Select a name to preview. Download includes all rows.'
   if(!results.childElementCount)results.append(make('p',books.length?'No matching files.':'No files saved in this account yet.'))
  }
  input.oninput=c.onchange=r.onchange=show
  show();desk.scrollTop=0
 }
 get('deskClose').onclick=()=>desk.close()
 desk.onclose=()=>{body.replaceChildren();status.textContent=''}
 get('myExcel').onclick=async()=>{
  desk.showModal();status.textContent='Loading saved files…'
  try{
   await verifyAccount()
   const books=await list()
   if(!desk.open)return
   status.textContent='';library(books.sort((a,b)=>b.at-a.at))
  }catch(e){status.textContent=e.message}
 }
}
