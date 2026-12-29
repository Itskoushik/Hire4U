import {profileUrl} from './match.js'
const linkedIn='https://www.linkedin.com/*'
async function setup(tab){
 if(!tab?.id)return
 const enabled=!!profileUrl(tab.url)
 await chrome.sidePanel.setOptions(enabled?{tabId:tab.id,path:'panel.html?tab='+tab.id,enabled:true}:{tabId:tab.id,enabled:false})
 await chrome.action[enabled?'enable':'disable'](tab.id)
 if(enabled)await chrome.action.setTitle({tabId:tab.id,title:'Review this profile in Hire4U'})
}
async function init(){
 await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})
 await chrome.action.disable()
 await chrome.sidePanel.setOptions({enabled:false})
 for(const tab of await chrome.tabs.query({url:linkedIn}))await setup(tab).catch(()=>{})
}
chrome.runtime.onInstalled.addListener(init)
chrome.runtime.onStartup.addListener(init)
chrome.tabs.onUpdated.addListener((id,change,tab)=>{
 if(change.status||change.url)setup(tab).catch(()=>{})
})
chrome.action.onClicked.addListener(tab=>{
 if(profileUrl(tab.url))chrome.sidePanel.open({tabId:tab.id}).catch(()=>{})
})

import {readCompany,companyKey} from './company.js'
async function companyIndustry(link){
 const key=companyKey(link)
 const session=chrome.storage.session
 const started=Date.now()
 const save=value=>session.set({[key]:{...value,started}})
 await save({message:'Reading LinkedIn… Return to this profile after the company page loads.'})
 try{
  const tab=await chrome.tabs.create({url:link,active:false})
  for(let n=0;n<24;n++){
   await new Promise(resolve=>setTimeout(resolve,500))
   const page=await chrome.tabs.get(tab.id)
   if(page.status!=='complete'||!page.url)continue
   if(!/^https:\/\/www\.linkedin\.com\/(company|school)\//i.test(page.url))break
   const [frame]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:readCompany})
   if(frame?.result){
    if((await session.get(key))[key]?.started===started)await save(frame.result)
    return
   }
  }
 }catch{}
 if((await session.get(key))[key]?.started===started)await save({message:'Industry unavailable. Check the LinkedIn page or use the public lookup below.'})
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(!sender.url?.startsWith(chrome.runtime.getURL('panel.html?'))||msg?.type!=='companyIndustry'||!/^https:\/\/www\.linkedin\.com\/(company|school)\/[a-z0-9_.%-]+\/$/i.test(msg.link))return
 companyIndustry(msg.link).then(()=>reply(true),()=>reply(false))
 return true
})
