import {llmGuide} from './llmGuide.js'
// Each entry contains a plain-language introduction, purpose, worked example,
// then vocabulary grouped by learning stage. These are not role requirements.
const lessons = new Map()
function add(names,lesson){
 for(const name of names.split("/"))lessons.set(name,lesson)
}

const python = [
  "Python is a programming language. People write instructions in a text file called a script. A program called the Python interpreter reads those instructions and carries them out. A team could schedule a script to check a new spreadsheet every Monday.",
  "Teams use Python to automate repetitive work, build web services, analyse data and run AI applications. Its readable syntax and ready-made libraries save people from building every step themselves. When that rule changes, the team can update one script and test it on a few sample records.",
  "Imagine receiving 500 registration forms. A script could read each form, flag missing email addresses, tidy the names and save a report for you to review. A useful report would show how many records passed, which needed attention and why.",
  [
    ["Variables", "A variable gives a value a name so the program can use it again. A script might start with count = 0 and add one for each incomplete form. At the end, count tells the recruiter how many forms need attention."],
    ["Data types","A type describes what a value is. A string (str) holds text like \"Pune\", an integer (int) holds 5, a float holds 5.5 and a Boolean (bool) holds True or False. None represents an absent value. Text \"5\" must be converted before doing arithmetic with it."],
    ["Collections","A list keeps items in order. A tuple is an ordered group whose entries cannot be replaced. A set keeps unique items. A dictionary pairs keys with values, like a form pairing city with Pune."],
    ["Operators and operations","Arithmetic operators like + and * calculate values. Comparisons like >= and == give a yes or no answer. Logical operators such as and, or and not combine or reverse conditions. A single = assigns a value."],
    ["Conditional statements","An if statement chooses an action when a condition holds. elif checks another possibility and else handles the remaining cases. For example, if an email is missing, flag the row. Otherwise, keep processing it."],
    ["Loops","A for loop repeats an action for each item, like checking every row. A while loop repeats as long as a condition stays true. A while loop can run forever if its stopping condition never changes."],
    ["Functions","A function is a reusable set of steps with a name. def defines it and return hands back a result. A team can write one function to clean a name and call it from many reports."],
    ["Parameters and arguments", "A parameter is a named input in a function definition, like a blank field on a form. An argument is the actual value supplied when the function runs. For example, if greet expects a name, calling greet(\"Mira\") supplies the argument \"Mira\"."],
    ["Object-oriented programming (OOP)","A class is a blueprint, like a blank application form. Each filled form is an object with its own data (attributes) and actions (methods). A Form object might store an email and offer a validate method."]
  ],
  [
    ["Four OOP concepts","Encapsulation keeps related data and actions together. Abstraction hides internal steps behind a simple action. Inheritance lets a new class build on another. Polymorphism lets different objects respond to the same action, such as exporting a PDF or spreadsheet."],
    ["Files and exceptions", "A file can hold hundreds of records, and a single row might contain a word where a number is expected. Python’s try and except statements can catch this problem and flag that row for review. A with block closes the file when processing ends."],
    ["Modules and libraries","A module groups reusable code. A library is a collection of tools. For example, the csv module reads spreadsheet-style text files. import makes these tools available."],
    ["Testing","A test checks that an action gives the expected result. A name-cleaning function should handle ordinary names, extra spaces, blanks and accented letters."]
  ],
  [
    ["map()", "The map() function applies the same operation to each item in a collection. For example, converting “Mira” and “Sam” to uppercase gives “MIRA” and “SAM”. Python produces each result as you request it, so you can process long lists in small steps."],
    ["filter()", "The filter() function keeps only items that pass a test. For example, checking [0, 2, 5] for values above zero keeps 2 and 5. A recruiter could use the same idea to find forms with missing phone numbers while keeping the original records intact."],
    ["Lambda and comprehensions","A lambda is a short unnamed function, such as lambda x: x > 0. A comprehension can combine changing and selecting items. For example, [x * 2 for x in [0, 2, 5] if x > 0] gives [4, 10]."],
    ["Generators", "A generator uses yield to provide one result at a time, pausing until the program asks for another. This lets a script process a large report line by line without holding the entire file in memory. A second pass usually requires a fresh generator."],
    ["Decorators","A decorator wraps a function to add behaviour. A timer can measure how long several reports take without repeating timing code in each one. The original function still does its normal job. The wrapper records when it starts and stops, so a team can spot unusually slow reports."],
    ["Async and await","While one operation waits for a network reply, another can make progress. This helps with many waiting tasks. It does not automatically speed up heavy calculations."]
  ]
]

