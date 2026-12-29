export const followUps=[
 ['First','Generate the complete topic hierarchy and coverage checklist. Do not start detailed explanations yet.'],
 ['Next','Start explaining each topic systematically, beginning with fundamentals. Do not skip any subtopics.'],
 ['Continue','Continue from the exact last completed topic. Maintain the same technical depth and update the completed and pending topic checklist.']
]
const setup='This is the master prompt for a staged lesson. For this message only, acknowledge the plan and wait for my first instruction. Do not generate the outline or explanations yet. Treat the following as the scope of the full lesson across later messages.'
const tracking='When asked for the hierarchy, assign stable numbers to every topic and subtopic and mark each pending. During explanations, finish one subtopic before moving on. End each batch with the completed and pending checklist, the last completed number and the next pending number. On continuation, start with the next pending subtopic without repeating completed material. When all items are complete, say so and stop.'
// Research prompts intentionally accept skill information only.
export function skillPrompts({name,lesson},source){
 const basics=lesson?.[3].map(([t])=>t)||source?.topics?.map(t=>t.title)||[]
 const advanced=lesson?.slice(4).flat().map(([t])=>t)||[]
 const context='Teach me about '+name+' as a standalone subject. Assume I am a beginner. Explain each concept in 2–4 lines with a concrete example. Expand acronyms, define jargon and ask a clarifying question if the term has several meanings.'
 const references='Use reliable sources, preferably official documentation or recognised professional organisations. Link sources you checked. If browsing is unavailable, say so. Distinguish sample results from real observations.'
 const topics=list=>list.length?' Include these topics where relevant: '+list.join(', ')+'.':' Choose topics specific to this subject.'
 const exercise='Design a small working prototype or practice exercise. Give the tools needed, steps, sample input, expected result, one ambiguous case, one failure case and how to check the outcome.'
 const questions='Create 10 easy, 10 medium and 10 hard interview questions about this subject. Include a plain-language sample answer, a common misconception and one follow-up per question. Avoid duplicate questions.'
 return [
 ['Complete guide','Explain the meaning, purpose and applications of the subject. Teach the basics in order, then important techniques, tools and advanced topics. Explain when to use each tool, its limitations and alternatives. Include observable behaviours for interpersonal skills. '+exercise+' '+questions+topics([...basics,...advanced]),'beginners guide tools examples'],
 ['Overview','Explain what this is, why people use it, how it works and what its limitations are. Use an analogy and two everyday examples.','meaning uses examples'],
 ['Basics','Teach the fundamentals in learning order. Include a glossary and a brief knowledge check with answers.'+topics(basics),'fundamentals examples'],
 ['Advanced topics','Describe prerequisites, techniques, common mistakes, trade-offs and alternatives. Show a worked example for each concept.'+topics(advanced),'advanced techniques tradeoffs'],
 ['Tools & prototype','Compare accessible tools and explain which one to start with and why. '+exercise,'tools prototype tutorial'],
 ['30 interview questions',questions+topics([...basics,...advanced]),'interview questions examples']
 ].map(([label,task,query],i)=>({label,prompt:[i===0&&setup,context,task,references,source&&'Reference for review: '+source.title+' '+source.url,i===0&&tracking].filter(Boolean).join('\n\n'),query:'"'+name+'" '+query}))
}
export function universalPrompt(){return skillPrompts({name:'[SKILL]'})[0].prompt}
