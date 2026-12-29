// Runs only in the LinkedIn tab opened by a company lookup click.
export function readCompany(){
 if(location.origin!=='https://www.linkedin.com'||!/^\/(school|company)\/[^/]+\/(home\/|about\/)?$/i.test(location.pathname.replace(/\/?$/,'/')))return null
 const root=document.querySelector('section[aria-label="Primary content"],main,[role=main]')
 if(!root)return null
 const visible=e=>e&&e.getClientRects().length&&!e.closest('aside,nav,[hidden],[aria-hidden=true],[role=dialog],article,[aria-busy=true]')&&getComputedStyle(e).visibility==='visible'
 const text=e=>visible(e)?e.innerText.replace(/\s+/g,' ').trim():''
 const name=text([...root.querySelectorAll('h1,h2')].find(visible))
 if(!name||name.length>160)return null
 const label=[...root.querySelectorAll('dt')].find(e=>/^industry$/i.test(text(e)))
 let industry=text(label?.nextElementSibling)
 if(!industry){
  const first=[...root.querySelectorAll('p,.org-top-card-summary-info-list__info-item')].slice(0,14).find(p=>{
   const label=text(p)
   return label&&label!=='·'&&(!p.previousElementSibling||!text(p.previousElementSibling))&&
    (p.nextElementSibling?.textContent.trim()==='·'||p.classList.contains('org-top-card-summary-info-list__info-item'))
  })
  industry=text(first)
 }
 if(!industry||industry.length>120||/followers|alumni|connections|@|https?:|^\d/i.test(industry))return null
 return {name,industry,url:location.origin+location.pathname}
}
export const companyKey=link=>'employer:'+link
