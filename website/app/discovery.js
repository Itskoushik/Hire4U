import {load} from 'cheerio/slim'
import {website,host} from './website.js'
import {remote} from './internet.js'

export const within=(url,start)=>host(url)===host(start)||['investors','investor','career','careers','jobs','news','ir','about','engineering','blog','press','work','team'].some(prefix=>host(url)===prefix+'.'+host(start))
const categories=[/about|our-story|who-we-are|history|overview|factsheet/i,/leaders?|team|management|executive|directors|board-of|people|profiles?|employees?|staff|bios?/i,/investor|financial|funding|raises-|fundrais|series-[a-z]|annual-report|quarterly|earnings|results|acquisition/i,/career|jobs|jobdesc|openings|vacanc|positions|join-us|opportunities|work-with-us|hiring/i,/product|solution|customer|case-stud|clients|catalog|offering|testimonials|industries|services|who-we-work-with|our-work|success-stor|what-we-do|capabilities/i,/engineering|tech-stack|technology/i,/news|press|funding|company|contact-us|locations/i]
export function category(s){
if(categories[1].test(s))return 1
if(categories[3].test(s))return 3
if(categories[2].test(s))return 2
return categories.findIndex(p=>p.test(s))
}
function officialLink(s,start){
try{
let u=new URL(s,start)
if(u.protocol!=='https:'||!within(u,start)||u.username||u.password||u.port||u.search||/\.(?:zip|xml|pdf|jpg|svg|png|js|css)$/i.test(u.pathname))return null
u.hash=''
let rank=category(u.pathname)
return rank<0?null:{rank,url:website(u.href),label:u.pathname.split('/').filter(Boolean).pop()?.replace(/[-_]/g,' ')||u.hostname}
}catch{return null}
}
export function sitemap(xml,start){
let $=load(xml,{xmlMode:true}),pages=[],maps=[]
$('loc').slice(0,12000).each((i,el)=>{
let raw=$(el).text().trim()
try{
if($(el).parent().is('sitemap')){
let url=website(raw)
if(within(url,start)&&!url.endsWith('.gz'))maps.push(url)
}else{
let row=officialLink(raw,start)
if(row)pages.push(row)
}
}catch{}
})
return {pages,maps:maps.sort((a,b)=>Number(category(b)>=0)-Number(category(a)>=0))}
}
// A public index helps discover URLs. Only freshly read pages can supply facts.
export async function publicIndex(start,request=fetch){
let signal=AbortSignal.timeout(6500)
let get=(url,options)=>request(url,{...options,signal})
let collections=JSON.parse(await remote('https://index.commoncrawl.org/collinfo.json',get,550000))
let endpoint=collections[0]?.['cdx-api']
if(!/^https:\/\/index\.commoncrawl\.org\/CC-MAIN-\d{4}-\d{2}-index$/.test(endpoint))throw Error('No current index')
let query=new URLSearchParams({url:host(start),matchType:'domain',output:'json',limit:'450',fl:'url',collapse:'urlkey'})
query.append('filter','status:200')
query.append('filter','mime:text/html')
query.append('filter','~url:.*(about|leadership|team|management|investor|career|jobs|customer|services|case-stud|financial|history).*')
let raw=await remote(endpoint+'?'+query,get,800000)
return raw.split('\n').flatMap(line=>{
try{let hit=officialLink(JSON.parse(line).url,start);return hit?[hit]:[]}catch{return []}
})
}
