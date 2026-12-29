import {firstPages} from './references.js'
import {host,evidenceURL} from './website.js'
export function productPage(raw,site,label=''){
 try{
 const url=new URL(raw,site)
 if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.port)return
 const domain=host(url)
 if(domain!==host(site)&&!domain.endsWith('.'+host(site)))return
 if(!/\b(?:catalog(?:ue)?s?|products?|brochures?|product range|product portfolio)\b/i.test((url.pathname+' '+label).replace(/[_-]/g,' ')))return
 if(/\.(?:js|png|jpe?g|svg|exe|zip|gif|webp)$/i.test(url.pathname))return
 url.hash=''
 for(const k of [...url.searchParams.keys()])if(/^utm_|^gclid$|^fbclid$/i.test(k))url.searchParams.delete(k)
 evidenceURL(url.href)
 url.protocol='https:'
 const catalogue=/catalog|brochure/i.test(url.pathname+' '+label)
 return {url:url.href,label:catalogue?'View catalogue':'View products',rank:catalogue?0:/\/products?\/?(?:index\.html?)?$/i.test(url.pathname)?1:2}
 }catch{}
}
export function catalogueLinks(site,report){
 if(!site||!URL.canParse(site))return []
 const failed=new Set((report?.pages||[]).filter(p=>/HTTP (?:404|410)/.test(p.error)).map(p=>p.url))
 const all=[...firstPages(site).map(url=>({url})),...(report?.links||[]),...(report?.pages||[])]
 const map=new Map()
 for(const item of all){
 const entry=productPage(item.url,site,item.label)
 if(!entry||failed.has(entry.url))continue
 const key=entry.url.replace(/\/$/,'')
 if(!map.has(key)||entry.rank<map.get(key).rank)map.set(key,entry)
 }
 return [...map.values()].sort((a,b)=>a.rank-b.rank)
}
