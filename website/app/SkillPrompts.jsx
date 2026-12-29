import {useState,useRef} from 'react'
import {Copy,ExternalLink,MessageSquareText} from 'lucide-react'
import {skillPrompts,universalPrompt,followUps} from './skillPrompts.js'


function FollowUp({label,instruction}){
 const text=useRef(null)
 const [message,set]=useState('')
 async function copy(){
  try{
   await navigator.clipboard.writeText(instruction)
   set('Copied')
  }catch{
   const range=document.createRange()
   range.selectNodeContents(text.current)
   const selection=window.getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   set('Selected. Press Ctrl+C or ⌘C.')
  }
 }
 return <li>
  <div><strong>{label}</strong><span role="status">{message}</span>
  <button type="button" onClick={copy} aria-label={'Copy '+label+' instruction'}><Copy/>Copy</button></div>
  <p ref={text}>{instruction}</p>
 </li>
}

export default function SkillPrompts({item,source}){
 const [choice,choose]=useState(0),[notice,tell]=useState('')
 const [template,reuse]=useState(false)
 const field=useRef(null)
 const prompts=skillPrompts(item,source)
 const current=template?{prompt:universalPrompt()}:prompts[choice]
 async function copy(){
  try{
   await navigator.clipboard.writeText(current.prompt)
   tell(template?'Copied. Replace [SKILL] before sending.':'Copied. Paste into your AI chat.')
  }catch{
   field.current?.select()
   tell('Text selected. Press Ctrl+C or ⌘C to copy.')
  }
 }
 return <details className="qbPrompts">
 <summary><MessageSquareText/> Research prompts for {item.name}</summary>
 <p>Pick a topic and copy the prompt into your AI chat. The web link searches only the skill and topic.</p>
 <div className="qbLevels">{prompts.map(({label},i)=><button key={label} aria-pressed={choice===i} onClick={()=>{choose(i);reuse(false);tell('')}}>{label}</button>)}</div>
 {choice===0&&<label><input type="checkbox" checked={template} onChange={e=>{reuse(e.target.checked);tell('')}}/>Use a reusable template with a blank skill field</label>}
 <textarea ref={field} readOnly aria-label="Research prompt" rows={8} value={current.prompt}/>
 <div className="row"><button className="primary" onClick={copy}><Copy/>{choice===0?'Copy master prompt':'Copy prompt'}</button>
 {!template&&<a target="_blank" rel="noreferrer" href={'https://www.google.com/search?q='+encodeURIComponent(current.query)}>Search this topic <ExternalLink/></a>}</div>
 <p role="status">{notice}</p>
 {choice===0&&<>
 <h3>After sending the master prompt</h3>
 <p>Send these instructions one at a time in the same chat. Wait for each reply. Repeat “Continue” until the checklist is complete.</p>
 <ol className="qbSteps">{followUps.map(([label,instruction])=><FollowUp key={label} label={label} instruction={instruction}/>)}</ol>
 </>}
 </details>
}
