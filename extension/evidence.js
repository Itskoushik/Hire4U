import {concepts,groups} from './concepts.js'
const categories=[
 [/^(?:modern )?cloud infrastructure$/i,'Cloud infrastructure',['AWS','Azure','GCP','Amazon Web Services','Google Cloud Platform','AWS Lambda','Amazon EC2']],
 [/^production deployment(?: practices)?$/i,'Production deployment',['deployed to production','released to production','blue-green deployments','canary deployments','production releases']],
 [/^automated testing$/i,'Automated testing',['automated tests','test automation','JUnit','pytest','Selenium','Playwright']],
 [/^tdd$/i,'TDD',['test-driven development','test driven development','red-green-refactor']],
 [/^agile development$/i,'Agile development',['Scrum','Kanban','Agile']],
 [/^backend engineering$/i,'Backend engineering',['backend development','server-side development','built REST APIs','developed REST APIs']],
 [/^software design principles$/i,'Software design principles',['SOLID principles','dependency inversion','single responsibility principle','separation of concerns']],
 [/^(?:computer |software )?(?:coding|programming)(?: skills?| languages?| knowledge| proficiency| experience| fundamentals)?$/i,'Programming',['Python','Java','C++','C#','C','JavaScript','TypeScript','Go','Golang','Rust','Swift','Kotlin','PHP','Ruby','Scala','Dart','Perl','Haskell','Elixir','Lua','MATLAB','R','Visual Basic','Objective-C','F#','Julia','Fortran','COBOL','Solidity']],
 [/^cloud(?: computing| services?| platforms?| providers?)?$/i,'Cloud',['AWS','Microsoft Azure','Azure','GCP']],
 [/^(?:databases?|database management|dbms)(?: systems?)?$/i,'Databases',['PostgreSQL','MySQL','MongoDB','Oracle Database','SQL Server','SQLite','DynamoDB']],
 [/^(?:version control|source control)(?: systems?)?$/i,'Version control',['Git','Subversion','Mercurial']],
 [/^(?:large language models?|llms?)$/i,'LLMs',['LLM','LLMs','large language model','large language models']]
]
export function category(term){
 const key=term.trim().replace(/[.]$/,'').replace(/\b(?:at least one|any one|one or more|any) (?:modern )?(?=programming language)/i,'').replace(/^(?:strong |solid |good |excellent |advanced |basic )?(?:(?:knowledge|experience|proficiency|expertise|understanding) (?:of|in|with) )?/i,'').replace(/^(coding|programming)\s*(?:or|and|\/)\s*(coding|programming)$/i,'Programming')
 const normalized=key.replace(/[.]+$/,'')
 if(/^(?:agile(?: software)? development|agile (?:methodologies|practices)|agile)$/i.test(normalized))return [null,'Agile',['Agile development','Scrum','Kanban']]
 if(/^(?:design(?:ing)? )?(?:(?:scalable|maintainable|reliable|robust|highly|and|&) )*(?:systems? design|systems?|software solutions)$/i.test(normalized)&&/design/i.test(normalized)){
  return [null,'System Design',[...concepts.find(([n])=>n==='System Design')[2],'systems design','system architecture','designed systems']]
 }
 const match=categories.find(([re])=>re.test(key))
 const core=concepts.find(([n])=>n.toLowerCase()===key.toLowerCase())
 return core?[null,core[0],[...new Set([...(match?.[2]||[]),...core[2]])]]:match
}
const bachelor=/\b(?:bachelor(?:['’]?s)?|undergraduate degree|b[. ]*tech|b[. ]*sc|bca|bba|b[. ]*com|b[. ]*eng)\b/i
const be=/\b(?:B\.?\s?E\.?)(?!\w)/
const master=/\b(?:master(?:['’]?s)?|m[. ]*tech|m[. ]*sc|mca|mba|m[. ]*eng)\b/i
const eng=/\b(?:engineering|b[. ]*tech|b[. ]*eng)\b/i
const majors=[/\b(?:computer science|cse|cs)\b/i,/\b(?:information technology|IT degree)\b/i,/\b(?:electrical|eee)\b/i,/\b(?:electronics|ece)\b/i,/\bmechanical\b/i,/\bcivil\b/i,/\bmathematics\b/i,/\bstatistics\b/i,/\bsoftware engineering\b/i]
function degree(s){return bachelor.test(s)||be.test(s)}
function educationMatch(text,entries){
 if(/^(?:any )?(?:graduate|graduation|university degree|college degree|degree|bachelor.s degree or equivalent)(?: required)?[.]?$/i.test(text.trim()))text='Bachelor or Master’s degree'
 if(/^engineering (?:graduate|degree)$/i.test(text.trim()))text='Bachelor of Engineering or Master’s in Engineering'
 if(!degree(text)&&!master.test(text))return ''
 if(/\d+\s*(?:%|years?)|cgpa|gpa|certifi|\bph\.?d\b/i.test(text))return ''
 const subjects=majors.filter(re=>re.test(text))
 for(const line of entries){
  if(/\b(?:pursuing|ongoing|expected|present|enrolled|incomplete|dropped|dropout|studying|candidate|no degree|not completed)\b/i.test(line)||[...line.matchAll(/\b20\d\d\b/g)].some(x=>+x[0]>new Date().getFullYear()))continue
  if(master.test(text)&&!degree(text)&&!master.test(line))continue
  if(degree(text)&&!degree(line)&&!(master.test(text)&&master.test(line)))continue
  if(degree(text)&&master.test(text)&&!(/\bor\b|\//i.test(text)))continue
  if(subjects.length&&!subjects.some(re=>re.test(line)))continue
  if(!subjects.length&&(eng.test(text)||be.test(text))&&!eng.test(line)&&!be.test(line))continue
  if(/\b(?:mba|mca|bca|bba)\b/i.test(text)&&!line.toLowerCase().includes(text.match(/\b(?:mba|mca|bca|bba)\b/i)[0].toLowerCase()))continue
  return line
 }
 return ''
}
const actions=[
 ['build','develop','implement','create','built','engineered','developed','implemented','created','developing','building','development','coding','wrote','write','writing'],
 ['design','designed','designing','architect','architected'],
 ['manage','managed','managing','led','lead','leading','leadership'],
 ['test','tests','tested','testing'],['deploy','deployed','deployment','deploying'],
 ['maintain','maintaining','maintained','maintenance'],['review','reviewed','reviewing','reviews'],
 ['mentor','mentored','mentoring','coach','coached'],['automate','automation','automated','automating'],
 ['optimize','optimise','optimized','optimised','improved','improve','optimization'],
 ['collaborate','collaborated','collaborating','collaboration'],
 ['support','supported','supporting'],['troubleshoot','troubleshooting','debug','debugging','debugged']
]
const ignore=new Set('a an the with of to for on and in as by your you will our we are be must responsible should have strong using use ability ensure high quality robust efficient new existing experience knowledge good work working across other'.split(' '))
function tokens(s){
 const clean=s.toLowerCase().replace(/restful/g,'rest').replace(/continuous integration and continuous delivery/g,'ci cd')
 return [...new Set((clean.match(/[a-z0-9]+(?:\+\+|#)?/g)||[]).filter(t=>!ignore.has(t)).map(t=>actions.find(a=>a.includes(t))?.[0]||t.replace(/([^s])s$/,'$1')))]
}
export function autoEvidence(field,text,e,general=false){
 if(field==='Qualifications'){
  if(general){
   const line=(e.education||e.profile?.education||[]).find(s=>{
    if(/\b(?:pursuing|ongoing|expected|present|enrolled|incomplete|dropped|dropout|studying|candidate|no degree|not completed|discontinued)\b/i.test(s)||[...s.matchAll(/\b20\d\d\b/g)].some(m=>+m[0]>new Date().getFullYear()))return false
    return degree(s)||master.test(s)||/\b(?:diploma|doctorate|ph\.?d|associate degree|b\.?a|m\.?a|b\.?s|m\.?s|certificate|certification|graduated|completed|class (?:10|12)|secondary education|high school diploma|degree)\b/i.test(s)
   })
   return line?{quote:line,reason:'No specific JD qualification. Education lists a qualification, so full credit applies.'}:null
  }
  const line=educationMatch(text,e.education||e.profile?.education||[])
  return line?{quote:line,reason:'Education lists a matching degree. Verify completion and any additional conditions.'}:null
 }
 const needed=groups(text)
 if(needed.length&&!designRequirement(text)){
  for(const j of e.profile?.jobs||[])for(const line of (j.description||'').split(/[\n;•]|(?<=[.!?])\s+/)){
   if(!/\b(built|designed|implemented|automated|maintained|delivered|created|operated|refactored|wrote|improved|configured|deployed|developed|briefed|communicated|presented|managed|released|contributed)\b/i.test(line)||/\b(no|not|never|without|learning|plan to|want to|interested in)\b/i.test(line))continue
   if(needed.every(([n,,words])=>[n,...words].some(w=>w.length>2&&line.toLowerCase().includes(w.toLowerCase()))))return {quote:j.employer+' · '+line,reason:'Work example supports '+needed.map(g=>g[0]).join(' and ')+'. Review the full scope.'}
  }
 }
 if(designRequirement(text)){
  for(const j of e.profile?.jobs||[]){
   const line=designExample(j.description,true)
   if(line)return {quote:j.employer+' · '+line,reason:'Work example covers both scalability and maintainability.'}
  }
  return null
 }
 const required=tokens(text)
 const verbs=required.filter(t=>actions.some(a=>a[0]===t))
 const nouns=required.filter(t=>!verbs.includes(t))
 if(!verbs.length||!nouns.length)return null
 const jobs=e.profile?.jobs||[]
 const examples=jobs.map(j=>[j.employer,j.description])
 if(!e.profile)examples.push(['Review notes',e.notes])
 for(const [company,body] of examples)for(const line of (body||'').split(/[\n;•]|(?<=[.!?])\s+/)){
  if(/\b(no|not|never|without|learning|plan to|want to|exposure to|interested in)\b/i.test(line))continue
  const actual=tokens(line)
  if(required.every(t=>actual.includes(t)))return {quote:company+' · '+line,reason:'The action and subject match a work example.'}
 }
 return null
}
export function cityMatch(required,reported){
 const normalize=s=>s.toLowerCase().replace(/\b(?:bangalore|blr|banglore)\b/g,'bengaluru').replace(/\bpoona\b/g,'pune').replace(/\bgurgaon\b/g,'gurugram').replace(/\b(?:urban|metropolitan area|greater|division|hybrid|remote|on-site|onsite)\b/g,' ').replace(/[^\p{L}\d]+/gu,' ').trim()
 const choices=required.split(/[,;|/\n]|\bor\b/i).map(normalize).filter(Boolean)
 const actual=normalize(reported)
 return !choices.length||!actual?'gaps':choices.some(s=>(' '+actual+' ').includes(' '+s+' '))?'matches':'flags'
}
export function modeStatus(required,reported){
 const modes=s=>new Set([...s.toLowerCase().replace(/on[- ]site|wfo/g,'onsite').replace(/wfh/g,'remote').matchAll(/\b(hybrid|remote|onsite|freelance)\b/g)].map(m=>m[1]))
 const need=modes(required),have=modes(reported)
 return !need.size||!have.size?'gaps':[...have].some(m=>need.has(m))?'matches':'flags'
}

export function designRequirement(s){
 return /scalab/i.test(s)&&/maintainab/i.test(s)&&/design|architect/i.test(s)
}
export function designExample(text,action=false){
 return (text||'').split(/[;\n•]|(?<=[.!?])\s+/).find(line=>
 !/\b(no|not|never|without|learning|want to|plan to)\b/i.test(line)&&
 (!action||/\b(designed|architected|built|implemented|refactored|developed)\b/i.test(line))&&
 /\b(scalable|scalability|horizontal scaling|sharding|load balancing|auto[ -]?scaling|scaled out)\b/i.test(line)&&
 /\b(maintainable|maintainability|modular|refactoring|refactored|loose coupling|loosely coupled|separation of concerns|clean architecture)\b/i.test(line))
}

export function responsibility(text,e){
 const jobs=[...(e.profile?.jobs||[]),{employer:'About',description:e.profile?.about||''}]
 const parts=groups(text)
 const design=designRequirement(text)
 const best=new Map()
 const record=(key,job,line)=>{if(!best.has(key))best.set(key,(job.employer||'Experience')+' · '+line)}
 for(const job of jobs)for(const line of (job.description||'').split(/[\n;•]|(?<=[.!?])\s+/)){
  if(!line.trim()||/\b(no|not|never|without|learning|plan to|want to|interested in|seeking|exposure to)\b/i.test(line))continue
  if(!/\b(design(?:ed|ing)?|architected|built|build(?:ing)?|wrote|write|implemented|automated|maintained|delivered|created|operated|refactored|improved|configured|deployed|developed|briefed|communicated|presented|managed|released|contributed|scaled|engineered)\b/i.test(line))continue
  if(design){
   if(/\b(scalable|scalability|horizontal scaling|sharding|load balancing|auto[ -]?scaling|scaled out)\b/i.test(line))record('Scalability',job,line)
   if(/\b(maintainable|maintainability|modular|refactoring|refactored|loose coupling|loosely coupled|separation of concerns|clean architecture)\b/i.test(line))record('Maintainability',job,line)
  }else if(parts.length>1){
   for(const [name,,words] of parts)if([name,...words].some(w=>w.length>2&&line.toLowerCase().includes(w.toLowerCase())))record(name,job,line)
  }
 }
 const count=design?2:parts.length
 if(best.size){
  const credit=best.size/count
  return {credit,quote:[...new Set(best.values())].join(' · '),reason:(credit<1?'Partial match ':'Match ')+Math.round(credit*100)+'% · '+[...best.keys()].join(', ')+' supported.'}
 }
 const full=autoEvidence('Responsibilities',text,{...e,profile:{...e.profile,jobs}})
 if(full)return full
 const core=category(text)?.[1]
 if(core==='System Design'||core==='Agile'){
  const re=core==='Agile'?/\bagile\b/i:/\bsystems? (design|architecture)\b/i
  for(const job of jobs)for(const line of (job.description||'').split(/[;\n•]/)){
   if(re.test(line)&&!/\b(no|not|never|without|learning|seeking|lack|unfamiliar|interested in)\b/i.test(line))return {credit:.5,quote:(job.employer||'Experience')+' · '+line,reason:'Partial match 50% · '+core+' mentioned. Verify the specific work and scope.'}
  }
 }
 return null
}
