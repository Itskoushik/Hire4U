const key=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const groups=[
 ['jpmorgan','jpmorganchase','jpmorganchaseco','jpmc'],
 ['techmahindra','techm'],
 ['tcs','tataconsultancyservices'],
 ['ibm','internationalbusinessmachines'],
 ['hcltech','hcltechnologies']
]
const legal=/^(?:private|pvt|limited|ltd|incorporated|inc|llc|llp|plc|corporation|corp|company|co|gmbh|india)$/i
const generic=/^(?:global|first|national|united|international|general|the|new|group|bank|tech|services|systems|digital|solutions|technology|technologies|software|india)$/i
function describe(raw){
 const tokens=raw.normalize('NFKC').replace(/(\p{Ll})(\p{Lu})/gu,'$1 $2')
  .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu,'$1 $2').match(/[\p{L}\p{M}\p{N}]+/gu)||[]
 while(tokens.length>1 && legal.test(tokens.at(-1)))tokens.pop()
 const words=tokens.map(key).filter(Boolean)
 const name=words.join('')
 const group=groups.find(g=>g.includes(name))
 const initials=new Set()
 for(const skip of [false,true]){
  const parts=words.filter(w=>!skip||!['and','of','the','for'].includes(w))
  for(const abbr of [parts.map(w=>w[0]).join(''),parts.map(w=>w.length<=2?w:w[0]).join('')]){
   if(parts.length>=2 && abbr.length>=2 && abbr.length<=10 && abbr!==name)initials.add(abbr)
  }
 }
 return {name,id:group?.[0]||name,words,initials}
}
function prefix(a,b){
 if(a.name.length<5||a.name===b.name||a.words.every(w=>generic.test(w)))return false
 let part=''
 for(const w of b.words.slice(0,-1)){
  part+=w
  if(part===a.name)return true
 }
 return false
}
export function excluded(current,list){
 const entries=list.split(/[,;\n]/).flatMap(line=>line.split('=').map(x=>x.trim()).filter(key).map(x=>({match:line.trim(),company:describe(x)})))
 let possible
 for(const employer of current.split(/\s+\/\s+/).map(s=>s.trim()).filter(key)){
  const a=describe(employer)
  for(const {match,company:b} of entries){
   if(a.id===b.id)return {employer,match}
   if(a.initials.has(b.name)||b.initials.has(a.name)||prefix(a,b)||prefix(b,a))
    possible??={employer,match,possible:true}
  }
 }
 return possible
}
