import ukAccounts from './filings/06191086.json' with {type:'json'}
import {host} from './website.js'
import {schema} from './model.js'

// Public filing extracts retain their reporting entity, original date and page.
const archive=[ukAccounts]
export function filingRows(site){
 if(!site||!URL.canParse(site))return []
 return archive.filter(f=>host(site)===f.domain).flatMap(f=>f.rows.flatMap(([metric,...values])=>{
 const key=metric==='Turnover'?'Revenue & period':metric==='Profit for the financial year'?'Profit & period':null
 if(!key)return []
 return values.flatMap((value,i)=>!f.periods[i]||!value?[]:[{
 [key]:f.currency+' '+value+' · '+metric+' · Year ended '+f.periods[i]+' · '+f.entity+' ('+f.scope.toLowerCase()+')',
 Source:f.source,Origin:'Companies House · filing extract',Checked:f.checked
 }])
 }))
}
export function financeFields(rows){
 return schema.Financials.filter(k=>rows.some(x=>x[k]))
}
