import {workModes,matchMode} from './workMode.js'

export default function WorkModeSelect({value='',onChange,readOnly}){
 const current=matchMode(value)||value
 return <select aria-label="Work mode" value={current} onChange={onChange} disabled={readOnly}>
 <option value="">{readOnly?'Not stated':'Choose work mode'}</option>
 {current&&!workModes.includes(current)&&<option disabled value={current}>{current}</option>}
 {workModes.map(mode=><option key={mode} value={mode}>{mode}</option>)}
 </select>
}
