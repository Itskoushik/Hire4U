// Dated primary-source observations. Only use these for the matching domain.
// A newer successful board check takes precedence over historical openings.
const root='https://www.equalexperts.com/'
const team=root+'about-us/our-team/'
const trust=root+'about-us/equal-experts-trust/'
const gov='https://find-and-update.company-information.service.gov.uk/company/06191086'
export const careers=root+'current-opportunities/'
export const board='https://job-boards.greenhouse.io/equalexperts'
export const checked='2026-12-23'
export function isExperts(name,domain){
return domain==='equalexperts.com'&&/^(equalexperts|euqalexperts)(uk|india)?(limited|ltd)?$/.test(name.toLowerCase().replace(/[^a-z]/g,''))
}
const history={'Previous organisation':'Thoughtworks','Previous sector':'Technology consulting','Previous sector source':'https://www.thoughtworks.com/en-in/about-us'}
let sources=[
...[
['Pratibha Tiwari','Senior Software Consultant','Aug 2022','Application Developer · Apr 2019 – Aug 2022','Bitwise','Programmer · Jun 2017 – Feb 2019','pratibha-tiwari','160009468'],
['Kevin Thomas Issac','Senior Consultant','Oct 2024','Senior Consultant · Jan 2021 – Oct 2024. Another role is listed through Nov 2024.','6D Technologies','Technical Lead · Jul 2012 – Jan 2021','kevin-thomas-issac','143806629'],
['Sagar Yadav','Senior Consultant','Mar 2026','Senior Consultant · Oct 2023 – Mar 2026','IBM','Senior System Analyst · Jul 2021 – Oct 2023','sagar-yadav','177406859']
].map(([Name,role,Since,prior,org,earlier,slug,id])=>['https://www.signalhire.com/profiles/'+slug+'%27s-email/'+id,{Name,'Current role':role,Since,...history,'Previous role & dates':prior,'Earlier organisation':org,'Earlier role & dates':earlier,Origin:'Public directory · verify employment'}]),
[gov+'/filing-history/MzQ5NTIwMDEwNWFkaXF6a2N4/document#page=39',{Subsidiaries:'Equal Experts India Private Limited is listed in the UK group’s FY2025 accounts.'}],
['https://www.linkedin.com/company/equal-experts/',{Headquarters:'London, England, United Kingdom'}],
[root+'about-us/',{Founded:'2007', 'Formation context':'Started in London to give senior engineers more responsibility and reduce management layers in consulting engagements.'}],
[gov,{Type:'Equal Experts UK Limited is a private limited company, incorporated 29 March 2007 (06191086).',Presence:'UK registered office: 17 Britton Street, London EC1M 5NZ.'}],
[trust,{Founders:'Thomas de Cad’oro Granier founded the business in 2007. Ryan Sikorsky joined as co-founder in 2010.',Milestones:'The company reports full collective ownership through an employee trust from May 2024.'}],
[gov+'/persons-with-significant-control',{Parent:'UK control disclosure: Equal Experts Network (EOT) Ltd was notified as a person with significant control on 6 October 2025.'}],
[root+'contact-us/india/',{Presence:'India operations began in Pune in 2010. The Bengaluru office followed in 2016.'}],
[team,{'Team size':'More than 4,100 technology practitioners in the network worldwide. This includes network members and is not a payroll headcount.',Presence:'Regional teams include Australia, Germany, India, the Netherlands, South Africa, the UK and North America.'}],
[root+'our-services/',{'Business model':'Service-based',Sector:'Technology consulting and custom software engineering','Focus areas':'Data and AI, product design, software development, cloud platforms and technology strategy.'}],
[root+'our-services/',{'Products & services':'Consulting and delivery teams design digital products, build software, modernise platforms and implement data and AI systems.','Problems solved':'Helps organisations replace legacy systems and turn data into usable business applications.'}],
[root+'our-services/software-engineering/securedelivery/',{'Focus areas':'Cybersecurity capability within software delivery, including application security and compliance controls.'}],
[gov+'/filing-history/MzQ5NTIwMDEwNWFkaXF6a2N4/document#page=18',{'Revenue & period':'£209,994,464 consolidated turnover, Equal Experts UK Limited group, year ended 31 March 2025.','Profit & period':'£17,200,989 consolidated profit after tax for the same financial year.'}],
[team,{Name:'Thomas de Cad’oro Granier','Current role':'CEO and founder',...history,'Previous role & dates':'Project Manager · dates unconfirmed',MoreSources:'https://theorg.com/org/equal-experts/person/thomas-de-cadoro-granier\\nhttps://feeds.gofreerange.com/week-324'}],
[team,{Name:'Ryan Sikorsky','Current role':'Co-founder'}],
[team,{Name:'Andy Canning','Current role':'Chief Technology Officer and Managing Director, APAC'}],
[team,{Name:'Sam McGregor','Current role':'Chief Operating Officer'}],
[team,{Name:'Brian Blignaut','Current role':'Chief Expertise Officer'}],
[team,{Name:'Jon Dickinson','Current role':'Chief Commercial Officer'}],
[team,{Name:'Vishwas Bhagath','Current role':'Business Unit Lead, India'}],
[team,{Name:'Ashish Jagtap','Current role':'Head of Customers, India'}],
[team,{Name:'Shrawani M','Current role':'Head of People, India'}],
[root+'who-we-work-with/',{Customers:'Visa, Sky, Springer Nature, John Lewis & Partners, O2, Travelopia, eBay','Public-sector clients':'UK Home Office','Client industries':'Retail, media, government, financial services, technology, travel, transport and manufacturing.'}],
[root+'case-study/how-informa-unlocked-the-full-potential-of-its-valuable-data/',{Customers:'Informa','Problems solved':'Automated data ingestion for Informa’s business intelligence operation.'}],
['https://www.g2.com/products/equal-experts-uk-ltd/competitors/alternatives',{Competitors:'Accenture, Deloitte Consulting',Origin:'Consulting alternatives listed by G2'}],
[root+'about-us/our-partnerships/',{'Official technology':'AWS, Microsoft Azure, Google Cloud, Databricks and Snowflake. Identified as delivery or partnership technologies, not universal requirements.'}]
]
const jobData=[
['8538926002',{Title:'Lead Gen-AI Engineer',Department:'Data',Location:'Bengaluru',Seniority:'Lead','Mandatory skills':'Prompt design and evaluation, model testing, production monitoring, retrieval-augmented generation, vector databases, ETL, CI/CD, test-driven development, load testing',Responsibilities:'Prototype LLM applications, build retrieval pipelines, test outputs and monitor deployed models.'},'LLMs, RAG, vector databases, CI/CD and ETL'],
['8924909002',{Title:'Senior DevOps Engineer',Department:'Operability',Location:'Bengaluru, Chennai, Pune, Gurugram',Seniority:'Senior','Mandatory skills':'Pair programming, programming and automated testing, build and release automation, Linux or Windows, cloud infrastructure, telemetry, networking, production support',Responsibilities:'Keep deployments maintainable, mentor client engineers and help teams support production services.'},'Examples in the JD include Jenkins, GitLab, GitHub Actions, Terraform, Grafana and Prometheus. These are alternatives and illustrations.']
]
export function expertResearch({boardChecked=false}={}){
let list=sources.map(([Source,f])=>({Origin:'Dated research',Checked:checked,Source,...(f.Name?{'Current employer':'Equal Experts'}:{}),...f}))
if(!boardChecked)for(let [id,job,tech] of jobData){
let Source=board+'/jobs/'+id,origin={Source,Checked:checked,Origin:'Dated job-board check'}
list.push({...origin,...job,'JD link':Source,Status:'Needs review'},{...origin,'JD technology':tech})
}
return list
}
