import {linkFor} from './website.js'
import {defaults} from './clean.js'
export async function optionalSearch(provider,key,x,request=fetch){
if(!['openai','tavily','gemini'].includes(provider))return null
const response=await request('/api/provider',{method:'POST',headers:{'Content-Type':'application/json','X-Hire4U':'research'},body:JSON.stringify({provider,key,name:x.name,...(x.references?.length?{references:x.references}:{}),website:linkFor(x),cities:x.cities||defaults}),cache:'no-store',redirect:'error'})
if(!response.ok)throw Error('Search unavailable')
return response.json()
}