add("sql/mysql/postgresql/postgres/oracle sql/ms sql server", [
  "SQL is a language for asking questions about information stored in related tables. Database products such as MySQL and PostgreSQL use SQL. Think of a workbook with one sheet for openings and another for applications. A query is a written request that tells the database which information to return.",
  "Teams use it to find, combine and summarise records without manually matching spreadsheets. A saved query can be run again when new records arrive. This helps teams agree on a consistent definition of a number like “open roles”.",
  "Count applications by office by connecting each application to its job and grouping the jobs by location. Suppose Pune has three jobs with two applications each. The report should show six applications for Pune, even though there are only three job records.",
  [
    ["Rows and columns","One row is a record. A column holds one kind of information, like city. An application row might hold a job ID, a submission date and a status. Reading down the status column shows the stage of every application."],
    ["SELECT and WHERE","SELECT chooses what to display and WHERE keeps rows that pass a test. A recruiter could request just the job title and city for open roles in Pune. The database returns only the matching records and the two requested fields."],
    ["ORDER BY","Sorts results, for example by newest date first. If two applications arrived at the same time, a second sorting rule such as application ID gives them a consistent order."]
  ],
  [
    ["JOIN","Connects tables through a shared value like job ID. An inner join keeps matches. A left join also keeps unmatched rows from the left table. For example, a left join starting from jobs can show an opening with no applications. An inner join would leave that job out."],
    ["GROUP BY","Collects rows into groups so COUNT can total each group. Grouping by office turns hundreds of applications into one total per location. Counting distinct applicant IDs answers a different question if one person applied twice."],
    ["NULL","Represents missing information. Use IS NULL to find it. A missing salary is different from a salary of zero. Treating both as zero would make the average look lower than the known figures support."]
  ],
  [
    ["Window functions","Calculate rankings or running totals while keeping individual rows. You could rank applications by arrival time within each job. Each application stays visible alongside its position in the queue."],
    ["Indexes","A lookup structure can speed up searches but costs space and extra work on updates. Think of an alphabetical index at the back of a book. It helps you find a name quickly, but new entries also require the index to be updated."],
    ["Transactions","Group related changes so they can succeed or roll back together. Imagine reserving a slot and recording the interview together. If the second step fails, undoing both changes prevents a slot being reserved with no booking."]
  ]
])

add("javascript/js", [
  "JavaScript is a programming language that makes web pages interactive and can also run on servers. When you type into a search box, JavaScript can read the text and update the results. It gives the page rules for what to do next.",
  "It lets an app respond immediately to typing, clicks and incoming information. A person can correct a missing field before submitting a long form. This saves a round trip to the server, which should still check the final submission.",
  "A jobs page updates its list when you choose a city. Choosing Chennai narrows the visible jobs and changes the result count. Clearing the selection should bring back the full list.",
  [
    ["Variables","Named values hold the current choice. A variable called selectedCity might hold “Pune”. When you choose Chennai, the page can update that value and use it to refresh the list."],
    ["Arrays and objects","Arrays hold lists. Objects keep related details together. One job object might have a title, city and job ID. An array of those objects represents the full set of openings that a page can search."],
    ["Functions","Reusable instructions can run for each change. A function could take a list of openings and a city, then return matching jobs. The same function can serve every city on the page."]
  ],
  [
    ["Events","A click can trigger a function. Typing, scrolling and submitting a form also create events. A developer chooses which ones matter and what action should happen in response."],
    ["DOM","The Document Object Model (DOM) lets code update visible text. The DOM is a tree of page elements such as headings and buttons. Changing the result count means locating the right element and replacing its text."],
    ["Promises","Represent a future result or failure. A job search may take a moment to finish. A promise lets the page show a loading message, then display results or explain that the request failed."]
  ],
  [
    ["Closures","A function can remember values from where it was created. Each job card can remember its own job ID in the function that handles a click. That is how one shared button design can save different jobs."],
    ["Event loop","Coordinates when queued work gets a turn. A browser can handle clicks while it waits for a search response. A long calculation that never gives up its turn can still make the page feel frozen."],
    ["Cancellation","Outdated requests can be stopped to avoid displaying old results. If a user quickly switches from Pune to Chennai, the first search may finish last. Cancelling or ignoring it keeps the Chennai results on screen."]
  ]
])

