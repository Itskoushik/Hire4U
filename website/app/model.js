import {refine} from './concepts.js'
import {matchMode} from './workMode.js'
import {jobLocation} from './places.js'
import {skillSignals} from './skillSignals.js'
import {experienceInfo} from './requirements.js'
export const schema={
Overview:['Founded','Founders','Headquarters','Presence','Team size','Sector','Business model','Focus areas','Type','Parent','Subsidiaries','Milestones','Formation context'],
Financials:['Funding','Rounds','Investors','Valuation & date','Revenue & period','Profit & period','Acquisitions'],
Leadership:['Name','Current employer','Current role','Since','Previous organisation','Previous role & dates','Earlier organisation','Earlier role & dates','Previous sector','Previous sector source','Earlier sector','Earlier sector source','Education','Achievements'],
Market:['Products & services','Customers','Public-sector clients','Client industries','Problems solved','Competitors','Potential target','Reason to research'],
Technology:['Official technology','JD technology'],
Openings:['Title','Department','Location','Work mode','Experience','Seniority','Qualifications','Mandatory skills','Preferred skills','Responsibilities','JD link','Status','Full JD']}
export const fields=schema.Openings.slice(1,-3)
export const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
export function norm(s){return s.toLowerCase().replace(/\bsr\b/g,'senior').replace(/\bjr\b/g,'junior').replace(/\bdev\b/g,'developer').replace(/\b(engineers?|developers?)\b/g,'engineer').replace(/[^\p{L}\p{N}+#]+/gu,' ').trim()}
export function similar(a,b){
let x=norm(a).split(' ').sort().join(' '),y=norm(b).split(' ').sort().join(' ')
let tokens=x.split(' '),other=y.split(' ')
if(Math.min(tokens.length,other.length)>=2&&tokens.filter(t=>other.includes(t)).length>=Math.min(tokens.length,other.length)&&Math.abs(tokens.length-other.length)<=2)return true
if(x===y||(' '+x+' ').includes(' '+y+' ')||(' '+y+' ').includes(' '+x+' '))return true
let row=Array.from({length:y.length+1},(_,i)=>i)
for(let c of x){let last=row;row=[last[0]+1];for(let i=1;i<=y.length;i++)row.push(Math.min(row[i-1]+1,last[i]+1,last[i-1]+Number(c!==y[i-1])))}
return row[y.length]<=Math.max(x.length,y.length)*.22
}
export const skillList=s=>[...new Set(String(s||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean))]
const metadata=/^(?:job |work |office |role )?(locations?|city|base location|department(?: name)?|dept\.?|business unit|function|team|work mode|work model|work arrangement|workplace type|mode of work|seniority(?: level)?|job level|level|experience(?: required)?|experience range|years of experience|exp\.?)\s*(?:[:–—]| - |$)\s*(.*)/i
const headings=/^(key responsibilities|responsibilities|what you.ll do|what you will do|roles? (?:and|&) responsibilities|your responsibilities|duties|what you.ll be doing|minimum requirements?|requirements?|qualifications?|education(?:al qualifications?)?|academic qualifications?|what you.ll need|what we.re looking for|what you bring|essential(?: skills| qualifications)?|required(?: skills| qualifications| experience| technical skills)?|technical requirements|skills required|mandatory(?: skills| requirements)?|must[- ]haves?(?: skills)?|preferred(?: skills| qualifications| requirements| experience)?|desirable(?: skills)?|optional(?: skills)?|good[- ]to[- ]have(?: skills)?|nice[- ]to[- ]haves?(?: skills)?|minimum qualifications|basic qualifications|bonus(?: points)?|benefits|about(?: us| the company| the role)?|perks|compensation|why join|how to apply|equal opportunity|salary|our team)\s*(?:[:–—]| - |$)\s*(.*)/i
const preferred=/\b(?:prefer(?:red|able)?|bonus|nice[- ]to[- ]have|good[- ]to[- ]have|a plus|optional|desirable|an advantage|added advantage)\b/i
export function extract(jd,title=''){
let out={},bucket=''
function append(key,value){
 if(value&&!out[key]?.split('\n').includes(value))out[key]=[out[key],value].filter(Boolean).join('\n')
}
const lines=jd.replace(/\r/g,'\n').replace(/\*\*/g,'').replace(/[;|]|[,\.]\s+(?=(?:preferred|optional|bonus|nice to have|must have|required|location|department|work mode|experience|responsibilities)\b)/gi,'\n').split(/[\n•●▪◆]+/).map(v=>v.replace(/^\s*(?:[-*#]+|\d+[.)]\s)\s*/,'').trim()).filter(Boolean)
let nextField='',explicitDepartment=false
for(let l of lines){
 const header=l.match(headings),meta=l.match(metadata)
 if(meta){
 const h=meta[1],key=/location|city/i.test(h)?'Location':/department|dept|unit|function|team/i.test(h)?'Department':/level|seniority/i.test(h)?'Seniority':/exp/i.test(h)?'Experience':'Work mode'
 if(key==='Department'){
 const explicit=/^(department|dept)/i.test(h)
 if(explicitDepartment&&!explicit)continue
 if(explicit)explicitDepartment=true
 }
 bucket=''
 nextField=meta[2]?'':key
 if(meta[2]&&key!=='Experience'&&meta[2].length<130)out[key]=meta[2]
 if(key!=='Experience')continue
 }else if(header){
 nextField=''
 const h=header[1]
 bucket=preferred.test(h)?'pref':/responsibilities|duties|what you.ll (?:do|be doing)|what you will do/i.test(h)?'Responsibilities':/education|academic|^qualifications?$/i.test(h)?'Qualifications':/require|essential|must|mandatory|minimum|basic|what/i.test(h)?'must':'ignore'
 l=header[2].trim()
 if(!l)continue
 }else if(nextField){
 if(nextField!=='Experience'&&l.length<100)out[nextField]=l
 nextField=''
 }else if(/^[^:]{2,45}:$/.test(l)){bucket='';continue}
 if(bucket==='ignore')continue
 const degree=/\b(?:degrees?|bachelor\w*|master.s|masters|b\.?\s?tech|m\.?\s?tech|b\.e\.?|bsc|msc|mba|ph\.?d|diploma|certification)\b/i.test(l)
 if(degree||/\bBE\b/.test(l)||bucket==='Qualifications')append('Qualifications',(bucket==='pref'?'Preferred: ':'')+l)
 else if(bucket==='Responsibilities'||/^you (?:will|are responsible for)\b/i.test(l))append('Responsibilities',l)
}
if(!explicitDepartment){
 const department=jd.match(/\b(?:join|part of|within|in|work for|reports? to) (?:the |our )?([A-Z][\w&-]*(?: (?:[A-Z][\w&-]*|&|and|of)){0,4}) [Dd]epartment\b/)
 if(department)out.Department=department[1]
}
const levels=[...String(title).matchAll(/\b(senior|sr|junior|jr|lead|staff|principal|intern|entry[- ]level|mid[- ]level|associate|director|manager)\b/ig)].map(m=>m[0].toLowerCase().replace(/^sr$/,'senior').replace(/^jr$/,'junior'))
if(!out.Seniority&&(levels.length===1||levels.length===2&&['senior','junior'].includes(levels[0])&&['staff','lead','manager','director'].includes(levels[1])))out.Seniority=levels.join(' ')
const info=experienceInfo(jd)
if(info.value)out.Experience=info.value
const mode=matchMode(out['Work mode']||jd)
if(mode)out['Work mode']=mode
else delete out['Work mode']
const location=jobLocation(jd,title,out.Location)
if(location)out.Location=location
else delete out.Location
const signals=skillSignals(jd,title)
for(const option of signals.options)append('Qualifications',option)
return refine({...out,'Mandatory skills':signals.must.join(', '),'Preferred skills':signals.pref.join(', '),...tableFields(jd)},jd)
}
export function companyKey(s){return s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ')}
export function background(source,rows){
let f={Source:source,Checked:today()}
let map={'founded':'Founded','founders':'Founders','founder':'Founders','headquarters':'Headquarters','area served':'Presence','areas served':'Presence','number of employees':'Team size','industry':'Sector','type':'Type','parent':'Parent','subsidiaries':'Subsidiaries','revenue':'Revenue & period','net income':'Profit & period','products':'Products & services','services':'Products & services'}
for(let row of rows){
let k=map[row.label.trim().toLowerCase().replace(/\s+/g,' ')]
let val=row.value.replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim()
if(k&&val)f[k]=[f[k],val].filter(Boolean).join(' · ')
}
return f
}
export function parseNotes(text,section){
let changes={},keys=schema[section]
for(let l of text.split('\n')){
let i=l.indexOf(':')
if(i<1)continue
let label=l.slice(0,i).trim().toLowerCase(),val=l.slice(i+1).trim()
let k=keys.find(x=>x.toLowerCase()===label)||({hq:'Headquarters',industry:'Sector',employees:'Team size',products:'Products & services',founded:'Founded',founder:'Founders',revenue:'Revenue & period',profit:'Profit & period',experience:'Experience'})[label]
if(keys.includes(k)&&val&&k!=='Status')changes[k]=val
}
return changes
}

function tableFields(jd){
 const result={}
 for(const line of jd.split('\n')){
  const cells=line.replace(/\*\*/g,'').split('|').map(x=>x.trim())
  if(cells.length!==4||cells[0]||cells[3])continue
  const k=schema.Openings.find(n=>n.toLowerCase()===cells[1].toLowerCase().replace(' (years)',''))
  if(!k||['Title','Full JD','Status','JD link'].includes(k))continue
  const value=cells[2]
  if(/^not (?:mentioned|specified|provided)/i.test(value)){result[k]=k==='Qualifications'?'Not mentioned':'';continue}
  if(k==='Work mode')result[k]=/^hybrid.*occasional on-?site/i.test(value)?'Hybrid':matchMode(value)||value
  else result[k]=/skills|Responsibilities/.test(k)?value.replace(/\.$/,'').split(/;\s*/).join('\n'):value
 }
 return result
}
