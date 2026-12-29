import {filingRows,financeFields} from './accounts'
import {linkFor} from './website'
import {schema} from './model'
export default function FinanceSummary({company,rows,add,busy}){
 const fields=financeFields(rows)
 const missing=schema.Financials.filter(k=>!fields.includes(k))
 const available=filingRows(linkFor(company)).filter(row=>!rows.some(x=>schema.Financials.some(k=>row[k]&&x[k]===row[k])))
 const shown=rows.filter(x=>x['Revenue & period']||x['Profit & period'])
 return <section className="financeSummary" aria-label="Financial coverage">
 <div className="title"><h2>Financials</h2><span>{fields.length} of {schema.Financials.length} fields with evidence</span></div>
 {!fields.length&&!available.length&&<p>No financial figures found in the sources checked so far. Try an annual report or a funding announcement. Missing amounts are unknown.</p>}
 {!!available.length&&<div className="filingPreview">
 <strong>Public accounts available · <a href={available[0].Source} target="_blank" rel="noreferrer">View filing ↗</a></strong>
 {available.map(x=><p key={x['Revenue & period']||x['Profit & period']}>{x['Revenue & period']||x['Profit & period']}</p>)}
 <button disabled={busy} onClick={()=>add(available)}>Add to review</button>
 </div>}
 {shown.length>0&&<p>Revenue and profit are shown by reporting period below. Funding covers money raised from investors or lenders.</p>}
 {missing.length>0&&<div className="financeGaps"><strong>Missing from this record</strong>{missing.map(k=><span key={k}>{k}</span>)}</div>}
 </section>
}