add("react/reactjs/react.js", [
  "React is a JavaScript library for building screens from reusable pieces called components. A component can be as small as a button or as large as a search form. A page combines these pieces and supplies the information each one needs.",
  "Teams can reuse the same controls and keep what you see in sync with changing data. For example, changing a shared job card can improve every screen that uses it. Teams can test the card separately before changing a full page.",
  "A job card shows the title and a Save button. Clicking Save changes the label on that card. If you save one opening, only that card should show the change. After sorting the list, the saved label should still belong to the same job.",
  [
    ["Components","Reusable pieces of a screen. A search field, a results list and a job card can each be a component. Combining them lets a team change the search field without rebuilding every card."],
    ["Props","Values passed into a component, like a job title. Think of a blank name badge filled in for different people. The same card design displays different jobs because its parent supplies different values."],
    ["State","Information a component remembers, like an open menu. A search box might remember what you typed while a menu remembers whether it is open. Updating state tells React to work out what should change on screen."]
  ],
  [
    ["Rendering","React works out what the screen should show. When a filter changes, React calculates the new list of visible jobs. It then applies the necessary changes to the page so the results match your selection."],
    ["Keys","Stable identifiers keep the right item associated with its state when lists move. Imagine removing the first job from a list. A stable job ID helps keep the remaining Save buttons attached to the correct jobs even when their positions change."],
    ["Hooks","Functions such as useState give components access to React features. For example, useState gives a component a value and a way to update it. A shortlisting button can use it to show whether the job is currently saved."]
  ],
  [
    ["Effects","Synchronise with external systems and clean up old connections. A live interview calendar might subscribe to booking updates when opened. Cleaning up that subscription on exit prevents duplicate notifications when it reopens."],
    ["Memoisation","Reuse earlier work when inputs stay the same. Sorting a large list after every keystroke can be costly. If the list and sorting rules are unchanged, React can reuse the previous sorted result."],
    ["Profiling","Measure which updates actually take time. A developer can record what happens when a filter changes and see which components take longest. Repeating the measurement shows whether the fix helped."]
  ]
])

add("java", [
  "Java is a programming language widely used for business systems. A Java virtual machine runs compiled Java code. A developer writes source code, which a compiler translates into instructions for the virtual machine. This lets the same compiled application run on different supported systems.",
  "Teams use its type checks and libraries to maintain large applications. For example, the compiler can flag a date supplied where the program expects a number. That catches some mistakes before anyone tries to make a booking.",
  "A booking service checks availability before confirming an interview slot. Two people might try to book the same time. The service must confirm one booking and clearly tell the other person to choose another slot.",
  [
    ["Types","Specify what a variable can hold. An interview date and a candidate name have different uses. Giving them different types helps catch mistakes such as trying to calculate a date from a name."],
    ["Classes and objects","A class defines a blueprint and objects are individual instances. An Interview class might describe the fields every interview needs. Two interview objects can use that same design while holding different people and times."],
    ["Methods","Named actions defined in a class. An interview object might offer a reschedule method that accepts a new date. It can check that the date is valid before changing the booking."]
  ],
  [
    ["Collections","Lists, sets and maps organise groups of values. Use a list for an ordered schedule, a set for unique attendee IDs and a map to find an interview using its booking number."],
    ["Interfaces","Define actions that different classes agree to provide. An email sender and a text message sender can both offer a send method. The booking system can call either without knowing how each message is delivered."],
    ["Exceptions","Carry information about failed operations. For example, reading a missing file may raise an exception. The application can record the problem and tell the user what to correct before retrying."]
  ],
  [
    ["Concurrency","Coordinates tasks that run at overlapping times. Two booking requests can both see the same slot as available. The system needs a rule that ensures only one can successfully reserve it."],
    ["Garbage collection","Reclaims memory from unreachable objects. Once a temporary report is no longer referenced, its memory can be reused. A list that keeps every old report reachable can still cause memory growth."],
    ["JVM profiling","Measures where the running program spends time and memory. During a slow booking period, a developer might measure time spent calculating, waiting for data and reclaiming memory. Those numbers help identify what to fix first."]
  ]
])

