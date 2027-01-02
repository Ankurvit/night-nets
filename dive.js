'use strict';
// ---------- fielders dive: to stop a ball that would run past them, to take a catch they cannot reach on their feet, and on the rope to keep the ball in.
// On the rope the man who saves it flicks it to a second one, who has run with him and throws. All chance here is RND(), so two phones see the same.
const DIV=(()=>{let d=null,n=0;const LUNGE=1.75,AIR=.30;
  const reset=()=>{d=null},busy=i=>!!d&&d.i==i&&d.s!='off'||MEN[i].st=='down'||MEN[i].st=='dive';
  // c: who gets there on his feet, and when. A dive is only tried when it gains something
  function plan(path,c){if(S.v==5||VN.low()||!B||B.held||n_>1||B.first&&!B.air&&hypot(B.v[0],B.v[2])<3.2/* nobody dives for a ball that is about to stop */)return;const h=1/60,top=1.9;let b=null;
    for(let i=1;i<14;i++){if(!FI(i)||busy(i))continue;const q=MEN[i],re=near(q)?.15:.42;if(i==1&&hypot(q.x-path[0][0],q.z-path[0][2])<4)continue;
      for(let k=8;k<path.length;k++){const a=path[k],tt=(k+1)*h;if(b&&tt>=b.t)break;const R=hypot(a[0],a[2]-CZ);if(R>65.6)break;if(a[1]>top||!a[3]&&a[1]>1.35&&a[1]<1.5)continue;const e=hypot(a[0]-q.x,a[2]-q.z);if(e>1.3&&e<=max(0,tt-re)*5.7*DF().fld+.5+LUNGE+(c.t==99&&R>60.5&&a[3]?5:0)){b={i,t:tt,p:a.slice(),d:e,R};break}}}
    if(!b||c.t<99&&b.t>c.t-.75)return;
    const air=!b.p[3]&&b.p[1]>.2,f=DF().fld;const luck=RND();b.at=B.t+b.t;b.air=air;b.s='run';b.rope=!air&&b.R>55;
    const q=MEN[b.i],u=[b.p[0]-q.x,b.p[2]-q.z],L=hypot(...u)||1;b.u=[u[0]/L,u[1]/L];q.st='go';q.air=0;q.tx=b.p[0]-b.u[0]*LUNGE;q.tz=b.p[2]-b.u[1]*LUNGE;q.sp=(b.R>60?7.8:6.5)*f+.2;d=b;
    // the second man runs along, a few steps inside the rope
    if(b.rope){let m=null,mt=1e9;const k=(b.R-5.5)/b.R,x=b.p[0]*k,z=CZ+(b.p[2]-CZ)*k;for(let i=2;i<14;i++)if(FI(i)&&i!=b.i){const e=hypot(MEN[i].x-x,MEN[i].z-z)/6.9;if(e<mt){mt=e;m=i}}if(mt<b.t+2.6){b.mate=m;b.mx=x;b.mz=z;const w=MEN[m];w.st='go';w.air=0;w.tx=x;w.tz=z;w.sp=7.4}}
    b.ok=luck<(air?.30:b.rope?b.mate!=null?.88:.25:.42)*f*f*(DF().hands<1&&air?DF().hands:1)}
  let n_=0;
  // the ball is running. True when something happened
  function step(){if(!d||!B||B.held||B.fly)return false;const q=MEN[d.i];
    if(d.s=='run'&&B.t>=d.at-AIR){/* off his feet, to where the ball will be */d.s='air';q.st='dive';q.t=0;q.dir=d.u;q.fx=q.x;q.fz=q.z;q.hi=d.p[1];const e=hypot(d.p[0]-q.x,d.p[2]-q.z);if(e>LUNGE+1.1||e<.5)d.ok=false;q.jump=min(max(e-.95,0),LUNGE);if(e>.01)q.dir=[(d.p[0]-q.x)/e,(d.p[2]-q.z)/e];return false}
    if(d.s!='air'||B.t<d.at)return false;const e=hypot(B.p[0]-d.p[0],B.p[2]-d.p[2]);n++;n_++;q.st='down';q.t=0;
    if(!d.ok||e>1.2||B.p[1]>2){/* past his fingers */d.s='off';const t=d.air&&!B.first;for(let i=0;i<5;i++)dust.push([q.x,.05,q.z,(random()-.5)*2,random(),(random()-.5)*2,.4,.05,.12,.14,.05]);B.live=false;B.re=B.t+.02;return true}
    d.s='got';q.dv=2;B.who=d.i;B.at=[B.p[0],B.p[2],q.i];B.held=q.i+1;
    if(d.air&&!B.first){q.st='down';q.ch=d.p[1];GS.gloves(.5)||hitS(500,.6,.09);RN.on=false;B.catch=1;MEN.forEach((m,i)=>{if(FI(i)&&m!=q){m.st='up';m.t=0}});DRS.caught(q.i,1);result('W','CAUGHT','diving, at '+region(),'out');return true}
    B.first=B.first||1;q.st='pick';q.t=0;hitS(400,.35,.08);roar(.35);msg(d.rope?'Saved on the rope':'Diving stop','','',900);return true}
  // on the rope: a flick to the second man instead of getting up
  function relay(q){if(!d||d.s!='got'||d.mate==null||q.i!=d.i||G.st!='field')return false;const m=MEN[d.mate];if(q.t<.34)return true;const e=hypot(m.x-q.x,m.z-q.z);if(e>13){if(q.t<1.9)return true;d.mate=null;return false}
    const a=q.o.gr.slice(12,15),b=[m.x,.95,m.z],L=hypot(b[0]-a[0],b[2]-a[2]);m.st='set';m.air=1;m.ch=.95;B.held=0;B.fly={a,b,t:0,T:max(.3,L/9),h:.35+L*.06,e:0,to:m.i};B.p=a;q.st='down';q.t=.3;hitS(900,.15,.1);d.s='off';return true}
  function caught(i){const m=MEN[i];B.fly=null;B.who=i;B.held=i+1;m.st='pick';m.dv=0;m.t=.14;hitS(600,.3,.07)}
  // flat out, a slide, and up again
  function pose(q,dt,mars){const g=q.dir||[0,1],a=atan2(g[0],g[1]);turn(q,a,dt,22);if(q.st=='dive'){const u=clamp(q.t/AIR),s=q.jump||0;q.x=q.fx+g[0]*s*u;q.z=q.fz+g[1]*s*u;q.y=.34*sin(PI*min(1,u*.9))+(q.hi>.8?.45*sin(PI*min(1,u*.75)):0);ease(q,pDive,dt,26)}
    else{const k=exp(-q.t*6);q.x+=g[0]*1.5*k*dt;q.z+=g[1]*1.5*k*dt;if(q.t<.3&&random()<.6)dust.push([q.x,.05,q.z,(random()-.5)*1.5,random()*.8,(random()-.5)*1.5,.4,.05,.12,.14,.05]);if(q.t<(G.st=='field'?.75:1.1))ease(q,pLie,dt,20);else ease(q,pReady(.6),dt,7);if(q.t>1.3&&G.st=='field'&&!(B&&B.held==q.i+1)){q.st='idle';q.t=0}}}
  return{plan,step,walk:()=>{if(d&&d.s=='run')d=null},relay,caught,pose,busy,reset:()=>{reset();n_=0},get d(){return d},get n(){return n}}})();
//@0.48.0
