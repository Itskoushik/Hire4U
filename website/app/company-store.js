import {companyKey} from './model.js'

// One workspace flag keeps starter profiles from reappearing after removal.
// No company identifier or deleted content is retained in the flag.
export async function initialize(db){
const initialized="SELECT 1 FROM workspace_settings WHERE key='examples_initialized'"
if(await db.prepare(initialized).first())return
await db.batch([
db.prepare("INSERT OR IGNORE INTO workspace_settings(key) VALUES ('examples_initialized')")
])
}

export const latestSQL='SELECT body,revision,stamp FROM versions WHERE company=? ORDER BY revision DESC LIMIT 1'
const head='SELECT stamp FROM versions WHERE company=? ORDER BY revision DESC LIMIT 1'
export const appendSQL=`INSERT OR IGNORE INTO versions(company,revision,body,stamp)
SELECT ?,?,?,? WHERE COALESCE((${head}),'')=?`
export const removeSQL=`DELETE FROM versions WHERE company=? AND
(${head})=? AND (SELECT max(revision) FROM versions WHERE company=?)=?`

export async function removeCompany(db,{name,id,rev,token}){
let key=companyKey(name)
if(!key||!token||!Number.isSafeInteger(rev)||rev<1)return false
let latest=await db.prepare(latestSQL).bind(key).first()
if(!latest||latest.revision!==rev||latest.stamp!==token||JSON.parse(latest.body).id!==id)return false
let result=await db.prepare(removeSQL).bind(key,key,token,key,rev).run()
return result.meta.changes>0
}
