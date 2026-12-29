export const concepts=[
 ['Programming',/at least one (?:modern )?programming language|proficiency in (?:a |any )?programming|^programming$/i,['Python','Java','C','C++','Go','Rust','JavaScript']],
 ['System Design',/system design|scalab\w* and maintainab\w*|design scalable/i,['horizontal scaling','sharding','load balancing','modular design','modular architecture','designed modular services','designed scalable systems']],
 ['Code Quality',/clean code|code quality|(?:clean|readable|maintainable).{0,45} code\b/i,['clean code','refactoring','refactored','code reviews','static code analysis','improved readability']],
 ['CI/CD',/ci\s*\/\s*cd|continuous integration and (?:continuous )?delivery/i,['Jenkins','GitHub Actions','GitLab CI','deployment pipelines','continuous integration and delivery']],
 ['Production Deployment',/production (delivery|deployment|releases)/i,['deployed to production','production releases','canary deployments','blue-green deployments']],
 ['Cloud',/^(?:modern )?cloud(?: computing| infrastructure)?$/i,['AWS','Azure','GCP','Google Cloud Platform','Amazon Web Services']],
 ['Agile',/\bagile (?:development|methodologies|practices)|^agile$/i,['Scrum','Kanban']],
 ['Communication',/communicat\w* with .{0,65}stakeholders|\bcommunication(?: skills)?\b/i,['stakeholder communication','presented to stakeholders','briefed stakeholders','communicated with stakeholders']],
 ['Automated Testing',/automated test|test automation/i,['JUnit','pytest','Selenium','Playwright','automated tests','test automation']],
 ['Backend Engineering',/^backend engineering$/i,['backend development','server-side development','built REST APIs']],
 ['Enterprise Applications',/enterprise application/i,['enterprise software','enterprise application development','enterprise applications']],
 ['Software Design',/^software design principles$/i,['SOLID principles','dependency inversion','separation of concerns']]
]
export function groups(s){
 return /\b(?:not required|no need|optional|nice to have|preferred|not responsible)\b/i.test(s)?[]:concepts.filter(([,re])=>re.test(s))
}
const parts=s=>(s||'').split(/[,;\n]/).map(t=>t.trim()).filter(Boolean)
export function refine(out,jd){
 const must=new Map()
 function add(n){must.set(n.toLowerCase(),n)}
 for(const t of parts(out['Mandatory skills'])){
  const g=groups(t)
  if(g.length&&!/\b(?:AWS|Azure|Python|Java|GCP|Jenkins|Docker|Kubernetes)\b/i.test(t))g.forEach(([n])=>add(n))
  else add(t)
 }
 for(const line of [out.Responsibilities||'',...jd.split('\n').filter(l=>/^(?:mandatory skills|required skills|must have)\s*:/i.test(l))].join('\n').split(/[\n;]/)){
  for(const [n] of groups(line))add(n)
 }
 const names=[...must.values()]
 if(names.join(', ')!==parts(out['Mandatory skills']).join(', '))out['Mandatory skills']=names.join('\n')
 const preferred=parts(out['Preferred skills'])
 if(preferred.some(t=>must.has(t.toLowerCase())))out['Preferred skills']=preferred.filter(t=>!must.has(t.toLowerCase())).join('\n')
 return out
}
export function hints(role){
 const names=parts(role['Mandatory skills']).map(t=>t.toLowerCase())
 const taken=new Set([...names,...parts(role['Preferred skills']).map(t=>t.toLowerCase())])
 return concepts.filter(([n])=>names.includes(n.toLowerCase())).map(([n,,words])=>[n,words.filter(w=>!taken.has(w.toLowerCase()))]).filter(([,words])=>words.length)
}
