import {useState,useEffect} from 'react'
import {ArrowRight,BookOpen,ExternalLink,Lightbulb} from 'lucide-react'
import {studyFor} from './study.js'
import {llmGuide} from './llmGuide.js'
import LlmPractice from './LlmPractice'

const stages=['Basics','Important topics','Advanced topics']
const tabs=['Topic map','Lessons','Practice','Glossary']
const mastery=['Explain the subject in your own words','Walk through the example without notes','Compare two approaches and justify your choice','Diagnose the failure and check the correction']
export function StudyGuide({lesson,name,source,generated}){
 const study=generated||studyFor(lesson)
 const groups=study?lesson.slice(3):[source.topics.map(t=>[t.title,t.body])]
 const titles=study?stages:['Reference topics']
 const list=groups.flat()
 const terms=[...list,...(study?.terms||[])].sort(([a],[b])=>a.localeCompare(b))
 const key='hire4u.study.v1.'+(generated?'generated.'+name:study?.url||source.url)
 const [page,view]=useState(0),[focus,open]=useState(null),[query,search]=useState('')
 const [done,set]=useState([]),[volatile,warn]=useState(false)
 useEffect(()=>{
  try{
   const values=JSON.parse(localStorage.getItem(key)||'[]')
   if(Array.isArray(values))set(values.filter(x=>typeof x==='string'))
  }catch{warn(true)}
 },[key])
 function toggle(id){
  const next=done.includes(id)?done.filter(x=>x!==id):[...done,id]
  set(next)
  try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}
 }
 const progress=list.filter(([word])=>done.includes(word)).length
 const next=list.find(([word])=>!done.includes(word))
 const reference=generated?generated.refs.length?generated.refs.map((r,i)=><a key={r.url} href={r.url} target="_blank" rel="noreferrer">{i+1}. {r.title} <ExternalLink/> </a>):<a href={'https://www.google.com/search?q='+encodeURIComponent(name+' official documentation')} target="_blank" rel="noreferrer">Find primary sources ↗</a>:<a href={study?.url||source.url} target="_blank" rel="noreferrer">{study?.reference||source.title} <ExternalLink/></a>
 function go(p,word=null){
  open(word);view(p)
  requestAnimationFrame(()=>document.getElementById(word?'study-'+list.findIndex(([k])=>k===word):'studyStart')?.scrollIntoView({block:'start'}))
 }
 const visible=terms.filter(([word,text])=>(word+' '+text).toLowerCase().includes(query.trim().toLowerCase()))
 return <div className="study" id="studyStart">
 <div className="qbLevels">{tabs.map((t,i)=><button key={t} aria-pressed={page===i} onClick={()=>go(i)}>{t}</button>)}</div>
 {generated?.googleSuggestions?.map((html,i)=><iframe key={i} title={'Google Search suggestions '+(i+1)} sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" style={{border:0,width:'100%',height:110}} srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><base target="_blank">`+html}/>)}
 {page===0&&<>
 <h3>{lesson===llmGuide?'What is a large language model?':'About '+name}</h3>
 <p>{lesson?.[0]||source.body}</p>
 {study&&<><h3>Where to start</h3><p>{study.scope}</p></>}
 <p className="studyRef">Further reading · {reference}</p>
 {!list.length&&<p>This reference provides a summary only. Open the source for the full article.</p>}
 {!!list.length&&<>
 <div className="studyStatus"><strong>{progress} of {list.length} topics complete</strong><progress value={progress} max={list.length}/>
 <p>{volatile?'Progress is available for this visit only.':'Tick a topic when you can explain it. Progress stays in this browser.'}</p>
 <button className="primary" onClick={()=>next?go(1,next[0]):go(2)}>{next?(progress?'Continue with ':'Start with ')+next[0]:'Try the exercises'} <ArrowRight/></button></div>
 {groups.map((group,i)=><div className="studyGroup" key={i}><h3>{i+1}. {titles[i]}</h3>
 {group.map(([word],j)=><div className="studyLine" key={word}>
 <input type="checkbox" aria-label={'Completed '+word} checked={done.includes(word)} onChange={()=>toggle(word)}/>
 <button onClick={()=>go(1,word)}><span>{i+1}.{j+1}</span>{word}</button></div>)}</div>)}
 </>}
 {!study&&<p>This outline follows the selected source. It may cover only part of the subject.</p>}
 </>}
 {page===1&&<>
 {study?<><h3>Why use it?</h3><p>{lesson[1]}</p>
 <div className="qbExample"><b><Lightbulb/> Worked example</b><p>{lesson[2]}</p></div>
 <h3>How it works</h3>
 <ol className="studyFlow">{study.flow.map((step,i)=><li key={step}>{i>0&&<ArrowRight aria-hidden="true"/>}<span>{step}</span></li>)}</ol>
 <p>{study.explanation}</p>
 </>:<><h3>{source.title}</h3><p>{source.body}</p></>}
 {groups.map((group,i)=>group.length>0&&<details key={i+':'+focus} open={focus?group.some(([w])=>focus===w):i===0} className="qbChapter">
 <summary>{titles[i]}<small>{group.length}</small></summary>
 <dl>{group.map(([word,text],j)=><div id={'study-'+list.findIndex(([w])=>w===word)} key={word}>
 <dt>{i+1}.{j+1} · {word}</dt><dd>{text}</dd>
 <label><input type="checkbox" checked={done.includes(word)} onChange={()=>toggle(word)}/>I can explain this</label>
 {focus===word&&<button className="studyContinue" onClick={()=>{const upcoming=list[list.findIndex(([w])=>w===word)+1];upcoming?go(1,upcoming[0]):go(2)}}>Continue <ArrowRight/></button>}
 </div>)}</dl></details>)}
 {study&&<><h3>Compare the options</h3><dl className="studyCompare">{study.choices.map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>}
 {lesson===llmGuide&&<LlmPractice/>}
 <p className="studyRef">Read more · {reference}</p>
 {next&&<button onClick={()=>go(1,next[0])}>Next pending topic · {next[0]}</button>}
 <button onClick={()=>go(2)}>Try the exercises <ArrowRight/></button>
 </>}
 {page===2&&<>
 <h3>1. Explain the basics</h3><p>Explain {list[0]?.[0]||name} to someone new to the subject. Give a familiar example and say what changes as a result.</p>
 <details><summary>Check your explanation</summary><p>{list[0]?.[1]||source.body}</p></details>
 {study?<><h3>2. Apply what you learned</h3><p>{study.task}</p>
 <details><summary>Show a hint</summary><p>{study.hint}</p></details>
 <details><summary>Worked solution</summary><p>{study.solution}</p></details>
 <h3>3. Troubleshoot a problem</h3><p>{study.fault.split('. ')[0]}. What would you check next, and how would you know your correction worked?</p>
 <details><summary>Diagnosis and prevention</summary><p>{study.fault}</p></details>
 </>:<p>Check your example against {reference}. Look for an assumption that could change the result.</p>}
 <h3>Mastery checklist</h3>
 {mastery.map(t=><label key={t}><input type="checkbox" checked={done.includes(t)} onChange={()=>toggle(t)}/>{t}</label>)}
 </>}
 {page===3&&<>
 <h3>Terms and abbreviations</h3>
 <input type="search" value={query} aria-label="Search glossary" placeholder="Find a term or meaning" onChange={e=>search(e.target.value)}/>
 {!visible.length&&<p>No matching terms in this guide.</p>}
 <dl className="llmTools">{visible.map(([word,text])=><div key={word}><dt>{word}</dt><dd>{text}</dd></div>)}</dl>
 <p className="studyRef"><BookOpen/> {reference}</p>
 </>}
 </div>
}
