'use strict';
// ---------- the run strip: a small pitch standing above the Run button, the way it lies in front of you. While you bat, the end where the ball was faced is at the bottom. While you bowl you look from the other side, so it is at the top. It shows who is where, how far home is and which end the ball is coming to
const STRIP=(()=>{const el=i=>document.getElementById(i),R=Math.random;let box=null,dots=null,said={},was=null,lastShout=-9,homeN=0,lastKey={};
  const co=()=>CO.on(),mine=()=>co()?CO.me():0,batting=()=>G.side=='bat';
  // both batters, 0 to 1 along the pitch, and whether each is running
  function where(){if(co()){const a=CO.A,p=CO.P;return[{x:a.s,on:a.on,d:a.dir},{x:1-p.s,on:p.on,d:-p.dir}]}return[{x:RN.s,on:RN.on,d:RN.dir},{x:1-RN.s,on:RN.on,d:-RN.dir}]}
  const active=()=>!!(document.body.className=='play'&&!SIR.on&&B&&!B.pad&&W&&W.k!='x'&&(G.st=='field'||G.st=='hold'&&RN.used));
  // seconds the runners need for the end they are heading to, and seconds until the ball can be there. One rule for the colours and for the partner, so the partner is never wrong
  const speed=()=>7*DF().run;
  function need(from){return(from*RL-(1-CR)*RL)/speed()+(from>.98?.28:0)}
  // a ball that dies before anybody can cut it off is picked up as soon as the first of them gets there
  function wait_(){let w=Math.max(0,(B.tc??B.t+3)-B.t);if(B.slow&&B.cp)MEN.forEach((q,i)=>{if(FI(i)&&q.st=='go'&&q.sp)w=Math.min(w,Math.max(0,hypot(q.x-B.cp[0],q.z-B.cp[2])-1)/q.sp)});return w}
  function ballIn(){if(B.fly)return Math.max(0,(1-B.fly.t/B.fly.T)*B.fly.T);const c=B.held?B.p:B.cp||B.p,d=Math.min(hypot(c[0],c[2]+1.2),hypot(c[0],c[2]-18.9)),g=S.v==5?1.5+d/15:.80+d/24;return(B.held?0:wait_())+(B.held?g*.7:g)}
  // more than nothing: that much time to spare
  function spare_(){if(!B||B.dead)return 9;const r=co()?(mine()?CO.P:CO.A):RN;return r.on?ballIn()-need(r.dir>0?1-r.s:r.s):9}
  const another=()=>!B.dead&&!B.fly&&(RN.on?ballIn()-need(RN.dir>0?1-RN.s:RN.s)-need(1):ballIn()-need(1));
  const tint=()=>{if(G.diff>6&&!G.mp)return'';const s=spare_();return s>8?'':s>.55?'ok':s>0?'mid':'bad'};
  // ---------- the partner's voice
  const N={go:6,two:6,no:6,back:6,fast:7,safe:6},who=()=>{const p=G.team&&G.ro&&G.ro[G.on[co()?1-mine():1]];return p?p.sex=='he'?'m':'f':G.sex=='he'?'m':'f'},pack=()=>'run-'+CM.st.lang+'-'+who();
  function shout(k){const now=performance.now();if(!CM.st.on||!batting()||G.mode=='nets'||now-lastShout<650||!REC.own(pack()))return false;let i=Math.floor(R()*N[k]);if(lastKey[k]===i)i=(i+1)%N[k];for(let j=0;j<N[k];j++){const q=(i+j)%N[k];if(q!==lastKey[k]&&REC.take(pack(),k+q)){lastKey[k]=q;lastShout=now;said[k]=(said[k]||0)+1;REC.shout(pack(),k+q);STRIP.last=k+q;return true}}return false}
  const warm=()=>{if(REC.own(pack()))REC.take(pack(),'')};
  // your own buttons
  // a friend at the other end does the calling: you hear it when they really go, go on or turn back
  const friend=k=>shout(k);
  const pressed=a=>{if(!batting()||co())return;if(a=='r'){if(RN.more)said.two?0:shout('two');else shout('go')}else if(a=='b')shout('back')};
  function calls(){if(!batting()||co())return;const t=B.t;if(RN.on){const s=spare_();if(!said.fast&&(B.fly||B.held)&&s<.45&&(RN.dir>0?1-RN.s:RN.s)>.12)shout('fast');else if(!said.two&&!RN.more&&!B.held&&t>.8&&(RN.dir>0?RN.s:1-RN.s)>.45&&another()>.9)shout('two')}
    else if(!RN.used&&!said.go&&!said.no&&W.k!='block'){if(!B.held&&t>.55&&!(B.air&&!B.first)&&another()>.75)shout('go');else if(B.held&&another()<-.25)shout('no')}}
  // a batter has just got home: a tick, a buzz, and a sigh when it was close
  function home(close){tone(1240,.07,.06);tone(1660,.05,.05);if(navigator.vibrate)try{navigator.vibrate(close?[18,40,18]:22)}catch{}homeN++;if(close)shout('safe')}
  function build(){box=el('rst');box.innerHTML='<i class="e"></i><i class="e r"></i><b class="p"></b><b class="m"></b><u></u><small></small>';dots={p:box.children[2],m:box.children[3],b:box.children[4],n:box.children[5]}}
  const px=x=>(G.side=='bowl'?6+clamp(x,-.02,1.02)*88:94-clamp(x,-.02,1.02)*88)+'%';
  function frame(){if(!box)build();const on=active();if(on!=!box.hidden)box.hidden=!on;if(!on){was=null;said={};return}
    const L=where(),m=mine(),a=L[m],p=L[1-m],nm=(()=>{const q=G.team&&G.ro&&G.ro[G.on[m]];return((q?q.name:G.name)||'').split(' ')[0]})();dots.m.style.top=px(a.x);dots.p.style.top=px(p.x);if(dots.n.textContent!=nm)dots.n.textContent=nm;dots.n.style.top=px(a.x);
    const f=G.st=='field'&&B.fly,e=f?B.fly.e:-1;if(f){const u=clamp(B.fly.t/B.fly.T);dots.b.style.top=px(mix(.5,e,u));dots.b.style.left=mix(-45,50,u)+'%'}dots.b.hidden=!f;
    // the batter who goes to the end the ball is going to
    const run=f&&short(e)>0&&spare_()<.6,to=i=>L[i].on?(L[i].d>0)==(e==1):Math.abs(L[i].x-e)<.5;dots.m.classList.toggle('x',!!run&&to(m));dots.p.classList.toggle('x',!!run&&to(1-m)&&!to(m));
    const c='hud '+tint();if(box.className!=c)box.className=c;
    if(G.st=='field'){if(was!=null&&RN.done>was)home(f&&spare_last<.45);was=RN.done;spare_last=RN.on?spare_():9;calls()}}
  let spare_last=9;
  return{frame,pressed,friend,shout,warm,where,active,spare:spare_,another,tint,need,ballIn,last:'',N,get said(){return said},get homes(){return homeN}}})();
//@0.41.0
