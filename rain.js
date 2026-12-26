'use strict';
// ---------- rain (a dust storm on Mars) and the Duckworth-Lewis-Stern method, Standard Edition: the table and formula the ICC publishes for use without its computer
const DLS=(()=>{
  // resources left, in per cent: a row for each number of overs left from 50 to 0, a column for each number of wickets lost from 0 to 9
  const TXT=`1000 934 851 749 627 490 349 220 119 47|991 926 845 744 625 489 349 220 119 47|981 917 838 740 622 488 349 220 119 47|971 909 832 735 619 486 349 220 119 47|961 900 825 730 616 485 348 220 119 47|950 891 818 725 613 484 348 220 119 47|939 882 810 720 610 483 348 220 119 47|928 873 803 714 607 481 347 220 119 47|917 863 795 709 603 479 347 220 119 47|905 853 787 703 599 478 346 220 119 47|893 842 778 696 595 476 346 220 119 47|880 831 769 690 591 474 345 220 119 47|867 820 760 683 587 471 345 219 119 47|854 809 750 676 582 469 344 219 119 47|841 797 741 668 577 466 343 219 119 47|827 785 730 660 572 464 342 219 119 47|813 772 720 652 566 461 341 219 119 47|798 759 709 644 560 458 340 219 119 47|783 746 697 635 554 454 339 219 119 47|767 732 686 625 548 451 337 219 119 47|751 718 673 616 541 447 336 218 119 47|735 703 661 605 534 442 334 218 119 47|718 688 648 595 526 438 332 218 119 47|701 672 634 584 518 433 330 217 119 47|683 656 620 572 509 428 328 217 119 47|665 639 605 560 500 422 326 216 119 47|646 622 590 547 490 416 323 216 119 47|627 604 574 534 480 409 320 215 119 47|607 586 558 520 470 402 316 214 119 47|587 567 541 506 458 394 312 213 119 47|566 548 524 491 446 386 308 212 119 47|544 528 505 475 434 377 303 211 119 47|522 507 486 459 420 368 298 209 119 47|499 485 467 441 406 358 292 207 119 47|476 463 447 423 391 347 285 205 118 47|452 441 426 405 376 335 278 202 118 47|427 417 404 385 359 322 270 199 118 47|402 393 381 365 342 308 261 195 117 47|376 368 358 343 323 294 251 190 116 47|349 342 334 321 304 278 240 185 115 47|321 316 308 298 283 261 228 179 114 47|293 289 282 274 261 242 214 171 112 47|264 260 255 248 238 223 199 162 109 47|234 231 227 222 214 201 182 152 105 47|203 201 198 194 188 178 164 139 101 46|172 170 168 165 161 154 143 125 94 46|139 138 137 135 132 127 120 107 84 45|106 105 104 103 102 99 95 87 72 42|72 71 71 70 70 68 66 62 55 37|36 36 36 36 36 35 35 34 32 25|0 0 0 0 0 0 0 0 0 0`;
  const R=TXT.split('|').map(r=>r.split(' ').map(x=>x/10)).reverse(),G50=245;
  // balls left and wickets lost out of ten. Part overs are read between the two whole overs
  const left=(balls,w)=>{if(w>9||balls<=0)return 0;w=Math.max(0,w);const o=Math.min(50,balls/6),a=Math.floor(o),b=Math.ceil(o);return R[a][w]+(R[b][w]-R[a][w])*(o-a)};
  const target=(S,R1,R2)=>Math.floor((Math.abs(R1-R2)<1e-6?S:R2<R1?S*R2/R1:S+(R2-R1)*G50/100)+1+1e-9);
  return{left,target,G50}})();