add("llm/llms/large language model/large language models/large language models (llms)/large language model (llm)/llm (large language model)/llms (large language models)/llm engineering",llmGuide)
add("generative ai/genai/gen ai/gen-ai", [
  "Generative AI creates new content from patterns learned during training. A large language model (LLM) generates text one small piece at a time. Imagine a writing assistant that predicts a continuation based on the instructions and examples you supply. Fluent wording alone does not establish that the result is accurate.",
  "It helps draft and summarise text quickly. A reviewer still needs to check factual claims. A museum can create a short visitor guide from a detailed exhibition catalogue. Checking each date and exhibit against the catalogue helps catch invented details.",
  "Give the system a recipe and ask for a shopping list grouped by aisle. Compare quantities with the recipe and check whether the list keeps optional ingredients separate.",
  [
    ["Prompt","Instructions and material given to a model. A useful prompt names the task, gives the relevant text and describes the expected output. For example, ask for a table showing the ingredients and quantities in a recipe."],
    ["Tokens","Pieces of text processed by a model. A word can use one token or several, depending on the model. Long documents consume more of the available space and leave less room for the answer."],
    ["Context window","The amount of material the model can consider at once. Think of a desk that can hold only a certain number of pages. Very long inputs may need to be split so important instructions remain available."]
  ],
  [
    ["Hallucination","A plausible statement that is false or unsupported. A model might add a ticket price when a notice only gives opening times. Asking for the source sentence makes that invented number easier to catch."],
    ["Grounding","Provide relevant evidence to guide the answer. Give the model the actual policy and ask it to quote the passage supporting its answer. A reviewer can compare the passage with the claim."],
    ["Evaluation","Compare outputs with a set of checked examples. A team could test twenty recipes where reviewers already listed the ingredients. Count both missing ingredients and unsupported additions to see what needs improvement."]
  ],
  [
    ["Retrieval","Find relevant documents before answering. An assistant might search the policy library for the latest leave rules. It then supplies the matching passages to the model along with the question."],
    ["Fine-tuning","Adjust a model using additional training examples. A team might use reviewed examples to teach a consistent response format. Frequently changing facts still need a current source that the team can update."],
    ["Monitoring","Track errors, response time and cost over repeated uses. An HR team might track how often reviewers correct a generated brief. A sudden rise in corrections can signal a problem even when the tool responds quickly."]
  ]
])

add("rag/retrieval augmented generation/retrieval-augmented generation", [
  "Retrieval-augmented generation (RAG) searches relevant material before asking a model to answer. Think of it as an open-book exercise. The system first looks up useful passages and then uses them to compose a response to the question.",
  "It gives answers a reference that a person can check. A policy can change after a model is trained. Updating the searchable library can make the latest policy available without retraining the model.",
  "An HR assistant finds the current leave policy and quotes the relevant paragraph. The assistant should point to the right policy version and location. If two policies disagree, the reviewer needs to see the conflict before relying on either one.",
  [
    ["Documents","The approved reference material. A library might contain policies, manuals and frequently asked questions. Keeping dates and owners with each document helps identify which version applies."],
    ["Chunks","Short sections that can be searched separately. A leave policy might be divided into eligibility, notice periods and exceptions. Each piece should carry enough context to make sense when retrieved alone."],
    ["Retrieval","Finds sections related to a question. A question about parental leave should bring back sections on eligibility and duration. A good answer becomes difficult if the search finds only general holiday rules."]
  ],
  [
    ["Embeddings","Numbers representing meaning to compare similar texts. They can help a search for “time off” find a passage about “annual leave”. Similar wording or meaning still needs checking against the actual question."],
    ["Citations","Point the reader to supporting passages. A useful citation opens the exact policy section behind a claim. A reviewer should be able to find the answer there and check its effective date."],
    ["Grounding","Limit claims to the retrieved evidence. If a policy mentions eligibility but says nothing about payment, the assistant should identify the missing information. That prevents a guess from appearing as company policy."]
  ],
  [
    ["Reranking","Reorders search results by relevance. A search might return ten passages containing the word “leave”. A second pass can put the passage matching the specific location and policy year first."],
    ["Recall","Measures how many relevant items were found. If five passages are relevant and the system finds four, recall is 80%. The missing passage could still matter if it contains an important exception."],
    ["Access controls","Restrict results to documents the requester may see. A general policy may be open to everyone while personal records are restricted. The search must respect those boundaries before passing material to the model."]
  ]
])

