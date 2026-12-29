export default function City(){
return <svg className="city" viewBox="0 0 490 235" fill="none" aria-hidden="true">
<defs>
<pattern id="grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" stroke="#8daef9" opacity=".4"/></pattern>
<linearGradient id="building" x2=".3" y2="1"><stop stopColor="#fbfdff"/><stop offset="1" stopColor="#bacfff"/></linearGradient>
<linearGradient id="glass" x2=".6" y2="1"><stop stopColor="#fafcff" stopOpacity=".77"/><stop offset="1" stopColor="#759ffc" stopOpacity=".52"/></linearGradient>
</defs>
<circle cx="264" cy="189" r="169" fill="#d9e6ff"/><path fill="url(#grid)" d="M20 0h470v235H20z"/>
<g stroke="#7f9ff6"><path strokeDasharray="4 5" d="M40 191V79h104V29h179v58h119v113M224 9v205"/>{[[40,79],[144,29],[323,29],[442,87],[224,52]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="white"/>)}
<path fill="#f8fbff" d="M350 61q4-10 14-9c4-20 32-19 35 0q14-2 17 9zM57 112q3-8 12-8c4-15 23-14 27 0q9-1 12 8z"/></g>
{[[79,145,44,4],[360,114,49,4],[406,164,52,5],[132,96,56,4],[196,49,71,6],[274,100,54,4],[98,169,56,4],[158,140,63,5]].map(([x,y,w,n],i)=><g key={x} transform={'translate('+x+' '+y+')'} stroke="#517aec" strokeWidth="1" opacity={i<3?.55:1}>
<path d={'M0 240V15L'+w+' 0v240'} fill="url(#building)"/>
<path d={'M'+w+' 0l25 12v240h-25z'} fill="#88adff"/>
{Array.from({length:Math.floor((236-y)/12)},(_,j)=><g key={j} transform={'translate(0 '+(j*12+22)+')'}><path d={'M'+(w+4)+' -14l17 8v4l-17-8z'} fill="#507be8"/>{Array.from({length:n},(_,k)=><rect key={k} transform={'skewY('+(-Math.atan(15/w)*57.3)+')'} x={5+k*(w-6)/n} width={(w-7)/n-4} height="6" fill={i===4?'#6996ff':'#a6c2ff'}/>)}</g>)}</g>)}
{[55,73,130,235,423,445].map((x,i)=><g key={x} stroke="#4578ed"><ellipse cx={x} cy={212-i%2*14} rx="11" ry={20+i%2*12} fill="#9cbcff"/><path d={'M'+x+' 235v-37m0 17l7-9'}/></g>)}
<g transform="translate(305 146) rotate(-42)" stroke="#234ccd"><rect x="-12" y="64" width="24" height="74" rx="10" fill="#3461f2" strokeWidth="2"/><path d="M-6 76v50" stroke="#b8cdff" strokeWidth="3"/><rect x="-9" y="56" width="18" height="17" fill="#afceff"/><circle r="65" fill="none" stroke="#3868ef" strokeWidth="13"/><circle r="57" fill="url(#glass)" stroke="white" strokeWidth="3"/><path d="M-45 12Q-53-14-33-34" stroke="white" strokeWidth="5" strokeLinecap="round"/></g></svg>}