const RAIN=(()=>{const el=i=>document.getElementById(i),MIN={50:20,20:5,10:3,5:2,2:1};let pct=0,live=null,shared=null,snd=null,wet=0,want=0;
  const word=()=>S.v==4?'dust storm':'rain',Word=()=>S.v==4?'Dust storm':'Rain',ov=b=>floor(b/6)+(b%6?'.'+b%6:''),overs=b=>ov(b)+(b==6?' over':' overs');
  // a side with three wickets for the innings is treated like a side of ten that has already lost seven
  const lost=w=>10-min(10,G.wmax)+w,rn=()=>G.mt&&G.mt.rn;
  // the weather for the whole match is settled at the toss; both phones in a live match get the same numbers
  function make(){const p=shared?shared.p:pct,sd=shared?shared.s:floor(random()*1e9),r=seeded(sd,31);shared=null;const N=G.ov,plan=[];if(S.v==5)return{p:0,plan,n1:N*6,n2:N*6,cut1:0,cut2:0,hit:0,end:'',log:[],gw:sd}; // the gully plays on through anything, and nobody chooses the weather
    
    if(r()*100<p){const n=r()<.28&&N>2?2:1;let from=0;for(let k=0;k<n;k++){const u=r(),L=r()<.10?99:max(1,Math.round(N*mix(.12,.62,r())));
        if(!from&&u<.45)plan.push({i:1,b:max(1,floor(N*6*mix(.15,.85,r()))),L});else if(!from&&u<.60){plan.push({i:1,b:1e4,L});from=1}else{plan.push({i:2,b:max(1,floor(N*6*mix(.12,.62,r()))),L});from=1}}plan.sort((a,b)=>a.i-b.i||a.b-b.b)}
    return{p,plan,n1:N*6,n2:N*6,cut1:0,cut2:0,hit:0,end:'',log:[]}}
  const floor_=()=>(MIN[G.ov]||1)*6;
  // resources: what each side was given to bat with
  const R1=()=>DLS.left(G.ov*6,10-min(10,WK()))-rn().cut1,R2=()=>DLS.left(rn().n2,10-min(10,WK()))-rn().cut2;
  const target=S1=>rn()&&rn().hit?DLS.target(S1,R1(),R2()):S1+1;
  // what one break does. The overs lost come off both sides equally before the change of innings, and off the chasing side after it
  function apply(e){const m=rn(),b=G.balls,first=G.mt.inn==1,w=lost(G.wk);m.hit++;e.done=1;const o={was:G.max,b,tgt0:G.target,L:e.L};
    if(first&&!e.gap){const N=G.max/6,n=N-Math.ceil(e.L/2);if(n*6>b&&n*6>=floor_()){m.cut1+=DLS.left(G.max-b,w)-DLS.left(n*6-b,w);G.max=m.n1=m.n2=n*6;recap();o.k='shorter'}
      else{const n2=min(floor(b/6),floor(2*N-e.L-Math.ceil(b/6)))*6;if(b>=floor_()&&n2>=floor_()){m.cut1+=DLS.left(G.max-b,w);G.max=m.n1=b;m.n2=n2;o.k='closed'}else{m.end='none';o.k='none'}}}
    else if(first){const n2=m.n2-e.L*6;if(n2>=floor_()){m.n2=n2;o.k='chase'}else{m.end='none';o.k='none'}}
    else{const n=G.max-e.L*6,S1=G.mt.c1.runs;if(n>b&&n>=floor_()){m.cut2+=DLS.left(G.max-b,w)-DLS.left(n-b,w);G.max=n;G.target=target(S1);recap();o.k='target'}
      else if(b>=floor_()){m.cut2+=DLS.left(G.max-b,w);G.max=b;G.target=target(S1);m.end='par';o.k='par'}else{m.end='none';o.k='none'}}
    o.R1=R1();o.R2=R2();m.log.push(o);return o}
  // the computer's bowlers: nobody goes over a fifth of the new length if it can be helped, and nobody bowls two in a row
  function recap(){if(!G.sched)return;const at=Math.ceil(G.balls/6),n=Math.ceil(G.max/6),cap=max(1,Math.ceil(n/5)),c=[0,0,0,0,0],q=G.sched.slice(0,at);q.forEach(k=>c[k]++);for(let i=at;i<n;i++){const pr=q[i-1],L=[0,1,2,3,4].filter(k=>k!=pr).sort((a,b)=>(c[a]>=cap)-(c[b]>=cap)||(G.sched[i]===a?-1:G.sched[i]===b?1:0)||c[a]-c[b]);q.push(L[0]);c[L[0]]++}G.sched=q}
  const due=gap=>{const m=rn();if(!m||m.end)return null;return m.plan.find(e=>!e.done&&e.i==G.mt.inn&&(gap||G.balls>=e.b))||null};
  // called between balls: true if play has stopped
  function hit(then){const e=due(false);if(!e||G.balls>=G.max)return false;stop(e,then);return true}
  function stop(e,then){const o=apply(e);G.st='hold';G.t=0;S.ball.on=0;want=1;sound(1);clearTimeout(msgT);$('msg').className='';G.q=[{d:1e9,ask:1,f:t=>{S.star=false;solo=99;S.dof=0;S.cover=ss(.6,2.6,t);const a=-.5+t*.02;return{e:[sin(a)*24,6.5+t*.05,-16+cos(a)*3],c:[0,1.5,16],f:port()?56:44}}}];tone(90,.5,1.6,38,'sine');live={o,then,t:0,k:0};
    el('rnh').textContent=Word()+' stops play';say(['The covers are on and everyone has gone off.'],[]);el('rng').textContent='Skip the wait';el('rnp').hidden=false;clearTimeout(live.T);live.T=setTimeout(news,calm?600:5200)}
  const say=(a,how)=>{const d=el('rnb');d.textContent='';a.forEach((t,i)=>{const p=document.createElement('p');p.textContent=t;if(i==0&&how.length)p.className='eq';d.append(p)});if(how.length){const q=document.createElement('details'),s=document.createElement('summary');s.textContent='How this was worked out';q.append(s);how.forEach(t=>{const p=document.createElement('p');p.textContent=t;q.append(p)});d.append(q)}};
  const pc=x=>x.toFixed(1)+'%',me=()=>G.side=='bat'?'You':'They';
  function how(o,S1){if(S1==null)return['Duckworth-Lewis-Stern treats overs and wickets left as resources. The side batting first has lost some, and that will be allowed for when the target is set.','Resources for the side batting first are now '+pc(o.R1)+' of a full 50 overs.'];const t=DLS.target(S1,o.R1,o.R2);return['Overs and wickets left are counted as resources, as a share of a full 50 overs.','Side batting first: '+S1+' runs with '+pc(o.R1)+'.','Side batting second: '+pc(o.R2)+'.',abs(o.R1-o.R2)<1e-6?'Both sides have the same, so the target does not change.':o.R2<o.R1?S1+' x '+o.R2.toFixed(1)+' / '+o.R1.toFixed(1)+' = '+(S1*o.R2/o.R1).toFixed(1)+', so the target is '+t+'.':S1+' + ('+o.R2.toFixed(1)+' - '+o.R1.toFixed(1)+') x '+DLS.G50+' / 100 = '+(S1+(o.R2-o.R1)*DLS.G50/100).toFixed(1)+', so the target is '+t+'.']}
  function news(){if(!live||live.k)return;live.k=1;clearTimeout(live.T);const o=live.o,m=rn(),W=word(),n=min(o.L,99),gone=n>90?'There is no more time to play.':n+(n==1?' over is':' overs are')+' lost.';let t='Back to the middle';
    if(o.k=='shorter'){el('rnh').textContent='The match is shorter';say([overs(G.max)+' a side now','The '+W+' has gone. '+gone+' The powerplay and the bowlers\' limits have been worked out again.',G.side=='bat'?'You have '+(G.max-G.balls)+' balls left to set a target.':'They have '+(G.max-G.balls)+' balls left.'],how(o))}
    else if(o.k=='closed'){el('rnh').textContent='The innings is over';say([(G.side=='bat'?'You finish':'They finish')+' on '+G.runs+'/'+G.wk+' after '+ov(G.balls)+' overs',gone+' There is only time for the other side to bat, for '+overs(m.n2)+'.'],how(o));t='Carry on'}
    else if(o.k=='chase'){const T_=target(G.runs);el('rnh').textContent='The chase is shorter';say([(G.side=='bat'?'They need ':'You need ')+T_+' from '+overs(m.n2),'The '+W+' came between the innings. '+gone],how(o,G.runs));t='Carry on'}
    else if(o.k=='target'){const nd=G.target-G.runs;el('rnh').textContent='New target: '+G.target;say([nd<=0?me()+' are already past it':(G.side=='bat'?'You need ':'They need ')+nd+' from '+(G.max-G.balls)+' balls',gone+' The innings is now '+overs(G.max)+' long. The target was '+o.tgt0+'.'],how(o,G.mt.c1.runs))}
    else if(o.k=='par'){el('rnh').textContent='No more play';say(['The par score was '+(G.target-1)+', and '+(G.side=='bat'?'you':'they')+' have '+G.runs,'The match is decided on the score at this moment.'],how(o,G.mt.c1.runs));t='See the result'}
    else{el('rnh').textContent='No result';say(['The match is called off','Both sides need '+overs(floor_())+' for a result, and there is no time for that.'],[]);t='See the scorecard'}
    let c=14;el('rng').textContent=t+(G.mp?' ('+c+')':'');clearInterval(live.C);if(G.mp)live.C=setInterval(()=>{if(--c<=0)back();else el('rng').textContent=t+' ('+c+')'},1000)}
  function back(){if(!live)return;if(!live.k){news();return}const l=live;live=null;clearInterval(l.C);clear();G.q=[];const k=l.o.k;
    if(k=='par'||k=='none'||k=='closed'||k=='target'&&G.runs>=G.target){finish();return}l.then()}
  function clear(){el('rnp').hidden=true;solo=-1;S.star=true;S.cover=0;want=0;sound(0)}
  function off(){if(live){clearTimeout(live.T);clearInterval(live.C);live=null}clear();wet=0;S.wet=0}
  // the change of innings: rain that had not come by the end of the first innings comes now
  function gap(then){const e=due(true);if(!e)return false;e.gap=1;stop(e,then);return true}
  // an innings that is skipped still gets its weather
  function quick(){const e=due(false);if(!e)return false;const o=apply(e);return o.k!='shorter'&&o.k!='target'||G.mt.inn==2&&G.runs>=G.target}
  // the second innings starts with what is left
  function enter(){const m=rn();if(!m)return;G.max=G.mt.inn==1?m.n1:m.n2;if(G.mt.inn==2)G.target=target(G.mt.c1.runs);if(m.hit)recap()}
  // ---------- the meter: the chance of rain in what is left of the match, climbing as the clouds come over
  function chance(){const m=rn();if(!m||m.end)return 0;const T_=2*m.n1,done=G.mt.inn==1?G.balls:m.n1+G.balls,rest=clamp(1-done/T_),e=m.plan.find(q=>!q.done);let v=m.p*(.35+.65*rest);if(e&&e.i==G.mt.inn){const d=e.b-G.balls,near=max(3,G.ov*1.2);if(d<=near)v=max(v,mix(96,m.p,clamp(d/near)))}else if(!e&&m.p<100)v*=.6+.4*abs(sin(done*.31));return Math.round(clamp(v,0,99)/5)*5}
  function meter(){const b=el('rnm'),m=rn(),on=!!(m&&m.p>0)&&document.body.className=='play';b.hidden=!on;if(!on)return;const c=live?100:chance();b.firstChild.textContent=(S.v==4?'Storm ':'Rain ')+c+'%';b.lastChild.firstChild.style.width=c+'%';if(!live)want=clamp((c-45)/110)}
  // the gully's weather: it makes its own mind up, and changes it every over or so. 0 sun, 1 clouds, 2 drizzle, 3 a proper downpour
  let gw=-1;function lane(){const m=rn();if(S.v!=5||!m||m.gw==null||document.body.className!='play')return-1;const o=floor(((G.mt.inn-1)*G.ov*6+G.balls)/8),r=seeded(m.gw+floor(o/2)*7919,5)();return r<.42?0:r<.66?1:r<.84?2:3}
  function tick(dt){if(S.v==5){const k=lane();if(k!=gw){if(gw>=0&&k>=0){if(k>1&&gw<2)setTimeout(()=>G.st!='end'&&msg('Rain','nobody is going in','',1500),900);else if(k<2&&gw>1)setTimeout(()=>G.st!='end'&&msg('Rain stops','the lane is still wet','',1500),900)}gw=k;sound(k>1)}want=[0,.38,.62,.92][max(0,k)];wet+=clamp(want-wet,-dt*.22,dt*.35);S.wet=wet;const p=[0,0,.34,.85][max(0,k)];S.pour=(S.pour||0)+clamp(p-(S.pour||0),-dt*.4,dt*.4);return}if(gw>=0){gw=-1;sound(0);want=0}wet+=clamp(want-wet,-dt*.35,dt*.5);S.wet=wet;S.pour=live?min(1,(S.pour||0)+dt*.8):max(0,(S.pour||0)-dt*.9)}
  function sound(on){if(!AC||!audio.noise)return;if(on&&!snd){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=audio.noise;s.loop=true;f.type=S.v==4?'bandpass':'highpass';f.frequency.value=S.v==4?260:1500;g.gain.value=0;s.connect(f).connect(g).connect(MIX);s.start();g.gain.setTargetAtTime(S.v==4?.30:.075,AC.currentTime,.8);snd={s,g}}else if(!on&&snd){const q=snd;snd=null;q.g.gain.setTargetAtTime(0,AC.currentTime,.5);q.s.stop(AC.currentTime+3)}}
  function ui(){const i=el('rnr');if(!i)return;i.value=pct;i.style.setProperty('--p',pct+'%');el('rnv').textContent=pct?pct+'%':'none, clear skies';VN.ui()}
  function init(){pct=clamp(Math.round((store('nn_rain')??20)/5)*5,0,100);el('rnr').oninput=()=>{pct=+el('rnr').value;store('nn_rain',pct);ui();MP.share()};el('rng').onclick=back;ui()}
  return{make,hit,gap,quick,enter,target,apply,off,meter,tick,init,chance,ui,recap,min:floor_,get pct(){return pct},set pct(v){pct=v;ui()},set shared(v){shared=v},get live(){return live},news,back}})();
