import {useState,useRef} from 'react'
import {KeyRound,ShieldCheck} from 'lucide-react'
export const modes={none:'No key',gemini:'Gemini',openai:'OpenAI',tavily:'Tavily'}
export default function SearchSettings({active,apply}){
const [mode,set]=useState(active),input=useRef(null)
return <form className="searchPrefs" onSubmit={e=>{e.preventDefault();apply(mode,input.current?.value.trim()||'')}}>
<p>Choose a company research provider. Gemini and OpenAI can also generate skill guides when you request one. Built-in lessons and public reference searches need no key.</p>
<label>Search provider<select value={mode} onChange={e=>set(e.target.value)}>
<option value="none">Built-in search · No key</option>
<option value="gemini">Gemini · Google Search</option>
<option value="openai">OpenAI Web Search</option>
<option value="tavily">Tavily Search</option>
</select></label>
{mode==='none'?<p>Checks company websites, careers pages, public records and news. Coverage depends on access to each source.</p>:<>
<p>{mode==='gemini'?'Gemini uses Google Search to find sources for research drafts. API and search charges may apply.':mode==='openai'?'OpenAI API usage is billed separately from ChatGPT. Each run can use up to six web search calls.':'Each run sends three basic searches to Tavily and uses your account credits.'} <a href={mode==='gemini'?'https://aistudio.google.com/apikey':mode==='openai'?'https://platform.openai.com/api-keys':'https://app.tavily.com/'} target="_blank" rel="noreferrer">{mode==='gemini'?'Get a key in Google AI Studio':'Manage keys'} ↗</a></p>
<label>{modes[mode]} API key<input key={mode} ref={input} type="password" autoComplete="off" spellCheck={false} required minLength={12} maxLength={1024} pattern="[!-~]{12,1024}" placeholder={active===mode?'Enter a replacement key':'Paste your API key'}/></label>
<div className="privacyNote"><ShieldCheck/><div>Your key stays in this tab until you refresh or remove it. Company searches share the company, website and hiring cities with {modes[mode]}. Skill guide requests share the skill name, selected reference title and teaching instructions. Your JD is excluded.</div></div>
</>}
<div className="row">{active!=='none'&&mode!=='none'&&<button type="button" onClick={()=>apply('none','')}>Remove key</button>}
<button className="primary" type="submit">{mode==='none'?active==='none'?'Continue without a key':'Remove key and use built-in search':<><KeyRound/>Enable for research</>}</button></div>
</form>
}
