export const workModes=['Hybrid','Onsite','Remote','Freelance','Hybrid or Remote']
export function matchMode(value=''){
 const modes=new Set()
 const cleaned=value.toLowerCase()
 .replace(/\b(?:not|no|isn't|cannot be|non)[ -]+(?:fully )?(?:hybrid|on[ -]?site|remote|freelance|wfh|wfo)\b/g,'')
 .replace(/\b(?:hybrid (?:cloud|vehicle|system|architecture|app)|remote (?:sensing|control|access|support|team|desktop|monitoring|device)|on[ -]?site (?:interview|visit|training))\w*\b/g,'')
 for(const [label,pattern] of [
 ['Hybrid',/\bhybrid\b/],
 ['Onsite',/\b(?:on[- ]?site|wfo|work from (?:the )?office|in[- ]office|office[- ]based)\b/],
 ['Remote',/\b(?:remote(?:ly)?|wfh|work from home|telecommut(?:ing|e))\b/],
 ['Freelance',/\bfreelanc(?:e|ing|er)\b/]
 ])if(pattern.test(cleaned))modes.add(label)
 if(modes.size===2&&modes.has('Hybrid')&&modes.has('Remote'))return 'Hybrid or Remote'
 return modes.size===1?[...modes][0]:''
}
