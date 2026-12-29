import PowerPoint from 'pptxgenjs'
import {pending,coverage} from './profile.js'
import {schema,today} from './model.js'
import {linkFor} from './website.js'
import {grouped} from './grouping.js'
import {sourceLinks} from './clean.js'
import {digest,targetTree,targetList,currentEmployer} from './targets.js'
import {cover,desk,logo,mark} from './slideArt.js'

const ink='101932',blue='3838AF',muted='455673',white='FFFFFF',font='Aptos'
const text=value=>String(value??'').replace(/[\u0000-\u001F\s]+/gu,' ').replace(/[•·]/g,',').replace(/(^,\s*|\s+,)/g,m=>m.startsWith(',')?'':',').trim()
function short(raw,n){
 const v=text(raw)
 if(v.length<=n)return v
 const prefix=v.slice(0,n-1)
 return (prefix.lastIndexOf(' ')>n*.65?prefix.slice(0,prefix.lastIndexOf(' ')):prefix)+'…'
}
const valid=s=>/^https?:\/\//i.test(s)&&URL.canParse(s)
const sources=items=>[...new Set(items.flatMap(x=>[...sourceLinks(x),x['JD link']]).filter(valid))]
const date=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(Date.parse(s))?new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):''
const status=(items,drafts)=>items.every(x=>drafts.has(x))?'Draft':items.some(x=>drafts.has(x))?'Mixed':'Saved'
function pages(a,n){
 const blocks=[]
 for(let offset=0;offset<a.length;){
 const left=a.length-offset,size=Math.ceil(left/Math.ceil(left/n))
 blocks.push(a.slice(offset,offset+size))
 offset+=size
 }
 return blocks
}
function label(s,t,x,y,w,h,size,opts={}){
 s.addText(t,{x,y,w,h,fontSize:size,fontFace:font,color:ink,margin:0,paraSpaceAfter:0,paraSpaceBefore:0,fit:'shrink',valign:'middle',...opts})
}
function notes(s,rows){
 const refs=sources(rows)
 s.addNotes([...(refs.length?['Sources',...refs]:[]),...rows.map(r=>[r.Checked,r.Origin,...Object.values(schema).flat().filter(k=>r[k]&&k!=='Full JD').map(k=>k+' — '+r[k])].filter(Boolean).join('\n'))].join('\n\n'))
}
export async function writeSummary(c,preview=false){
 const p=new PowerPoint()
 p.layout='LAYOUT_WIDE'
 p.author='Hire4U'
 p.title=c.name+' | Company research'
 p.theme={headFontFace:font,bodyFontFace:font,lang:'en-US'}
 const draft=pending(c),drafts=new Set(draft),all=[...c.facts,...draft]
 const name=text(c.name),site=linkFor(c)
 p.defineSlideMaster({title:'RESEARCH',background:{color:white},objects:[
 {image:{data:mark,x:.65,y:6.85,w:.30,h:.30,altText:'Hire4U'}},
 {text:{text:short(name,62),options:{x:.68,y:.31,w:10,h:.28,fontSize:13,color:blue,bold:true,fontFace:font,margin:0}}}
 ],slideNumber:{x:11.95,y:6.83,w:.7,h:.35,fontFace:font,fontSize:12,color:muted,align:'right',margin:0}})
 function body(title,subtitle,rows){
 const s=p.addSlide({masterName:'RESEARCH'})
 label(s,title,.66,.76,12,.64,34,{bold:true,objectName:'Title'})
 label(s,subtitle,.68,1.51,12,.42,16,{color:muted,objectName:'Subtitle'})
 const refs=sources(rows),names=[...new Set(refs.map(url=>new URL(url).hostname.replace(/^www\./,'')))]
 if(title==='Job openings'||title.startsWith('Job openings ('))names.unshift(status(rows,drafts)+' evidence')
 if(names.length)label(s,short('Sources — '+names.join(', '),122),1.11,6.82,10.6,.35,11,{italic:true,color:muted})
 notes(s,rows)
 return s
 }
 const intro=p.addSlide()
 intro.addImage({data:cover,x:6.67,y:0,w:6.66,h:7.5,altText:'Architectural illustration of glass towers'})
 label(intro,'COMPANY RESEARCH',.72,1.07,5.65,.32,14,{color:blue,bold:true,charSpacing:3})
 label(intro,name,.68,1.65,5.72,2.5,name.length<26?49:name.length<52?36:21,{bold:true,objectName:'Title'})
 if(valid(site))label(intro,new URL(site).hostname.replace(/^www\./,''),.73,4.35,5.55,.45,19,{color:blue,hyperlink:{url:site}})
 label(intro,date(today()),.73,5.05,5.6,.4,16,{color:muted,italic:true})
 intro.addImage({data:logo,x:.72,y:6.35,w:1.84,h:.45,altText:'Hire4U'})
 intro.addNotes('Research includes '+c.facts.length+' saved entries and '+draft.length+' selected drafts. Check drafts before relying on them. Architectural and desk photos are illustrative AI artwork.')
 function table(slide,headers,widths,records,room=4.3){
 const h=Math.min(1.15,room/records.length)
 const rows=[headers.map(t=>({text:t,options:{fill:ink,color:white,bold:true,fontSize:14}})),...records.map(({cells,url},i)=>cells.map((cell,j)=>{
 const limit=Math.max(10,Math.floor((widths[j]-.24)*8)*Math.max(1,Math.floor((h-.1)*3.65)))
 return {text:short(cell||'—',limit),options:{fill:i%2?'F0F3FB':'F9FAFE',bold:j===0,color:j===0?ink:muted,...((headers[0]==='Name'?j===4:j===0)&&valid(url)?{hyperlink:{url}}:{})}}
 }))]
 slide.addTable(rows,{x:.67,y:2.13,w:12,colW:widths,rowH:[.52,...records.map(()=>h)],margin:[.05,.13,.05,.13],fontFace:font,fontSize:15,paraSpaceAfter:0,paraSpaceBefore:0,valign:'middle',border:{type:'none'},autoPage:false})
 }
 const meta=coverage(c)
 const snapshot=p.addSlide({masterName:'RESEARCH'})
 snapshot.addImage({data:desk,x:8.82,y:0,w:4.51,h:6.4,altText:'Illustrative research desk'})
 label(snapshot,'Research coverage',.66,.76,7.8,.66,34,{bold:true,objectName:'Title'})
 const count=sources(all).length
 label(snapshot,count+' '+(count===1?'source':'sources')+', '+c.facts.length+' saved entries and '+draft.length+' selected drafts',.68,1.54,7.85,.52,17,{color:muted})
 snapshot.addTable([['Section','Saved','Draft only','Missing'],...meta.map(x=>[x.name,x.saved.length,x.suggested.length,x.missing.length])].map((row,i)=>row.map((n,j)=>({text:String(n),options:{bold:!i||!j,color:!i?white:!j?ink:j===1?'116451':muted,fill:!i?blue:i%2?'F4F6FD':white,align:j?'center':'left'}}))),{x:.68,y:2.37,w:7.6,colW:[2.8,1.45,1.9,1.45],margin:.08,fontSize:15,fontFace:font,rowH:.54,border:{type:'none'},autoPage:false})
 label(snapshot,'Counts refer to fields. Review draft evidence before using it.',1.1,6.84,10,.32,11,{italic:true,color:muted})
 snapshot.addNotes('A field counts as saved when it has at least one saved entry. Missing fields have no selected evidence.')
 const titles={Overview:'Company profile',Technology:'Technology in use',Market:'Products and customers',Financials:'Financials and funding',Leadership:'Leadership and employees',Openings:'Job openings'}
 for(const section of ['Overview','Market','Financials','Leadership','Technology','Openings']){
 const groups=grouped(all,section)
 if(!groups.length)continue
 const people=section==='Leadership',jobs=section==='Openings'
 const list=groups.flatMap(({label,items})=>{
 if(jobs||people){
 const get=k=>[...new Set(items.map(x=>x[k]).filter(Boolean))].join(', ')
 const primary=items[0]
 return [{items,cells:people?[get('Name'),[get('Current role'),currentEmployer(primary,c)].filter(Boolean).join(', '),get('Previous organisation'),get('Earlier organisation'),status(items,drafts)]:[get('Title'),get('Location'),get('Experience')||get('Seniority'),get('Work mode'),get('Status')||'Check posting'],url:jobs?primary['JD link']||primary.Source:primary.Source}]
 }
 if(section==='Financials')return items.map(f=>({label,items:[f],value:f[label]}))
 const prospect=label.startsWith('Prospect ·')
 const value=prospect?items[0]['Reason to research']:digest(label,items)
 return value?[{label:prospect?items[0]['Potential target']+' (prospect)':label,value,items}]:[]
 })
 const blocks=pages(list,4)
 for(const [i,block] of blocks.entries()){
 const rows=[...new Set(block.flatMap(x=>x.items))]
 const title=titles[section]+(blocks.length>1?' ('+(i+1)+' of '+blocks.length+')':'')
 const summary=jobs?'Open the job title to check availability. Review the full requirements in Excel.':people?'Open the review status for a source. A dash means no evidence was found.':section==='Financials'?'Figures retain their reported currency, period and entity where available.':section==='Market'?'Customer relationships and competing services are listed separately.':section==='Technology'?'Company sources and job descriptions provide different evidence of technology use.':'Company background, structure and operations'
 const s=body(title,summary,rows)
 if(people||jobs){
 table(s,people?['Name','Current position','Previous employer','Earlier employer','Review']:['Position','Location','Experience','Work mode','Job status'],people?[2.65,3.38,2.36,2.15,1.46]:[3.45,2.7,2.3,1.7,1.85],block,3.96)
 
 continue
 }
 block.forEach(({label:k,value,items},j)=>{
 const top=2.22+j*(block.length===4?1.1:block.length===3?1.45:2.05),urls=sources(items)
 const link=urls[0],state=status(items,drafts)
 const stamp=date(items[0].Checked||c.report?.date)
 const spacious=block.length<=2
 const amount=section==='Financials'&&spacious&&String(value).match(/^(?:[£$₹€]|(?:USD|GBP|INR|EUR) )-?[\d,.]+(?:\s?(?:million|billion|crore|mn|bn|M|B)\b)?/i)?.[0]
 const height=block.length===4?.65:block.length===3?.95:1.4
 label(s,short(k,40),.68,top,2.83,.65,17,{bold:true,color:blue,valign:'top'})
 if(amount){
 label(s,amount,3.64,top,8.95,.65,32,{bold:true})
 label(s,short(value.slice(amount.length),120),3.64,top+.68,8.95,.62,16,{color:muted})
 }else label(s,short(value,block.length===4?132:block.length===3?185:212),3.64,top,8.95,height,spacious?20:17,{valign:'top'})
 label(s,[state,stamp,link?'View source':'',urls.length>1?'Additional sources in notes':''].filter(Boolean).join('   /   '),3.65,top+height+.01,8.9,.26,11,{color:muted,...(link?{hyperlink:{url:link}}:{})})
 })
 }
 }
 const tree=targetTree(c,all)
 for(const block of pages(targetList(c,tree,all),4)){
 const s=body('Recruiting targets','Shared employers of two or more people, plus manual additions.',block.flatMap(t=>t.sources))
 table(s,['Company','Profiles','Connection','People'],[3,1.4,3.2,4.4],block.map(t=>({cells:[t.employer,t.names.length,t.paths.map(x=>x.manual?'Manual':x.direct?'Direct':'Via '+x.from).join(', '),t.names.join(', ')],url:t.sources[0]?.Source})))
 }
 for(const t of tree)for(const block of pages(t.people.filter(v=>!v.omit),4)){
 const s=body('Previous employers at '+short(t.employer,27),short('Same-sector targets observed in these profiles — '+(t.matches.map(m=>m.employer+' ('+m.names.length+')').join(', ')||'None verified'),98),block)
 table(s,['Person','Current role','Previous employer','Earlier employer'],[2.6,3.6,3,2.8],block.map(x=>({cells:[x.Name,x['Current role'],x['Previous organisation'],x['Earlier organisation']],url:x.Source})))
 }
 if(preview)return p.write({outputType:'arraybuffer'})
 await p.writeFile({fileName:name.replace(/[\\/:*?"<>|]/g,'-')+' - Summary.pptx'})
}
