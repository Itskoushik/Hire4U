const departmentNames=new Map(Object.entries({
 'information technology':'IT','human resources':'HR','human resource':'HR',
 'talent acquisition':'TA','research and development':'R&D',
 'quality assurance':'QA','quality control':'QC','business development':'BD',
 'information security':'InfoSec','artificial intelligence':'AI',
 'machine learning':'ML','artificial intelligence and machine learning':'AI/ML',
 'business intelligence':'BI','customer support':'Support','engineering':'Eng',
 'software engineering':'Software Eng','finance and accounting':'F&A',
 'learning and development':'L&D','operations':'Ops','sales and marketing':'Sales & Mktg'
}))
export function departmentTag(value){
 const key=value.trim().toLowerCase().replace(/\s*\([a-z&/]+\)$/,'').replace(/\s+department$/,'').replace(/\s*[&/]\s*/g,' and ').replace(/\s+/g,' ')
 if(departmentNames.has(key))return departmentNames.get(key)
 if(value.trim().length<=16)return value
 const given=value.trim().match(/\(([A-Z][A-Z&/0-9]{1,10})\)$/)
 if(given)return given[1]
 const parts=(key.match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!['and','of','the','for','in','to'].includes(w))
 return parts.length>1?parts.map(w=>Array.from(w)[0]).join('').toUpperCase():value
}
export function roleTagEntries(r){
 const tags=[]
 const add=(label,raw)=>{
 const value=raw?.trim()
 if(value&&!tags.some(t=>t.value===value))tags.push({label,value})
 }
 add('Seniority',r.Seniority)
 add('Exp',r.Experience)
 add('Department',r.Department)
 if(tags.length<2)add('Work mode',r['Work mode'])
 if(tags.length<2)add('Location',r.Location)
 for(const skill of (r['Mandatory skills']||'').split(/[,;\n]/)){
 if(tags.length>=2)break
 add('Skill',skill)
 }
 return tags
}
export const roleTags=r=>roleTagEntries(r).map(t=>t.value)
const words='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
export function experienceInfo(jd){
 const hits=[],lines=new Set()
 let optional=false,label=false
 for(const raw of jd.split(/[\n•;|]|(?<=[.!?])\s+(?=[A-Z])/)){
 const line=raw.trim().replace(/^[-*#\s]+/,'')
 if(!line)continue
 if(/^(?:preferred|nice[- ]to[- ]have|optional|good to have|desirable)\b/i.test(line))optional=true
 if(/^(?:required|minimum|qualifications?|must|mandatory|job description|responsibilities|requirements?|skills required|essential)\b/i.test(line))optional=false
 const s=line.toLowerCase().replace(/\b[a-z]+\b/g,w=>words.includes(w)?String(words.indexOf(w)):w).replace(/\s+/g,' ').replace(/(\d)\s*(years?|yrs?)\s*\+/g,'$1+ $2')
 const tagged=label||/^(?:(?:minimum|total|overall|work|professional|required|relevant|years of|job) )*(?:experience|exp|yoe)\b/.test(s)
 label=/^(?:years of |total |work )?(?:experience|exp|yoe)\s*:?$/.test(s)
 if(/\bno (?:prior |previous |work )?experience (?:is )?(?:required|needed|necessary)\b|^freshers? (?:welcome|eligible|can apply)$/i.test(s)){
 lines.add(line);if(!optional)hits.push({value:'0 years',rank:2});continue
 }
 if(/\b(?:our team|company history|we have|founded|established|in business|years? old|years? of age|contract duration|notice period|warranty|we bring|our company|degree program)\b/.test(s))continue
 const matches=[...s.matchAll(/\b(\d{1,2}(?:\.\d+)?)(?:\s*(?:yrs?|years?)?\s*(?:-|–|—|to|through|and(?= \d+ (?:yrs?|years?)))\s*(\d{1,2}(?:\.\d+)?))?\s*(\+|or more)?\s*[- ]?\s*(years?|yrs?|yoe|months?|mos?)\b/g)]
 if(!matches.length&&/years of experience|yoe/.test(s)){
 const bare=s.match(/[:=-]\s*(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?(\+)?$/)
 if(bare)matches.push([...bare,'years'])
 }
 for(const match of matches){
 let [token,a,b,plus,unit]=match
 const before=s.slice(0,match.index||0),after=s.slice((match.index||0)+token.length)
 const fragment=before.split(/,|\bincluding\b|\bwith at least\b|\bof which\b/).pop()
 if(!tagged&&!/experience|background|minimum|at least|required|\byoe\b|\bexp\b/.test(s)&&!/^ (?:in|of|working|using|with)\b/.test(after))continue
 lines.add(line)
 if(optional||/\b(?:preferred|optional|desirable|bonus|nice to have|not required|not mandatory)\b/.test(after.split(',')[0])||/\b(?:preferred|optional|bonus)\b/.test(fragment))continue
 if(/\b(?:degree|bachelor|master|ph\.?d|diploma)\b/.test(s)&&(/\bor\b/.test(s)||matches.length>1||/^ (?:degree|course|program)/.test(after)))continue
 if(b&&+b<+a)continue
 const overall=/\b(?:total|overall)\b/.test(fragment)||/^ (?:of )?(?:overall|total)\b/.test(after)
 const specialized=/\b(?:including|of which)\b/.test(before)||/^ (?:of )?(?:hands.on )?(?:experience )?(?:(?:with|using|in|on) )?(?:python|java|aws|react|sql|c\+\+|kubernetes|azure|sap|node\.?js|docker|golang|typescript|linux|matlab|fpga)\b/.test(after)||/\b(?:python|java|aws|react|sql|kubernetes|azure|sap|node\.?js|docker|golang|typescript|linux|matlab|fpga)\b/.test(fragment)
 if(!overall&&specialized)continue
 const min=/\b(?:minimum(?: of)?|min\.?|at least|no less than)\s*[:=-]?\s*$/.test(before)||/^ (?:minimum|or more)\b/.test(after)
 const prefix=/\b(?:up to|maximum(?: of)?|at most)\s*[:=-]?\s*$/.test(before)?'Up to ':/\b(?:more than|over)\s*$/.test(before)?'Over ':/\bless than\s*$/.test(before)?'Under ':''
 if(unit.startsWith('mo')){
 if(Number(a)%3!==0||b&&Number(b)%3!==0)continue
 a=String(Number(a)/12)
 if(b)b=String(Number(b)/12)
 unit='years'
 }
 const value=prefix+a+(b?'–'+b:'')+(!b&&!prefix&&(plus||min)?'+':'')+' '+'year'+(a==='1'&&!b&&!min&&!plus?'':'s')
 hits.push({value,rank:overall?3:tagged?2:1})
 }
 }
 const best=Math.max(0,...hits.map(v=>v.rank))
 const options=[...new Set(hits.filter(v=>v.rank===best).map(v=>v.value))]
 return {value:options.length===1?options[0]:undefined,lines:[...lines].slice(0,8)}
}
