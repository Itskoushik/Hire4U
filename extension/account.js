import {home} from './catalog.js'
let state=null,serial=Promise.resolve(),onError,notify
async function request(params={}){
 const tabs=await chrome.tabs.query({url:home+'/*'})
 for(const tab of tabs){
  let r
  try{r=await chrome.tabs.sendMessage(tab.id,{type:'accountSync',...params},{frameId:0})}catch{continue}
  if(!r?.status)continue
  if(r.status===200)return r.value
  if(r.status===409)throw Error('Newer changes exist. Reconnect to load the latest saved review.')
  if(r.status===413)throw Error('Account size limit reached. The latest change was not saved.')
  throw Error('Session unavailable. Sign in to Hire4U again.')
 }
 throw Error('Open Hire4U in this Chrome profile, sign in and refresh the workspace tab. Then reconnect.')
}
export async function connect(fail,status){
 const account=await request()
 if(!account?.owner||!account.data||!Number.isInteger(account.revision))throw Error('Unable to verify account.')
 state=account;onError=fail;notify=status
 return account.email
}
export async function verifyAccount(){
 await serial
 if(!state)return
 const prior=state
 const r=await request({meta:true})
 if(prior!==state)return
 if(r.owner!==prior.owner)throw Error('Account changed. Reconnect to continue.')
 if(r.revision!==prior.revision)throw Error('Your account has newer changes. Reconnect to refresh.')
}
function write(changes,remove){
 const job=serial.then(async()=>{
  if(!state)throw Error('Sign in first.')
  const {owner,revision}=state
  const data={...state.data,...changes}
  if(remove)delete data[remove]
  notify('Saving…')
  const saved=await request({write:{owner,revision,data}})
  if(saved.revision!==revision+1)throw Error('Unable to confirm save. Reconnect.')
  state={...state,data,revision:saved.revision}
  notify('Synced')
 })
 serial=job.catch(e=>{state=null;onError(e.message)})
 return job
}
export const database={
 async get(k){await serial;if(!state)throw Error('Reconnect to Hire4U.');return {[k]:structuredClone(state.data[k])}},
 set(v){return write(structuredClone(v))},
 remove(k){return write({},k)}
}
