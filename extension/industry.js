// Only send organization names explicitly selected for lookup.
const wiki='https://en.wikipedia.org'
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const base=s=>s.replace(/\s*\([A-Z0-9.& -]{2,18}\)\s*$/,'').trim()
const suffix=/\s+(?:private limited|pvt ltd|ltd|limited|inc|incorporated|llc|plc|corporation|corp)$/i
async function request(origin,params,signal){
 const query=new URLSearchParams({format:'json',origin:'*',...params})
 const res=await fetch(origin+'/w/api.php?'+query,{credentials:'omit',referrerPolicy:'no-referrer',signal,headers:{'Api-User-Agent':'Hire4U/2.1 (Chrome extension, employer industry lookup)'}})
 if(!res.ok)throw Error('Lookup unavailable')
 const data=await res.json()
 if(data.error)throw Error('Search unavailable')
 return data
}
const sectors=[
 ['Aerospace',/\b(aerospace|aeronautics|aircraft manufacturing)\b/i],
 ['Defence',/\bdefen[cs]e (?:industry|company|contractor|manufacturer|equipment|technology|manufacturing)\b/i],
 ['Banking',/\b(bank|banking)\b/i],
 ['Financial services',/\b(financial services|investment management|payments processing)\b/i],
 ['Insurance',/\b(insurance|insurer)\b/i],
 ['Computing & IT',/\b(information technology|computing|IT services)\b/i],
 ['Software',/\bsoftware\b/i],['Electronics',/\belectronics\b/i],
 ['Healthcare',/\b(healthcare|health care|medical devices)\b/i],
 ['Pharmaceuticals',/\bpharmaceuticals?\b/i],
 ['Research & development',/\b(research and development|research institute|scientific society|R&D)\b/i],
 ['Automotive',/\b(automotive|automobile manufacturer)\b/i],
 ['Consulting',/\bconsult(ing|ancy)\b/i],['Retail',/\b(retail|retailer|e-commerce)\b/i],
 ['Telecommunications',/\btelecommunications?\b/i],['Cybersecurity',/\bcyber ?security\b/i],
 ['Energy',/\b(energy company|oil and gas|renewable energy)\b/i],['Logistics',/\blogistics\b/i]
]
export function validCompany(s){
 return s.length>=2&&s.length<=160&&/\p{L}/u.test(s)&&!/@|https?:|www\.|[\n\r|]|(?:\d[\s().+-]*){8}/i.test(s)
}
export async function lookup(name,signal){
 if(!validCompany(name))throw Error('Check the employer name.')
 const title=base(name)||name
 const params={action:'query',formatversion:2,prop:'extracts|pageprops|description',exintro:1,explaintext:1,exchars:600,exlimit:5}
 const key=normalize(title)
 const match=p=>!p.missing&&p.pageid&&!('disambiguation' in (p.pageprops||{}))&&
  (normalize(p.title)===key||normalize(p.title).replace(suffix,'')===key.replace(suffix,''))
 const direct=await request(wiki,{...params,titles:title,redirects:1},signal)
 let pages=direct.query?.pages||[]
 let page=pages.find(match)
 if(!page&&direct.query?.redirects?.length&&pages.length===1&&pages[0].pageid&&!('disambiguation' in (pages[0].pageprops||{})))page=pages[0]
 if(!page&&key.length>4){
  const query=await request(wiki,{...params,generator:'search',gsrsearch:title,gsrnamespace:0,gsrlimit:5},signal)
  const options=(query.query?.pages||[]).filter(match)
  if(options.length===1)page=options[0]
 }
 if(!page)return null
 const description=(page.description||'')+' '+(page.extract||'').split('\n')[0].slice(0,400)
 if(/\b(born|disambiguation|may refer to)\b/i.test(description)||!description.trim())return null
 const tags=sectors.filter(([,pattern])=>pattern.test(page.title+' '+description)).map(([label])=>label)
 const result={title:page.title,link:wiki+'/?curid='+page.pageid,tags,description:description.trim(),official:'',industries:[]}
 const q=page.pageprops?.wikibase_item
 if(/^Q\d+$/.test(q||'')){
  try{
   const wd='https://www.wikidata.org'
   const claims=(await request(wd,{action:'wbgetentities',ids:q,props:'claims'},signal)).entities?.[q]?.claims
   const values=k=>(claims?.[k]||[]).filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak?.datavalue?.value)
   const website=values('P856').find(v=>typeof v==='string'&&v.startsWith('https://'))
   if(website)result.official=new URL(website).origin
   const ids=[...new Set(values('P452').map(v=>v?.id).filter(id=>/^Q\d+$/.test(id)))].slice(0,6)
   if(ids.length){
    const entities=(await request(wd,{action:'wbgetentities',ids:ids.join('|'),props:'labels',languages:'en'},signal)).entities
    result.industries=ids.map(id=>entities?.[id]?.labels?.en?.value).filter(Boolean)
    result.dataLink=wd+'/wiki/'+q
   }
  }catch{/* Keep the Wikipedia citation when structured data is unavailable. */}
 }
 return result
}

