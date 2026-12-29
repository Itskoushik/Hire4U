import {useState} from 'react'
import {defaults,cityList} from './clean'
export default function Locations({value,onChange}){
let [text,write]=useState(''),[error,warn]=useState(''),[added,keep]=useState([])
function add(){
let extra=cityList(text.split(/[,;]/))
if(!extra.length)return warn('Enter a city name, for example Hyderabad.')
let next=cityList([...value,...extra])
if(next.length===value.length)return warn(value.length===40?'Up to 40 cities per company.':'Already selected. City aliases count once.')
keep(cityList([...added,...extra]));onChange(next);write('');warn('')
}
return <fieldset className="cities"><legend>Hiring locations</legend>
<div>{cityList([...defaults,...value,...added]).map(n=><label key={n} className={value.includes(n)?'picked':''}><input type="checkbox" checked={value.includes(n)} onChange={e=>{warn('');onChange(e.target.checked?cityList([...value,n]):value.filter(v=>v!==n))}}/>{n}</label>)}</div>
<div className="addCity"><input aria-label="Add hiring city" value={text} placeholder="Add a city" onChange={e=>write(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}}/><button type="button" onClick={add}>+ Add</button></div>
{(error||!value.length)&&<p role="alert">{error||'Select at least one city.'}</p>}</fieldset>
}
export function ChangeLocations({company,busy,apply}){
let [value,set]=useState(company.cities||defaults)
return <details className="changeCity"><summary>Hiring locations · {(company.cities||defaults).join(', ')}</summary><Locations value={value} onChange={set}/><button className="primary" disabled={busy||!value.length} onClick={()=>apply(value)}>Apply and research again</button></details>
}

import {choices} from './roleCities'
import {canonicalCity} from './places'
export function RoleLocations({value,onChange,cities}){
 const [q,type]=useState(''),[open,show]=useState(false)
 const saved=cityList(cities)
 const selected=[...new Set(value.split(/[,;|/]|\bor\b/i).map(v=>canonicalCity(v.trim())).filter(Boolean))]
 const list=choices(saved,selected,q)
 function add(city){if(city){onChange([...selected,city].join(', '));type('');show(false)}}
 return <div className="roleCities" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false)}} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();show(false)}}}>
 <label>Location<input autoComplete="off" value={q} placeholder="Search or add cities" onFocus={()=>show(true)} onClick={()=>show(true)} onChange={e=>{type(e.target.value);show(true)}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(open)add(list[0])}}}/></label>
 {open&&<div className="cityOptions">{list.map(n=><button type="button" key={n} onClick={()=>add(n)}>{n}{saved.includes(n)&&<small>Company research</small>}</button>)}{!list.length&&<small>No new city to add</small>}</div>}
 {selected.map(n=><button key={n} type="button" className="cityTag" aria-label={'Remove '+n} onClick={()=>onChange(selected.filter(v=>v!==n).join(', '))}>{n} ×</button>)}
 </div>
}