add("machine learning/ml/scikit-learn", [
  "Machine learning uses examples to learn patterns for predictions. Scikit-learn is a library for building these models. Think of a team studying past demand to estimate future workload. A model learns a relationship between the available clues and the outcome the team wants to predict.",
  "It can forecast patterns that are difficult to describe with fixed rules. Forecasts can help a manager plan staffing before a busy month. Comparing each forecast with actual demand shows whether it is useful enough for that decision.",
  "Estimate next month’s support workload from previous months. Use older months to build the model and reserve recent months to check it. Compare its estimates with a simple rule like using the previous month’s workload.",
  [
    ["Features","Input details such as month and demand. For a support forecast, useful clues might include the day of the week and the number of active customers. Each clue must be available when the forecast is made."],
    ["Labels","Known outcomes used for supervised learning. If the team predicts daily ticket volume, the label is the actual number received that day. Past labels give the model examples of the outcomes it should learn to predict."],
    ["Training","Adjust a model to fit examples. The model compares its estimates with known results and changes how it combines the inputs. A separate check is needed to see how it handles unfamiliar examples."]
  ],
  [
    ["Test set","Examples kept aside for checking performance. For a monthly forecast, the team could reserve the last three months for testing. Keeping them out of model development makes the final check more realistic."],
    ["Overfitting","A model memorises training details and fails on new cases. A model may learn that one unusual holiday always means a rush of requests. Testing different periods can reveal that it learned a coincidence."],
    ["Baseline","A simple comparison, such as last month’s total. If a complex forecast performs worse than using last month’s total, the extra work is hard to justify. Comparing both on the same dates keeps the test fair."]
  ],
  [
    ["Leakage","An input reveals information unavailable at prediction time. Using the month’s final support bill to predict that same month’s ticket count would give the model an unfair clue. The result could look excellent in testing and fail in practice."],
    ["Cross-validation","Repeat evaluation across separate data splits. Instead of trusting one good month, check predictions across several periods. For forecasts, each round should use only earlier information to predict a later period."],
    ["Drift","Patterns change after launch and accuracy can fall. A new product can change how often customers need support. Tracking actual demand against predictions shows when the model needs to be revisited."]
  ]
])

add("aws/azure/gcp/google cloud/amazon web services/microsoft azure", [
  "Cloud platforms provide computing power, storage and managed services over a network. Think of renting a computing workspace. Teams choose which resources to run, who can reach them and how much capacity they need.",
  "Teams can start small and change capacity as demand changes. A hiring campaign might attract much more traffic than an ordinary week. Teams can add capacity temporarily, then reduce it to keep costs under control.",
  "A careers website adds extra capacity during a hiring drive. The team watches response time as traffic increases and checks whether extra capacity helps. When visits fall, it can reduce unused resources.",
  [
    ["Compute","Machines that run programs. A virtual machine is a rented computer that can run a website or process reports. Its size affects how much work it can handle at once."],
    ["Storage","Keeps files and data. A careers site might store documents separately from the program serving its pages. Files can then remain available when a machine is replaced."],
    ["Networking","Connects services and users. A public careers page needs to accept visitor requests while its internal database stays private. Network rules determine which systems can communicate."]
  ],
  [
    ["Permissions","Control who can use each resource. A recruiter may need to read a report while only an administrator can change who has access. Separate permissions reduce the chance of accidental changes."],
    ["Monitoring","Tracks errors and capacity. A dashboard might show how long applications take to submit and how many fail. Alerts can notify the team when either value rises unusually quickly."],
    ["Backups","Provide copies for recovery. If someone deletes a file, a backup may let the team restore an earlier copy. A recovery test checks whether the backup actually works and how long restoration takes."]
  ],
  [
    ["Scaling","Adjust capacity as demand changes. A site can add more copies of its application as traffic rises. The team should check whether the database can also keep up with the extra requests."],
    ["Failover","Switch to another working resource during an outage. If one server stops responding, another can take over incoming requests. A rehearsal helps check whether users can continue working and whether recent changes are preserved."],
    ["Cost control","Measure spending and remove idle resources. A test server left running overnight may cost money even when nobody uses it. Tracking usage by project helps teams spot waste and check whether changes reduce the bill."]
  ]
])

