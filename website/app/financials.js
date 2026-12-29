const money=/(?:[$£€₹¥]|\b(?:USD|GBP|INR|EUR|AUD|CAD|JPY|Rs\.?)\s*)\s*[\d,.]+|\b[\d,.]+\s*(?:million|billion|crore|lakh|trillion|mn|bn)\b/i
const period=/\b(?:(?:19|20)\d\d|FY\s*\d{2,4}|Q[1-4])\b/i
export function financialEvidence($,source,lines,add,name=''){
 const path=new URL(source).pathname
 if(/case-stud|success-stor|customer-stor|careers?|\/jobs?\/|\/clients?\/|\/customers?\//i.test(path))return
 const seen=new Set()
 function record(key,value){
 if(!value||seen.has(key+value)||value.length>330)return
 seen.add(key+value);add({[key]:value})
 }
 for(const raw of lines){
 if(raw.length>2200)continue
 for(let s of raw.split(/(?<=[.!?])\s+(?=[A-Z])/)){
 s=s.trim()
 if(!s||/\b(?:clients?|customers?|your|donat\w*|charity|portfolio companies|fundraising goal|aims to raise|plans to raise|forecast|projected|expected to)\b/i.test(s))continue
 const subject=s.match(/^(.{2,55}?) (?:has |have )?(?:raised|secured|closed|reported|acquired|announced)\b/i)?.[1]
 if(name&&subject&&!/^(we|our company|the company|the group|today,? we)$/i.test(subject)&&!subject.toLowerCase().includes(name.toLowerCase()))continue
 const round=/\b(?:series [a-z]\d?|pre-seed|seed (?:round|funding)|growth round|venture round)\b/i.test(s)
 const funding=/\b(?:raised|raises|secured|secures|closed|closes|funding round|financing round|investment round|in funding|in financing)\b/i.test(s)
 if(funding&&money.test(s)&&!/\b(?:contract|deal|orders?|sales|agreement|tender|acquisition|purchase price)\b/i.test(s)&&!/raised (?:its |our )?(?:prices?|revenue|outlook|guidance|rates?)/i.test(s))record('Funding',s)
 if(round&&(funding||money.test(s)||/led by/i.test(s)))record('Rounds',s)
 if(/investors (?:include|included|are)|(?:funding|investment|round|financing).*led by/i.test(s)||/^[Bb]acked by [A-Z]/.test(s)&&funding||((round||funding)&&/led by|participation from/i.test(s)))record('Investors',s)
 if(money.test(s)&&/\b(?:valued at|valuation (?:of|at|reached)|post-money valuation|pre-money valuation)\b/i.test(s))record('Valuation & date',s)
 if((money.test(s)||period.test(s)&&/^our revenue (?:grew|increased|fell)/i.test(s))&&!/revenue streams|new revenue|revenue potential|cost savings/i.test(s)){
 if(/\b(?:revenues?|turnover|net sales)\b/i.test(s))record('Revenue & period',s)
 if(/\b(?:net (?:profit|income|loss|earnings)|profit after tax)\b/i.test(s))record('Profit & period',s)
 }
 if(/\b(?:acquired|acquires|acquisition of)\s+[A-Z]/.test(s))record('Acquisitions',s)
 }}
 $('table').each((_,el)=>{
 const rows=$(el).find('tr').slice(0,100).toArray().map(tr=>$(tr).children('th,td').toArray().map(td=>$(td).text().replace(/\s+/g,' ').trim()))
 const heads=rows.find(row=>row.slice(1).some(cell=>period.test(cell)))
 if(!heads)return
 const unit=[$(el).find('caption').text(),heads[0],heads[1],rows[rows.indexOf(heads)+1]?.find(v=>/^[£$₹€]$/.test(v))].join(' ').match(/(?:USD|EUR|INR|GBP|[$£₹€])\s*(?:in )?(?:millions?|billions?|crores?|thousands?|mn|bn)?/i)?.[0]?.trim()
 for(const row of rows){
 const key=/^(?:total |annual |consolidated )?(?:revenue|revenues|turnover|net sales)(?: from operations)?$/i.test(row[0])?'Revenue & period':/^(?:net (?:income|profit|loss|earnings)|profit for the (?:financial )?year|profit after tax)$/i.test(row[0])?'Profit & period':''
 if(!key||row.length!==heads.length)continue
 row.slice(1,5).forEach((v,i)=>{
 if(period.test(heads[i+1])&&/\d/.test(v)&&!v.includes('%')&&(money.test(v)||unit&&/^[\d.,() −-]+$/.test(v)))record(key,heads[i+1]+' · '+row[0]+' '+v+(unit&&!money.test(v)?' '+unit:''))
 })
 }
 })
}
export function datedAccounts(entity,Source){
 const units={Q4917:'USD',Q80524:'INR',Q25224:'GBP',Q4916:'EUR'}
 const rows=[]
 for(const [prop,key] of [['P2139','Revenue & period'],['P2295','Profit & period']]){
 const entries=[]
 for(const claim of entity.claims?.[prop]||[]){
 const date=claim.qualifiers?.P585?.[0]?.datavalue?.value
 const value=claim.mainsnak?.datavalue?.value
 const currency=units[value?.unit?.split('/').pop()]
 if(claim.rank==='deprecated'||!claim.references?.length||!currency||!(date?.precision>=9)||!/^\+\d{4}-/.test(date.time)||!/^[-+]?\d+(\.\d+)?$/.test(value.amount))continue
 entries.push(date.time.slice(1,5)+' · '+currency+' '+value.amount.replace(/^\+/,''))
 }
 for(const s of [...new Set(entries)].sort().reverse().slice(0,3))rows.push({[key]:s,Source:Source+'#'+prop,Origin:'Wikidata · referenced accounts'})
 }
 return rows
}
