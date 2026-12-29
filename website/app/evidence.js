import {schema} from './model.js'
const executive=/^(?:co[- ]?founder(?: & | and |, )?)?(CEO|CTO|COO|CFO|CIO|CHRO|CMO|chief [\w &-]{2,35} officer|managing director|president|executive chairman)$/i
const tidy=x=>x.replace(/\s+/g,' ').trim()
export function bio(Name,role,details){
let f={Name,'Current role':role}
let jobs=[]
let core=role.split(/ (?:and|&) |,/i)[0]

for(let s of details.split(/(?<=[.!?])\s+|\n/).map(tidy)){
if(!s||s.length>480)continue
if(/\b(since|appointed|became)\b/i.test(s)&&/\b(19|20)\d\d\b/.test(s)&&s.toLowerCase().includes(core.toLowerCase()))f.Since=s
if(/\b(bachelor|master.s|MBA|degree|graduated|alumnus|PhD|B.Tech)\b/i.test(s))f.Education=s
if(/\b(awarded|won|recipient|patents?|honou?red)\b/i.test(s))f.Achievements=s
if(/^(?:prior to|before|previously|formerly|earlier)\b/i.test(s)){
let pairs=[...s.matchAll(/\b(?:at|with|for)\s+(?:the )?(?:(?:consulting|advisory) practice )?([A-Z][\p{L}\p{N}’'&.-]*(?: (?:&|of|[A-Z][\p{L}\p{N}’'&.-]*)){0,6})(?= and (?:a |an |the )?| prior to| from | in \d{4}|,|[.;]|$)/gu)]
if(pairs.length>1){
for(let pair of pairs){
let org=pair[1].replace(/\.$/,'')
if(jobs.length<2&&!jobs.some(v=>v.org.toLowerCase()===org.toLowerCase()))jobs.push({org,s})
}
continue
}
}
let m=s.match(/(?:previously|formerly|before (?:that|this)|prior to that|earlier)[, ]+(?:\w+ )?(?:worked as |was |served as |held the role of )?(.{2,75}?) (?:at|with|for) (.{2,95}?)(?= (?:from|until|between|during|in \d{4}) |,|\s*\(|\.$|$)/i)
let other=s.match(/(?:previously|formerly|earlier|before that|prior to that)[, ]+(?:(?:he|she|they) )?(?:worked (?:at|for)|joined|was at) ([^,.;]{2,75}?)(?: as | from | in \d| until |[.,;]|$)/i)
let joined=s.match(/^(?:before (?:I |she |he )?(?:joined|joining)|prior to joining) [^,]{2,80}, (?:I|he|she|they|[\p{L}'’-]+) (?:was|served as|worked as) .{1,90}? (?:at|with|for) (?:a start-up )?([^,.;]{2,80}?)(?=,|\.| from | until |$)/iu)
let earlier=s.match(/^Earlier, as (?:a |an )?[^,]{2,70}? at ([^,.;]{2,75}),/i)
let org=joined?.[1]||earlier?.[1]||other?.[1]||m?.[2]
if(org&&jobs.length<2&&!jobs.some(v=>v.org.toLowerCase()===org.toLowerCase()))jobs.push({org,s})
}
jobs.forEach(({org,s},i)=>{f[i?'Earlier organisation':'Previous organisation']=org;f[i?'Earlier role & dates':'Previous role & dates']=s})
return f
}
export function profileData($,source,add){
let labelMap=new Map(Object.values(schema).flat().map(k=>[k.toLowerCase(),k]))
for(let [a,b] of Object.entries({founder:'Founders',incorporated:'Founded',established:'Founded',hq:'Headquarters','head office':'Headquarters',employees:'Team size','number of employees':'Team size',industry:'Sector','company type':'Type','parent company':'Parent','annual revenue':'Revenue & period',revenue:'Revenue & period','net income':'Profit & period',profit:'Profit & period',valuation:'Valuation & date',products:'Products & services','technology stack':'Official technology','key customers':'Customers'}))labelMap.set(a,b)
let fields={}
function pair(key,val,elTable=false){
let k=labelMap.get(tidy(key).toLowerCase().replace(/:$/,'')),value=tidy(val)
if(!k||!value||value.length>900||schema.Leadership.includes(k)||schema.Openings.includes(k)||k==='JD technology')return
if(schema.Financials.includes(k)&&(/case-stud|customer-stor|success-stor|careers?|\/jobs?\//i.test(new URL(source).pathname)||elTable))return
fields[k]=value
}
$('tr,dt,p,li').slice(0,500).each((_,el)=>{
let row=$(el),text=tidy(row.text())
if(el.name==='tr'){
let cells=row.children('th,td')
if(cells.length===2)pair(cells.eq(0).text(),cells.eq(1).text(),row.closest("table").find("th").toArray().some(h=>/20\d\d/.test($(h).text())))
}else if(el.name==='dt')pair(text,row.next('dd').text())
else if(text.indexOf(':')>0&&text.indexOf(':')<32)pair(text.split(':')[0],text.slice(text.indexOf(':')+1))
})
for(let keys of Object.values(schema)){
let values=Object.fromEntries(keys.filter(k=>fields[k]).map(k=>[k,fields[k]]))
if(Object.keys(values).length)add(values)
}
$('h1,h2,h3,h4,h5,strong').slice(0,210).each((_,el)=>{
let node=$(el),name=tidy(node.text()),role=tidy(node.next().text())
if(!personName(name)||!(executive.test(role.split(/ (?:and|&) |,/i)[0])||/^(?:(?:senior|lead|principal|staff|junior|software|data|cloud|platform|product|engineering|technical|business|security|design|delivery|solutions?|technology|digital|operations|managing|marketing|project|sales|finance|devops|research|chief|human resources) ){0,4}(?:manager|engineer|designer|consultant|scientist|analyst|lead|architect|developer|director|officer|specialist|partner|researcher)$/i.test(role))||name.length>75||!/^\p{L}[\p{L}.’' -]+\s[\p{L}.’'-]+$/u.test(name))return
let card=node.parent()
if(card.find('p,span,small').toArray().some(x=>/^(?:alumni|former employee|former leader)$/i.test(tidy($(x).text()))))return
let details=el.name==='h1'?$('main p,article p').slice(0,40).toArray().map(x=>$(x).text()).join('\n'):card.find('h1,h2,h3,h4,h5').length<=2?card.find('p,li').toArray().map(x=>$(x).text()).join('\n'):''
add(bio(name,role,details||node.nextUntil('h1,h2,h3,h4,h5,strong','p').slice(0,14).toArray().map(x=>$(x).text()).join('\n')))
})
}

// Read rendered text in document order even when the name is a link inside a card.
export const isTeamPage=url=>typeof url==='string'&&URL.canParse(url)&&/(?:^|[/-])(?:our-team|team|leadership|management|executives?|directors|board|people|employees?|staff|bios?|leaders?|profiles?)(?:[./-]|$)/i.test(new URL(url).pathname)
const job=/^(?:(?:co[- ]?)?founder|(?:co[- ]?)?ceo|cto|cfo|cio|coo|cmo|cpo|chro|chief [\w &-]{2,40} officer|(?:global |regional |group )?(?:head|director) of |(?:senior |executive )?vice president|[se]?vp|president|chair(?:man|woman|person)?|(?:[\p{L}-]+ ){0,5}(?:director|engineer|architect|lead|manager|consultant|developer|scientist|designer|analyst|partner|specialist|researcher))\b/iu
export function personName(s){
return typeof s==='string'&&s.length<=72&&/^\p{Lu}[\p{L}.’'-]*(?: (?:de|van|der|da|dos|del|von|al|d’[\p{L}]+|\p{Lu}[\p{L}.’'-]*)){1,6}$/u.test(s)&&!job.test(s)&&!/\b(?:our|services|management|about|team|executives?|directors|leadership|contact|read|learn|meet|people|company|board|chief|careers|former|alumni|officer|president|profile|global|solutions|business unit|view|follow)\b/i.test(s)
}
export function teamCards($,source,add){
let team=isTeamPage(source)||/\b(?:our team|leadership|management profiles|executive team|meet the team)\b/i.test($('h1,h2').text())
let lines=[],text=''
const flush=()=>{let line=tidy(text);if(line&&line!==lines.at(-1))lines.push(line);text=''}
function walk(node){
if(lines.length>2500)return
if(node.type==='text'){text+=node.data;return}
if(/^(?:script|style|nav|footer|form|button|aside|blockquote|svg)$/.test(node.name))return
const block=/^(?:article|section|div|h[1-6]|li|p|br|dt|dd|tr|td|figcaption|address)$/.test(node.name)
if(block)flush()
if(node.name==='span'&&text.trim()&&job.test(tidy($(node).text())))flush()
for(let child of node.children||[])walk(child)
if(block)flush()
}
walk($('main').first()[0]||$.root()[0]);flush()
if(!team)return lines
let pairs=[]
for(let i=0;i<lines.length;i++){
let line=lines[i],name=line,role=lines[i+1]||'',end=i+2
let inline=line.match(/^(.{3,72}?)\s*(?:[|,:]| [—–-] )\s*(.{2,95})$/)
if(inline&&job.test(inline[2])){name=inline[1];role=inline[2];end=i+1}
if(!personName(name)||!job.test(role)||role.length>100||/\b(?:formerly|previously|alumni|retired|was|joined|works|worked|since)\b|[.!?]$/.test(role))continue
if(/^(?:former|alumni|past leaders|former employee)$/i.test(lines[i-1]||''))continue
pairs.push({name,role,end,i})
}
for(let [idx,p] of pairs.entries())add(bio(p.name,p.role,lines.slice(p.end,Math.min(p.end+15,pairs[idx+1]?.i??Infinity)).join('\n')))
return lines
}
