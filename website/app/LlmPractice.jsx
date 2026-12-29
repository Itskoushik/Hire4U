import {useState} from 'react'
import {Copy} from 'lucide-react'

const notice='On Saturday, the museum opens at 10 am. The café opens at 11 am. Both close at 5 pm.'
const cases=[
 ['Find a fact','When does the café open on Saturday?','11 am.','The answer must use the café time. The museum opens an hour earlier.'],
 ['Spot a missing fact','How much does a ticket cost?','Not stated.','The notice contains no prices. Even a realistic price would be an invented fact.'],
 ['Handle ambiguity','When does it open?','Do you mean the museum or the café?','Either place could be meant. A useful assistant asks which one before giving a time.']
]
export default function LlmPractice(){
 const [i,set]=useState(0),[msg,tell]=useState('')
 const [,question,answer,reason]=cases[i]
 const prompt='Answer in one sentence using only the notice. If a detail is missing, say “Not stated.” If the question is ambiguous, ask for clarification.\n\nNotice: '+notice+'\n\nQuestion: '+question
 return <>
 <h3>How to use an LLM</h3>
 <p>Start with a small task in a chat app. Give it the source text, describe the result you want and explain what to do if the answer is missing. Compare its reply with the source, then change one instruction and try again.</p>
 <h3>Which tools do what?</h3>
 <dl className="llmTools">
 <dt>Try a prompt</dt><dd>Use a chat app such as ChatGPT or Gemini to try several versions of an instruction. You can explore the same idea in plain language before writing any code.</dd>
 <dt>Explore models</dt><dd>Hugging Face hosts model cards that explain what a model is designed for and where it has limitations. The <a href="https://huggingface.co/docs/transformers/en/index" target="_blank" rel="noreferrer">Transformers library</a> helps developers load models and run them in code.</dd>
 <dt>Build a small demo</dt><dd>Python can connect an input box to a model. A tool such as <a href="https://gradio.app/guides/quickstart" target="_blank" rel="noreferrer">Gradio</a> can turn that code into a simple web interface so other people can try it.</dd>
 <dt>Check the results</dt><dd>A spreadsheet is enough for a first evaluation. Record each question, expected answer, actual answer and whether it passed. This makes it easy to compare two prompts fairly.</dd>
 </dl>
 <div className="qbExample llmDemo">
 <b>Try a prototype · Museum help desk</b>
 <p>A prototype is a small working example. Pick a test, copy the prompt into a chat app and compare its reply with the answer below. This exercise uses a fictional notice and runs no model in Hire4U.</p>
 <div className="qbLevels">{cases.map(([label],n)=><button key={label} aria-pressed={i===n} onClick={()=>{set(n);tell('')}}>{label}</button>)}</div>
 <p className="llmPrompt">{prompt}</p>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(prompt);tell('Copied')}catch{tell('Select the prompt above and copy it manually.')}}}><Copy/> Copy prompt</button> <span role="status">{msg}</span>
 <details key={i}><summary>Check the expected answer</summary><p><strong>{answer}</strong> {reason}</p></details>
 </div>
 <h3>Explore the field</h3>
 <p>Start with the basics below. For a deeper look at training and transformers, see <a href="https://developers.google.com/machine-learning/crash-course/llm" target="_blank" rel="noreferrer">Google’s introduction to large language models</a>.</p>
 </>
}
