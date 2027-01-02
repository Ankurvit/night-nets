'use strict';
// ---------- confidence. Everybody starts in the middle. It goes up and down with what happens on the pitch, and it changes how cleanly a batter hits and how well a bowler bowls: about fifteen in a hundred each way, never more.
// Kept in G.cf, so it is saved with the match. b and o hold one number from -1 to 1 for each batter and bowler, by name.
// On two phones the one that bowls sends its numbers with the ball and the other one takes them over, so both always work with the same ones
const CONF=(()=>{const el=i=>document.getElementById(i),r2=v=>Math.round(clamp(v,-1,1)*100)/100;
  const empty=()=>({b:{},o:{},d:0,m:0,ub:0,uo:0,f:null,fo:-1,lb:null}),cf=()=>G.cf&&G.cf.b&&G.cf.o?G.cf:G.cf=empty();
  const live=()=>G.mode!='nets'&&!SIR.on&&!!G.ro&&!!G.on&&!!G.ro[G.on[0]];
  // one player who bats for the whole team is still a new batter after every wicket
  const bk=()=>{const i=G.on[0],p=G.ro[i];return p.name+(G.team||G.side=='bowl'||G.mp?'':'#'+i)},ok=()=>MATCH.bowlerName();
  const bat=()=>live()?cf().b[bk()]||0:0,bowl=()=>live()?cf().o[ok()]||0:0;
  // a star keeps calm and gets over it sooner, a tail-ender loses his nerve quickly
  const stars=(p,k)=>STARS.has(p)?p[k]:3,who=()=>G.side=='bowl'||G.mp&&!G.co?MATCH.bowler():null;
  const add=(m,k,v,s)=>{m[k]=r2((m[k]||0)+v*(v<0?1.5-.17*(s-1):.80+.10*(s-1)))},addB=v=>add(cf().b,bk(),v,stars(G.ro[G.on[0]],'rb')),addO=v=>add(cf().o,ok(),v,stars(who(),'rw'));
  // ---------- what it does
  const win=()=>1+.15*bat(),power=()=>1+.07*bat(),edge=()=>1-.15*bat(),bend=()=>1+.15*bowl(),wild=()=>1-.15*bowl(),pace=()=>1+.03*bowl(),meter=()=>1+.15*bowl();
  // only at the very top, and only now and then: a batter who thinks everything goes for six
  const cocky=()=>bat()>.9;
  // the computer's bowler: a little quicker with more movement when things go well, a loose ball now and then when they do not
  function ball(b,R){const c=bowl(),q=R(),z=R();if(!live())return b;b={...b,kmh:b.kmh*pace(),bend:b.bend*bend()};if(q<-.22*c){b.pz=z<.5?mix(...LZ.full,z*2):mix(...LZ.short,z*2-1);b.lk=z<.5?'full':'short';b.ln=z<.5?0:-.42}else if(q<.15*c&&b.lk!='york'){b.pz=mix(...LZ.good,z);b.lk='good'}return b}
  // ---------- what changes it
  let drop=0;const dropped=()=>{drop=1};
  function after(r,txt,ran){if(!live())return;const c=cf(),w=W,got=r=='W'?ran:r,out=r=='W',run=txt=='RUN OUT',sw=!!w&&w.k!='x',beat=sw&&!w.hit&&w.k!='block',poor=sw&&w.hit==1&&w.k!='block',nerve=D&&(D.kmh>=138||D.pz>=7.5);let b=0,o=0;
    c.d=got||out?0:c.d+1;c.m=poor||beat?c.m+1:sw?0:c.m;
    if(got>=6){b+=.20;o-=.17}else if(got>=4){b+=.15;o-=.12}else if(got==1){b+=.07;o-=.02}else if(got>1){b+=.09;o-=.04}else if(!out)o+=.05;
    if(G.mile)b+=.15;
    if(!out){if(w&&w.edge){b-=.16;o+=.08}if(beat){b-=.10;o+=.05}if(c.m>2)b-=.12;if(c.d>2)b-=.10;if(nerve&&!got)b-=.07;if(txt=='NOT OUT'){b-=.13;o+=.03}if(drop){b-=.14;o-=.05}}else if(!run)o+=.30;
    drop=0;if(!out||run){if(b)addB(b);const k=bk(),v=c.b[k]||0;if(v<0&&b>=0)c.b[k]=r2(v+.015*stars(G.ro[G.on[0]],'rb'))}if(o)addO(o);if(out)c.d=c.m=0}
  const wide=()=>{if(live())addO(-.08)};
  // before every ball: a bowler who comes back after a rest has forgotten half of it, and a new field gives a little hope, once an over
  function pre(){if(!live())return;const c=cf(),n=floor(G.balls/6),k=ok();if(c.lb!=k){if(c.lb!=null&&(c.o[k]||0)<0)c.o[k]=r2(c.o[k]*.5+.04);c.lb=k}if(c.f!=null&&c.f!=G.fld&&c.fo!=n&&bowl()<.5){c.fo=n;addO(.07)}c.f=G.fld}
  // ---------- a talk. Once an innings the partner walks down the pitch, once an innings the captain goes to the bowler
  const SAY={b:[['Your partner','"Breathe. And stop waving at the crowd."'],['Your partner','"One ball at a time. And your shoe is open."'],['Your partner','"Singles. Just singles. I run, you smile."'],['Your partner','"My mother is watching. Please."'],['Your partner','"It is only a ball. A small, angry ball."'],['Your partner','"You are doing fine. Do not look at the scoreboard."']],
    o:[['The captain','"Same plan. But this time, the plan."'],['The captain','"Hit the pitch. The long brown thing there."'],['The captain','"Tea is in ten minutes. One wicket before the biscuits."'],['The captain','"They are more afraid than you. I hope."'],['The captain','"Your best ball. The one from the nets. The other one."']]};
  let last=-1;const line=s=>{const L=SAY[s];let i=floor(random()*L.length);if(i==last)i=(i+1)%L.length;last=i;return L[i]};
  const used=s=>s=='b'?cf().ub:cf().uo,mine=()=>G.side=='bat'?'b':'o',level=s=>s=='b'?bat():bowl();
  function lift(s){const c=cf();if(used(s))return false;if(s=='b'){c.ub=1;c.b[bk()]=r2(max(bat()+.35,.05));c.m=0}else{c.uo=1;c.o[ok()]=r2(max(bowl()+.35,.05))}return true}
  // the computer's pair does the same, by the same rule. Two friends on one side let their batters decide by themselves
  const alone=s=>G.co?true:G.mp?false:s!=mine();
  function open(){if(!live())return;pre();for(const s of['b','o'])if(alone(s)&&!used(s)&&level(s)<=-.5&&G.balls>5&&lift(s)&&G.st!='menu'){const L=line(s);later=[L[0]=='Your partner'?(s==mine()?L[0]:'His partner'):s==mine()?L[0]:'Their captain',L[1]]}ui()}
  let later=null,wish=0;
  const can=()=>{const s=mine();return live()&&!G.co&&!G.pause&&!G.hold&&!used(s)&&!wish&&level(s)<=-.25&&(s=='b'?G.st=='run'&&!!D&&!W&&!G.aim&&D.t<-.9||G.mp&&G.st=='run'&&G.aim:MATCH.aiming())};
  function talk(){if(!can())return false;const s=mine(),L=line(s);tone(520,.1,.08);if(G.mp){if(s=='b'){wish=1;MP.send('tk',{});msg(L[0],L[1],'',2600);ui();return true}lift(s);msg(L[0],L[1],'',2600);ui();return true}
    lift(s);G.st='scene';G.t=0;G.sk=0;scene=s;document.body.dataset.talk=s;const off=()=>{scene=0;delete document.body.dataset.talk};G.fin=()=>{off();newBall()};G.q=[{d:3.4,on:()=>{msg(L[0],L[1],'',3300)},f:(t,dt)=>{if(G.sk&&t>.3)G.t=99;return view(s,t,dt)},end:off}];ui();return true}
  let scene=0;
  function view(s,t,dt){S.dof=1;S.ball.on=0;if(s=='b'){S.star=true;const q=MEN[PT],k=ss(0,1.1,t);q.x=mix(1.9,.95,k)*G.H;q.z=mix(6.5,1.35,k);q.yw=atan2(star.x-q.x,star.z-q.z);q.lk=[star.x,1.6,star.z];q.t+=dt;ease(q,k<1?pRun(t*8,.35):pp({lean:4,nod:.10*sin(t*7),grip:[-.25,.86,.20],lh:[.20,1.14+.08*sin(t*6),.34],dir:[-.05,-.92,.35],face:[0,.3,1]}),dt,12);return calm?null:{e:[-2.3*G.H,1.7,4.6-t*.12],c:[.60*G.H,1.02,.75],f:port()?44:32,o:q.lk}}
    const a=MEN[0],q=MEN[3]&&FI(3)?MEN[3]:MEN[2],k=ss(0,1.0,t);q.x=mix(a.x+2.6,a.x+.95,k);q.z=mix(a.z-2.4,a.z-.5,k);q.yw=atan2(a.x-q.x,a.z-q.z);a.yw=atan2(q.x-a.x,q.z-a.z);a.lk=[q.x,1.6,q.z];q.lk=[a.x,1.6,a.z];ease(q,k<1?pRun(t*8,.35):pp({lean:5,nod:.10*sin(t*7),grip:[-.24,1.10+.10*sin(t*6),.34],lh:[.26,.95,.10]}),dt,12);ease(a,pp({lean:3,nod:.12,grip:[-.12,1.02,.24],lh:[.12,1.02,.24]}),dt,10);return calm?null:{e:[a.x+.25,1.6,a.z-4.3],c:[a.x+.47,1.05,a.z],f:port()?42:30,o:a.lk}}
  // ---------- two phones: the numbers travel with the ball. The other phone may have asked for a talk since the last one
  let asked=0;const ask=()=>{if(G.mp&&!G.co&&G.side=='bowl')asked=1};
  const give=()=>{if(!live())return null;if(asked){asked=0;lift('b')}const c=cf();return[bat(),bowl(),c.ub,c.uo,c.d,c.m]};
  function obey(a){if(!live()||!Array.isArray(a)||a.length!=6||!a.every(Number.isFinite))return;const c=cf();if(a[2]&&!c.ub)wish=0;c.b[bk()]=r2(a[0]);c.o[ok()]=r2(a[1]);c.ub=a[2]?1:0;c.uo=a[3]?1:0;c.d=clamp(a[4]|0,0,400);c.m=clamp(a[5]|0,0,400);ui()}
  // a new match starts in the middle, the second innings goes on. In a tournament your own team brings it along from the last match
  function start(from,keep){wish=asked=drop=0;later=null;if(from){if(!from.cf)G.cf=empty();return}const c=empty(),t=CUP.nerve();if(keep){c.b=cf().b;c.o=cf().o}else if(t){c.b={...t.b};c.o={...t.o}}G.cf=c}
  const carry=()=>{const c=cf(),me=new Set(TEAM.roster().flatMap(p=>[p.name,p.name[0]+p.name.slice(1).toLowerCase().replace(/ (.)/g,(m,x)=>' '+x.toUpperCase())])),f=m=>Object.fromEntries(Object.entries(m).filter(([k,v])=>me.has(k)&&Math.abs(v)>.05).map(([k,v])=>[k,r2(v*.6)]));return{b:f(c.b),o:f(c.o)}};
  // ---------- the two bars
  const short=n=>{const s=String(n||'').split(/[ #]/)[0].toLowerCase();return s[0]?s[0].toUpperCase()+s.slice(1,9):''};let was='';
  const paint=(i,n,v)=>{const b=el(i);b.children[0].textContent=n+(i=='cfb'?' bats':' bowls');const f=b.children[1].firstChild;f.style.left=(v<0?50+v*50:50)+'%';f.style.width=Math.abs(v)*50+'%';f.className=v<0?'lo':'hi';b.setAttribute('aria-label',n+', confidence '+(v>.6?'very high':v>.2?'high':v<-.6?'very low':v<-.2?'low':'normal'))};
  function ui(){const on=live();el('cfm').hidden=!on;if(!on){el('ctk').hidden=true;return}if(later&&G.st=='run'){const L=later;later=null;setTimeout(()=>G.st=='run'&&msg(L[0],L[1],'',2300),60)}const a=[short(G.ro[G.on[0]].name),short(ok()),bat(),bowl()],k=a.join();if(k!=was){was=k;paint('cfb',a[0],a[2]);paint('cfo',a[1],a[3])}
    const c=can()&&!scene;if(el('ctk').hidden==c)el('ctk').hidden=!c;if(c)el('ctk').textContent=mine()=='b'?'Talk to your partner':'Talk to '+a[1]}
  let n_=0;const tick=()=>{if(++n_%6==0&&(G.st=='run'||G.st=='hold'||G.st=='scene'))ui()};
  const init=()=>{el('ctk').onclick=e=>{e.stopPropagation();talk()}};
  return{bat,bowl,win,power,edge,bend,wild,pace,meter,cocky,ball,after,dropped,wide,pre,open,talk,can,lift,ask,give,obey,start,carry,ui,tick,init,empty,set:(a,b)=>{const c=cf();c.b[bk()]=r2(a);c.o[ok()]=r2(b);ui()},get scene(){return scene},key:bk}})();
//@0.47.1
