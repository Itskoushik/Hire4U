import {skillList} from './model.js'
import {lessonFor} from './lessons.js'

export function reviewed(r){
 const seen=new Set(),items=[]
 for(const kind of ['Mandatory','Preferred']){
  for(const name of skillList(r[kind+' skills'])){
   const key=name.toLowerCase()
   if(!seen.has(key))items.push({name,kind,lesson:lessonFor(name)})
   seen.add(key)
  }
 }
 return items
}
export function titleGuide(title){
 const roles=[
 [/gen[ -]?ai|generative ai|llm/i,'Builds tools that generate content. Ask how the person checks an answer against trusted information and handles mistakes.'],
 [/machine learning|\bml\b|data scientist|\bai\b/i,'Uses data to build and evaluate models. Ask what the model predicts, how it was tested and who uses the result.'],
 [/data engineer/i,'Builds reliable paths for information to move from source systems into reports or applications. Ask how missing records are detected.'],
 [/analyst|business intelligence/i,'Turns information into decisions. Ask for a business question, the evidence used and the decision that followed.'],
 [/front.?end|ui developer/i,'Builds the screens and controls people use. Ask how the person checks usability on different devices.'],
 [/back.?end/i,'Builds the services behind a screen. Ask how a request is checked, stored and answered.'],
 [/full.?stack/i,'Works across the user interface and the services behind it. Ask them to trace a feature from a click to the saved record.'],
 [/embedded|firmware/i,'Writes software that controls a physical device. Ask how the person tested the device within its timing and memory limits.'],
 [/devops|cloud|platform engineer|\bsre\b/i,'Helps teams release and operate software reliably. Ask about a failed release and how service was restored.'],
 [/test|quality assurance|\bqa\b/i,'Checks that a product works as expected. Ask for a defect they found and the check that prevented it from returning.'],
 [/developer|software|programmer/i,'Builds and maintains software. Ask for one feature the person designed, tested and supported after release.'],
 [/recruit|talent acquisition/i,'Helps teams define hiring needs, find suitable candidates and coordinate interviews. Ask how requirements were agreed and checked.'],
 [/product manager/i,'Decides which customer problems to address and how to measure success. Ask about a feature they chose to postpone.'],
 [/project manager/i,'Coordinates delivery across people, deadlines and dependencies. Ask how they handled a delay.'],
 [/designer/i,'Turns user needs into designs. Ask how user feedback changed a specific design.'],
 [/sales|business development/i,'Finds and develops customer opportunities. Ask how a customer need led to a proposal and a measurable outcome.'],
 [/engineer/i,'Designs, builds or improves systems. Ask what they built, which constraints mattered and how they tested the outcome.']
 ]
 const role=roles.find(([pattern])=>pattern.test(title))?.[1]
 const scope=/\blead\b/i.test(title)?'Lead usually signals responsibility for guiding decisions or coordinating work. Check whether this includes managing people.':/\bsenior\b|\bsr\b/i.test(title)?'Senior usually signals independent decisions and more complex work. Ask for an example of both.':/\bjunior\b|\bintern\b/i.test(title)?'For an early-career title, ask what they completed with guidance and what they can now do independently.':''
 return [role||'Start with the duties below. Ask the hiring manager what this person should deliver in the first month, who uses it and how success is checked.',scope].filter(Boolean).join(' ')
}
export function relevant(r,name){
 const text=[r.Responsibilities,r['Full JD']].filter(Boolean).join('\n')
 const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const pattern=new RegExp('(?:^|[^a-z0-9])'+escaped+'(?![a-z0-9])','i')
 return text.split(/\n|(?<=[.!?])\s+/).map(s=>s.trim()).find(s=>pattern.test(s))?.slice(0,400)
}
export const levels=['Easy','Medium','Hard']
export function questions(r,name,lesson,source){
 const task=(r.Responsibilities||'').trim().split(/\n/)[0].slice(0,140)
 const context=task?'“'+task+'”':r.Title
 const [what,why,example,basics,core,advanced]=lesson||[]
 const term=([topic,text])=>['What does '+topic+' mean in '+name+'? Give a simple example.',text]
 const easy=[
 ['How would you explain '+name+' to a new recruiter?',what||'Listen for a plain definition, the kind of work involved and an example with no unexplained jargon.'],
 ['Why might a '+r.Title+' use '+name+'?',why||'Ask them to connect a job duty to the benefit and name who receives the result.'],
 ['Walk me through a simple use of '+name+' from start to finish.',example||'Identify what they started with, the steps they took and what changed.'],
 ['What would a beginner need before starting with '+name+'?', 'Look for a short checklist of prerequisites, access or materials and a way to confirm readiness.'],
 ['How do you recognise a correct result from '+name+'?', 'Ask for an expected result and a concrete way to compare it with the actual result.'],
 ['Which words would I hear most often in a team using '+name+'?', 'They should define two relevant terms and show how they relate in a real task.'],
 ['What is one common beginner mistake with '+name+'?', 'Look for a specific mistake, its visible effect and a simple correction.'],
 ['What would you practise first when learning '+name+'?', 'A useful exercise has a small goal and a clear way to check progress.'],
 ['What is a task you would avoid using '+name+' for?', 'Listen for a limitation and a simpler alternative.'],
 ['What could you show me to demonstrate your own work with '+name+'?', 'Ask for a non-confidential example and which part the person completed.']
 ]
 const medium=[
 ['Where could '+name+' help with '+context+'? Explain any limits.', 'A credible answer connects a specific action to an outcome or explains why the skill is unrelated.'],
 ['How would you investigate an unexpected result from '+name+'?', 'Reproduce the issue, narrow down the first incorrect step and verify the fix.'],
 ['Compare '+name+' with an alternative you considered on a project.', 'Listen for two realistic options, one constraint and the reason for the choice.'],
 ['How would you use '+name+' when the information given to you is incomplete?', 'Separate assumptions from known facts, clarify missing inputs and handle exceptions explicitly.'],
 ['What did you personally change to improve a process using '+name+'?', 'Ask for the original issue, their specific change and comparable results before and after.'],
 ['How would you check that a change to '+name+' has not broken existing work?', 'Repeat known examples and edge cases, compare outcomes and investigate differences.'],
 ['How would you hand over your '+name+' work to a colleague?', 'Look for a worked example, instructions, limitations and a trial run by the colleague.'],
 ['How would you combine '+name+' with another part of the workflow?', 'Define the handoff, expected inputs and outputs, and who handles a failure.'],
 ['Describe a time feedback changed how you used '+name+'.', 'Expect a specific concern, a revision and evidence that it helped.'],
 ['How would you estimate a new assignment involving '+name+'?', 'Look for milestones, dependencies, assumptions and a small trial to reduce uncertainty.']
 ]
 const hard=[
 ['Your '+name+' workload increases tenfold. What would you change first?', 'Measure where time is spent, try one change under realistic demand and recheck quality.'],
 ['How would you recover from a major '+name+' failure while work is still arriving?', 'Contain the impact, preserve unfinished work, restore a known good process and reconcile missed results.'],
 ['Two teams disagree about the best way to use '+name+'. How would you decide?', 'Agree on measurable criteria, compare both approaches on representative cases and record trade-offs.'],
 ['How would you prove that '+name+' caused an improvement when other things changed too?', 'Compare equivalent groups or time periods, account for outside changes and explain remaining uncertainty.'],
 ['What subtle '+name+' problem could go unnoticed for months?', 'Describe a plausible hidden failure and a check that would detect it early.'],
 ['How would you replace an established '+name+' workflow without interrupting delivery?', 'Plan a limited trial, compare results, define when to switch and retain a way back.'],
 ['How would you reduce the cost of '+name+' work without sacrificing quality?', 'Establish cost and quality measures, target waste and set a threshold for reversing the change.'],
 ['How would you design a fair practical assessment of '+name+' for this role?', 'Choose a realistic task, common instructions, consistent scoring and examples of acceptable alternatives.'],
 ['What safeguards would you put around sensitive information when using '+name+'?', 'Look for minimum necessary information, restricted access, careful retention and a clear escalation path.'],
 ['When would you recommend that the team stop using '+name+'?', 'Ask for measurable warning signs, replacement options and the cost of switching.']
 ]
 if(lesson){
  easy.splice(3,Math.min(7,basics.length),...basics.slice(0,7).map(term))
  medium.splice(1,Math.min(7,core.length),...core.slice(0,7).map(([t,a])=>['How would you use '+t+' in a practical '+name+' assignment? What would you check?',a+' Ask for a worked example and the expected result.']))
  hard.splice(1,Math.min(7,advanced.length),...advanced.slice(0,7).map(([t,a])=>['When would you choose '+t+' in '+name+', and when could it make the work more difficult?',a+' Listen for a constraint, an alternative and how the choice was tested.']))
  medium[8]=['How do '+basics[0][0]+' and '+basics[1][0]+' work together in '+name+'?',basics[0][1]+' '+basics[1][1]]
  hard[8]=['How would you coach someone who misunderstands '+advanced[0][0]+' in '+name+'?',advanced[0][1]+' Ask for a small demonstration that reveals the misunderstanding.']
 }
 if(lesson===lessonFor('python')){
  easy.splice(3,7,
   ['How would you store a city name, a headcount and a yes/no decision in Python?', 'Use a string for the city, an integer for headcount and a Boolean for the decision. A variable gives each value a name.'],
   ['Why does adding "5" and "2" give "52" instead of 7?', 'Both values are text. The plus operator joins them. Convert each to an integer before adding to calculate 7.'],
   ['How would you store several names and look up a person by ID?', 'A list keeps names in order. A dictionary can associate each unique ID with the correct person, even if names repeat.'],
   ['How do = and == differ in Python?', 'A single equals sign assigns a value. Two equals signs ask whether the values are equal and return True or False.'],
   ['How would you flag a missing email using if and else?', 'Check whether the email is missing or blank. If it is, flag the row for review. Otherwise continue. Ask what happens with spaces alone.'],
   ['When would you choose a for loop over a while loop?',basics[5][1]],
   ['Why make a function to clean names instead of repeating the same steps?',basics[6][1]+' Changing the rule in one place makes every report consistent.'])
  medium[1]=['What do encapsulation and inheritance look like in a form-processing application?', 'A form exposes a validate method that keeps validation rules together. A job application form can inherit general checks and add its own.']
  medium[2]=['One line of a file has an invalid number. How can the remaining lines still be processed?', 'Catch the expected conversion error on that row, record the row number for review and continue. Unexpected failures should remain visible.']
  medium[3]=['A name contains a comma. Why use the csv module instead of splitting every row at commas?', 'A CSV reader can follow quotation rules so a comma inside a quoted name stays part of the name. Test with a quoted name and an empty field.']
  medium[4]=['How would you test a function that removes extra spaces in names?',core[3][1]+' Check that valid punctuation and spaces inside names are preserved.']
  medium[7]=['How would you remove duplicates without changing the order of a list of IDs?', 'Track the IDs seen so far in a set. Add an ID to the output list only on its first appearance. Test repeated IDs at the start and end.']
  medium[8]=['Why can changing one Python list unexpectedly change another variable?', 'Two names can refer to the same list. Changing that list affects both. A shallow copy creates a new outer list but can still share nested objects.']
  medium[9]=['How would you summarise the number of applicants per city?', 'Read each row, normalise city names and update a count in a dictionary. Treat missing values separately and compare the total with the number of input rows.']
  hard[0]=['How would you investigate memory growth in a Python service that runs all day?', 'Measure memory across repeated requests. Compare allocation snapshots, inspect retained objects and growing caches, then repeat the workload to check the fix.']
  hard[3]=['When is a comprehension easier to maintain than a chain of map, filter and lambda?',advanced[2][1]+' A short expression can show both steps together. Complex rules are often clearer as named functions.']
  hard[4]=['How would you process a large file line by line and safely close it after a failure?', 'Open the file with a with block, iterate over rows, avoid retaining all results and record progress. Check memory use and simulate a read failure.']
  hard[5]=['How could a timing decorator accidentally change the behaviour of the function it wraps?', 'A wrapper can lose arguments, fail to return the result or swallow errors. Forward arguments, preserve the return value and use a finally block for timing.']
  hard[6]=['Why might a Python service using async still freeze during a long calculation?', 'A long calculation can block the event loop. Async helps while waiting for other systems. Move heavy computation to a separate process when appropriate and measure responsiveness.']
  hard[7]=['What can go wrong when a Python function uses an empty list as a default argument?', 'The default list is created once. Changes can persist between calls. Use None as the default and create a fresh list inside when needed.']
  hard[9]=['How would you let one report export to several file formats without a growing list of if statements?', 'Give each format an object with the same export method. The caller uses the common action and each object handles its own format. This demonstrates polymorphism.']
  medium[5]=['How do parameters differ from arguments? Can you pass an argument by name?',basics[7][1]+' For example, greet(name="Mira") supplies a named argument.']
  medium[6]=['How would you represent job applications using a class and objects?',basics[8][1]+' Each application should keep its own values.']
  hard[1]=['Why might reading the same map() result twice produce nothing the second time?',advanced[0][1]+' Once consumed, the iterator is exhausted. Recreate it or save a list if memory permits.']
  hard[2]=['A report must keep only positive numbers, then double them. How do filter() and map() work together?', 'Use filter to keep values above zero, then map to double each one. The input [0, 2, 5] gives [4, 10]. A comprehension can do both.']
  hard[8]=['Why can a generator appear to lose data after a first pass through a file?',advanced[3][1]+' An exhausted generator has no remaining values. Reopen the source or save the results if a second pass is needed.']
 }
 if(!lesson&&source){
  easy[0]=['What does '+name+' mean here? Explain it to a recruiter.',source.body]
  const topics=source.topics
  const label=source.title
  medium[1]=['Give a practical example of '+label+' for a '+r.Title+'. How would you check the result?',source.body+' Ask for the input, action and expected result.']
  hard[1]=['When would '+label+' be a poor choice for this role?',source.body+' Ask for a concrete limitation and an alternative that addresses it.']
  topics.slice(0,7).forEach(({title,body},i)=>{
   easy[i+3]=['How does “'+title+'” relate to '+name+'?',body]
   medium[i+2]=['Walk me through a '+name+' task involving “'+title+'”. What did you personally deliver?',body+' Ask how the result was checked.']
   hard[i+2]=['What could go wrong with “'+title+'” in '+name+'? How would you detect and correct it?',body+' Listen for a specific failure, evidence and a way to verify recovery.']
  })
 }
 return [easy,medium,hard]
}
