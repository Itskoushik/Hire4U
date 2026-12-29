'use client'
import {useEffect,useState} from 'react'
import './welcome.css'
export default function Welcome({children}){
 const [user,setUser]=useState(null)
 const [open,setOpen]=useState(false)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  fetch('/api/extension?meta=1',{headers:{'x-hire4u':'panel'},cache:'no-store'}).then(r=>r.json()).then(value=>{
   if(!value.email)throw Error()
   setUser(value)
   if(sessionStorage.getItem('hire4u-entered')===value.owner)setOpen(true)
  }).catch(()=>setFailed(true))
 },[])
 if(open&&user)return children(user,()=>setOpen(false))
 return <div className="h4entry">
 <section className="h4shell">
 <div className="h4scene" tabIndex={0} aria-label="Recruiters at work">
 <img className="activeScene" src="/typing.gif" loading="eager" fetchPriority="high" alt=""/><img className="idleScene" src="/desk.png" alt="Two recruiters working at their laptops"/>
 <div className="h4typing" aria-hidden="true"><i/><i/><i/></div>
 <div className="h4work" aria-hidden="true">{[1,2,3].map(x=><i key={x}/>)}</div>
 </div>
 <div className="h4copy">
 <img width="138" src="/hire4u.webp" alt="Hire4U"/>
 <h1>{user?'Welcome back':'Welcome to Hire4U'}</h1>
 <p>{user?'Continue to your hiring workspace.':'Research companies, define roles and review candidates in one workspace.'}</p>
 {user?<><div className="h4id">{user.email}</div>
 <button onClick={()=>{sessionStorage.setItem('hire4u-entered',user.owner);setOpen(true)}}>Open workspace</button>
 <a href="/signout-with-chatgpt?return_to=%2F">Sign out or change account</a></>:failed?<><a className="h4primary" href="/signin-with-chatgpt?return_to=%2F">Sign in or sign up with ChatGPT</a><p>Choose Continue with Google on the sign-in page if you use Google. Workspace access requires an invitation.</p></>:<p role="status">Checking your account…</p>}
 <details><summary>Forgot password?</summary><p>On the <a href="https://chatgpt.com/auth/login" target="_blank" rel="noreferrer">ChatGPT login page</a>, enter your email and select Forgot password. Check your inbox, then sign in again. For Google sign-in, use <a href="https://accounts.google.com/signin/recovery" target="_blank" rel="noreferrer">Google recovery</a>.</p></details>
 </div></section></div>
}