add("docker", [
  "Docker packages programs and their dependencies into containers. A container is a separate running environment for an application. Its package describes the tools and versions the program expects, making setup easier to repeat.",
  "It helps the same application run consistently across machines. A missing library or different software version can make a program fail on a second machine. A shared package reduces those differences and simplifies troubleshooting.",
  "A developer and tester start the same packaged reporting app. Both people can run the same sample file and compare totals. If the results differ, they can check the input data and configuration before changing the program.",
  [
    ["Image","A packaged template. An image contains the program and the files it needs to start. A team can create many separate running copies from a single version of that image."],
    ["Container","A working instance of the image. Think of opening two separate sessions from the same application package. Each can handle different work and one can stop while the other keeps running."],
    ["Dockerfile","Instructions to build the image. The file can specify a starting environment, copy the program and install its required libraries. Keeping those instructions in version control makes changes easier to review."]
  ],
  [
    ["Ports","Connect a service to callers. A web app inside a container listens on a numbered connection point. Publishing a port lets a browser reach that app through the host computer."],
    ["Volumes","Keep data beyond the container lifetime. A report saved only inside a disposable container may disappear when it is removed. A volume can preserve the report so a replacement container can read it."],
    ["Registry","Stores versioned images. A team can publish a tested image to a shared registry. Other machines can download that exact version instead of rebuilding the application independently."]
  ],
  [
    ["Multi-stage builds","Separate build tools from the final package. One stage can compile the program while another contains only what it needs to run. Leaving extra tools behind can make the final image smaller and faster to transfer."],
    ["Layer caching","Reuse unchanged build steps. If the libraries stay the same but one source file changes, a build may reuse the earlier installation step. Ordering the instructions carefully can save time on every update."],
    ["Resource limits","Bound memory and processor usage. A single heavy report could otherwise slow down other applications sharing the machine. Setting limits helps contain the impact, but limits that are too low can also interrupt work."]
  ]
])

add("kubernetes/k8s", [
  "Kubernetes manages groups of containers across machines. A container is a packaged application running in its own environment. Kubernetes tracks how many copies should run and takes action when the actual number changes.",
  "It helps teams maintain service availability when demand or machines change. When traffic grows, teams can spread the workload across more copies. During maintenance, they can replace parts of the application while others continue serving users.",
  "If one copy of a careers app stops, the system starts a replacement. A replacement must be ready to handle requests before traffic reaches it. The team can check recovery by monitoring failed requests and response times during the change.",
  [
    ["Pod","A unit that runs one or more containers. A careers website might run several identical pods, each serving a share of visitors. Containers in the same pod can communicate closely and share storage."],
    ["Node","A machine hosting pods. Each machine has a limited amount of memory and computing power. A node can run several pods when their combined needs fit within that capacity."],
    ["Cluster","A group of managed machines. A cluster lets a team manage several machines as one system. Work can be spread across them so a machine failure affects fewer copies of an application."]
  ],
  [
    ["Deployment","Describes the desired copies and version. A team might request three copies of version two of a website. Kubernetes compares the request with the running copies and works to bring them into line."],
    ["Service","A stable way to reach pods. Pods can be replaced and receive new addresses. A Service gives other applications a consistent destination even as the individual copies change."],
    ["Readiness","Checks whether a pod should receive traffic. A new application may have started but still be loading important information. A readiness check can hold back traffic until it can handle requests successfully."]
  ],
  [
    ["Autoscaling","Adjusts copies based on measurements. An application might add pods when average processor use stays high. The team sets boundaries so sudden demand does not create more copies than it can support."],
    ["Rolling updates","Replace copies gradually. Instead of stopping every copy together, a team brings new ones online gradually. It can pause the release or return to the previous version if errors appear."],
    ["Scheduling","Choose machines with appropriate resources. A large reporting task may need a machine with plenty of free memory. If no machine meets the requested conditions, the task can remain waiting until space becomes available."]
  ]
])

