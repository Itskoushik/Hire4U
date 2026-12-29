const skills='Python|JavaScript|TypeScript|Java|React.js|React|Next.js|Node.js|Vue|Angular|Rust|Go|Golang|Ruby|C++|C#|.NET|SQL|MySQL|PostgreSQL|MongoDB|AWS|Azure|GCP|Kubernetes|Docker|Git|Linux|Excel|Power BI|Tableau|Figma|HTML|CSS|REST APIs|Salesforce|Spark|Kafka|Redis|Terraform|SAP|Jira|Agile|Scrum|Machine Learning|PyTorch|TensorFlow|Embedded C|MATLAB|RTOS|CI/CD|Swift|Kotlin|Spring Boot|Django|FastAPI|Communication|Leadership|Recruiting|Negotiation|VHDL|Verilog|FPGA|Simulink|CAN bus|AUTOSAR|FreeRTOS|SolidWorks|CATIA|ANSYS|LabVIEW|ROS|OpenCV|CUDA|PySpark|Pandas|NumPy|Snowflake|Databricks|Airflow|Spring|Express.js|Tailwind CSS|Jenkins|GitHub Actions|Ansible|GraphQL|Elasticsearch|RabbitMQ|Scala|Hadoop|Sales|Talent Acquisition|HRIS|ATS|Sourcing|Payroll|Financial Modeling|Accounting|Google Analytics|SEO|HubSpot|Microservices|REST|REST API|JUnit|Selenium|Playwright|Cypress|Postman|JPA|Hibernate|Maven|Gradle|Redux|Vue.js|NestJS|AngularJS|Svelte|PowerShell|Bash|Oracle|Oracle SQL|MS SQL Server|DynamoDB|Apache Kafka|Apache Spark|BigQuery|Redshift|dbt|ETL|Data Warehousing|Power Query|DAX|Looker|PMP|Confluence|Kanban|DevOps|Azure DevOps|EKS|S3|EC2|Lambda|Helm|OpenShift|Prometheus|Grafana|Splunk|Datadog|Generative AI|LLMs|RAG|NLP|LangChain|Deep Learning|Scikit-learn|Embedded Linux|DO-178C|DO-254|ARINC 429|MIL-STD-1553|UART|SPI|I2C|PCB|ARM Cortex|SystemVerilog|Signal Processing|VxWorks|Workday|Boolean Search|IT Recruitment|Technical Recruitment|Stakeholder Management|End-to-end Recruitment|Screening|Candidate Sourcing|Talent Mapping|Advanced Excel|Financial Analysis|US GAAP|IFRS|Reconciliation|KYC|AML|ISO 20022|VectorCAST|Polarion|DOORS|IBM DOORS|Simulink Design Verifier|ModelSim|Cadence|CANalyzer|AutoSAR Classic|Keil|QNX|Embedded Software|BSP|Board bring-up|DFMEA|PLC|SCADA|CMake|C++17|C++11|C++14|C++20|Google Test|GTest|MATLAB Simulink|AVR|STM32|PCB Layout|Schematic capture|RF design|Signal integrity|Aerospace Engineering|Core Java|J2EE|JDBC|Spring MVC|Spring Security|Spring Cloud|JUnit 5|Mockito|Maven|Gradle|ASP.NET Core|ASP.NET|.NET Core|Entity Framework|LINQ|Blazor|Visual Studio|Flask|NumPy|Pandas|SQL Server|PL/SQL|T-SQL|Postgres|MariaDB|Cassandra|DynamoDB|Neo4j|SQLite|NoSQL|OpenSearch|HTML5|CSS3|ES6|jQuery|Bootstrap|Sass|Webpack|Vite|Jest|Mocha|AngularJS|React Native|Flutter|Dart|Android|iOS|Objective-C|Ruby on Rails|Laravel|PHP|Perl|Shell scripting|UNIX|XML|JSON|RESTful APIs|RESTful services|API design|API testing|SOAP|gRPC|WebSockets|OAuth|JWT|Data structures|Algorithms|OOP|OOPs|Object-oriented programming|Design patterns|System design|Distributed systems|Multithreading|TDD|BDD|Test automation|Manual testing|Regression testing|Performance testing|TestNG|Cucumber|Appium|Robot Framework|Cypress|Jasmine|LoadRunner|JUnit|Playwright|Kafka Streams|Spark SQL|HDFS|Hive|Delta Lake|Data modeling|Data pipelines|Data analysis|Data visualization|Statistics|Data science|Data engineering|Data quality|SSIS|SSRS|LookML|Qlik Sense|SAS|MATLAB|Alteryx|Apache Airflow|MLOps|LLM|Prompt engineering|Computer vision|Natural language processing|Deep learning|Transformers|Hugging Face|OpenAI|Vector databases|Keras|XGBoost|Scikit-learn|Bash scripting|GitHub|GitLab CI|GitLab|Bitbucket|Argo CD|Infrastructure as code|CloudFormation|AWS Lambda|AWS S3|AWS EC2|ECS|AKS|GKE|Jenkins|Grafana|Observability|ELK|SonarQube|TCP/IP|DNS|Networking|Cybersecurity|SIEM|SOC|Incident response|IAM|Network security|Vulnerability management|ISO 27001|Splunk|CAN|CANoe|CANalyzer|Embedded C++|Embedded systems|Firmware|Microcontrollers|Device drivers|ARM|ARM Cortex-M|DSP|PCB design|PCB layout|UVM|RTL|ASIC|HDL|Vivado|Altium Designer|OrCAD|JTAG|RS-232|RS-485|Ethernet|Modbus|DO-160|DO-254|DO-178B|MIL-STD-1553B|ARINC 653|ISO 26262|HIL|SIL|Model-based design|Avionics|LabWindows|SolidWorks|AutoCAD|NX|Creo|GD&T|Supply chain|Project management|Product management|Roadmapping|User research|UX design|UI design|Wireframing|Prototyping|Adobe XD|Adobe Photoshop|Market research|Account management|Business development|Lead generation|Customer success|B2B sales|CRM|LinkedIn Recruiter|Naukri|Recruitment|Boolean sourcing|Interviewing|Onboarding|Offer negotiation|Candidate screening|Full-cycle recruiting|HR operations|HR analytics|Employee engagement|HRBP|SAP SuccessFactors|Greenhouse|Financial reporting|Budgeting|Forecasting|FP&A|Accounts payable|Accounts receivable|General ledger|GST|TDS|Tally|PowerPoint|Microsoft Office|SAP FICO|SAP ABAP|SAP S/4HANA|Business analysis|Requirements gathering|Process improvement|Problem solving|Team management|Written communication|Verbal communication'.split('|')
const canonical=new Map(skills.map(v=>[v.toLowerCase(),v]))

