export default function Features(){
 return <div className="sourcing">
 <h1>Hire4U features</h1>
 <button type="button" onClick={()=>window.dispatchEvent(new Event("hire4u-replay"))}>Replay intro</button>
 <p>Hire4U helps recruiting teams research a company, define a role and review candidates against the same requirements.</p>
 <article>
 <h2>Explore the workspace</h2>
 {[
 ["01 · Company research",["Find sources and compare evidence about a company’s business, locations, leaders and finances.","Review source links and save the facts you want to share with your workspace.","Export a report or PowerPoint presentation for a hiring discussion."]],
 ["02 · Role analysis",["Choose a researched company and paste a job description or import one from Greenhouse.","Review extracted skills, experience, location and work mode. Correct missing details before finalizing the role.","Open saved role versions and use the question bank to prepare for screening."]],
 ["03 · Profile sourcing",["Lock a company, role, Excel file and optional excluded companies in the Chrome extension.","Enter profile details manually or review authorized visible profile information. Merge skills and refresh the scorecard with Analyze Again.","Choose whether internships and apprenticeships count toward experience. Check current employer alerts separately from the score.","Review the evidence before accepting a candidate into Excel or rejecting them for the role. Both decisions are final."]]
 ].map(([title,items])=><details key={title} style={{borderTop:"1px solid #d9e4ff",padding:"14px 0"}}><summary>{title}</summary><ul style={{listStyle:"disc",paddingLeft:20,lineHeight:1.65,marginTop:10}}>{items.map(item=><li key={item}>{item}</li>)}</ul></details>)}
 </article>
 </div>
}