add("excel/advanced excel/microsoft excel", [
  "Excel is a spreadsheet application for organising information and calculating results. A workbook contains sheets made of rows and columns. A recruiter might use one row per application and separate columns for the role, location and interview date.",
  "It makes it possible to review, update and summarise lists without writing a full application. When a recruiter adds new records, formulas can update totals automatically. A well-structured sheet also lets another person inspect the original records behind a report.",
  "Use a pivot table to see how many interviews each office scheduled. Put office names in rows and count interview IDs for each office. Check the grand total against the original list to catch missing records or duplicate bookings.",
  [
    ["Cells","Individual values in a grid. Each cell has an address, such as B2 for column B and row 2. A formula can refer to that address so its result changes when the value changes."],
    ["Formulas","Calculations beginning with an equals sign. If Monday has five interviews and Tuesday has three, =SUM(B2:B3) can total the two cells. Editing either count updates the result without retyping the calculation."],
    ["Filters","Hide rows that do not meet a condition. Choosing Pune in the city filter shows only the Pune records. Clearing the filter restores the full view because filtering leaves the original rows in place."]
  ],
  [
    ["Lookups","Find matching information using an identifier. A job ID in one sheet can retrieve the job title from another using XLOOKUP. A missing match should be flagged for review so it does not look like a valid result."],
    ["Pivot tables","Summarise records by category. A table can count interviews by city and month without changing the source list. Moving month from columns to rows changes how you compare the same records."],
    ["Validation","Restrict inputs to acceptable values. A dropdown can limit a status field to agreed stages such as Applied and Interviewed. Consistent spelling prevents one stage from splitting into several groups in a report."]
  ],
  [
    ["Power Query","Repeat cleanup steps on each import. A recruiter might receive a fresh export every Friday. A saved sequence can remove blank rows, standardise dates and combine files when the report is refreshed."],
    ["Data model","Relate multiple tables using keys. A jobs table and an applications table can share a job ID. The relationship lets a report count applicants by department without copying department names into every row."],
    ["Auditing","Trace which inputs contribute to a result. If a total looks too low, inspect the cells it refers to and check whether new rows fall outside the formula range. Comparing with an independent count helps confirm the repair."]
  ]
])

add("recruiting/recruitment/talent acquisition/technical recruitment/it recruitment/sourcing/candidate sourcing/end-to-end recruitment", [
  "Recruiting connects a hiring need to suitable applicants. Sourcing is the part focused on finding and engaging potential applicants. A recruiter first clarifies the work, then looks for evidence that someone can do it. A sourcing specialist usually focuses on the earlier stages of finding and engaging people.",
  "A structured process helps compare people against the same job requirements. Clear criteria help recruiters describe a role accurately and recognise relevant experience across different job titles. Consistent notes help the hiring manager understand each recommendation.",
  "Agree on essential skills with a manager, find relevant profiles and record evidence from each conversation. For a support role, ask candidates how they handled a difficult ticket. Compare the actions they took and how they checked the outcome against the agreed criteria.",
  [
    ["Intake","Clarify the job with its manager. For example, ask what the hire is expected to deliver in the first three months. Separate skills needed on day one from tasks the team can teach after joining."],
    ["Sourcing","Identify potential candidates. A recruiter might search professional networks, review internal applications and ask for referrals. Track where suitable applicants came from to improve the next search."],
    ["Screening","Check job-related evidence consistently. Ask each person about a task similar to the actual work. Record their own contribution, the outcome and any point that needs a follow-up from the hiring manager."]
  ],
  [
    ["Boolean search","Combine alternatives with OR and requirements with AND. A search such as (“support engineer” OR “support analyst”) AND Linux finds profiles mentioning either title alongside Linux. Review a sample to see whether the terms are too broad."],
    ["Pipeline","Track progress through hiring stages. A hiring pipeline can show how many people are awaiting screening, interviews or decisions. Checking how long people stay in each stage helps identify delays."],
    ["Scorecard","Use the same criteria for each interview. For example, define what a strong troubleshooting answer should include before interviewing anyone. Record the evidence behind each rating so another reviewer can understand it."]
  ],
  [
    ["Calibration","Compare sample evaluations to align reviewers. Two interviewers might rate the same answer differently. Reviewing the answer together helps them agree on what evidence deserves each rating before the next round."],
    ["Conversion","Measure movement between stages. If eight of twenty screened applicants reach the next stage, the conversion rate is 40%. Comparing similar roles over time helps reveal where applicants are dropping out."],
    ["Channel quality","Compare which sources yield suitable candidates. A channel producing many profiles may yield few people who meet the requirements. Compare suitable applicants and eventual hires as well as the time spent on each channel."]
  ]
])

export function lessonFor(name){
const key=name.toLowerCase().trim().replace(/\s*\((?:required|preferred|mandatory)\)$/,'')
return /^(?:python(?:\s*\d+(?:\.\d+)*\+?)?|python programming|python scripting)$/.test(key)?python:lessons.get(key)
}
