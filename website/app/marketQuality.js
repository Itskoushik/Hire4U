const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
const generic=/^(?:(?:global|major|leading|international|large|national|private|enterprise|digital|public|commercial|investment|online|retail|financial) )*(?:finance|trading|online trading|investment banking|stock trading|capital markets|payments|engineering|telecommunications|transportation|sportswear|consumer electronics|supply chain|businesses|public services|technology services|IT services|digital transformation|e-commerce platforms|cloud computing|machine learning|trading platforms?|investment management|investing|investment|technology|software|digital|retail|logistics|healthcare|manufacturing|automotive|telecoms?|insurance|banking|consulting|marketing|government|education|travel|transport|energy|media|legal services|financial services|professional services|consumer goods|banks?|supermarkets?|retailers?|airlines?|industry|industries|brands?|public sector|hospitality|ecommerce|e-commerce|data|artificial intelligence|AI|cloud|services|technology companies|enterprise|software engineering|customer experience|consultancy|health care|public services|media and entertainment|retail and ecommerce|government and public sector|software and technology|small businesses|B2B|B2C|SMEs?|partners?|other|unknown|not disclosed|not stated|none|etc|N\/A|logo|image|company|customer|client|business|Inc|Ltd|LLC|PLC|Limited)$/i
export function organization(raw){
const s=tidy(raw).replace(/^(?:logo of|client logo[: -]*|logo[: -]+)\s*/i,'').replace(/\s+(?:company )?logo(?:\s+\d+)?$/i,'').replace(/[.]+$/,'').trim()
if(!s||s.length<2||s.length>65||s.split(' ').length>8||generic.test(s)||!/[\p{Lu}\d]/u.test(s)||!/[\p{L}]/u.test(s))return ''
if(/[,;|@!?<>#%=]|https?:|\b(?:our|we|their|you|who|helped|helps|includes?|include|leading|largest|such as|trusted by|example|undisclosed|confidential|anonymous|customers?|clients?|companies|organisations|organizations|across|partnered|investors?|sponsors?|competitors?|previous|next|read more|case stud\w*|learn more|image|picture|logo|photo|people|illustration|graph|chart|laptop|team|view all|many|various|industry|sectors?)\b|^(?:the world's|a |an |some |other |over |more than |\d+ |and )/i.test(s))return ''
return s
}
export const publicBody=s=>/\b(?:ministry|government|department (?:of|for)|home office|council|public authority|national health service|HMRC|NHS|Defra)\b/i.test(s)
function point(key,raw){
let s=tidy(raw).replace(/^[•–-]\s*|\.$/g,'')
if(key==='Customers'||key==='Competitors'||key==='Public-sector clients')return organization(s)
if(!s||s.length>165||/https?:|@|[?]|\b(?:click here|learn more|find out|read more|contact us|get in touch|privacy policy|cookie|newsletter|copyright|menu|sign up|our story|join us|view all|not stated|unknown|undisclosed)\b/i.test(s))return ''
if(key==='Products & services'){
s=s.replace(/^(?:we|our team) (?:build|develop|provide|offer|deliver|speciali[sz]e in)\s+/i,'').replace(/^our (?:products|services|capabilities|solutions) (?:are|include) /i,'')
if(/^(?:we\b|our\b|how\b|about\b|discover\b|explore\b|what we do|who we are|services?$|products?$|solutions?$|capabilities$)|\b(?:is a|is an|is the|world.class|we are|global leader|leading provider|our clients|our customers)\b/i.test(s)||s.split(' ').length>14)return ''
}
if(key==='Problems solved'){
s=s.replace(/^(?:we (?:help|enable)|designed to help) (?:our )?(?:clients|customers|teams|businesses|organisations|organizations|companies|you) (?:to )?/i,'')
if(s.split(' ').length<3||/\b(?:digital transformation journey|complex (?:business )?(?:problems|challenges)|unlock (?:the )?potential|achieve (?:their|your) goals|make a difference|succeed|thrive|better future|drive value|innovate faster|solve problems|we help|we enable)\b/i.test(s))return ''
}
return s
}
export function quality(row){
let f={...row}
if(!f.id&&f.Headquarters&&(/head office move|office relocation|case stud/i.test(f.Headquarters)||/case-stud|customer-stor|success-stor/i.test(f.Source||'')))delete f.Headquarters
for(let k of ['Customers','Public-sector clients','Competitors','Products & services','Problems solved','Client industries']){
if(!f[k])continue
let company=['Customers','Public-sector clients','Competitors'].includes(k)
let parts=f[k].split(company||k==='Client industries'?/[,;•\n|]+/:/[;•\n]+/).map(v=>point(k,v)).filter(Boolean)
if(k==='Customers'){
const bodies=parts.filter(publicBody)
if(bodies.length)f['Public-sector clients']=[f['Public-sector clients'],...bodies].filter(Boolean).join(', ')
parts=parts.filter(n=>!publicBody(n))
}
if(parts.length)f[k]=[...new Set(parts)].join(company||k==='Client industries'?', ':'; ')
else delete f[k]
}
return f
}
