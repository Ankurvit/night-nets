'use strict';
// ---------- two friends on the same side: the computer bowls the other side's innings for them. Both have to agree, either can stop it or go straight to the end.
// The phone whose over it is still makes the ball up and sends it, so nothing about the lockstep changes. Only the clock runs three times as fast.
const AU=(()=>{const el=i=>document.getElementById(i);let on=false,st='',want=0,go=null,w=0;
  const can=()=>!!(MP.on&&G.mp&&G.co&&G.side=='bowl'&&G.mt),fast=()=>on&&can(),send=(a,d)=>MP.send('au',{a,...d});
  const off=()=>{on=false;st='';want=0;go=null;w=0;ui()};
  function set(v){on=v;st='';want=0;w=0;if(can()){if(v&&!el('sb').hidden&&/^End of over/.test(el('sbt').textContent))MATCH.shut();if(G.aim)MATCH.ready()}ui()}
  function ask(){if(!can()||on)return;if(st=='asked'){yes();return}st='sent';send('ask');ui()}
  function yes(){if(st!='asked')return;send('yes');set(true)}
  function no(){st='';send('no');ui()}
  function stop(){if(!on)return;send('stop');set(false)}
  function skip(){if(!fast()||want)return;want=1;send('skip');ui()}
  function heard(m){const a=m.a;if(!G.co)return;if(a=='ask'){if(on)send('yes');else if(st=='sent'){send('yes');set(true)}else{st='asked';tone(660,.14,.12,880);ui()}}
    else if(a=='yes'){if(st=='sent')set(true)}else if(a=='no'){if(st=='sent'){st='';msg('Not now',MP.name+' wants to bowl','',1500);ui()}}
    else if(a=='stop'){if(on){set(false);msg('Your bowlers again',MP.name+' has stopped autoplay','',1600)}else st=''}
    else if(a=='skip'){if(on){want=1;ui()}}
    else if(a=='go'){const n=v=>Number.isFinite(+v)?+v:0;go={n:n(m.n),seed:n(m.seed)>>>0,bwl:clamp(n(m.bwl)|0,0,10),last:m.last==null?undefined:clamp(n(m.last)|0,0,10)}}}
  // the rest of the innings at once: both phones start from the same ball with the same numbers
  function run(m){off();G.mt.bwl=m.bwl;G.mt.last=m.last;G.aim=false;MATCH.simulate(G.max,seeded(m.seed,3))}
  // while a ball is being chosen. True when it has been taken care of
  function tick(dt){if(!can())return false;if(go&&go.n==MP.n){run(go);return true}if(!on||!MP.myOver()||!MP.peerReady())return false;if(want){const m={n:MP.n,seed:floor(random()*1e9),bwl:G.mt.bwl,last:G.mt.last};send('go',m);run(m);return true}w+=dt;if(w<.6)return false;w=0;MATCH.autoBall();return true}
  // between two balls nobody has to tap: celebrations are cut short, the ball is not fetched, and a review is only taken when it is worth it
  function hurry(){if(!fast())return;if(FT.now){FT.now.skip();return}const A=DRS.A;if(A&&A.open&&MP.L.lead){A.truth!=A.given&&!A.uc&&random()<.7?G.review():G.leave();return}const q=G.q[0];if((G.st=='hold'||G.st=='scene')&&q&&!q.ask&&!MP.L.on&&q.d<900&&G.t>.6)G.t=99}
  function ui(){const b=el('aub');if(!b)return;const s=can()&&document.body.className=='play';b.hidden=!s;if(!s)return;b.className='hud'+(st=='asked'?' q':'');el('aut').hidden=st!='asked';el('aut').textContent=MP.name+' wants to autoplay their innings';
    el('au1').textContent=on?(want?'Skipping':'Skip to the end'):st=='asked'?'Yes, autoplay':st=='sent'?'Waiting for '+MP.name:'Autoplay their innings';el('au2').hidden=!(on||st=='asked');el('au2').textContent=on?'Bowl again':'No, we bowl'}
  const one=()=>on?skip():ask(),two=()=>on?stop():no();
  function init(){el('au1').onclick=one;el('au2').onclick=two}
  return{can,fast,off,ask,yes,no,stop,skip,heard,tick,hurry,ui,init,one,two,get on(){return on},get st(){return st}}})();
//@0.49.0
