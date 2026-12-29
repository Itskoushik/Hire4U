import {Download, Puzzle, ListChecks, ArrowUpRight, Copy} from 'lucide-react'
import {useState} from 'react'
export default function Sourcing(){
 const [copy,setCopy]=useState('Copy address')
 async function address(){
  try{await navigator.clipboard.writeText('chrome://extensions/');setCopy('Copied')}
  catch{setCopy('Select and copy the address above')}
 }
 return <div className="sourcing">
 <h1>Profile sourcing</h1>
 <p>Review one profile at a time against your saved company research and finalized role.</p>
 <article className="extensionIntro">
 <div><div className="extensionLabel"><Puzzle/> Chrome extension · v2.6.12</div>
 <h2>Hire4U for Chrome</h2><p>Open the side panel alongside a LinkedIn or Sales Navigator profile. Requires desktop Chrome 116 or later.</p></div>
 <div style={{flex:"1 1 340px"}}><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><a className="zipButton" href="/Hire4U-Chrome-v2.6.12.zip" download="Hire4U-Chrome-v2.6.12.zip" style={{display:"inline-flex",alignItems:"center",gap:8}}><Download size={18} aria-hidden="true"/>Download v2.6.12</a>
</div>
 <h3 style={{marginTop:16,fontSize:14}}>What’s new in v2.6.12</h3><ul style={{listStyle:"disc",paddingLeft:18,margin:"12px 0 0",color:"#536785",fontSize:13,lineHeight:1.6,textAlign:"left"}}><li>Click View Excels above Analysis, even with a locked selection.</li><li>Search saved files or filter by company and role. Click a file name to preview and search candidates.</li><li>Download the complete workbook from the right side of its row. Filters only change what you see.</li></ul></div>
 </article>
 <div className="sourceSteps">
 <article><h2><Puzzle/>Install in Chrome</h2>
 <ol>
 <li><b>Extract the ZIP.</b> Keep the Hire4U folder in a permanent location.</li>
 <li>Paste this address into Chrome’s address bar and press Enter.
 <div className="chromePath"><code>chrome://extensions/</code><button type="button" onClick={address}><Copy/>{copy}</button></div></li>
 <li>Turn on <b>Developer mode</b>. Click <b>Load unpacked</b> and select the folder containing <code>manifest.json</code>.</li>
 <li>Pin Hire4U from Chrome’s Extensions menu. Refresh this workspace and any open profile tabs.</li>
 </ol>
 <details><summary>Updating an existing installation?</summary><p>Download backups using the old extension before updating. Local decisions and reviews are not uploaded automatically. Import a trusted ten-column Excel backup into your account if needed. Replace the contents of the same extension folder, then click Reload on its Chrome extensions card. Approve the new site permissions if prompted. Removing the extension can erase local files.</p></details></article>
 <article><h2><ListChecks/>Review a profile</h2>
 <ol>
 <li>Save company evidence and finalize a role. Keep this signed-in Hire4U tab open in the same Chrome profile. Each user needs an invitation.</li>
 <li>Open a full profile, click the pinned Hire4U icon and select <b>Connect signed-in account</b>.</li>
 <li>Choose the company, role and Excel file. Optionally add excluded companies. Click <b>Lock selection</b> to reuse them, or <b>New Excel</b> for a numbered file.</li>
 <li>Expand the relevant sections. Click <b>Read open profile &amp; analyse</b>. To add more skills, open Show all skills in the same tab, load the list and click Merge visible skills &amp; analyse.</li>
 <li>On the main profile, click <b>Analyze Again</b> to replace the candidate fields and rebuild the scorecard. Use the switch under Total experience to include internships and apprenticeships.</li>
 <li>Check the evidence, correct missing details before saving. Click <b>Accept &amp; Add to Excel</b> to save and download a copy, or <b>Reject</b> for this role. Both decisions are final.</li>
 </ol>
 <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">Open LinkedIn <ArrowUpRight/></a></article>
 </div>
 <article><h2>Data and permissions</h2>
 <p>LinkedIn prohibits extensions that scrape profiles. Use manual entry unless you have permission. <a href="https://www.linkedin.com/help/linkedin/answer/a1341387" target="_blank" rel="noreferrer">Read LinkedIn’s policy ↗</a></p>
 <p>The latest 30 completed reviews, including contact fields, notes and scores, plus decisions, workbooks and the selected role are saved to your Hire4U account. Company research and role definitions are shared across the workspace. Optional industry lookup sends selected employer names to Wikipedia and checks public identifiers on Wikidata. Confirm the person’s project work before assigning a domain. Coverage measures available evidence. You decide the fit.</p>
 <details><summary>Can’t see your roles?</summary><p>Refresh the signed-in Hire4U tab and click Refresh roles. A company needs saved evidence and a finalized role. For a revised role, check the version and lock the selection again.</p></details>
 </article></div>
}
