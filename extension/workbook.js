export function record(company,role,url,person,years,domain,results,candidate={}){
 return {candidate,context:company.name+' · '+role.Title+' · v'+role.version,key:JSON.stringify([company.id,role.id,url]),values:{Role:role.Title,'Name or reference':person,'LinkedIn profile':url}}
}
export const headers=['Sl. No','Role','Candidate Name','Current working company','Previous working company','Experience','LinkedIn ID','Status','Ph No.','Mail id','Location','Second previous company','Work preference']
export function candidateRows(rows){
 return rows.map(({values:v,candidate:c={}},i)=>({
  'Sl. No':c['Sl. No']||i+1,'Role':v.Role,'Candidate Name':v['Name or reference'],
  'Current working company':c['Current working company']||'',
  'Previous working company':c['Previous working company']||'',
  'Experience':c.Experience||'','LinkedIn ID':v['LinkedIn profile'],
  'Status':c.Status||'','Ph No.':c['Ph No.']||'','Location':c['Location']||'',
  'Second previous company':c['Second previous company']||'',
  'Work preference':c['Work preference']||'',
  'Mail id':c['Mail id']||''
 }))
}
export function workbook(XLSX,rows){
 const book=XLSX.utils.book_new(),people=candidateRows(rows)
 const roster=XLSX.utils.json_to_sheet(people,{header:headers})
 roster['!cols']=[10,30,26,34,34,33,55,24,22,36,30,34,22].map(wch=>({wch}))
 roster['!autofilter']={ref:roster['!ref']}
 people.forEach((p,i)=>{
  const link=p['LinkedIn ID']
  if(link?.startsWith('https://www.linkedin.com/'))roster['G'+(i+2)].l={Target:link}
 })
 XLSX.utils.book_append_sheet(book,roster,'Candidates')
 const legacy=rows.filter(r=>r.values['Checked UTC']).map(r=>r.values)
 if(legacy.length)XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(legacy),'Previous reviews')
 return XLSX.write(book,{bookType:'xlsx',type:'array',compression:true})
}
export async function importRows(file){
 if(!file||!file.name.toLowerCase().endsWith('.xlsx')||file.size>3000000)throw Error('Choose a trusted .xlsx up to 3 MB.')
 const x=globalThis.XLSX
 const book=x.read(await file.arrayBuffer(),{type:'array',cellHTML:false,sheetRows:10002})
 const norm=t=>String(t).toLowerCase().replace(/[\s.]/g,'')
 const matches=[]
 for(const name of book.SheetNames){
  const sheet=book.Sheets[name]
  if(!sheet?.['!ref'])continue
  const range=x.utils.decode_range(sheet['!ref'])
  if(![9,headers.length-1].includes(range.e.c)||range.s.c!==0)continue
  const data=x.utils.sheet_to_json(sheet,{header:1,raw:false,defval:'',blankrows:false})
  if(!headers.slice(0,range.e.c+1).every((h,i)=>norm(data[0]?.[i])===norm(h)))continue
  if(sheet['!fullref']||data.length>10001)throw Error('Maximum 10,000 candidate rows per import.')
  matches.push(data.slice(1))
 }
 if(matches.length!==1)throw Error('Expected one sheet with the original 10 or current 13 candidate headers in order. Download an empty workbook for a template.')
 return matches[0].map(row=>({
  candidate:Object.fromEntries(headers.map((h,i)=>[h,row[i]||''])),
  values:{Role:row[1],'Name or reference':row[2],'LinkedIn profile':row[6]}
 }))
}
