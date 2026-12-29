import {cityList} from './clean.js'
import {cityAliases} from './places.js'
export function choices(saved,selected,search){
 const q=search.trim().toLowerCase(), key=s=>s.toLowerCase()
 const list=[...saved,...cityAliases.map(([name])=>name),'Hyderabad','Kochi','Indore','Jaipur','Ahmedabad','Kolkata','Chandigarh','Coimbatore','Bhubaneswar']
 const extra=cityList([q?search.trim()[0].toUpperCase()+search.trim().slice(1):''])
 const found=cityList(list.filter(s=>[s,s==='Gurugram'?'Gurgaon':s==='Bengaluru'?'Bangalore':''].some(v=>key(v).includes(q))))
 return (found.length?found:extra).filter(s=>!selected.some(v=>key(v)===key(s)))
}
