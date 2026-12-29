// Read-only same-origin fallback for a signed-in Hire4U tab. Never touches the DOM.
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||message?.type!=='readSavedRoles')return
 fetch('/api',{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)})
  .then(r=>r.ok?r.json():null).then(data=>reply(Array.isArray(data)?data:null)).catch(()=>reply(null))
 return true
})

// Only the extension's own panel can use this fixed, same-origin route.
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.id!==chrome.runtime.id||!s.url?.startsWith(chrome.runtime.getURL('panel.html?'))||m.type!=='accountSync')return
 const options={headers:{'x-hire4u':'panel','content-type':'application/json'},cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(20000)}
 if(m.write){options.method='POST';options.body=JSON.stringify(m.write)}
 fetch('/api/extension'+(m.meta?'?meta=1':''),options).then(async r=>reply({status:r.status,value:await r.json()})).catch(()=>reply({status:0}))
 return true
})
