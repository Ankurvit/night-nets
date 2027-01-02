'use strict'; // ---------- appeals, reviews and the third umpire: a review for either side, the sound wave, Hawk-Eye, the clean catch check, and the slow pictures of a wicket
const DRS=(()=>{
  const $i=i=>document.getElementById(i),po=()=>innerHeight>innerWidth;
  // ----- a canvas over the picture for the lines a broadcaster draws
  let cx=null;function pen(){const c=$i('dc');if(!c)return null;const w=cv.clientWidth,h=cv.clientHeight,k=Math.min(2,devicePixelRatio||1);if(c.width!=(w*k|0)||c.height!=(h*k|0)){c.width=w*k|0;c.height=h*k|0}c.hidden=false;cx=c.getContext('2d');cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,w,h);cx.lineJoin=cx.lineCap='round';return cx}
  const wipe=()=>{const c=$i('dc');if(c){c.hidden=true;c.width=c.width|0}},ppm=p=>{const c=S.cam;return cv.clientHeight/2/Math.tan(c.f*DG/2)/Math.max(.3,len(sub(p,c.e)))};
  const poly=(P,fill,line)=>{const q=P.map(p=>toScr(p));if(q.some(a=>!a))return;cx.beginPath();q.forEach((a,i)=>i?cx.lineTo(a[0],a[1]):cx.moveTo(a[0],a[1]));cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}if(line){cx.strokeStyle=line;cx.lineWidth=2;cx.stroke()}};
  const ring=(p,r,c,flat)=>{const a=toScr(p);if(!a)return;const R=Math.max(5,r*ppm(p));cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.ellipse(a[0],a[1],R,flat?R*.38:R,0,0,7);cx.stroke()};
  const tag=(t,x,y,bg,fg='#fff')=>{cx.font='700 17px "Baloo 2",system-ui,sans-serif';const w=cx.measureText(t).width+18;x=clamp(x,w/2+8,cv.clientWidth-w/2-8);cx.fillStyle=bg;cx.beginPath();cx.rect(x-w/2,y-14,w,28);cx.fill();cx.fillStyle=fg;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,x,y+1)};
  const head=(a,b='')=>{$('tv').hidden=false;$('tv').className='mini drs';$('tvt').textContent=a;$('tvr').innerHTML='';const s=document.createElement('span');s.textContent=b;$('tvr').append(s)};
  // ----- slow playback that glides between the recorded frames
  const between=(T,i)=>{i=clamp(i,0,T.length-1.001);const a=T[i|0],b=T[(i|0)+1]||a,k=i-(i|0);show(a);if(k>0&&a.b&&b.b){S.ball.p=mix3(a.b,b.b,k);if(a.s[3]&&b.s[3])try{pose=blend(a.s[3],b.s[3],k)}catch{}if(b.k>a.k||a.k>0)broke=mix(a.k,b.k,k);MEN.forEach((q,j)=>{const x=a.m[j],y=b.m[j];if(x[3]&&y[3]){q.x=mix(x[0],y[0],k);q.z=mix(x[1],y[1],k);try{q.P=blend(x[3],y[3],k)}catch{}}})}};
  const when=(T,t)=>{let i=T.findIndex(f=>f.t>=t);return i<0?T.length-1:i};
  const slow=o=>({...o,raw:1,on:()=>{G.sk=0;o.on&&o.on()},f:(t,dt)=>{if(!G.mp&&G.sk&&t>.4)G.t=99;return o.f(t,dt)},end:()=>{wipe();$('tv').hidden=true;track=null;S.star=true;solo=-1;S.dof=0;trail=[];o.end&&o.end()}});
  // ----- how near the ball came to the bat, measured while it goes past
  let N=null;function near(p){if(!W||W.hit||!R.sweet||D.t<0)return;const s=R.sweet,d=hypot(p[0]-s[0],(p[1]-s[1])*.55,(p[2]-s[2])*.35);if(!N||N.d!==D||d<N.m)N={d:D,m:d,p:p.slice(),s:s.slice(),t:S.t}}
  // ----- the sound wave: bat and ball from close up, and a line that jumps if they touched
  function sound(A){const T=A.clip,ic=when(T,A.n.t),sg=A.n.p[0]>=A.n.s[0]?1:-1,tx=A.n.s[0]+sg*(A.touch?.058:.125),off=[clamp(tx-A.n.p[0],-.5,.5),clamp(A.n.s[1]-A.n.p[1],-.35,.35)*.8,0],noise=Array.from({length:120},(_,i)=>.04+.05*Math.abs(Math.sin(i*12.9898)*43758.5%1));let told=0;
    return slow({d:5.4,on:()=>head('UltraEdge',A.who),f:t=>{const u=clamp(t/4.1),i=ic+mix(-7,6,u);S.star=true;solo=99;between(T,i);S.ball.p=add(S.ball.p,off,ss(-7,-3,i-ic));S.dof=0;trail=[];const K=A.n.s,c=pen();if(c){const w=cv.clientWidth,h=cv.clientHeight,x0=14,x1=w-14,y=h-(po()?196:120),H=34;c.fillStyle='#0b0f1ee0';c.fillRect(x0,y-H-8,x1-x0,H*2+16);c.strokeStyle='#ffffff30';c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();const m=(x1-x0)/120,n=u*120|0,mid=120*7/13;c.strokeStyle='#7df0ff';c.lineWidth=2;c.beginPath();for(let k=0;k<=n;k++){const g=A.touch?Math.exp(-Math.pow((k-mid)/2.6,2)):0,a=(noise[k%120]+g*.95)*H*(k&1?1:-1);c.lineTo(x0+k*m,y+a)}c.stroke();c.fillStyle='#ffc24d';c.fillRect(x0+n*m-1,y-H-8,3,H*2+16);
          if(t>4.0){if(!told){told=1;tone(A.touch?220:660,.25,.35,A.touch?160:880,'triangle')}tag(A.touch?'There is a spike: bat on ball':'Flat line: no bat',w/2,y-H-30,A.touch?'#c8301c':'#1b7a45')}}
        return{e:[K[0]-sg*.30,K[1]+.16,K[2]+(po()?2.5:2.2)],c:[K[0]+sg*.05,K[1],K[2]],f:po()?17:15}}})}
  // ----- Hawk-Eye: the path of the ball, where it pitched, where it hit him, and where it was going
  function hawk(L){const T0=tz(D,-1.22),Tp=tz(D,L.pit[2]),Ti=tz(D,L.imp[2]),col=v=>v=='In line'||v=='Hitting'||v=='Outside off'&&!W?'#d8331d':v=="Umpire's call"?'#e08a12':'#1b7a45',set=[0,0,0];
    const rows=[['Pitching',L.pitch=='Outside off'?'Outside off':L.pitch,L.pitch=='Outside leg'?'#1b7a45':'#d8331d',2.0],['Impact',L.impact,col(L.impact),3.7],['Wickets',L.wkts,col(L.wkts),5.6]];
    return slow({d:7.0,on:()=>{$('tv').hidden=false;$('tv').className='mini drs hk';$('tvt').textContent='Hawk-Eye';$('tvr').innerHTML='';rows.forEach(r=>{const p=document.createElement('p'),b=document.createElement('b');p.append(r[0],b);$('tvr').append(p)});broke=0},f:t=>{S.star=false;solo=99;S.dof=0;track={ov:1,k:0,imp:L.imp};broke=0;
        const k=t<1.7?mix(0,Tp,ss(0,1.7,t)):t<3.3?mix(Tp,Ti,ss(2.2,3.3,t)):mix(Ti,T0,ss(4.0,5.3,t)),p=at(D,k);S.ball.on=1;S.ball.p=p;S.ball.r+=.1;
        rows.forEach((r,i)=>{if(t>r[3]&&!set[i]){set[i]=1;const b=$('tvr').querySelectorAll('b')[i];if(b){b.textContent=r[1];b.style.background=r[2]}tone(700+i*120,.18,.14)}});
        const c=pen();if(c){const x=.1143,Z=-1.22;const zf=Math.min(18.9,S.cam.e[2]-1.2);poly([[-x,.01,Z],[x,.01,Z],[x,.01,zf],[-x,.01,zf]],'#4aa3ff55','#bfe0ffb0');
          poly([[-x,0,Z],[x,0,Z],[x,.711,Z],[-x,.711,Z]],t>5.6?rows[2][2]+'66':'#ffffff26','#ffffffb0');
          const tube=(a,b,c0)=>{let q=null;for(let s=a;s<=b+1e-6;s+=.006){const w=at(D,Math.min(s,b)),z=toScr(w);if(z&&q){cx.lineWidth=Math.max(3,.066*ppm(w));cx.strokeStyle=c0;cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(z[0],z[1]);cx.stroke()}q=z}};
          tube(0,Math.min(k,Ti),'#e2321b');if(k>Ti)tube(Ti,k,'#3aa0ff');
          if(t>1.7)ring([L.pit[0],.02,L.pit[2]],.11,rows[0][2],1);if(t>3.3)ring(L.imp,.075,rows[1][2]);if(t>5.3)ring(L.st,.075,rows[2][2]);}
        const a=ss(.6,2.0,t),b=ss(3.4,5.0,t),e0=mix3([.25,3.4,po()?24:21],[.45,2.1,po()?11.5:10],a),c0=mix3([0,.4,7],[0,.35,1.6],a);return{e:mix3(e0,[.62,1.05,po()?3.6:3.0],b),c:mix3(c0,[0,.42,-1.2],b),f:mix(po()?34:26,po()?30:27,b)}}})}
  // ----- was it a clean catch? The hands from low down, then closer from the front, and the picture stops as the ball goes in
  function clean(A){const T=A.clip,ic=when(T,A.t),q=MEN[A.i],m0=T[ic].m[A.i],yw=m0[2],F=[Math.sin(yw),Math.cos(yw)],Rr=[F[1],-F[0]],X=m0[0]-F[0]*.55,Z=m0[1]-F[1]*.55,at_=(f,r,y)=>[X+F[0]*f+Rr[0]*r,y,Z+F[1]*f+Rr[1]*r];
    // the ball comes down at the finger tips: into the hands, or on the grass just in front of them
    const g=A.ok?.105:.037,K=at_(A.ok?1.055:1.17,.005,g),b0=T[Math.max(0,ic-26)].b.slice(),hand=at_(1.055,.005,.10);let bell=0;
    // u: frames before or after the catch, sixty a second. He throws himself forward, lands with his hands under it, slides a little and holds it up
    const body=u=>{const d=ss(-20,-1,u),P0=q.P&&u<-4?q.P:null,L=pLow(ss(-14,1,u),mix(.34,.055,ss(-10,0,u)));let P=P0&&d<1?blend(P0,L,d):L;if(u>7){const up=ss(9,22,u);P=blend(P,pp({pel:[0,.40,0],lean:38,nod:-.35,lf:[.13,-.10,0,.7],rf:[-.13,-.30,0,.7],grip:[-.20,1.15,.52],lh:[.24,.10,.55],dir:[0,1,.2]}),up)}q.P=P;const back=1-ss(-20,0,u),sl=.16*ss(0,9,u);q.x=X-F[0]*(back*1.3-sl);q.z=Z-F[1]*(back*1.3-sl);q.yw=yw;q.y=0};
    const ball=u=>{if(u<=0){const k=clamp(1+u/26),y=mix(b0[1],g,k*k*.55+k*.45);S.ball.p=[mix(b0[0],K[0],k),y,mix(b0[2],K[2],k)];S.ball.r+=.22}else{const sl=.16*ss(0,9,u),h=A.ok?hand:mix3(K,hand,ss(0,5,u));let p=[h[0]+F[0]*sl,h[1]+(A.ok?0:Math.sin(Math.PI*clamp(u/5))*.05),h[2]+F[1]*sl];const up=ss(9,22,u);if(up>0&&q.o&&q.o.gr){const w=q.o.gr;p=mix3(p,[w[12]+F[0]*.075,w[13]+.01,w[14]+F[1]*.075],Math.min(1,up*3))}S.ball.p=p}S.ball.on=1};
    const cam=(o,d,h,c,f)=>({e:[c[0]+(F[0]*Math.cos(o)-F[1]*Math.sin(o))*d,h,c[2]+(F[1]*Math.cos(o)+F[0]*Math.sin(o))*d],c,f});
    return slow({d:7.6,on:()=>head('Clean catch?','Third umpire'),f:t=>{S.star=true;solo=-1;S.dof=0;trail=[];const one=t<3.2,u=one?(t<2.1?mix(-24,2,t/2.1):mix(2,24,(t-2.1)/1.1)):mix(-6,0,ss(3.3,5.7,t));between(T,ic+clamp(u,-24,8));ball(u);body(u);
        const c=pen();if(c&&t>5.7){const a=toScr(S.ball.p);if(!bell){bell=1;tone(660,.2,.2,760)}if(a){ring(S.ball.p,.062,A.ok?'#7fe08c':'#ff6a4a');tag(A.ok?'Fingers under the ball':'The ball touches the grass',a[0],a[1]-Math.max(40,.15*ppm(S.ball.p)),A.ok?'#1b7a45':'#c8301c')}}
        return one?cam(1.25-t*.05,4.4,.72,at_(.55-1.5*(1-ss(-20,0,u)),0,mix(.62,.42,ss(-20,0,u))+.25*ss(9,22,u)),po()?36:26):cam(.42,mix(2.5,1.30,ss(3.2,5.9,t)),mix(.30,.21,ss(3.2,6.4,t)),at_(1.06-.35*(1-ss(3.2,5.6,t)),0,.13+.2*(1-ss(3.2,5.6,t))),po()?25:20)}})}
  // ----- the slow pictures of a wicket
  const PIC={stumps:T=>{const j=T.findIndex(f=>f.k>0);if(j<8)return null;return slow({d:4.0,on:()=>head('Bowled','Stump camera'),f:t=>{S.star=true;solo=-1;between(T,j+(t<1.1?mix(-12,0,t/1.1):mix(0,26,ss(1.1,4.2,t))));S.dof=0;return{e:[.62-t*.05,.34,-3.05],c:[.02,.62,-.6],f:po()?46:36}}})},
    grab:(T,A)=>{const ic=when(T,A.t),q=T[ic].m[A.i],K=T[ic].b.slice();return slow({d:3.6,on:()=>head('What a catch','Replay'),f:t=>{S.star=true;solo=-1;const i=ic+(t<2.2?mix(-46,0,t/2.2):t<3.0?0:mix(0,16,(t-3)/.6));between(T,i);const a=q[2]+.9-t*.06;S.dof=0;return{e:[K[0]+Math.sin(a)*4.6,Math.max(.7,K[1]*.55),K[2]+Math.cos(a)*4.6],c:[K[0],Math.max(.6,K[1]*.8),K[2]],f:po()?40:30}}})},
    crease:T=>{const j=T.findIndex(f=>f.k>0);if(j<8)return null;return slow({d:4.0,on:()=>head('Stumped','Side on'),f:t=>{S.star=true;solo=-1;between(T,j+(t<2.4?mix(-26,2,t/2.4):t<3.2?2:mix(2,20,(t-3.2)/.8)));S.dof=0;const c=pen();if(c&&t>1.6)poly([[-1.3,.012,-.04],[1.3,.012,-.04],[1.3,.012,.02],[-1.3,.012,.02]],'#ffc24d99');return{e:[-5.4*G.H,.80,-.55],c:[0,.80,-.62],f:po()?44:27}}})}};
  // ----- the appeal itself. A: {kind, truth, given, uc, done(out), clip, ...}
  let A=null;const deep=()=>tape.slice();
  function appeal(a){A={clip:deep(),...a};const hum=G.mode!='nets',team=A.given?'bat':'field',left=A.given?G.rev:G.frev,mine=(G.side=='bat')==(team=='bat');A.team=team;S.mark=[0,0,0,0];
    G.q=[wait(1.35),ump(null,.8),ump(A.given?'out':'no',1.35,()=>msg(A.given?'OUT':'NOT OUT',A.given?A.name:'',A.given?'out':'',1300))];
    G.fin=()=>{if(!left||!hum){A.done(A.given);return}
      if(mine||G.mp&&!G.co)ask(left,!G.mp||(G.co?MP.L.lead:mine));
      else{const good=A.uc?null:A.truth!=A.given,p=good==null?.35:good?(G.diff>6?.9:.7):.14;(RND()<p)?review():A.done(A.given)}}}
  // fifteen seconds, like the real thing
  function ask(left,me){A.open=1;G.st='scene';G.t=0;const base=ump(A.given?'out':'no',15.2);G.q=[{...base,ask:1,f:(t,dt)=>{const n=Math.max(0,Math.ceil(15-t));if(me)$i('rvs').textContent=n;else $i('wt').textContent=MP.name+' can review: '+n;return base.f(Math.min(t,3),dt)},end:()=>{$('rv').hidden=true;$i('wt').textContent=''}}];
    if(me){$('rvt').textContent=left+(left>1?' reviews left':' review left');$('rvn').textContent=A.given?'Walk off':'Leave it';$('rv').hidden=false;tone(520,.12,.2,700)}
    G.fin=()=>{if(A&&A.open){A.open=0;A.done(A.given)}};G.review=()=>vote(1);G.leave=()=>vote(0)}
  function vote(yes){if(!A||!A.open||G.pause||G.hold)return;if(!G.mp)return act(yes);if(MP.L.lead){if(MP.input(yes?'v':'x'))act(yes)}else MP.send('ask',{i:MP.L.i,a:yes?'v':'x'})}
  function act(yes){if(!A||!A.open)return;A.open=0;$('rv').hidden=true;$i('wt').textContent='';if(yes)review();else{G.q=[];G.fin=null;A.done(A.given)}}
  // the other phone asks, the phone that leads this ball stamps it, and both do it at the same step
  const heard=a=>{if(A&&A.open&&MP.L.lead&&(a=='v'||a=='x')&&(G.co||(G.side=='bat')!=(A.team=='bat'))&&MP.input(a))act(a=='v')};
  function review(){const out=A.kind=='lbw'&&A.uc?A.given:A.truth,keep=out!=A.given||A.uc,who=A.team=='bat'?'the batting side':'the bowling side';if(!keep){if(A.given)G.rev--;else G.frev--}
    G.st='scene';G.t=0;msg('Review',who+' wants another look','',1500);CM.say('review',true);const q=[ump('tv',1.5)];if(A.n&&(A.kind=='cb'||W&&W.sp!=null&&A.n.m<.5))q.push(sound({...A,touch:A.kind=='cb'?A.truth:false,who:A.kind=='cb'?'Caught behind':'Is there any bat?'}));if(A.kind=='lbw')q.push(hawk(A.L));
    G.q=q;const a=A;G.fin=()=>{A=null;verdict(out,()=>a.done(out),a.uc?"umpire's call, the review stays":out==a.given?'the decision stays, one review gone':'the decision is changed')}}
  // ----- caught behind: a thin edge that carries to the keeper. The umpire hears most of them, but not all
  function behind(p){if(G.mode=='nets'||SIR.on||S.v==5||!W||W.hit||!N||N.d!==D||N.m>.42||W.k=='block')return false;const r=RND();if(r>.17)return false;const truth=RND()<.42,given=RND()<.74?truth:!truth;cheerUp();
    appeal({kind:'cb',name:'caught behind',truth,given,n:N,done:o=>o?result('W','CAUGHT','caught behind','out',1):result(0,'NOT OUT',truth?'he got away with it':'no bat on it','',1)});return true}
  function cheerUp(){S.mark=[0,0,0,0];G.st='hold';G.t=0;$('tip').className='';MEN.forEach((m,i)=>{if(FI(i)&&i!=1){m.st='ask';m.t=0}});msg('HOWZAT?','caught behind','out',1300);roar(.5);tone(300,.3,.35,520,'sawtooth');CM.say('appeal',true)}
  // a picture of the wicket that has just fallen, if there is something to see
  function after(r,txt,q){if(r!=='W'||calm||G.mp||SIR.on||G.mode=='nets')return;const T=deep();let s=null;if(txt=='BOWLED'){const c=()=>PIC.stumps(deep());s={late:c}}else if(txt=='STUMPED')s={late:()=>PIC.crease(deep())};else if(txt=='CAUGHT'&&A_&&A_.i>1&&A_.hard){const a=A_;s={late:()=>PIC.grab(a.clip.concat(tape.filter(f=>f.t>a.t)),a)}}A_=null;if(!s)return;
    // the frames after the ball are still being recorded, so the picture is put together when its turn comes
    let o=null;q.splice(1,0,{d:4.0,raw:1,on:()=>{o=s.late();if(!o){G.t=99;return}o.on()},f:(t,dt)=>o?o.f(t,dt):null,end:()=>{o&&o.end()}})}
  let A_=null;const caught=(i,hard)=>{A_={i,hard,t:S.t,clip:deep()}};
  return{slow,between,head,pen,wipe,appeal,vote,act,heard,near,behind,after,caught,clean,hawk,sound,PIC,get A(){return A},get N(){return N},get last(){return A_},clear(){A=null;A_=null;wipe()}}})();
//@0.46.0
