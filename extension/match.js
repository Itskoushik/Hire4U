import {responsibility,designRequirement,designExample,category,autoEvidence,cityMatch,modeStatus} from './evidence.js'
import {checksFor} from './score.js'
export function profileUrl(value){
 try{
  const u=new URL(value)
  const path=u.pathname.replace(/^(\/in\/[^/]+)\/details\/skills\/?$/i,'$1/').match(/^\/(in|sales\/lead|sales\/people)\/([^/]+)\/?$/i)
  if(u.origin!=='https://www.linkedin.com'||!path||u.username||u.password)return ''
  return u.origin+'/'+path[1]+'/'+path[2]+'/'
 }catch{return ''}
}
const split=s=>[...new Set((s||'').split(/[,;\n]/).map(t=>t.trim()).filter(Boolean))]
function explicitAbsence(notes,term){
 const t=term.toLowerCase()
 return notes.toLowerCase().split(/[;\n]|(?<=[.!?])\s+/).some(part=>{
  const line=part.trim().replace(/[.!]$/,'')
  return ['i have no experience with ','i have never used ','no experience with ','no experience in ','never used ','no knowledge of ','no exposure to '].some(prefix=>line===prefix+t)||line===t+': no experience'
 })
}
const aliases=[['springboot','spring boot'],['python','python (programming language)'],['js','javascript'],['ts','typescript'],['nodejs','node.js','node js'],['react','reactjs','react.js'],['kubernetes','k8s'],['aws','amazon web services','amazon web services (aws)'],['gcp','google cloud platform'],['genai','generative ai','gen ai'],['large language models (llm)','llms','llm','large language models','large language model'],['ml','machine learning'],['nlp','natural language processing'],['power bi','powerbi'],['postgres','postgresql'],['azure','microsoft azure'],['kafka','apache kafka'],['ci/cd','ci cd'],['c#','c sharp'],['.net','dotnet']]
function find(text,term,detail=false){
 const forms=aliases.find(group=>group.includes(term.toLowerCase()))||[term]
 for(const part of text.split(/[\n;•]|(?<=[.!?])\s+/)){
  for(const f of forms){
   if(f.toLowerCase()==='nlp'&&/neuro[- ]linguistic programming/i.test(part))continue
   const escape=f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')
   const hit=new RegExp('(?<![\\p{L}\\p{N}+#])'+escape+'(?![\\p{L}\\p{N}+#])','iu').exec(part)
   if(!hit)continue
   const prefix=part.slice(0,hit.index)
   if(/\b(no|not|never|without|lack(?:s|ing)?|currently learning|want to learn|learning to use|seeking|interested in|unfamiliar with)\b[^.!?;]{0,55}$/i.test(prefix)||/^\s*[:–-]?\s*(?:none|no experience|beginner only)\b/i.test(part.slice(hit.index+hit[0].length)))continue
   if(/^(?:js|ts)$/i.test(f)&&/\.$/.test(prefix))continue
   if(f.toLowerCase()==='c'&&/\+|#/.test(part[hit.index+1]||''))continue
   if(['c','r','go','it'].includes(f.toLowerCase())&&hit[0]!==term)continue
   const start=Math.max(0,hit.index-85)
   if(detail)return {before:(start?'…':'')+part.slice(start,hit.index),hit:hit[0],after:part.slice(hit.index+hit[0].length,hit.index+hit[0].length+95)+(part.length>hit.index+hit[0].length+95?'…':'')}
   return (start?'…':'')+part.slice(start,hit.index+hit[0].length+95).trim()+(part.length>hit.index+hit[0].length+95?'…':'')
  }
 }
 return ''
}
export function minimum(s){
 const m=(s||'').trim().match(/^(?:at least |minimum(?: of)? |min\.? )?(\d{1,2}(?:\.\d+)?)\s*(?:\+|(?:-|–|—|to)\s*\d+(?:\.\d+)?)?\s*(years?|yrs?|months?|mos?|yoe)?\s*\+?\s*(?:of (?:relevant )?experience)?$/i)
 if(!m||/^\d+\s*[-–]\s*\d+/.test(s)&&+s.split(/[-–]/)[0]>parseFloat(s.split(/[-–]/)[1]))return null
 return Number(m[1])*(/^mo/i.test(m[2])?1:12)
}
function domainChecks(jd,sector,reported,notes){
 const sectors=['networking','cloud','banking','payments','fintech','insurance','aerospace','aviation','automotive','cybersecurity','healthcare','retail','manufacturing','telecommunications','logistics','pharmaceuticals','semiconductors','energy','defence','defense']
 const names=new Set([...sectors,...split(sector).flatMap(s=>s.split(' · ')).filter(s=>s.length>2&&s.length<=50)])
 for(const line of jd.split(/[;\n]|(?<=[.!?])\s+/)){
  if(/\b(preferred|optional|nice to have|not required|not mandatory|or)\b/i.test(line))continue
  const expected=[...names].find(s=>{
   const d=s.toLowerCase(),l=line.trim().toLowerCase()
   return [' experience',' domain experience',' industry experience',' background'].some(t=>
    [' required',' is required',' mandatory',' is mandatory',' is essential'].some(end=>l.includes(d+t+end)))||
    ['must have experience in ','required domain: ','mandatory domain: ','domain required: '].some(prefix=>l.includes(prefix+d))
  })
  if(!expected)continue
  const quote=find(reported+'\n'+notes,expected)
  const negative=explicitAbsence(notes,expected)
  const why='The JD says “'+line.trim()+'”. '
  if(negative&&quote)return ['gaps','Domain · '+expected,why+'Evidence conflicts. Confirm which project involved this domain.']
  if(negative)return ['flags','Domain · '+expected,why+'The notes explicitly report no experience in this domain. Confirm the scope.']
  if(!quote&&expected.toLowerCase()==='networking'){
   const example=notes.split('\n').find(t=>!/\b(?:never|no|not|without)\b/i.test(t)&&/\b(?:implemented|built|developed|configured|automated|designed|deployed|managed|tested|engineered)\b[^.\n]*\b(?:TCP\/IP|routing|switching|NETCONF|network automation|BGP|OSPF)\b/i.test(t))
   if(example)return ['matches','Domain · Networking',why+'Networking inferred from the work description. Verify the project scope.',example]
  }
  if(quote)return ['matches','Domain · '+expected,why+'The profile mentions this domain. Verify the candidate’s responsibilities.',quote]
  return ['flags','Domain · '+expected,why+'Missing · No direct example was found. Ask about a project in this domain.']
 }
}
function duration(months){
 const y=Math.floor(months/12),m=+(months%12).toFixed(2)
 return [y?y+' year'+(y===1?'':'s'):'',m||!y?m+' month'+(m===1?'':'s'):''].filter(Boolean).join(' ')
}
export function assess(company,role,evidence){
 const out={matches:[],flags:[],gaps:[],coverage:{Mandatory:[],Preferred:[]}}
 function add(group,title,reason,quote=''){out[group].push({title,reason,quote})}
 out.criteria={'Mandatory skills':out.coverage.Mandatory,'Preferred skills':out.coverage.Preferred}
 function criterion(field,term,group,credit=1){
  const items=out.criteria[field]??=[]
  items.push({term,group,credit})
 }
 const seen=new Set()
 for(const type of ['Mandatory','Preferred']){
  const mandatory=type==='Mandatory'
  const items=split(role[type+' skills']).filter(t=>! /^(n\/a|none|unknown|not specified|not available|not provided|[-–—])$/i.test(t))
  if(!items.length)criterion(type+' skills','Not specified in JD','matches')
  for(const term of items){
   const broad=category(term)
   const key=broad?.[1]||aliases.find(group=>group.includes(term.toLowerCase()))?.[0]||term.toLowerCase()
   if(seen.has(key))continue
   seen.add(key)
   const title=type+' · '+term
   const p=evidence.profile
   const links=[]
   const related=[]
   const agile=/\bagile (?:software )?development\b/i.test(term)
   const tokens=term.match(/[a-z0-9+#.]+/ig)||[]
   const hints=tokens.filter(t=>t.length>2&&!/^(development|skills?|experience|knowledge|with|and|software|design|using|strong|the|ability|for|management|good|working|understanding)$/i.test(t))
   function check(section,label,text){
    const example=designRequirement(term)&&designExample(text)
    let found=designRequirement(term)?(example?{before:'',hit:example,after:''}:null):find(text||'',term,true)
    if(!found&&broad)for(const form of [broad[1],...broad[2]]){
     found=find(text||'',form,true)
     if(found)break
    }
    if(agile&&found&&!/\bagile (?:software )?development\b/i.test(text)&&!String(text).split(/[.\n;]/).some(line=>/\b(agile|scrum|kanban)\b/i.test(line)&&/\b(built|implemented|developed|shipped|coded|delivered)\b/i.test(line))){
     related.push(found);return
    }
    if(!found&&tokens.length>1)for(const token of hints){
     const partial=find(text||'',token,true)
     if(partial){related.push(partial);break}
    }
    if(found)links.push({section,label,...found})
   }
   check('About','About',p?.about)
   for(const j of p?.jobs||[])check('Experience',[j.employer,j.title,j.dates].join(' · '),j.description)
   check('Skills','Skills',(p?.skills||[]).join('\n'))
   if(!links.length&&(!p||evidence.notes!==p.notes))check('Notes','Reviewer notes',evidence.notes)
   const mask=links.reduce((m,l)=>m|({About:4,Experience:2,Skills:1,Notes:0}[l.section]),0)
   const credit=[.4,.4,.8,.8,.6,.7,.9,1][mask]
   const quote=links.length?links[0].before+links[0].hit+links[0].after:''
   const marked=mandatory&&evidence.absent?.some(t=>(category(t)?.[1]||aliases.find(g=>g.includes(t.toLowerCase()))?.[0]||t.toLowerCase())===key)
   const negative=(aliases.find(a=>a.includes(term.toLowerCase()))||[term]).some(t=>explicitAbsence(evidence.notes,t))
   let group='gaps'
   if(quote&&!marked&&negative){
    add(group,title,'The skill is mentioned but also marked absent. Resolve the conflicting evidence before relying on it.',quote)
   }else if(negative||marked){
    group='flags'
    add(group,title,(mandatory?'The role requires this skill. ':'This skill is optional. ')+(marked?'The reviewer marked it missing.':'The notes explicitly state no experience with it.')+' Confirm whether related work meets the requirement.')
   }else if(quote){
    group='matches'
    add(group,title,'The locked role '+(mandatory?'requires ':'prefers ')+term+'. The profile mentions it. Verify hands-on use and depth.',quote)
   }else if(related.length){
    add(group,title,'Related evidence only. Verify hands-on use of '+term+'.',related[0].hit)
   }else{
    group='flags'
    add(group,title,'Missing · '+(mandatory?'Required by the role. ':'Optional for this role. ')+'No supporting mention found. Ask “Where have you used '+term+', and what did you deliver?”')
   }
   const incomplete=!!p&&(p.limited||p.incomplete||p.skillCount>p.skills?.length||['About','Experience','Skills'].some(k=>!p.sections?.includes(k)))
   out.coverage[type].push({term,links,incomplete,credit:group==='matches'?credit:0,group:negative&&!quote?'flags':group})
  }
 }
 const claim=evidence.profile?.about?.match(/\b(\d{1,2}(?:\.\d+)?)(\+?)\s*(?:years?|yrs?)\b/i)
 if(claim&&Number.isFinite(evidence.totalMonths)){
  const diff=evidence.totalMonths-Number(claim[1])*12
  const review=diff<0||(!claim[2]&&diff>=12)||evidence.profile.incomplete
  add(review?'gaps':'matches',review?'Needs review · About vs dates':'About consistent with dates','About mentions '+claim[0]+'. Visible employment covers '+duration(evidence.totalMonths)+'. Verify scope and rounding. No deduction.',evidence.profile.about.slice(0,250))
 }
 const required=minimum(role.Experience)
 const known=evidence.years!==''&&evidence.years!=null&&Number.isFinite(+evidence.years)
 const visible=evidence.totalMonths
 if(required===null){if(role.Experience)add('gaps','Experience requirement','Check the wording manually · '+role.Experience)}
 else if(!known&&required>0&&(!Number.isFinite(visible)||visible<required)){
  criterion('Relevant experience',role.Experience,'flags')
  add('flags','Relevant experience',Number.isFinite(visible)?'Not Matched · '+duration(visible)+' total vs '+role.Experience:'Missing · No experience duration listed.')
 }else if(!known){
  if(required>0)criterion('Relevant experience',role.Experience,'gaps')
  let reason='The role requires '+role.Experience+'. '
  if(Number.isFinite(visible)){
   reason+='Visible jobs cover '+duration(visible)+(evidence.profile?.includeTraining?' including':' excluding')+' internships and apprenticeships. '
   if(visible<required)reason+='That is '+duration(required-visible)+' below the minimum, but the history may be incomplete. '
  }
  add('gaps','Verify relevant experience',reason+'Confirm which months involved this work and enter relevant years.')
 }else{
  const raw=Number(evidence.years)*12
  const actual=Math.abs(raw-Math.round(raw))<0.061?Math.round(raw):raw
  if(required>0)criterion('Relevant experience',role.Experience,actual<required?'flags':'matches')
  const why='The minimum is '+duration(required)+'. The reviewer entered '+duration(actual)+' of relevant experience. '
  const max=role.Experience.match(/(?:-|–|—|to)\s*(\d+(?:\.\d+)?)/i)
  if(max&&actual>+max[1]*(/month|mos?/i.test(role.Experience)?1:12))add('gaps','Above stated range',role.Experience+' · Verify seniority. No automatic deduction.')
  if(actual<required)add('flags','Experience shortfall',why+'The difference is '+duration(required-actual)+'. Verify dates and any omitted roles.')
  else add('matches','Experience minimum met',why+'This meets the stated minimum.')
 }
 const sector=company.context.Sector||''
 const requiredDomain=role['Required domain']||role.Domain||role['Full JD']?.match(/(?:required domain|mandatory domain|domain required):\s*([^\n;.]+)/i)?.[1]
 const jd=(requiredDomain?'Required domain: '+requiredDomain+'\n':'')+(role['Full JD']||'')
 const target=model(company.context['Company type']||company.context['Company Type']||company.context['Business model'])
 const history=evidence.background||[]
 const types=new Set(history.map(h=>h.type))
 const both=types.has('Product')&&types.has('Service')
 const pending=!target||!types.size||(!both&&[...types].some(t=>!['Product','Service'].includes(t)))
 const credit=pending?0:both?1:types.has(target)?.8:.5
 const background=history.map(h=>h.name+' · '+(h.type||'Unknown')+' · '+(h.industry||'Industry pending')+' · '+(h.project||'Project pending')).join('\n')
 out.criteria['Company background']=[{term:(target||'Check Task 1 type')+' · '+(both?'Both backgrounds':pending?'Verify employers':types.has(target)?'Same type':'Other type'),group:pending?'gaps':'matches',credit}]
 add(pending?'gaps':'matches','Company background',pending?'Confirm Task 1 business type and employer types.':'Hiring company · '+target+' · '+credit*10+'/10',background)
 if(!target)out.criteria['Company background']=[{term:'Not specified',group:'matches',credit:1}]
 else if(!history.length)out.criteria['Company background'][0].group='flags'
 if(!target||!history.length){
  out.gaps=out.gaps.filter(x=>x.title!=='Company background')
  if(target)add('flags','Company background','Missing · No employer evidence.')
 }
 const reported=evidence.domain.trim()
 const context=Object.values(company.context).flatMap(split).flatMap(t=>t.split(' · ')).filter(t=>t.length>1&&find(reported+'\n'+evidence.notes,t))
 out.context=[...new Set(context)]
 out.sector=sector
 if(evidence.conflict&&reported&&jd){criterion('Required domain',reported,'flags');add('flags','Domain conflict','The reviewer flagged “'+reported+'” as conflicting with an explicit JD requirement. Check the JD and ask about transferable projects.')}
 else{
  let projectText=[...(evidence.profile?.jobs||[]).map(j=>j.description),...history.map(h=>h.project)].filter(Boolean).join('\n')
  if(!evidence.profile)projectText=evidence.notes
  for(const employer of evidence.employers||[])projectText=projectText.split(employer).join(' ')
  const check=domainChecks(jd,requiredDomain||sector,reported,projectText)
  if(check){criterion('Required domain',check[1],check[0]);add(...check)}
 }
 for(const [i,{field,text,general}] of checksFor(role).entries()){
  const value=evidence.checks?.[i]
  if(value==='skip')continue
  const auto=!value&&(field==='Responsibilities'?responsibility(text,evidence):autoEvidence(field,text,evidence,general))
  const education=evidence.education||evidence.profile?.education||[]
  const cert=/certifi/i.test(text)
  const pool=(field==='Qualifications'&&!cert?education:[...education,evidence.notes,evidence.profile?.about,...(evidence.profile?.skills||[]),...(evidence.profile?.jobs||[]).map(j=>j.description)]).filter(Boolean)
  const terms=(text.match(/[a-z0-9+#]+/ig)||[]).filter(w=>w.length>2&&!/^(and|for|the|with|required|experience|years|degree|certification|certified|using|have|from|knowledge|must)$/i.test(w))
  const related=pool.some(line=>terms.some(t=>find(line,t,true)))
  const exactCert=cert&&pool.some(line=>line.trim().toLowerCase()===text.trim().toLowerCase()&&!/expired|pending|pursuing/i.test(line))
  const group=general||value==='yes'||auto||exactCert?'matches':value==='no'||!related?'flags':'gaps'
  criterion(field,text,group,auto?.credit)
  add(group,field+' · '+text,general?'No JD qualification required.':exactCert?'Certification listed.':!value&&group==='flags'?'Missing · No supporting evidence.':auto?.reason||(group==='matches'?'Reviewer confirmed this requirement.':group==='flags'?'Reviewer confirmed this requirement is unmet.':'Check this requirement against the profile.'),auto?.quote||(field==='Qualifications'?evidence.education?.join(' · '):''))
 }
 if(role['Work mode']&&!/^(unknown|not mentioned|n\/a)$/i.test(role['Work mode'])){
  const mode=evidence.mode||''
  const status=!mode?'flags':modeStatus(role['Work mode'],mode)
  out.mode=status
  add(status,'Work mode',role['Work mode']+' · '+(mode||'Confirm the candidate’s preferred work mode.')+' Checked separately from points.')
 }
 if(role.Location&&!/^(unknown|not mentioned|n\/a)$/i.test(role.Location)){
  const actual=evidence.location??evidence.profile?.locationText??''
  const status=!actual?'flags':cityMatch(role.Location,actual)
  out.location=status
  add(status,'Mandatory location',role.Location+' · '+(actual||'Not listed')+'. '+(status==='matches'?'Matches an allowed location.':status==='flags'?'Outside the listed locations. Confirm relocation or remote eligibility.':'Confirm location.')+' Checked separately from points.')
 }
 for(const field of ['Relevant experience','Required domain','Responsibilities','Qualifications']){
  if(!out.criteria[field]?.length&&!checksFor(role).some(c=>c.field===field)&&!(field==='Relevant experience'&&role.Experience)&&!(field==='Required domain'&&requiredDomain))criterion(field,'Not specified in JD','matches')
 }
 return out
}

export function model(value=''){
 const product=/\b(product(?:[ -]based)?|saas)\b/i.test(value)
 const service=/\b(services?|consultancy|consulting)\b/i.test(value)
 return product===service||/hybrid/i.test(value)?'':product?'Product':'Service'
}
