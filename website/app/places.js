import india from './indiaPlaces.js'
const aliases=[
 ['Bengaluru',/\b(?:bengaluru|bangalore|bengalooru|bengalūru|bangaluru|bangaloor|bangalooru|bengalore|banglore|bengluru|bangalor|blr|blore|b['’ ]lore)\b|ಬೆಂಗಳೂರು|बेंगलुरु|बंगलौर/iu],
 ['Chennai',/\b(?:chennai|madras|chenai|chennnai)\b|சென்னை|चेन्नई/iu],
 ['Pune',/\b(?:pune|poona)\b|पुणे/iu],
 ['Gurugram',/\b(?:gurugram|gurgaon|gurgoan|gurugraam|gurgram|gurg[aou]n|ggn)\b|गुरुग्राम|गुड़गांव/iu],
 ['Hyderabad',/\b(?:hyderabad|hyderbad|hyderbasd|hydrabad|hydrebad|hydarabad|hyd)\b|హైదరాబాద్|हैदराबाद/iu],
 ['Mumbai',/\b(?:mumbai|bombay)\b/i],['Kolkata',/\b(?:kolkata|calcutta)\b/i],
 ['Kochi',/\b(?:cochin|kochi)\b/i],['Thiruvananthapuram',/\b(?:trivandrum|thiruvananthapuram)\b/i],
 ['Mysuru',/\b(?:mysore|mysuru)\b/i],['Mangaluru',/\b(?:mangalore|mangaluru)\b/i],
 ['Visakhapatnam',/\b(?:vizag|visakhapatnam|vishakhapatnam)\b/i],['Vadodara',/\b(?:vadodara|baroda)\b/i],
 ['Noida',/\bnoida\b/i],['Delhi',/\bdelhi\b/i],['Navi Mumbai',/\bnavi mumbai\b/i],['Greater Noida',/\bgreater noida\b/i],['New Delhi',/\bnew delhi\b/i]
]
export const cityAliases=aliases
const major='Bengaluru|Chennai|Pune|Gurugram|Hyderabad|New Delhi|Delhi|Navi Mumbai|Mumbai|Greater Noida|Noida|Kolkata|Kochi|Mysuru|Mangaluru|Visakhapatnam|Thiruvananthapuram|Lucknow|Jaipur|Surat|Ahmedabad|Coimbatore|Mohali|Chandigarh|Faridabad|Ghaziabad|Thane|Indore|Madurai|Nagpur|Bhopal|Bhubaneswar|Kozhikode|Trichy|Tiruchirappalli|Vijayawada|Gandhinagar|Pimpri Chinchwad|Hubballi|Hubli|Secunderabad|Dehradun|Vadodara|Patna|Guwahati|London|Singapore|Dubai|New York|San Francisco|Seattle|Dublin|Berlin|Toronto|Sydney|Paris|Austin|Boston|San Jose|Amsterdam|Tokyo|Melbourne|Abu Dhabi'.split('|')
const places=new Map([...india,...major].map(n=>[n.toLowerCase(),n]))
const majorSet=new Set(major)
const skip=/^(?:go|it|at|in|or|an|and|the|office|remote|hybrid|on|site|work|home|team|india|new|area|base|lead|job|city|location|open|role|local|sales|data|business|design|part|full|time|not|company|industry|manager|senior|developer|experience|technology|required|preferred|either|any|only|east|west|north|south|central|near|road|project|degree|may|will|from|within|to|all|need|based|travel|with|support|no)$/i
export function canonicalCity(raw){
 const s=raw.trim().replace(/^greater\s+(?=bangalore|bengaluru)/i,'')
 if(places.has(s.toLowerCase())&&majorSet.has(places.get(s.toLowerCase())))return places.get(s.toLowerCase())
 return aliases.find(([,re])=>re.test(s))?.[0]||places.get(s.toLowerCase())||s
}
function findNames(s,majorOnly=false){
 const names=[]
 let clean=s.normalize('NFKC').replace(/\b(?:bengaluru|bangalore) rural\b/gi,'').replace(/\b(?:except|excluding|not in|not based in|travel to|visits? to)\b.*/i,'')
 for(const [name,re] of aliases.slice(0,13))clean=clean.replace(new RegExp(re.source,'giu'),name)
 const tokens=clean.toLowerCase().match(/[\p{L}\p{M}]+/gu)||[]
 for(let i=0;i<tokens.length;i++){
 for(let len=Math.min(5,tokens.length-i);len>0;len--){
 const part=tokens.slice(i,i+len).join(' ')
 if(skip.test(part)||part.length<3)continue
 const hit=places.get(part)
 if(hit&&(!majorOnly||majorSet.has(hit))){names.push(hit);i+=len-1;break}
 }
 }
 return names
}
const trimContext=s=>s.split(/[.!;]|\b(?:with (?:our )?(?:teams?|clients?|customers?)|collaborat\w*|working with|occasionally|reporting to|travel\w*|headquarters?|offices across|serving|supporting (?:our )?(?:teams?|customers?))\b/i)[0]
const heading=/^(?:(?:job|work|working|office|posting|base|role|position|preferred|hiring|employment|workplace)\s+)?(?:locations?|city|cities|place of work|workplace|location preference|based in|job sites?)\s*(?:[:=–—-]|\bis\b|$)\s*/i
export function jobLocation(jd,title='',fallback=''){
 const explicit=new Set(),context=new Set(),loose=new Set(),unknown=new Set()
 const collect=(set,names)=>names.forEach(n=>set.add(n))
 const lines=jd.replace(/([.!?])\s+(?=[A-Z])/g,'$1\n').replace(/\*\*/g,'').split(/[\r\n•;|]+/).map(l=>l.replace(/^[\s#*-]+/,'').trim()).filter(Boolean)
 let next=false,continuation=false
 for(const l of lines){
 const header=l.match(heading)
 if(continuation&&!header){
 const extra=findNames(l,true)
 if(extra.length&&l.length<75&&!/[:.]|office|team|travel|clients?|company|headquarters|hiring|experience|sales|project/i.test(l)){
 collect(explicit,extra);continue
 }
 continuation=false
}
if(header||next){
 const value=header?l.slice(header[0].length).trim():l
 next=!value
 if(next)continue
 const segment=value.split(/\s+(?:experience|department|salary|notice period|skills|work mode|job type)\s*[:–-]|[.]\s+/i)[0]
 const names=findNames(trimContext(segment))
 collect(explicit,names)
 continuation=names.length>0
 if(!names.length&&segment.length<90&&!/[:=]|\b(?:remote|hybrid|onsite|on-site|wfh|excluded|except|excluding|not in|rural)\b/i.test(segment))unknown.add(segment)
 continue
 }
 if(/headquarter|founded|established|our (?:clients|customers|offices)|business travel|offices (?:are )?in|travel to|university|college|client based|offices across/i.test(l))continue
 const cue=l.match(/\b(?:based (?:in|out of|at)|located (?:in|at)|(?:hiring|openings?|jobs?|position|role|vacancy|work(?:ing)?|join us|onsite|hybrid|on-site|wfo|reporting) (?:in|from|at|for)|relocat(?:e|ion) to|work location|location|locations|city)\s*[:–-]?\s+(.+)/i)
 if(cue)collect(context,findNames(trimContext(cue[1])))
 else if(l.length<100&&/\b(?:office|based|hybrid|on[- ]?site|wfo|work from office)\b/i.test(l))collect(context,findNames(l,true))
 else if(l.length<75&&!/[:.!?]|skills|clients?|projects?|experience|years?|team|travel|exclude|university|degree|preferred|customers?|visit|office locations|head office|founded|operates|centres?|centers?|market|colleagues|branches/i.test(l))collect(loose,findNames(l,true))
 }
 if(title&&!explicit.size&&!unknown.size)collect(context,findNames(title,true))
 const result=explicit.size?explicit:unknown.size?unknown:context.size?context:loose
 if(result.size)return [...result].join(', ')
 if(fallback&&!/^(?:remote|hybrid|onsite|wfh|work from home)\b|except|excluding|not in|rural|^(?:experience|department|skills?|requirements?)\b/i.test(fallback))return fallback
}
