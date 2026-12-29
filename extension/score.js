export const weights={'Mandatory skills':36,'Relevant experience':20,'Required domain':15,Responsibilities:4,'Company background':10,'Preferred skills':10,Qualifications:5}
export function checksFor(role){
 const checks=['Responsibilities','Qualifications'].flatMap(field=>[...new Set(String(role[field]||'').split(/[\n;•]+/).map(s=>s.trim()).filter(t=>t&&!/^(n\/a|unknown|none|not[ -]mentioned[.!]?|not provided|not specified|not available|[-–—])$/i.test(t)))].map(text=>({field,text})))
 if(!checks.some(c=>c.field==='Qualifications'))checks.push({field:'Qualifications',text:'Any completed qualification',general:true})
 return checks
}
export function coverageScore(results){
 const rows=Object.entries(weights).map(([title,weight])=>{
  const items=results.criteria[title]||[]
  const share=items.length?weight/items.length:0
  const earned=items.reduce((sum,x)=>sum+(x.group==='matches'?(x.credit??1):0),0)*share
  const pending=items.filter(x=>x.group==='gaps').length*share*0.5
  return {title,weight,items,share,earned,pending}
 })
 const total=rows.reduce((s,r)=>s+(r.items.length?r.weight:0),0)
 const earned=rows.reduce((s,r)=>s+r.earned,0)
 const pending=rows.reduce((s,r)=>s+r.pending,0)
 const confirmed=total?Math.round(100*earned/total):null
 const score=total?Math.round(100*(earned+pending)/total):null
 const label=score===null?'No scorable requirements':pending>=total-1e-8?'Awaiting evidence':score>=90?'Excellent':score>=80?'Strong':score>=70?'Good':score>=60?'Needs review':'Low'
 return {score,confirmed,label,total,earned,pending,rows}
}
export function showScore(parent,results,node){
 const result=results.savedScore?.confirmed!==undefined?results.savedScore:coverageScore(results)
 results.savedScore=result
 const fmt=n=>String(+n.toFixed(2))
 const line=node('div','')
 line.className='scoreline'
 line.append(node('strong',result.score===null?'—':result.score+' / 100'),node('span',result.pending?'Provisional':result.label))
 parent.append(line)
 if(!result.total){parent.append(node('p','Check the role requirements before scoring.'));return}
 const stats=node('div','')
 stats.className='pointStats'
 const missed=Math.max(0,result.total-result.pending-result.earned)
 for(const [name,value] of [['Supported',result.earned],['Pending',result.pending],['Not earned',missed]]){
  const tile=node('div','')
  tile.append(node('strong',fmt(value)),node('span',name))
  stats.append(tile)
 }
 parent.append(stats,node('p','Out of '+result.total+' applicable points. Pending points are included in the total.'))
 if(results.location)parent.append(node('p','Mandatory location · '+({matches:'Matched',flags:'Outside listed locations',gaps:'Needs verification'})[results.location]))
 const bar=node('div','')
 bar.className='distribution'
 for(const [value,tone] of [[result.earned,'support'],[result.pending,'pending'],[Math.max(0,result.total-result.pending-result.earned),'unmet']]){
  const segment=node('span','')
  segment.className=tone
  segment.style.width=(100*value/result.total)+'%'
  bar.append(segment)
 }
 parent.append(bar)
 if(missed>.00001){
  const why=node('details','')
  why.className='lostPoints'
  why.append(node('summary','Why '+fmt(missed)+' points were not earned'))
  for(const row of result.rows)for(const item of row.items){
   const lost=row.share*(item.group==='gaps'?.5:item.group==='flags'?1:item.group==='matches'?1-(item.credit??1):0)
   if(lost<.00001)continue
   const itemName=row.title+' · '+item.term
   const evidence=(results[item.group]||[]).find(v=>[itemName,item.term,row.title,row.title.replace(' skills','')+' · '+item.term].includes(v.title)||row.title==='Relevant experience'&&v.title==='Experience shortfall'||row.title==='Required domain'&&v.title==='Domain conflict')
   const sources=[...new Set((item.links||[]).map(l=>l.section))]
   const reason=item.group==='gaps'?'Half credit pending confirmation.':item.group==='matches'&&sources.length?'Partial evidence from '+sources.join(', ')+'. Full skill credit requires About, Experience and Skills.':evidence?.reason||'Review the supporting evidence below.'
   why.append(node('strong','−'+fmt(lost)+' · '+itemName),node('p',reason))
  }
  parent.append(why)
 }
 const details=node('details','')
 details.append(node('summary','How the score was calculated'),node('p','(Supported + pending) ÷ applicable points × 100. Each category shares its weight equally among its items. Pending earns half credit until reviewed. Unmet items lose those points.'))
 for(const row of result.rows){
  const group=node('div','')
  group.className='scoreitem'
  group.append(node('strong',row.title+' · '+(row.items.length?fmt(row.earned+row.pending)+' / '+row.weight+' ('+fmt(row.pending)+' pending)':'Excluded')))
  for(const item of row.items)group.append(node('p',item.term+' · '+({matches:'+'+fmt(row.share*(item.credit??1)),flags:fmt(row.share)+' unmet',gaps:fmt(row.share*0.5)+' pending'})[item.group]))
  details.append(group)
 }
 details.append(node('p','Excellent 90–100 · Strong 80–89 · Good 70–79 · Needs review 60–69 · Low 0–59. Ratings apply to resolved scores only.'))
 parent.append(details)
}

export function resolveReview(results,item,next){
 const prev=['gaps','matches','flags'].find(k=>results[k].includes(item))
 if(!prev||!['gaps','matches','flags'].includes(next)||prev!=='gaps'&&!item.reviewable)return
 item.reviewable=true
 item.originalReason??=item.reason
 item.reason=next==='gaps'?item.originalReason:next==='matches'?'Confirmed by reviewer.':'Not Matched · Reviewer confirmed the requirement is unmet.'
 results[prev]=results[prev].filter(v=>v!==item)
 results[next].push(item)
 for(const [field,items] of Object.entries(results.criteria)){
  for(const i of items){
   if(i.group!==prev)continue
   if(item.title===field+' · '+i.term||item.title===field||
    item.title===field.replace(' skills','')+' · '+i.term||
    field==='Relevant experience'&&item.title==='Verify relevant experience'||
    field==='Required domain'&&item.title===i.term){
    i.group=next;i.credit=next==='matches'?1:0
   }
  }
 }
 results.coverage={Mandatory:results.criteria['Mandatory skills'],Preferred:results.criteria['Preferred skills']}
 if(item.title==='Mandatory location')results.location=next
 if(item.title==='Work mode')results.mode=next
 results.savedScore=coverageScore(results)
}
