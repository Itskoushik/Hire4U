import {orgKey} from './grouping.js'
import {website,host,linkFor} from './website.js'
export function manualTarget(company,all,name,site){
 const employer=name.trim().replace(/\s+/g,' ')
 const key=orgKey(employer)
 if(!key||employer.length>120)throw Error('Enter a company name up to 120 characters.')
 const url=site.trim()?website(site):''
 if(key===orgKey(company.name)||(url&&linkFor(company)&&host(url)===host(linkFor(company))))throw Error('Choose a company other than '+company.name+'.')
 if(all.some(t=>orgKey(t.employer)===key||(url&&t.website&&host(url)===host(t.website))))throw Error('This company is already on the target list.')
 return {employer,website:url}
}
export function companyType(c,rows=[]){
 if(c.businessType)return c.businessType
 const s=rows.map(x=>x['Business model']||'').join(' ')
 const product=/\b(products?|saas)\b/i.test(s)
 const services=/\b(services?|consulting|consultancy)\b/i.test(s)
 return /hybrid/i.test(s)||product&&services?'Hybrid':product?'Product-based':services?'Service-based':'Unknown'
}
export function employers(company,rows){
 const list=new Map()
 for(const key of ['Previous organisation','Earlier organisation']){
  for(const row of rows){
   const value=row[key]?.trim()
   if(!value||/^(?:unknown|n\/a|none|not (?:available|stated|found|provided)|[-–—])$/i.test(value))continue
   const id=orgKey(value)
   if(id&&id!==orgKey(company.name)&&!list.has(id))list.set(id,value)
  }
 }
 return [...list.values()].slice(0,2)
}
