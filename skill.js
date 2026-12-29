'use strict';
// ---------- what each player in a team of eleven is good at. Stars go from 1 to 5 in halves. One star is free, everything above it counts in full, and a team may not go over the limit
const STARS=(()=>{const LIMIT=40,TYPE_={fast:'Fast',medium:'Medium',off:'Off spin',leg:'Leg spin'},BALLS={fast:['none','ins','out'],medium:['none','ins','out'],off:['none','off'],leg:['none','leg']};
  const RB=[4,4,3.5,3.5,3,3,3,1,1,1,1],RW=[1,1,1,1,1,3,3,3,2.5,2.5,2],BT=['medium','off','medium','leg','medium','medium','medium','fast','leg','off','fast'];
  const base=i=>({rb:RB[i],rw:RW[i],bt:BT[i],bh:i==9||i==3?'l':'r',kp:i==5});
  const half=(v,d=1)=>Number.isFinite(+v)?clamp(Math.round(+v*2)/2,1,5):d,cost=s=>s>1?s:0,weight=p=>cost(p.rb)+cost(p.rw),total=L=>L.reduce((a,p)=>a+weight(p),0);
  const tidy=p=>({rb:half(p.rb),rw:half(p.rw),bt:TYPE_[p.bt]?p.bt:'medium',bh:p.bh=='l'?'l':'r',kp:!!p.kp});
  const has=p=>!!p&&p.rb!=null,up=(s,k)=>1+(s-3)*k;
  // three stars is an ordinary club player, and plays exactly as the level says
  const win=p=>has(p)?up(p.rb,.15):1,power=p=>has(p)?up(p.rb,.05):1,legs=p=>has(p)?up(p.rb,.02):1;
  const sweep=p=>has(p)?up(p.rw,.14):1,pace=p=>has(p)?up(p.rw,.045)*(p.bt=='fast'?1.05:p.bt=='medium'?.94:1):1,bend=p=>has(p)?up(p.rw,.20):1,sting=p=>has(p)?up(p.rw,.07):1,gloves=p=>has(p)?up(p.rw,.10):1;
  const balls=p=>has(p)?BALLS[p.bt]||BALLS.medium:null,keeper=L=>L.find(p=>p.kp)||null;
  const n=s=>String(s),say=p=>has(p)?'Bat '+n(p.rb)+(p.hand=='l'?' (left)':'')+', '+(p.kp?'keeper '+n(p.rw):TYPE_[p.bt].toLowerCase()+' '+n(p.rw)+(p.bh=='l'?' (left)':'')):'';
  // a change that would take the team over the limit is not made
  function set(L,i,k,v){const p=L[i],was=p[k];p[k]=half(v);if(p[k]>was&&total(L)>LIMIT){p[k]=was;return false}return true}
  const free=(p,k,v)=>{p[k]=half(v);return true}; // on the bench nothing counts
  function glove(L,i){L.forEach((p,k)=>p.kp=k==i)}
  return{LIMIT,TYPE:TYPE_,base,half,cost,weight,total,tidy,has,win,power,legs,sweep,pace,bend,sting,gloves,balls,keeper,say,set,free,glove}})();
//@0.45.6
