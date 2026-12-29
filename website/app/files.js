import {digest,currentEmployer,targetTree,targetList} from './targets.js'
import {grouped,combined,recruiting,sourceGroup} from './grouping.js'
import {cleanCompany,uniqueRows,canonical} from './clean.js'
import {pending,coverage,exportCompany} from './profile.js'
import {linkFor} from './website.js'
import {schema,fields} from './model.js'
export function tables(c,r,withLinks=false){
if(r)return {'Role requirements':[['Field','Reviewed value'],...['Title',...fields,'Full JD'].map(k=>[k,r[k]||'Not stated']),['Company',c.name],['Locked',r.locked],['Revision',r.version]]}
c=exportCompany(cleanCompany(c))
let draft=pending(c),report=c.report
let coverageRows=coverage(c).map(x=>[x.name,x.saved.join(', ')||'—',x.suggested.join(', ')||'—',x.missing.join(', ')||'—'])
let result={'Coverage':[['Section','Saved fields','Draft only','No evidence'],...coverageRows]}
for(let [name,keys] of Object.entries(schema)){
let facts=[...c.facts,...draft].filter(f=>keys.some(k=>f[k]))
if(name==='Leadership')facts=grouped(facts,name).flatMap(g=>g.items)
if(!['Leadership','Openings'].includes(name)&&facts.length){
result[name]=[['Company','Website','Review state','Field','Details','Date checked','Source','Additional source links'],...grouped(facts,name).map(({label,items})=>{
let refs=sourceGroup(items),drafts=items.filter(f=>draft.includes(f)).length
let key=label.startsWith('Prospect ·')?'Reason to research':label
return [c.name,linkFor(c),!drafts?'Saved':drafts===items.length?'Draft · verify':'Saved + draft · verify',label,digest(key,items),[...new Set(items.map(f=>f.Checked||report?.date||'—'))].join(', '),refs.Source||'—',refs.MoreSources||'—']
})]
continue
}
result[name]=[['Company','Website','Review state',...keys,'Source','Date checked','Evidence type','Additional source links'],...(facts.length?facts:[{}]).map(f=>[c.name,linkFor(c),!f.Source?'No evidence':draft.includes(f)?'Draft · verify':f.Status==='Needs review'?'Review opening':'Saved',...keys.map(k=>k==='Current employer'?currentEmployer(f,c)||'—':f[k]||'—'),f.Source||'—',f.Checked||report?.date||'—',f.Origin||(f.Title||f['JD technology']?'Job posting':f.Source?(withLinks?new URL(f.Source).hostname:'Web source'):'—'),f.MoreSources||'—'])]
}
let targets=targetTree(c,[...c.facts,...draft])
let directory=targetList(c,targets,[...c.facts,...draft])
if(directory.length)result['Recruiting targets']=[['Target company','People in sample','Business focus','Profiles','Connection','Source','Additional source links'],...directory.map(t=>{
let refs=sourceGroup(t.sources)
return [t.employer,String(t.names.length),t.description,t.names.join(', '),t.paths.map(p=>p.manual?'Manual':p.direct?'Direct':'Via '+p.from).join(' · '),refs.Source||t.website||'—',refs.MoreSources||'—']
})]
let histories=targets.flatMap(t=>t.people.filter(p=>!p.omit).map(p=>[t.employer,p.Name,p['Current employer'],p['Current role']||'—',p['Previous organisation']||'—',p['Previous role & dates']||'—',p['Earlier organisation']||'—',p['Earlier role & dates']||'—',p.Checked||t.linked?.report?.date||'—',p.Source,sourceGroup([p]).MoreSources||'—']))
if(histories.length)result['Target employees']=[['Target company','Person','Current employer','Current role','Previous employer','Role and dates','Earlier employer','Earlier role and dates','Date checked','Source','Additional source links'],...histories]
let level2=targets.flatMap(t=>t.matches.map(m=>{
let refs=sourceGroup(m.sources)
return [t.employer,m.employer,String(m.names.length),m.domain,m.names.join(', '),refs.Source,refs.MoreSources]
}))
if(level2.length)result['Next targets']=[['From company','Target company','People in sample','Shared sector','Names in sample','Source','Additional source links'],...level2]
if(!withLinks){
const omit=new Set(['Previous sector source','Earlier sector source','Website','Source','Additional source links','JD link'])
for(let [name,rows] of Object.entries(result)){
let keep=rows[0].map(k=>!omit.has(k))
result[name]=rows.map(row=>row.filter((_,i)=>keep[i]).map(value=>String(value)
.replace(/\b(?:https?:\/\/|www\.)[^\s<>]+/gi,'').replace(/ *,? *JD link(?=,|$)/g,'').trim()||'—'))
}
return result
}
result['Source log']=[['Source','Result','Checked','URL'],...(report?.pages||[]).map(x=>[x.title||'Website',x.error||String(x.count)+' entries',report.date,x.url]),...(report?.online||[]).map(x=>[x.kind||'Wikipedia',x.title,report.date,x.fullurl]),...c.facts.map(x=>['Saved evidence',x.Name||x.Title||'Profile',x.Checked,x.Source])]
let [header,...rows]=result['Source log']
for(let f of [...c.facts,...draft,...targets.flatMap(t=>t.records.filter(p=>!p.omit))]){
rows.push([f.Origin||'Evidence',f.Name||f.Title||'Profile',f.Checked||report?.date||'—',f.Source])
for(let link of [f['Previous sector source'],f['Earlier sector source'],...(f.MoreSources||'').split('\n')].filter(Boolean))rows.push(['Additional source',f.Name||f.Title||'Profile',f.Checked||report?.date||'—',link])
}
result['Source log']=[header,...uniqueRows(rows,r=>canonical(r[3]))]
return result
}
export async function excel(c,r,preview=false,withLinks=false){
let X=await import('xlsx'),book=X.utils.book_new()
for(let [name,rows] of Object.entries(tables(c,r,withLinks))){
let lines=rows.flatMap(row=>Array.from({length:Math.max(1,...row.map(x=>Math.ceil(x.length/31000)))},(_,i)=>row.map(x=>x.slice(i*31000,(i+1)*31000))))
let ws=X.utils.aoa_to_sheet(lines)
ws['!cols']=rows[0].map((x,i)=>({wch:i===0?26:r?100:42}))
ws['!autofilter']={ref:ws['!ref']}
if(withLinks||r)for(let key of Object.keys(ws))if(!String(ws[key]?.v).includes('\n')&&/^https?:\/\//.test(ws[key]?.v)&&ws[key].v.length<1000)ws[key].l={Target:ws[key].v}
X.utils.book_append_sheet(book,ws,name)
}
if(preview)return X.write(book,{bookType:'xlsx',type:'array'})
X.writeFile(book,(c.name+(r?' - '+r.Title+' v'+r.version:withLinks?' - Research with sources':' - Research')).replace(/[\\/:*?"<>|]/g,'-')+'.xlsx')
}
export async function ppt(c,preview=false){
 const {writeSummary}=await import('./summaryDeck.js')
 return writeSummary(exportCompany(cleanCompany(c)),preview)
}
