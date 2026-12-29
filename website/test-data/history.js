const tw='https://www.thoughtworks.com/'
const consulting={'Earlier sector':'Technology consulting','Earlier sector source':'https://www.accenture.com/us-en/services/technology-index'}
export function thoughtworks(){
const people=[
['Mike Sutcliff','Chief Executive Officer and Director','Mobeus','CEO','Accenture','CEO, Accenture Digital','en-gb/profiles/leaders/mike-sutcliff'],
['John Elliott','Global Managing Director, Technology Advisory','McKinsey & Company','Partner','Accenture','Managing Director','profiles/leaders/john-elliott'],
['Nina Kurth','Regional Managing Director, Americas','Amazon Web Services','Advisory and enterprise strategy · six years','IBM','Business and technology consulting · 13 years','en-in/about-us/news/2026/thoughtworks-names-nina-kurth']
]
return [{Source:tw+'en-in/about-us',Sector:'Technology consulting',Checked:'2026-12-24',Origin:'Company overview'},...people.map(([Name,role,previous,last,earlier,before,path])=>({
Name,'Current employer':'Thoughtworks','Current role':role,'Previous organisation':previous,'Previous role & dates':last,'Earlier organisation':earlier,'Earlier role & dates':before,...(earlier==='Accenture'?consulting:{}),
Source:tw+path,MoreSources:tw+'about-us/leaders',Checked:'2026-12-24',Origin:'Company biography or appointment notice'
}))]
}
