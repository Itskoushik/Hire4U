import {organization} from './marketQuality.js'
const tidy=s=>s.replace(/\s+/g,' ').trim()
export function customerNames($){
let out=new Set(),roster=false
let take=s=>{
let text=tidy(s)
if(/^[a-z]{2,20} logo$/i.test(text)&&text===text.toLowerCase())text=text[0].toUpperCase()+text.slice(1)
let x=organization(text);if(x)out.add(/^ebay$/i.test(x)?'eBay':x)
}
$('h1,h2,h3,h4,h5,h6,p,li,img[alt]').slice(0,1800).each((_,el)=>{
let node=$(el),s=tidy(node.text())
if(/^h[1-6]$/.test(el.name))roster=/^(?:some of |a few of )?(?:our )?(?:customers|clients|trusted by|who we work with|companies we work with)$/i.test(s)
if(node.closest('nav,footer,aside').length)return
if(el.name==='img'){
let wrapper=node.closest('section,article,[class*="customer"],[class*="client"]')
let context=wrapper.find('h1,h2,h3,h4,h5').first().text()+' '+(wrapper.attr('class')||'')
const alt=node.attr('alt')||''
if(roster&&/ logo$/i.test(alt)&&!/partner|sponsor|investor|case stud|customer stor/i.test(context))take(alt)
if(/\blogo\b/i.test(alt)&&/^(?:some of )?(?:our )?(?:customers|clients|trusted by)$/i.test(tidy(node.prevAll('h1,h2,h3,h4,h5,h6').first().text())))take(alt)
if(/clients?\b|customers?\b|trusted by|who we work with/i.test(context)&&!/partner|sponsor|investor|case stud|customer stor/i.test(context)&&(/\blogo\b/i.test(alt)||/^(?:some of )?(?:our )?(?:customers|clients|trusted by)\b/i.test(context)))take(alt)
return
}
if(/^h\d$/.test(el.name)&&/^(?:some of )?(?:our )?(?:clients|customers|trusted by)$/i.test(s)){
const container=node.parent()
if(container.find('h1,h2,h3,h4,h5,h6').length===1)container.find('img[alt]').each((_,img)=>take($(img).attr('alt')))
}
if(roster&&el.name==='li'&&s.length<55&&!node.find('img').length&&node.closest('[class*="client"],[class*="customer"]').length)take(s)
let match=s.match(/^(?:our )?(?:clients?|customers?|trusted by|our clients include|customers include|our customers include|clients include)(?:\s+include|\s*[:–—-])?\s+(.{2,230})$/i)
if(match&&/include|trusted by|:/.test(s.toLowerCase()))for(let n of match[1].replace(/\.$/,'').split(/[,;|]|\s+and\s+/i))take(n)
if(/^h\d$/.test(el.name)&&/^(?:some of )?(?:our )?(?:clients|customers|trusted by|who we work with)$/i.test(s)){
node.nextUntil('h1,h2,h3,h4,h5,h6').slice(0,45).each((_,block)=>{
if($(block).find('h1,h2,h3,h4,h5,h6').length)return
$(block).find('img[alt]').addBack('img[alt]').each((_,img)=>take($(img).attr('alt')))
})
}
})
return [...out].slice(0,60)
}
export function businessSignals(lines){
let context=lines.filter(l=>l.length<500&&/^(we |our |as a |[\w &.-]+ is (?:a|an|the) )/i.test(l)).join(' ')
let service=/consultanc[yies]+|consulting (firm|services|company)|IT services company|custom software (development|services)|software development agency/i.test(context)
let product=/\bSaaS (company|provider|platform)|subscription software|our (?:software )?product\b|our SaaS platform/i.test(context)
let result={}
if(service||product)result['Business model']=service&&product?'Products and services':service?'Service-based':'Product-based'
let focus=['cybersecurity','cyber security','information security','software engineering','digital transformation','cloud computing','machine learning','artificial intelligence','data engineering','financial services','fintech','enterprise software','application security','healthcare','manufacturing'].filter(k=>context.toLowerCase().includes(k))
if(focus.length)result['Focus areas']=focus.join(', ')
return result
}
export function marketEvidence($,source,lines,add){
let path=new URL(source).pathname
let cases=/case-stud|success-stor|customer-stor/i.test(path)
let services=/\/(?:our-)?(?:services|solutions|products|what-we-do|capabilities)\/?$/i.test(path)
let categories=new Set(),offerings=new Set()
if(services)$('a[href]').each((_,el)=>{
let label=tidy($(el).text()),url
try{url=new URL($(el).attr('href'),source)}catch{return}
if(url.origin===new URL(source).origin&&url.pathname!==path&&label.length>=2&&label.length<60&&/\/(?:our-)?(?:services|products|solutions|capabilities)\//.test(url.pathname)&&!/^(?:learn|view|read|more|our |all |see )/i.test(label))offerings.add(label)
})
if(/\/(?:products|catalog|catalogue)\//i.test(path)){
const title=tidy($('main h1,article h1,h1').first().text())
if(title&&title.length<70&&!/^(?:home|overview|welcome|contact|about|company|catalogue|catalog)$/i.test(title))offerings.add(title)
}
let section=''
for(let line of lines){
if(/^(?:our |some of our )?(?:products|services|capabilities|solutions)$/i.test(line)){section='offer';continue}
if(/^(?:explore our industry expertise|industries we serve|client industries|our industries)$/i.test(line)){section='industry';continue}
if(/^(?:the )?(?:challenge|problem|business challenge|customer challenge)$/i.test(line)){section='problem';continue}
if(/^(?:get in touch|read more|contact|the solution|our approach|results|benefits|related|about us|what we do)/i.test(line))section=''
if(section==='industry'&&!/^(?:next|previous|view all|learn more|read more)$/i.test(line)&&line.length<55&&!/[.:!?]/.test(line))categories.add(line)
if(services&&section==='offer'&&line.length<50&&!/[.:!?]/.test(line)&&!/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(line))offerings.add(line)
if(section==='problem'&&cases&&line.length>30){add({'Problems solved':line.split(/(?<=[.!?])\s/)[0]});section=''}
if(line.length>220)continue
const rivals=line.match(/^(?:our (?:direct |main )?competitors (?:are|include)|we compete (?:directly )?with) (.+)$/i)
if(rivals)for(let n of rivals[1].split(/[,;]|\s+and\s+/))if(organization(n))add({Competitors:organization(n)})
if(cases){
const named=line.match(/^(?:client|customer|organisation|organization)\s*[:–-]\s*(.{2,65})$/i)
if(named&&organization(named[1]))add({Customers:named[1]})
const sector=line.match(/^(?:industry|sector)\s*[:–-]\s*([\w &/-]{3,55})$/i)
if(sector)categories.add(sector[1])
const result=line.match(/^(.{2,48}?) (?:worked with us|selected us|engaged us|chose us) to (.{10,125})$/i)
if(result&&organization(result[1]))add({Customers:result[1],'Problems solved':result[2]})
const m=line.match(/^How (.{2,55}?) (accelerated|reduced|moderni[sz]ed|cut|simplified|improved|upgraded|automated|increased|migrated|scaled|replaced) (.+)$/i)
if(m&&organization(m[1]))add({Customers:organization(m[1]),'Problems solved':m[2]+' '+m[3]})
const n=line.match(/^(?:How .+? helped|We helped) ([A-Z][\w&.-]*(?: [A-Z][\w&.-]*){0,4}) (.+)$/)
if(n&&organization(n[1]))add({Customers:n[1],'Problems solved':n[2]})
}
}
if(offerings.size)add({'Products & services':[...offerings].slice(0,16).join('; ')})
if(categories.size)add({'Client industries':[...categories].slice(0,16).join('; ')})
}
