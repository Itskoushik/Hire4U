import assert from 'node:assert/strict'
import {targetList} from './app/targets.js'
import {companyType,manualTarget} from './app/manual-targets.js'
import {extract} from './app/model.js'
import {readJD,roleName} from './app/jdImport.js'
const c={name:'Source Corp',facts:[],roles:[]}
const a={Name:'Lee','Previous organisation':'Example Ltd','Earlier organisation':'Example'}
const b={Name:'Sam','Previous organisation':'Other','Earlier organisation':' EXAMPLE '}
assert.equal(targetList(c,[],[a,a]).length,0)
const list=targetList(c,[],[a,b,a])
assert.deepEqual(list[0].names,['Lee','Sam'])
assert.throws(()=>manualTarget(c,list,'example',''))
c.manualTargets=[manualTarget(c,[],'Example','')]
assert.equal(targetList(c,[],[a,b]).length,1)
assert.equal(targetList(c,[],[]).length,1)
assert.equal(companyType(c,[{'Business model':'Products and services'}]),'Hybrid')
const text=await readJD(new File(['Job title: ML Engineer\nPython, Java, LLM\nAdditional skills: AWS, Kafka'],'jd.txt'))
assert.equal(roleName(text),'ML Engineer')
assert.equal(extract(text)['Mandatory skills'],'Python, Java, LLMs')
assert.equal(extract(text)['Preferred skills'],'AWS, Kafka')
console.log('Target, business type and JD tests passed.')
const senior=extract('Job locations: Bangalore or Pune\nWork mode: Hybrid, remote first\nExperience: 10+ years\nStrong knowledge in coding or programming','Senior Backend Engineer')
assert.equal(senior.Location,'Bengaluru, Pune')
assert.equal(senior['Work mode'],'Hybrid or Remote')
assert.equal(senior.Experience,'10+ years')
assert.equal(senior['Mandatory skills'],'Programming')

import {choices} from './app/roleCities.js'
assert.equal(choices(['Pune'],[],'')[0],'Pune')
assert.deepEqual(choices([],['Gurugram'],'Gurgaon'),[])
assert.deepEqual(choices([],[],'Bangalore'),['Bengaluru'])
const sampleTable=extract(`## **Backend Engineer – Equal Experts**
| **Work mode** | Hybrid (Remote-first with occasional onsite meetings) |
| **Location** | Not specified in the document |
| **Experience (years)** | 10+ years (preferred experience profile) |
| **Qualifications** | Not specified in the document |
| **Mandatory skills** | Strong proficiency in at least one programming language; modern cloud infrastructure; scalable and maintainable system design. |
| **Responsibilities** | Build, maintain and operate enterprise applications; design scalable and maintainable software solutions. |`)
assert.equal(sampleTable.Location,'')
assert.equal(sampleTable.Qualifications,'Not mentioned')
assert.equal(sampleTable['Work mode'],'Hybrid')
assert.deepEqual(sampleTable['Mandatory skills'].split('\n'),['Programming','Cloud','System Design','Enterprise Applications'])
assert.equal(sampleTable.Responsibilities.split('\n').length,2)
const broadRole=extract('Responsibilities:\nWrite clean, readable and maintainable code; contribute to CI/CD and production delivery; communicate with technical and non-technical stakeholders')
for(const name of ['Code Quality','CI/CD','Production Deployment','Communication'])assert.ok(broadRole['Mandatory skills'].includes(name),name)
