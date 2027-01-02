'use strict';
// ---------- the computer plays the match, not only the ball: what it wants from this ball, what it bowls, where its fielders stand,
// and what happens when a batter moves about in the crease. The level never changes the decision, only how well it is carried out
const SM=(()=>{let trick=null,late=0,ask=null;
  const left=()=>max(1,G.max-G.balls),need=()=>G.mode=='chase'?G.target-G.runs:null,fell=n=>G.log.slice(-n).filter(x=>x=='W').length;
  // ---------- batting. a: how much it wants to attack, 0 to 1. must: only a boundary will do. six: only a six will do. nb: no blocking
  function want(){const l=left(),w=G.wmax-G.wk,wl=w/G.wmax,care=.55+.55*wl,base={1:.9,2:.80,5:.62,10:.46,20:.38,50:.20}[G.ov]??.5;if(TT.on())return{a:clamp(TT.hunger(0)*mix(care,1,.5),.03,1),must:0,six:0,nb:0,n:need(),l}; // five days: no hurry
    if(G.mode=='chase'){const n=max(1,need()),r=n/l;
      if(r>=3)return{a:1,must:1,six:n>4*l?1:0,nb:1,n,l};
      if(n<=l&&n<=3)return{a:.12,must:0,six:0,nb:n==l||l<4?1:0,push:1,n,l}; // nearly there: along the ground and run
      const a=(clamp((r-.45)/1.55)*.95+.05)*mix(care,1,clamp((r-.7)/.6));return{a:clamp(a,.05,1),must:0,six:0,nb:r>1||l<=6&&r>.6?1:0,n,l}}
    if(l==1)return{a:1,must:1,six:0,nb:1,n:null,l}; // the last ball of an innings: nothing left to protect
    let a=base+(l<G.max*.18?.25:0);if(l>G.max*.3&&fell(8)>1)a-=.20;if(w==1&&l>6)a-=.15;if(G.bb<4&&l>G.max*.3&&G.ov>2)a-=.10;a*=care;if(l<=6&&G.ov>1)a=max(a,.85);
    return{a:clamp(a,.05,1),must:0,six:0,nb:l<=6?1:0,n:null,l}}
  // how much time the computer wants in hand before it runs: 9 never, -9 always
  function run(){const l=left(),n=need();if(n!=null){const k=n-RN.done;if(k<=0)return 9;if(l==1)return k<=3?-9:9;if(n/l>=5)return 9;if(n/l>1.6)return-.12;return 0}return l==1?-.35:0}
  const tail=()=>{const i=G.on[0];return i<5?1:i<8?1.25:1.6};
  // coming down the track, sweeps and scoops, when they make sense. Returns null for an ordinary shot
  function special(b,lx,h,q,gap){const sp=D.spin,gy=S.v==5;let c=(sp?.12+.30*q.a:q.a>.7&&b.kmh>112?.05+.13*q.a:0)*(G.bb<2&&!q.must?.4:1);if(q.push||random()>c||h>.95||S.base[2]>.3)return null;
    const O=[];if(sp&&b.pz>2.4&&b.pz<7.2)O.push({st:1,w:.95});if(!gy&&abs(lx)<.46&&sp&&b.pz>2.6&&b.pz<7.4)O.push({sp:1,th:-rr(62,82),w:1},{sp:1,th:rr(62,82),w:.75});if(!gy&&!sp&&b.pz<5&&abs(lx)<.4)O.push({sp:2,th:random()<.5?172:-172,w:1});if(!gy&&sp&&b.pz<4&&q.a>.6)O.push({sp:2,th:-172,w:.3});
    if(!O.length)return null;let best=null,v=-1;for(const o of O){const s=o.w*(.6+random()*.8)*(G.diff>=5&&o.sp?clamp(.45+gap(o.th)*1.4,.5,1.7):1);if(s>v){v=s;best=o}}return best}
  const rr=(a,b)=>a+(b-a)*random();
  // ---------- the batter moves about in the crease. x: to the leg side, z: down the pitch, both in metres
  const X0=.42,sx=()=>S.base[0]-X0,sz=()=>S.base[2],still=()=>{S.base[0]=X0;S.base[2]=0;late=0;ask=null},LX=[-.55,.38],LZ_=[-.32,1.0];
  const open=()=>G.st=='run'&&D&&!W&&!G.aim&&!G.pause&&!G.hold&&D.t<-.02&&!SIR.on;
  function put(x,z){S.base[0]=X0+clamp(x,...LX);S.base[2]=clamp(z,...LZ_)}
  let sent=-9,todo=null;
  function shift(x,z,ai){if(!open()||G.side!='bat'&&!ai)return false;x=clamp(x,...LX);z=clamp(z,...LZ_);if(G.mp){if(D.t-sent<.18&&D.t>sent&&D.t<-.2){todo=[x,z];return true}sent=D.t;todo=null;if(!MP.input('h',{th:Math.round(x*100),lag:0,z:Math.round(z*100)}))return false}put(x,z);return true}
  // ---------- the bowler answers: a new line and length for a ball that is still in the hand
  const LOCK=-.5;
  function aim(px,pz){const P=D.P;if(!P)return;P.px=clamp(px,-1.6,1.6);P.pz=clamp(pz,.7,11);const n=sim(P.v,P.px,P.pz,P.ax,P.seam);D.pts=n.pts;D.b=n.b;D.pz=P.pz;D.name=LEN[P.pz<2?'york':P.pz<4.7?'full':P.pz<7.5?'good':'short'];const q=D.pts[max(0,D.b)];S.mark[0]=q[0];S.mark[1]=q[2];el('len').textContent=D.name+(D.mov=='Straight'?'':', '+D.mov.toLowerCase())}
  const el=i=>document.getElementById(i);
  let sl=[0,0],slT=-9;
  // a finger that slides while the bowler runs in
  function slide(dx,dz){if(G.side!='bowl'||G.st!='run'||!D||!D.P||D.t>LOCK||W||G.pause||G.hold)return false;const o=D.P0=D.P0||[D.P.px,D.P.pz];sl=[clamp(sl[0]+dx,-.45,.45),clamp(sl[1]+dz,-1.6,1.6)];const x=o[0]+sl[0],z=o[1]+sl[1];
    if(!G.mp)aim(x,z);else if(MP.L.lead){if(MP.input('l',{th:Math.round(x*100),z:Math.round(z*100)}))aim(x,z)}else if(performance.now()-slT>160){slT=performance.now();MP.send('ln',{i:MP.L.i,x:Math.round(x*100),z:Math.round(z*100)});S.mark[0]=x;S.mark[1]=z}else ask=[x,z];return true}
  // the batter's phone hears of it and tells both phones when it counts
  function heard(x,z){if(G.st!='run'||!D||!D.P||W||D.t>-.12)return;if(MP.input('l',{th:Math.round(x*100),z:Math.round(z*100)}))aim(x,z)}
  // the computer bowler sees the batter move. Better ones see it more often
  function react(){if(late||G.side!='bat'||G.seed!=null||G.mode=='nets'||!D||!D.P||W||D.t<LOCK-.05||D.t>-.1||G.mp&&!(G.co&&MP.L.lead))return;late=1;const x=sx(),z=sz();if(abs(x)<.14&&z<.24&&z>-.16||random()>LV(.35,.65,.88,1))return;
    let px=D.P.px,pz=D.P.pz;const H=G.H;if(abs(x)>=.14)px+=random()<.6?x*H*.9:-x*H*.8; // follow him, or put it where he has just left
    if(z>=.24)pz=random()<.55?clamp(pz+2.2,5.4,8.8):1.9;else if(z<=-.16)pz=clamp(pz-1.6,1.4,5);px=clamp(px,-.72,.72);if(G.mp){if(!MP.input('l',{th:Math.round(px*100),z:Math.round(pz*100)}))return}aim(px,pz)}
  // the computer batter does the same to you
  let plan=null;function fidget(b,q,lx){plan=null;if(SIR.on)return;const c=(q.must?.45:.10+.16*q.a)*(b.pz<9?1:.5);if(random()>c)return;const O=[[.28,0],[-.26,0]];if(D.spin||b.pz<3.2)O.push([0,.55],[.05,.7]);if(b.pz<2.6||b.kmh>138)O.push([0,-.28]);const o=O[floor(random()*O.length)];plan={x:o[0],z:o[1],t:rr(-1.25,-.72)}}
  function tick(){if(!D||G.st!='run')return;MATCH.autoNow();if(G.st!='run'||!D)return;if(todo&&G.side=='bat'&&(D.t-sent>.18||D.t>-.2)){const p=todo;todo=null;sent=-9;shift(...p)}
    if(ask&&D.t<LOCK&&performance.now()-slT>160){const a=ask;ask=null;slT=performance.now();MP.send('ln',{i:MP.L.i,x:Math.round(a[0]*100),z:Math.round(a[1]*100)});S.mark[0]=a[0];S.mark[1]=a[1]}
    if(plan&&D.t>=plan.t){const p=plan;plan=null;shift(p.x,p.z,1)}react()}
  // ---------- bowling. The mood of the fielding side: attack, normal, spread or save (one run wins it)
  function mood(){if(G.mode=='nets')return'normal';const l=left(),n=need();if(n!=null){const r=n/l;if(n<=2&&l<=12||n<=l&&n<=4&&l<=6)return'save';if(l==1&&n>2||r>=1.7)return'spread';if(r<.65&&G.wk<G.wmax-1)return'attack'}
    if(l<=max(6,G.max*.18)&&G.ov>1||G.ov==1&&l<4)return'spread';if(G.wk>0&&(G.bb<4||fell(6)>0))return'attack';const s=G.log.slice(-6).filter(x=>x==4||x==6).length;return s>2?'spread':'normal'}
  const SAVE=[[-20,1],[-17,13],[-8,24],[8,24],[17,13],[20,1],[-13,-12],[13,-10],[-2.3,-10.4]];
  const mine=()=>G.side=='bat'&&(!G.mp||G.co)&&G.mode!='nets'&&G.seed==null&&!SIR.on;
  // tricks: one fielder moves to make you expect one ball, and most of the time another one comes
  const TRICK=[{m:'Square leg goes back',see:'short',ball:['york',null],to:[45,3],near:[24,5]},{m:'Third man comes up',see:'full',ball:['short',null],to:[-17,-14],near:[-30,-34]},{m:'Another slip comes in',see:'out',ball:[null,'ins'],to:[-4.2,-10.8],near:[-24,3]},{m:'Mid on goes back',see:'short',ball:['york',null],to:[13,55],near:[11,31]},{m:'Mid off comes up',see:'full',ball:['short',null],to:[-9,20],near:[-10,32]}];
  function field(lim,preset,fit){const k=mood(),F=(k=='save'?SAVE:preset(k,lim)).map(p=>[...p]);if(trick&&!G.mp){const T=TRICK[trick.i];let j=0,v=1e9;F.forEach((p,i)=>{const d=hypot(p[0]-T.near[0],p[1]-T.near[1]);if(d<v){v=d;j=i}});F[j]=[...T.to];return fit(F,lim,[j])}return fit(F,lim,[])}
  const say=()=>{if(trick&&!trick.said){trick.said=1;msg(TRICK[trick.i].m,'','',1500)}};
  // called before the ball is worked out. R is the shared chance, so that both phones of a joint team agree
  function before(){still();trick=null;sl=[0,0];sent=-9;todo=null;plan=null;if(!mine()||G.mp||S.v==5||G.balls<2)return;if(random()<LV(.06,.10,.15,.20))trick={i:floor(random()*TRICK.length),lie:random()<.75}}
  function ball(b,k,R){if(!mine())return b;const T=TYPE[k],m=mood(),L=G.diff,q=R(),n=need(),l=left();let lk=b.lk,mk=b.mk,sl_=0,pick=(o)=>{let r=R();for(const x in o)if((r-=o[x])<0)return x;return'good'};
    if(trick&&!T.sp){const t=TRICK[trick.i],w=trick.lie?t.ball:t.see=='out'?[null,'out']:[t.see,null];if(w[0])lk=w[0];if(w[1])mk=w[1]}
    else if(m=='spread'){lk=T.sp?pick({good:.62,york:.30,full:.08}):l==1&&n>3?pick({york:.78,good:.10,short:.12}):pick({york:.52,good:.18,short:.18,full:.12});if(!T.sp&&q<.34){sl_=1;if(lk=='short')lk='good'}}
    else if(m=='save'){lk=pick({york:.40,good:.60});if(T.sp==null&&mk=='out')mk='ins'}
    else if(m=='attack'){lk=T.sp?pick({good:.62,full:.34,york:.04}):pick({good:.44,full:.26,york:.14,short:.16});if(mk=='none')mk=T.sp?(q<.7?(k==2?'leg':'off'):(k==2?'off':'leg')):q<.5?'ins':'out'}
    else if(G.bb>14&&q<.35){if(T.sp)lk='york';else if(q<.18)sl_=1;else lk='short'}
    const g=G.log.slice(-2);if(!trick&&g.length>1&&g.every(x=>x==4||x==6)&&lk==late_)lk=lk=='york'?'good':'york';late_=lk;
    b.lk=lk;b.mk=mk;b.pz=mix(...LZ[lk],R());if(lk=='york'&&R()<LV(.55,.32,.16,.06))b.pz=mix(2.4,3.7,R()); // the right idea, but it slips
    if(b.pz>=2&&lk=='york')b.lk='full';if(sl_&&b.kmh>104)b.kmh*=mix(.76,.84,R());if(m=='save')b.ln=mix(-.14,.10,R());else if(m=='spread'&&!T.sp&&R()<.4)b.ln=mix(-.62,-.40,R());return b}
  let late_='';
  // the captain keeps the fastest bowler for the last over, and brings him on early only when a stand needs breaking
  function over(){const o=G.sched,i=floor(G.balls/6);if(!o||G.seed!=null||G.side!='bat'&&!G.co||G.balls%6||i<2||i>=o.length-2||o[i]==3||fell(12))return;for(let j=i+1;j<o.length-1;j++)if(o[j]==3){const p=o.slice();[p[i],p[j]]=[p[j],p[i]];if(p.every((x,k)=>k<i||x!=p[k-1])){G.sched=p;return}}}
  return{want,run,tail,special,fidget,tick,shift,put,open,still,aim,slide,heard,mood,field,before,ball,over,say,LOCK,get sx(){return sx()},get sz(){return sz()},get trick(){return trick},set trick(v){trick=v},TRICK,get plan(){return plan},set plan(v){plan=v},get still_(){return late}}})();
//@0.48.0
