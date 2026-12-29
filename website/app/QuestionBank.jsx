import {BuildGuide} from './BuildGuide'
import {cachedGuide,rememberGuide,clearGuide} from './guideBuilder.js'
import {StudyGuide} from './StudyGuide'
import SkillPrompts from './SkillPrompts'
import {useState} from 'react'
import {BookOpen,MessagesSquare,GraduationCap,ArrowRight,ChevronRight,BriefcaseBusiness,Search} from 'lucide-react'
import {reviewed,titleGuide,questions,levels} from './bank.js'
import WebGuide from './WebGuide'

function Guide({lesson,name,source,practice,generated}){
 return <>
 {lesson||source?<StudyGuide key={generated?'generated-'+name:source?.url||name} lesson={lesson} name={name} source={source} generated={generated}/>:null}
 <button className="primary" onClick={practice}>Explore 30 questions <ArrowRight/></button>
 </>
}

export default function QuestionBank({role,company,provider,providerKey,settings}){
 const [built,update]=useState(()=>reviewed(role).map(s=>s.lesson?null:cachedGuide(s.name)))
 const skills=reviewed(role).map((s,i)=>built[i]?{...s,lesson:built[i].lesson}:s)
 function saveGuide(result){
  if(!result)clearGuide(name)
  const guide=result?rememberGuide(name,result):null
  update(prev=>prev.map((g,i)=>i===index?guide:g))
 }
 const [qa,setQa]=useState(false),[index,pick]=useState(0),[level,choose]=useState(0),[query,search]=useState('')
 const [sources,setSources]=useState({})
 const item=skills[index],name=item?.name,lesson=item?.lesson
 const visible=skills.filter(x=>x.name.toLowerCase().includes(query.trim().toLowerCase()))
 const [all,setAll]=useState(false)
 const anchor=()=>requestAnimationFrame(()=>document.querySelector(".qbMain")?.scrollIntoView({block:"start"}))
 function switchTab(value){setQa(value);setAll(false)}
 const banks=qa?(all?skills.map((_,i)=>i):item?[index]:[]):[]
 return <div className="qb">
 <div className="qbTop"><h1>Question Bank</h1><div className="qbToggle">{['Research','Q&A'].map((t,i)=><button key={t} aria-pressed={qa===!!i} onClick={()=>switchTab(!!i)}>{i?<MessagesSquare/>:<BookOpen/>}{t}</button>)}</div></div>
 <div className="qbRole"><div className="qbRoleName"><span><BriefcaseBusiness/></span><div><h2>{role.Title}</h2><p>{[company,role.Department,role.Seniority,role.Experience,role.Location,role['Work mode']].filter(Boolean).join(' · ')}</p></div></div>

 <details><summary>Role overview, requirements & original JD</summary>
 <h3>What this job title usually means</h3><p>{titleGuide(role.Title)}</p>
 {['Responsibilities','Qualifications','Mandatory skills','Preferred skills','Full JD'].map(k=>role[k]&&<div key={k}><h3>{k}</h3><p>{role[k]}</p></div>)}</details></div>
 {!skills.length?<div className="qbPaper">No reviewed skills yet. Edit the role and finalize a new version to add skills.</div>:
 <div className="qbGrid" id="qbLearn">
 <div className="qbMenu"><div className="qbCount">Skills <small>{skills.length}</small></div>
 {skills.length>5&&<label className="qbFind"><Search/><input type="search" placeholder="Find a skill" aria-label="Find a skill" value={query} onChange={e=>search(e.target.value)}/></label>}
 <div className="qbList">
 {qa&&<button aria-pressed={all} onClick={()=>{setAll(true);anchor()}}>All skills <small>{skills.length*30}</small></button>}
 {['Mandatory','Preferred'].map(kind=>{
 const rows=visible.filter(x=>x.kind===kind)
 return rows.length?<div key={kind}><div className="qbLabel">{kind}</div>{rows.map(x=><button key={x.name} aria-pressed={!all&&name===x.name} onClick={()=>{pick(skills.indexOf(x));setAll(false);anchor()}}>{x.name}{qa?<small>30</small>:<ChevronRight/>}</button>)}</div>:null
 })}
 {!visible.length&&<p>No matching skills.</p>}</div></div>
 <div className="qbMain" key={[index,qa,all].join('-')}>
 {qa?<><div className="qbPaper qbFilters"><div className="qbTop"><h2>{all?'All skills':name}</h2><span>{banks.length*30} questions</span></div>
 <div className="qbLevels">{[...levels,'All levels'].map((t,i)=><button key={t} aria-pressed={level===i} onClick={()=>choose(i)}>{t} <span>{(i===3?30:10)*banks.length}</span></button>)}</div></div>
 {banks.map(i=>{
 const s=skills[i],material=s.lesson,source=sources[i]
 return <div key={s.name}>{all&&<h2 className="qbGroup">{s.name}</h2>}
 {!material&&(source?<p>Reference · <a href={source.url} target="_blank" rel="noreferrer">{source.title} · {source.source} ↗</a></p>:<p>General interview prompts. Build a guide or choose a reference in Research for skill-specific topics.</p>)}
 {questions(role,s.name,material,source).map((rows,l)=>(level===3||l===level)&&<div key={l}>{rows.map(([q,a],n)=><div className="qbPaper qbQuestion" key={q+n}>
 <div className="qbKicker"><span className={'qbBadge b'+l}>{levels[l]}</span>{s.name} · {n+1} of 10</div>
 <h3>{q}</h3><details><summary>Answer guide</summary><p>{a}</p></details></div>)}</div>)}</div>
 })}</>:<div className="qbPaper qbGuide"><div className="qbKicker"><GraduationCap/>Skill guide</div>
 <h2>{name}</h2>

 {!lesson&&<BuildGuide key={name} {...{name,provider,providerKey,settings}} source={sources[index]} save={saveGuide}/>}
 {built[index]&&<div className="qbWeb"><b>Generated with {built[index].study.engine}</b><p>Review this draft before relying on it. {built[index].study.refs.length?'Check the listed sources for supporting evidence.':'This draft has no checked web sources.'}</p>
 <button onClick={()=>{if(window.confirm('Remove this generated guide from this tab?'))saveGuide(null)}}>Remove generated guide</button></div>}
 {!lesson&&<WebGuide key={name} name={name} source={sources[index]} select={value=>setSources(prev=>({...prev,[index]:value}))}/>}
 <Guide generated={built[index]?.study} lesson={lesson} name={name} source={sources[index]} practice={()=>{switchTab(true);choose(0);anchor()}}/>
 <SkillPrompts key={name+(sources[index]?.url||"")} item={item} source={sources[index]}/>
 </div>}
 </div></div>}</div>
}
