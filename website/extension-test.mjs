import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {handle} from './app/extension-store.js'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('drizzle/0002_round_speedball.sql','utf8'))
const db={prepare:q=>({bind:(...params)=>({first:()=>sql.prepare(q).get(...params),run:()=>({meta:sql.prepare(q).run(...params)})})})}
const call=(userId,body,site='same-origin')=>handle(new Request('https://localhost/api/extension',{method:body?'POST':'GET',headers:{'sec-fetch-site':site,'x-hire4u':'panel','content-type':'application/json'},body:JSON.stringify(body)}),{userId},db)
const one={owner:'one',revision:0,data:{books:[{name:'A'}]}}
assert.equal((await call(null)).status,401)
assert.equal((await call('one',one,'cross-site')).status,403)
assert.equal((await call('two',one)).status,403)
assert.equal((await call('one',one)).status,200)
assert.equal((await call('one',one)).status,409)
assert.deepEqual((await (await call('two')).json()).data,{})
assert.deepEqual((await (await call('one')).json()).data,one.data)
assert.equal((await call('one',{...one,revision:1})).status,200)
assert.equal((await call('one',{...one,revision:1})).status,409)
console.log('PASS')
