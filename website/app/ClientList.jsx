import {marketPoints} from './targets'
import {companySite,referenceSite} from './customerSites'
import {host,linkFor} from './website'
import {orgKey} from './grouping'
import {ExternalLink,ArrowUpRight} from 'lucide-react'

export default function ClientList({items,label,company}){
const own=linkFor(company)
return <ul className="clientList">{marketPoints(label,items).map(name=>{
 const row=items.find(x=>marketPoints(label,[x]).includes(name))
 const source=row.Source
 const website=companySite((orgKey(row.Customers)===orgKey(name)&&row.CustomerSite)||referenceSite(name,source),own||source)
 return <li key={name}>
 <div>{website?<a href={website} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={15}/></a>:<strong>{name}</strong>}
 {website?<small>{host(website)}</small>:<a className="lookupClient" target="_blank" rel="noreferrer" href={'https://www.google.com/search?q='+encodeURIComponent('"'+name+'" official website')}>Find official site ↗</a>}</div>
 {/^https?:\/\//i.test(source)&&<a className="proof" href={source} aria-label={'Evidence for '+name} title={source} target="_blank" rel="noreferrer">Source <ExternalLink size={12}/></a>}
 </li>
})}</ul>
}