// Use explicit sector terms, never a company-name dictionary or the target JD.
const domainRules=[
 ['Education & EdTech',/\b(e[- ]?learning|ed[- ]?tech|education|online learning|professional training|universities|higher education)\b/i],
 ['Defence',/\b(defen[cs]e|military|armed forces)\b/i],
 ['Aerospace',/\b(aviation|airlines?|spaceflight|aircraft|aerospace)\b/i],
 ['Banking',/\b(banking|banks?|core banking)\b/i],
 ['Financial services',/\b(fintech|payments?|capital markets|investment management|financial services)\b/i],
 ['Healthcare',/\b(hospitals?|health care|medical devices?|healthtech|clinical research)\b/i],
 ['Automotive',/\b(motor vehicles?|automobiles?|electric vehicles?)\b/i],
 ['Computing & IT',/\b(it services|it consulting|information technology|technology consulting)\b/i],
 ['Manufacturing',/\b(manufacturing|industrial automation|machinery)\b/i],
 ['Retail & e-commerce',/\b(e-?commerce|online retail)\b/i],
 ['Construction & real estate',/\b(construction|real estate|civil engineering)\b/i],
 ['Media & entertainment',/\b(media production|entertainment|broadcasting|publishing)\b/i],
 ['Government',/\b(government administration|public administration|public policy)\b/i],
 ['Staffing & recruitment',/\b(recruiting|recruitment|staffing)\b/i],
 ['Biotechnology',/\b(biotech|biotechnology)\b/i],
 ['Transportation',/\b(transportation|railroads?|railways?|freight)\b/i],
 ['Semiconductors',/\b(semiconductors?|chip design)\b/i],
 ...sectors
]
export function domains(text){
 return [...new Set(domainRules.filter(([,pattern])=>pattern.test(text)).map(([name])=>name))]
}
export function employersFor(jobs,current,previous,older){
 const key=s=>normalize(s).replace(suffix,'')
 const list=[],seen=new Set(),links=new Set()
 function add(name,label){
  name=name.trim()
  if(!name||seen.has(key(name)))return
  const positions=jobs.filter(j=>key(j.employer)===key(name))
  const link=positions.find(j=>j.link)?.link
  if(link&&links.has(link))return
  seen.add(key(name))
  if(link)links.add(link)
  list.push({employer:name,label,link,titles:[...new Set(positions.map(j=>j.title).filter(Boolean))]})
 }
 for(const name of current.split(' / '))add(name,'Current')
 add(previous,'Past 1')
 add(older,'Past 2')
 return list
}
export function secondPast(jobs){
 const sorted=jobs.filter(j=>!j.excluded).sort((a,b)=>b.end-a.end)
 const current=sorted.filter(j=>j.current).map(j=>j.employer).join(' / ')
 const first=sorted.find(j=>!j.current&&employersFor(jobs,current,j.employer,'').some(v=>v.label==='Past 1'))
 if(!first)return ''
 return sorted.find(j=>!j.current&&employersFor(jobs,current,first.employer,j.employer).some(v=>v.label==='Past 2'))?.employer||''
}
