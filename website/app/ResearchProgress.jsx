import Brand from "./Brand"
import {Check,LoaderCircle,Globe,ScanSearch,BookOpen,BriefcaseBusiness,Layers3} from 'lucide-react'
import {host} from './website'
const baseSteps=[
['site','Company website and careers',Globe],
['wiki','Company background',BookOpen],
['news','Public records and news',ScanSearch],
['merge','Match cities and remove duplicates',BriefcaseBusiness],
['people','Check target company histories',BookOpen],
['save','Save research drafts',Layers3]
]
export default function ResearchProgress({scan}){
const steps=[...baseSteps]
if(scan.providerName)steps.splice(3,0,['provider',scan.providerName+' web search',Globe])
const completed=steps.filter(([id])=>scan[id]).length
return <main className="scanScreen" aria-busy="true"><div className="scanBox">
<Brand/>
<div className="scanIcon"><ScanSearch size={38}/></div>
<h1 role="status">Researching {scan.name}</h1><p>{host(scan.url)}</p>
<progress value={completed} max={steps.length} aria-label="Research steps completed"/>
{steps.map(([id,label,Icon],i)=>{
let status=scan[id],active=scan.started&&(i<(steps.length-3)||completed>=i)
return <div className="scanStep" key={id}><Icon/>{label}<span/>{status?<small className={status==='Unavailable'?'unavailable':'finished'}>{status!=='Unavailable'&&<Check/>}{status}</small>:active?<LoaderCircle className="rotate"/>:<small>Waiting</small>}</div>})}
<p className="scanHint">Results will open when the checks finish. Keep this tab open.</p></div></main>
}
