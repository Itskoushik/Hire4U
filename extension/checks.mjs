import assert from 'node:assert/strict'
import {assess} from './match.js'
import {coverageScore,checksFor} from './score.js'
import {modeStatus,cityMatch} from './evidence.js'
const profile={about:'Python',education:['B.Tech in Computer Science 2020'],jobs:[{employer:'XYZ',description:'Built REST APIs using Python'}],skills:['Python']}
const role={'Mandatory skills':'Strong knowledge in coding or programming','Preferred skills':'AWS',Responsibilities:'Develop REST APIs',Qualifications:'Bachelor degree in Computer Science',Location:'Bangalore, Pune','Work mode':'Hybrid or Remote',Experience:'10+ years','Full JD':'Required domain: Networking'}
function assessIt(other={},p=profile,checks=[]){return assess({context:{'Business model':'Product-based'}},{...role,...other},{notes:'Python',profile:p,checks,background:[{type:'Product',name:'XYZ'}],years:'10',location:'Bengaluru',mode:'Remote',domain:'networking'})}
const a=assessIt()
assert.equal(a.criteria.Responsibilities[0].group,'matches')
assert.equal(a.criteria.Qualifications[0].group,'matches')
assert.equal(a.coverage.Mandatory[0].credit,1)
assert.equal(a.mode,'matches')
assert.equal(a.location,'matches')
assert.equal(coverageScore(a).total,100)
for(const Qualifications of ['','Not mentioned','NOT MENTIONED.','  Not Mentioned  ','N/A']){
 const b=assessIt({Qualifications})
 assert.equal(b.criteria.Qualifications[0].group,'matches')
 assert.equal(coverageScore(b).total,100)
 assert.equal(coverageScore(b).rows.find(x=>x.title==='Qualifications').earned,5)
 assert.equal(assessIt({Qualifications},{...profile,education:['Diploma in Design']}).criteria.Qualifications[0].group,'matches')
 assert.equal(assessIt({Qualifications},{...profile,education:[]}).criteria.Qualifications[0].group,'matches')
 assert.equal(assessIt({Qualifications},{...profile,education:['B.Tech · Present']}).criteria.Qualifications[0].group,'matches')
 assert(!b.gaps.some(x=>x.title.startsWith('Qualifications')))
}
for(const degree of ['BE','B.E.','BTech','B.Tech','Bachelor of Engineering']){
 assert.equal(assessIt({Qualifications:"Bachelor’s degree"},{...profile,education:[degree]}).criteria.Qualifications[0].group,'matches')
}
for(const degree of ['Diploma','Pursuing B.Tech in Computer Science','B.Tech in Mechanical Engineering','B.Tech in Computer Science 2099']){
 assert.equal(assessIt({},{...profile,education:[degree]}).criteria.Qualifications[0].group,/Computer Science/.test(degree)?'gaps':'flags')
}
for(const lang of ['C','C++','Java','Python']){
 assert.equal(assessIt({}, {...profile,about:'',jobs:[],skills:[lang]}).coverage.Mandatory[0].credit,.4)
}
assert.equal(assessIt({'Mandatory skills':'Java'}).coverage.Mandatory[0].group,'flags')
assert.equal(cityMatch('Bangalore or Pune','Pune, Maharashtra'),'matches')
assert.equal(cityMatch('Bangalore or Pune','Mumbai'),'flags')
assert.equal(modeStatus('Hybrid or Remote','Hybrid'),'matches')
assert.equal(modeStatus('Hybrid or Remote','Onsite'),'flags')
const fixture={criteria:{'Mandatory skills':[{group:'matches',credit:.7}],'Relevant experience':[{group:'matches'}],Responsibilities:[{group:'matches'}],Qualifications:[{group:'flags'}],'Company background':[{group:'matches'}],'Required domain':[{group:'gaps'}],'Preferred skills':[...Array(9).fill({group:'gaps'}),{group:'flags'}]}}
const result=coverageScore(fixture)
assert.deepEqual([result.confirmed,result.pending,result.score],[59,12,71])
console.log('PASS 59+12=71, open qualification credit, automatic matching, mode, cities, programming')

for(const [skills,description,expected] of [[[], '', 'flags'],[['Agile'],'','gaps'],[['Agile development'],'','matches'],[[],'Developed features in Agile sprints','matches']]){
 for(const key of ['Mandatory','Preferred']){
 const test=assessIt({[key+' skills']:'Agile development'},{skills,jobs:[{description}]})
 assert.equal(test.coverage[key][0].group,expected)
 }
}
const empty=assess({context:{}},role,{notes:'',profile:{skills:[],jobs:[]},totalMonths:18,years:'',domain:'',background:[]})
for(const key of ['Relevant experience','Preferred skills','Qualifications','Responsibilities','Required domain'])assert.equal(empty.criteria[key][0].group,'flags',key)
assert.equal(coverageScore(empty).pending,0)
import {resolveReview} from './score.js'
const trial=assessIt({'Mandatory skills':'Agile development'},{...profile,skills:['Agile']})
const pick=trial.gaps.find(i=>i.title==='Mandatory · Agile development')
assert(pick)
for(const [choice,n] of [['gaps',18],['matches',36],['flags',0],['gaps',18]]){
 resolveReview(trial,pick,choice)
 const row=trial.savedScore.rows[0]
 assert.equal(row.earned+row.pending,n)
}
import {excluded} from './exclusions.js'
for(const s of ['JPMorgan','J.P. Morgan','JP Morgan Chase','JPMorgan Chase & Co.','JPMC','Other / jpmc'])assert.ok(excluded(s,'Acme, JP Morgan'))
for(const s of ['Morgan Stanley','Morgan','JP','Other',''])assert.ok(!excluded(s,'JP Morgan'))
assert.ok(excluded('Tech Mahindra Ltd.','Other\nTech Mahindra'))
assert.ok(!excluded('JPMC',''))
assert.ok(excluded('JP Morgan Chase','JPMC'))
console.log('PASS 14 exclusion checks')
for(const [name,short] of [['North Star Aerospace Pvt Ltd','NSA'],['BlueRiver Systems','B.R.S.'],['Delta Labs','DL'],['Institute of Space Research','ISR'],['Cedar Hill','Cedar Hill Finance'],['Asterion','Asterion Digital'],['AB Systems','ABS']]){
 for(const [a,b] of [[name,short],[short,name]])assert.equal(excluded(a,b)?.possible,true,a)
}
for(const [a,b] of [['North Star Aviation','North Star Aerospace'],['Global','Global Systems'],['Morgan Stanley','JP Morgan'],['Star','Starfish'],['ABC','ABCDEF'],['','X'],['Pine','Pineapple Labs']])assert.ok(!excluded(a,b))
for(const [a,b] of [['Nova','Blue Sky = Nova'],['JPMC','JP Morgan'],['Cedar Labs Pvt. Ltd.','Cedar Labs'],['NSA / Nova','North Star Aerospace, Nova']])assert.ok(excluded(a,b)&&!excluded(a,b).possible)
console.log('PASS 25 generic checks')
