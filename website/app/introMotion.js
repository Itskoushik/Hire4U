const clamp=n=>Math.max(0,Math.min(1,n))
const ease=n=>1-(1-clamp(n))**3
// Logo coordinates are measured at half the source resolution.
const letters=[
 [[85,60],[287,60],[287,291],[85,291]],
 [[287,60],[355,60],[355,291],[287,291]],
 [[355,60],[490,60],[490,116],[454,184],[452,291],[355,291]],
 [[490,116],[610,116],[610,291],[452,291],[454,184]],
 [[610,60],[770,60],[770,291],[610,291]],
 [[770,60],[950,60],[950,291],[770,291]]
]
export function frame(ctx,[logo,girl,man],t){
 const scale=ctx.canvas.width/1500
 ctx.setTransform(scale,0,0,scale,0,0)
 ctx.clearRect(0,0,1500,550)
 ctx.imageSmoothingQuality='high'
 const pan=clamp((t-1300)/2940)
 ctx.translate(445*(1-pan*pan*(3-2*pan)),0)
 function shadow(x,w,alpha){
  ctx.save();ctx.translate(x,442);ctx.scale(w,10)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(31,20,70,'+alpha+')');g.addColorStop(1,'rgba(31,20,70,0)')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function spark(x,y,k){
  if(k<0||k>=1)return
  ctx.save();ctx.translate(x,y-27*k);ctx.rotate(k*.9)
  ctx.fillStyle='#7052ec';const r=12*Math.sin(Math.PI*k)
  ctx.beginPath()
  for(let i=0;i<8;i++){const d=i%2?r*.27:r;ctx.lineTo(Math.cos(i*Math.PI/4)*d,Math.sin(i*Math.PI/4)*d)}
  ctx.fill();ctx.restore()
 }
 letters.forEach((points,i)=>{
  const a=t-[1860,2110,2480,2940,3390,3930][i]
  if(a<0)return
  const p=clamp(a/460),impact=a-460
  const arc=(start,length)=>{const u=clamp((impact-start)/length);return 4*u*(1-u)}
  const squash=.075*arc(0,75)+.036*arc(425,55)+.016*arc(686,42)
  const y=-455*(1-p*p)-58*arc(75,350)-17*arc(480,206)-4*arc(728,124)
  const x=(points[0][0]+points[1][0])/2
  shadow(145+x*1.2,128,p*.13)
  ctx.save();ctx.translate(145+1.2*x,100+y+330*squash);ctx.scale(1.2*(1+squash*.36),1.2*(1-squash))
  ctx.rotate((i%2?1:-1)*.14*(1-p));ctx.translate(-x,0)
  ctx.beginPath();points.forEach(([u,v])=>ctx.lineTo(u,v));ctx.closePath();ctx.clip()
  ctx.drawImage(logo,0,0,1024,341);ctx.restore()
  spark(145+1.2*x+25,170,(a-460)/390)
 })
 // Each transition has four intermediate drawings between its key poses.
 function tween(base,link,from,to,p){
  const step=Math.round(clamp(p)*5)
  return step===0?from:step===5?to:base+4*link+step-1
 }
 function draw(sheet,index,x,y){
  const trim=sheet===girl?12:1
  ctx.drawImage(sheet,index%6*360+trim,Math.floor(index/6)*540,360-2*trim,540,x-150+trim/1.2,y-450,300-2*trim/1.2,450)
 }
 const contact=5430
 const cycle=(t-1520)/315
 let g=t<810?0:t<1050?tween(8,0,0,1,(t-810)/240):
 t<1220?tween(8,1,1,2,(t-1050)/170):t<1370?tween(8,2,2,3,(t-1220)/150):
 t<1520?tween(8,3,3,4,(t-1370)/150):tween(8,4,4,5,.5-.5*Math.cos(cycle*2*Math.PI))
 for(const moment of [2470,3730])if(Math.abs(t-moment)<125)g=tween(8,5,4,6,1-Math.abs(t-moment)/125)
 if(t>contact-175)g=tween(8,6,4,7,(t-contact+175)/195)
 shadow(147,127,.19)
 draw(girl,g,147,451+Math.sin(t/250)*1.7)
 if(t<1020){
  const cx=257+102*ease((t-360)/360)
  ctx.save();ctx.globalAlpha=clamp((1020-t)/260)
  for(let i=0;i<3;i++){
   ctx.fillStyle='#7761f4'
   ctx.beginPath();ctx.arc(cx+i*14,76-7*Math.max(0,Math.sin(t/88-i)),4,0,7);ctx.fill()
  }
  ctx.restore()
 }
 const n=clamp((t-1860)/2360)*16
 const progress=n/16
 const glide=progress<.1?5*progress**2:progress>.9?.9-5*(1-progress)**2:progress-.05
 const center=459+880*glide/.9-40*ease((t-4980)/450)
 let f
 if(t<1260)f=tween(15,0,0,1,Math.min((t-335)/265,(1210-t)/265))
 else if(t<1520)f=tween(15,1,0,2,(t-1260)/260)
 else if(t<1720)f=tween(15,2,2,3,(t-1520)/200)
 else if(t<1860)f=tween(15,3,3,4,(t-1720)/140)
 else if(n<16){
  const i=Math.floor(n)%4
  f=tween(15,n>=15?8:4+i,4+i,n>=15?8:4+(i+1)%4,n%1)
 }else{
  const times=[4220,4410,4600,4850,5050,5200,contact]
  f=14
  for(let i=0;i<6;i++)if(t<times[i+1]){
   f=tween(15,9+i,8+i,9+i,(t-times[i])/(times[i+1]-times[i]))
   break
  }
 }
 shadow(center,135-40*ease((t-1400)/460),.18)
 draw(man,f,center,451-4*ease((t-1510)/350)-6*Math.sin(n*Math.PI/2)**2)
 spark(1214,172,(t-contact)/520)
}
export function animateIntro(canvas,done,ready,failed){
 let raf,stopped=false
 const ctx=canvas.getContext('2d')
 if(!ctx){failed();return ()=>{}}
 const assets=['hire4u','h4-typing-flow','h4-stride-flow'].map(name=>{
  const img=new Image();img.src='/'+name+'.webp';return img
 })
 Promise.all(assets.map(img=>img.decode())).then(()=>{
  if(stopped)return
  canvas.width=Math.min(3840,Math.ceil(canvas.clientWidth*devicePixelRatio))
  canvas.height=Math.round(canvas.width*550/1500)
  const start=performance.now()
  function render(now){
   if(stopped)return
   const elapsed=Math.max(0,now-start)
   // Give the physical actions more time without extending the closing hold.
   const t=elapsed<1350?elapsed*1200/1350:elapsed<6350?1200+(elapsed-1350)*4230/5000:elapsed-920
   frame(ctx,assets,t)
   const end=7850
   canvas.style.opacity=String(Math.min(ease(elapsed/230),clamp((end-elapsed)/270)))
   if(elapsed>=end)done()
   else raf=requestAnimationFrame(render)
  }
  render(start)
  ready()
 }).catch(()=>{if(!stopped)failed()})
 return ()=>{stopped=true;cancelAnimationFrame(raf)}
}
