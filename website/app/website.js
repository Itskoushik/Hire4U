export function website(raw){
let s=raw.trim()
if(!s||s.length>500||/[\\\s@?#]/.test(s))throw Error('Use a public website address without credentials, spaces, a query or a fragment.')
let u
try{u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s)}catch{}
if(!u||u.port||!/^https?:$/.test(u.protocol)||!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(u.hostname)||/\.(local|internal|invalid|test|example|localhost|arpa|lan|onion|home|localdomain|nip\.io|sslip\.io)$/.test(u.hostname))throw Error('Enter a public company domain, such as example.com.')
u.protocol='https:'
return u.href
}
export const host=x=>new URL(x).hostname.replace(/^www\./,'')
export const linkFor=c=>c?.website||(c?.domain?'https://'+c.domain:'')
// Imported source links can contain public job identifiers. Never fetch these via the site crawler.
export function evidenceURL(raw){
let s=raw.trim()
let u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s)
if(u.username||u.password||u.port||s.length>1600||!/^https?:$/.test(u.protocol))throw Error('Enter a public page URL.')
website(u.origin)
for(let k of u.searchParams.keys())if(/password|auth|secret|token|session|signature/i.test(k))throw Error('Use a public link without private credentials.')
return u.href
}
