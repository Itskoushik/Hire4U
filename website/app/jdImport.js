export function roleName(text){
 const lines=text.split('\n').map(x=>x.trim()).filter(Boolean)
 const labeled=lines.find(x=>/^(?:job title|role name|role|position|title)\s*[:–-]\s*.+/i.test(x))
 const first=(lines[0]||'').replace(/^#+\s*/,'').replaceAll('**','').split(' – ')[0]
 const name=labeled?labeled.replace(/^[^:–-]+[:–-]\s*/,''):first.length<100&&!/[:.!?]/.test(first)&&/\b(engineer|manager|lead|developer|consultant|scientist|designer|analyst|architect|specialist|recruiter|director)\b/i.test(first)?first:''
 return name.length<=150?name:''
}
export async function readJD(file){
 if(file.size>10*1024*1024)throw Error('Choose a file under 10 MB.')
 const ext=file.name.split('.').pop().toLowerCase()
 let text=''
 if(['txt','md'].includes(ext))text=await file.text()
 else if(ext==='docx'){
  const {unzipSync,strFromU8}=await import('fflate')
  const key='word/document.xml'
  const part=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name===key&&f.originalSize<8000000})[key]
  if(!part)throw Error('Cannot read the Word document. Save a smaller DOCX or paste the JD.')
  const xml=new DOMParser().parseFromString(strFromU8(part),'application/xml')
  text=Array.from(xml.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','*'),e=>e.localName==='t'?e.textContent:e.localName==='br'?'\n':e.localName==='tab'?' ':'').join('')).join('\n')
 }else if(ext==='pdf'){
  const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdf.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
  try{
   const doc=await task.promise
   if(doc.numPages>80)throw Error('Please select a shorter PDF.')
   for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i)
    const content=await page.getTextContent()
    text+=content.items.map(x=>x.str?(x.str+(x.hasEOL?'\n':' ')):x.hasEOL?'\n':'').join('')+'\n'
    page.cleanup()
   }
  }finally{await task.destroy()}
 }else throw Error('Choose PDF, DOCX, TXT or Markdown.')
 text=text.replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()
 if(!text||text.includes('\0'))throw Error('No readable text found. Use a text-based document or paste the JD.')
 if(text.length>60000)throw Error('The JD exceeds 60,000 characters. Import a shorter version.')
 return text
}
