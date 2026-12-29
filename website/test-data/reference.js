// Historical examples, distinct from live search results. Never imply these were retrieved on a re-scan.
const reports={
 'stripe.com':['Stripe','https://stripe.com/en-sg/newsroom/news/stripe-2025-update',{'Valuation & date':'US$159 billion at the 2026 tender offer announced with the 2025 annual letter.',Investors:'Thrive Capital, Coatue and a16z were among the tender participants.'}],
 'figma.com':['Figma','https://investor.figma.com/financials/quarterly-results/default.aspx',{'Revenue & period':'US$303.8 million in Q4 2025, up 40% year over year.'}],
 'notion.com':['Notion','https://www.notion.com/blog/notion-acquires-cron',{Acquisitions:'Cron, calendar software. Notion announced the acquisition on 9 June 2022.'}],
 'linear.app':['Linear','https://linear.app/now/building-our-way',{Rounds:'Series C, including primary and secondary transactions.',Funding:'US$82 million Series C.',Investors:'Accel led the round. Participants included Sequoia and 01A.','Valuation & date':'US$1.25 billion at the 2025 Series C.'}]
}
export function archive(name,domain){
let row=reports[domain]
if(!row||row[0].toLowerCase()!==name.trim().toLowerCase())return []
return [{...row[2],Source:row[1],Checked:'2026-12-23',Origin:'Historical reference'}]
}