const aliases=new Map(Object.entries({
 'reactjs':'React.js','react js':'React.js','nodejs':'Node.js','node js':'Node.js','vuejs':'Vue.js','nextjs':'Next.js','expressjs':'Express.js','angular.js':'AngularJS','k8s':'Kubernetes','js':'JavaScript','ts':'TypeScript','postgres':'PostgreSQL','golang':'Go','restful api':'REST APIs','restful apis':'REST APIs','rest api':'REST APIs','powerbi':'Power BI','power-bi':'Power BI','ci cd':'CI/CD','ci-cd':'CI/CD','c sharp':'C#','dotnet':'.NET','amazon web services':'AWS','google cloud platform':'GCP','google cloud':'GCP','microsoft azure':'Azure','microsoft excel':'Excel','ms excel':'Excel','ms sql':'SQL Server','springboot':'Spring Boot','scikit learn':'Scikit-learn','sklearn':'Scikit-learn','ml':'Machine Learning','llm':'LLMs','large language model':'LLMs','large language models':'LLMs','genai':'Generative AI','gen ai':'Generative AI','plsql':'PL/SQL','i²c':'I2C','do178c':'DO-178C','do254':'DO-254','arinc429':'ARINC 429','autosar':'AUTOSAR','object oriented programming':'OOP','oops':'OOP','object-oriented programming':'OOP','dsa':'Data structures and algorithms','c':'C','r':'R'
}))
const matcher=new RegExp('(?<![\\w])(?:'+[...new Set([...skills,...aliases.keys()])].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|')+')(?![\\w])','gi')
const skillNames=s=>[...new Set([...s.matchAll(matcher)].flatMap(m=>{
 const raw=m[0],k=raw.toLowerCase()
 if(/^(?:c|r|can|go|ts|js|arm|nx|sil|soc|sas|ml|ats|hris)$/.test(k)&&raw!==raw.toUpperCase()&&raw!=='Go')return []
 if(k==='r'&&/^&D/i.test(s.slice(m.index+1))||k==='c'&&/^[- ](?:suite|level)/i.test(s.slice(m.index+1)))return []
 return [aliases.get(k)||canonical.get(k)]
}))]
const profiles=[
 [/embedded|firmware|avionic|rtos/i,['Embedded C','C++','RTOS','Microcontrollers','UART','SPI','I2C']],
 [/fpga|verification engineer|asic/i,['Verilog','SystemVerilog','VHDL','UVM']],
 [/data (?:analyst|analytics)|business intelligence|power bi/i,['SQL','Excel','Power BI','Data visualization']],
 [/data engineer/i,['SQL','Python','ETL','Data pipelines','Spark']],
 [/machine learning|data scientist|ai engineer/i,['Python','SQL','Machine Learning','Statistics']],
 [/devops|cloud engineer|site reliability|\bsre\b/i,['Linux','Git','CI/CD','Docker','Kubernetes']],
 [/front.?end|react|angular|web developer/i,['HTML','CSS','JavaScript','Git']],
 [/java\b/i,['Java','OOP','Spring Boot','SQL','REST APIs','Git']],
 [/python/i,['Python','SQL','Git','REST APIs']],
 [/back.?end|full.?stack|software (?:developer|engineer)/i,['Git','SQL','REST APIs','Data structures']],
 [/qa engineer|quality assurance|test engineer/i,['Test automation','Regression testing','API testing']],
 [/recruit|talent acquisition/i,['Sourcing','Boolean Search','Candidate screening','ATS']],
 [/accountant|finance analyst|financial analyst/i,['Excel','Accounting','Financial reporting']],
 [/product manager/i,['Product management','Roadmapping','Stakeholder Management']]
]
const optional=/\b(?:additional skills?|would be (?:a bonus|nice|good)|prefer(?:red|able|ably)?|bonus|nice[- ]to[- ]have|good[- ]to[- ]have|plus point|a (?:big )?plus|optional|desirable|advantage(?:ous)?|would be helpful|added benefit|brownie points)\b/i
const essential=/\b(?:must(?:[- ]have)?|required|requires?|mandatory|essential|proficien(?:cy|t) (?:in|with)|(?:strong|solid|hands[- ]on|demonstrated|proven) (?:knowledge|experience|skills|expertise) (?:in|of|with|using)|expertise in|years? (?:of )?experience (?:with|in|using))\b/i
const sections=[
 ['pref',/^(?:preferred|bonus(?: points)?|nice[- ]to[- ]haves?|good[- ]to[- ]haves?|desirable|optional|additional|secondary)(?: technical)?(?: skills?| qualifications?| requirements?| experience| stack| technologies)?$/i],
 ['must',/^(?:(?:minimum|basic|required|mandatory|essential|core|primary|key|technical|functional|job|must[- ]haves?|necessary)(?: technical)?(?: skills?| qualifications?| requirements?| experience| technologies| competencies| stack| expertise)?|requirements?|skills required|what you.ll need|what we.re looking for|what you bring|who you are)$/i],
 ['stack',/^(?:(?:core |our |the |primary |required )?(?:tech(?:nology)? stack|tools (?:and|&) technologies|technologies|skills?|skill ?set|programming languages|languages|frameworks|databases|platforms)|qualifications?)$/i],
 ['work',/responsibilit|^duties$|^what you(?:.ll| will) (?:do|be doing)|^your role$/i],
 ['ignore',/^(?:benefits|perks|about(?: us| the company)?|compensation|our team|our company|who we are|education|how to apply|equal opportunity|salary|why join|location|department|company overview)$/i]
]
export function skillSignals(jd,title=''){
 const required=new Map(),preferred=new Map(),core=new Map(),denied=new Set(),options=new Set(),seen=new Set(),titleSkills=new Set(skillNames(title))
 let section=''
 const lines=jd.replace(/\*\*/g,'').replace(/[;|]|\.(?=\s+[A-Z])|,\s*(?=(?:additional skills?|preferred|optional|nice[- ]to[- ]have|required|must[- ]have|bonus|good[- ]to[- ]have)\s*[:–-])/gi,'\n').split(/[\r\n•●▪◆]+/)
 for(const line of lines){
 const raw=line.replace(/^\s*(?:[-*#]+|\d+[.)]\s)\s*/,'').trim()
 if(!raw)continue
 const heading=raw.match(/^([^:–—]{1,55}?)(?:\s*[:–—]\s*|\s+-\s+|$)(.*)$/)
 const mode=heading&&sections.find(([,re])=>re.test(heading[1].trim()))?.[0]
 if(/^(?:job description|about the role)$/i.test(heading?.[1]?.trim()||''))section='work'
 if(mode)section=mode
 else if(/^[^:]{2,45}:$/.test(raw))section=''
 let body=mode?heading[2].trim():raw
 if(!body||section==='ignore'||/^(?:location|office|city|department|job title|work mode|salary)\s*:/i.test(body))continue
 const prefixMust=/^(?:must[- ]have|must know|requires?|required|essential|mandatory)\b/i.test(body)
 const prefixPref=/^(?:preferred|optional|nice[- ]to[- ]have|bonus)\b/i.test(body)
 for(const clause of body.split(/\s+(?:but|whereas|while)\s+|(?:,\s*|\s+and\s+)(?=(?:(?!\s+and\s+)[^,]){1,32}\s+(?:is )?(?:preferred|optional|not required|a plus|nice[- ]to[- ]have)\b)|,\s*(?=[^,]{1,35} (?:is |are )?(?:mandatory|required)\b)|(?<=\brequired|\bmandatory|\bpreferred)\s*(?:,|and)\s*/i)){
 const names=skillNames(clause)
 if(/\b(?:coding|programming)\b/i.test(clause)&&!/\b(?:medical coding|object[- ]oriented|dynamic programming|competitive programming|coding standards)\b/i.test(clause)&&!names.some(n=>/^(?:Python|C\+\+|C|Java|Go|JavaScript|TypeScript|C#|Rust|Ruby|PHP|Kotlin|Swift)$/i.test(n)))names.push('Programming')
 if(!names.length)continue
 names.forEach(n=>seen.add(n))
 if(/\b(?:not (?:required|mandatory|essential|necessary)|no (?:prior )?(?:experience|knowledge)|do not (?:need|require)|without (?:using|needing)|no need for)\b/i.test(clause)){for(const n of names)denied.add(n);continue}
 if(names.length>1&&/\b(?:or|either|instead of|one of|any of|at least one)\b/i.test(clause)){
 options.add(raw);continue
 }
 const dest=optional.test(clause)||prefixPref?preferred:prefixMust?required:section==='pref'?preferred:essential.test(clause)||section==='must'?required:null
 const direct=/\b(?:build|develop|write|implement|create|maintain|design|deploy|manage|test|automate|analy[sz]e|use|using|working with|experience (?:in|with)|knowledge of|hands[- ]on|proficien(?:t|cy))\b/i.test(clause)
 for(const n of names){
 if(dest)dest.set(n,raw)
 else core.set(n,raw)
 }
 }
 }
 for(const n of denied){core.delete(n);required.delete(n)}
 for(const n of required.keys())preferred.delete(n)
 for(const [n,line] of core)if(!preferred.has(n)&&!required.has(n))required.set(n,line)
 const suggestions=[...new Set([...titleSkills,...profiles.filter(([pattern])=>pattern.test(title)).flatMap(([,items])=>items)])].filter(n=>!seen.has(n)&&!required.has(n)&&!preferred.has(n)).slice(0,10)
 return {must:[...required.keys()],pref:[...preferred.keys()],options:[...options],suggestions,evidence:[...required,...preferred].map(([name,line])=>({name,line,kind:preferred.has(name)?'Preferred':core.get(name)===line?'Core stack':'Required'}))}
}
