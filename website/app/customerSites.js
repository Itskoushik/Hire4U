import {website,host} from './website.js'
import {orgKey} from './grouping.js'

// Website references only. These cannot create customer relationships.
const sites=new Map(Object.entries({
 'apple':'www.apple.com','nike':'www.nike.com','accenture':'www.accenture.com','johnlewispartners':'www.johnlewis.com','travelopia':'www.travelopia.com',
 'ebay':'www.ebay.com','springernature':'group.springernature.com',
 'visa':'www.visa.com','ukhomeoffice':'www.gov.uk/government/organisations/home-office'
}))
export function referenceSite(name,source){
 let key=orgKey(name.replace(/\s+and\s+/gi,' ').replaceAll('&',' '))
 let domain=sites.get(key)
 // Short names are ambiguous outside this UK client roster.
 if(source&&URL.canParse(source)&&host(source)==='equalexperts.com')domain=domain||new Map([['sky','www.sky.com'],['o2','www.o2.co.uk'],['ig','www.ig.com']]).get(key)
 return domain?'https://'+domain:''
}
export function companySite(url,own){
 try{
 if(!url||url.startsWith('/'))return ''
 const safe=website(url)
 if(host(safe)===host(own)||/(^|\.)(linkedin|facebook|instagram|twitter|youtube|tiktok|x|bit\.ly|google|wikipedia|wikidata)\.(com|org)$/i.test(host(safe)))return ''
 return safe
 }catch{return ''}
}
export function linkedSites($,source,names){
 const allowed=new Set(names.map(orgKey)),links=new Map()
 $('a[href]').each((_,a)=>{
 let name=($(a).find('img').attr('alt')||$(a).text()).trim().replace(/ logo$/i,'')
 const key=orgKey(name)
 if(!allowed.has(key)||key.length<3)return
 let url=companySite($(a).attr('href'),source)
 if(url&&host(url).split('.')[0].replace(/-/g,'')===key)links.set(key,new URL(url).origin+'/')
 })
 return links
}
export async function resolveSites(rows,own,query){
 const customers=rows.filter(f=>f.Customers&&!f.Customers.includes(',')&&!f.CustomerSite)
 const titles=[...new Set(customers.map(f=>f.Customers).filter(n=>n.length>=4&&!/[|#]/.test(n)))].slice(0,30)
 if(!titles.length)return
 const result=await query({action:'wbgetentities',sites:'enwiki',titles:titles.join('|'),props:'labels|descriptions|claims',languages:'en'})
 for(const f of customers){
 const hits=Object.values(result.entities||{}).filter(e=>e.labels?.en?.value?.toLowerCase()===f.Customers.toLowerCase()&&/\b(company|corporation|bank|airline|retailer|manufacturer|firm|enterprise|business|conglomerate)\b/i.test(e.descriptions?.en?.value||''))
 if(hits.length!==1)continue
 const choices=new Set((hits[0].claims?.P856||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582).map(c=>companySite(c.mainsnak?.datavalue?.value,own)).filter(Boolean))
 if(choices.size===1){f.CustomerSite=[...choices][0];f.SiteReference='https://www.wikidata.org/wiki/'+hits[0].id}
 }
}
