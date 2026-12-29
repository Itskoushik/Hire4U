import {useState} from 'react'
export default function Registry({company,report,api,add,busy,run}){
 const [number,setNumber]=useState('')
 const [query,setQuery]=useState(company.name)
 const [matches,setMatches]=useState((report?.online||[]).filter(e=>e.kind==='Companies House'))
 const [notice,setNotice]=useState(''),[loading,setLoading]=useState(false)
 async function lookup(id){
 setLoading(true);setNotice('')
 try{
 if(id){
 const {rows}=await api('?accounts='+encodeURIComponent(id))
 if(rows.length){await add(rows);setNotice('Check the reporting entity and period in the table below.')}
 else setNotice('No readable revenue or net profit found. Open the filing history to check the original accounts.')
 }else{
 setMatches([])
 const {entries}=await api('?register='+encodeURIComponent(query.trim()))
 setMatches(entries)
 if(!entries.length)setNotice('No matching registrations found. Try the legal name.')
 }
 }catch(e){if(id&&!e.message.includes("Companies House"))throw e;setNotice('Automatic lookup unavailable. Use the official register link to check the filing.')}
 finally{setLoading(false)}
 }
 return <div className="registry">
 <strong>Companies House · UK register</strong>
 <p>Check the registered name and number before importing. UK subsidiaries can file separate accounts.</p>
 <form className="row" onSubmit={e=>{e.preventDefault();lookup()}}>
 <input aria-label="Registered company name" maxLength={120} value={query} onChange={e=>{setQuery(e.target.value);setMatches([]);setNotice('')}} disabled={loading}/>
 <button disabled={loading||busy||!query.trim()}>Search register</button>
 <a href={'https://find-and-update.company-information.service.gov.uk/search/companies?q='+encodeURIComponent(query.trim()||company.name)} target="_blank" rel="noreferrer">Open official search ↗</a>
 </form>
 <details><summary>Look up a registration number</summary>
 <form className="row" onSubmit={e=>{e.preventDefault();if(/^[A-Z0-9]{8}$/.test(number))run(()=>lookup(number))}}>
 <input value={number} onChange={e=>setNumber(e.target.value.trim().toUpperCase())} maxLength={8} aria-label="UK registration number" placeholder="8-character UK registration number"/>
 {/^([A-Z0-9]{8})$/.test(number)&&<a target="_blank" rel="noreferrer" href={'https://find-and-update.company-information.service.gov.uk/company/'+number+'/filing-history'}>Filing history ↗</a>}
 <button disabled={busy||loading||!/^[A-Z0-9]{8}$/.test(number)}>Import accounts for review</button>
 </form></details>
 {matches.map(x=>{
 const id=x.fullurl.match(/^https:\/\/find-and-update\.company-information\.service\.gov\.uk\/company\/([A-Z0-9]{8})\/filing-history$/)?.[1]
 return id&&<div className="registryMatch" key={id}><div><b>{x.title}</b><p>{x.extract}</p></div>
 <a href={x.fullurl} target="_blank" rel="noreferrer">Filing history ↗</a>
 <button disabled={busy||loading} onClick={()=>run(()=>lookup(id))}>Import accounts for review</button></div>
 })}
 <div role="status">{loading?'Checking Companies House…':notice}</div>
 </div>
}
