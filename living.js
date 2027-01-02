// What makes the ground feel alive. Everything here only changes the picture: never the ball, the fielders' places or a number that two phones share
const LIFE=(()=>{
  const R=Math.random,fr=x=>x-floor(x),st=[];let wear=0,n=0,marks=[],seen=null;
  // ---------- players: they breathe, faster after a run, look about between balls, and each has habits of his own
  const HB=[
    t=>({grip:[-.05,1.12+.02*sin(t*13),.27],lh:[.05,1.12-.02*sin(t*13),.27],lean:8,nod:.12}), // rubs his hands
    t=>{const o=.045+.13*abs(sin(t*5.5));return{grip:[-o,1.24,.32],lh:[o,1.24,.32],lean:4}}, // claps: come on
    ()=>({grip:[-.21,1.00,.03],lh:[.21,1.00,.03],lf:[.17,.03,14,0],rf:[-.17,.0,-14,0],lean:0}), // hands on the hips
    t=>({grip:[-.09,1.66+.012*sin(t*9),.15],lh:[.24,.92,.08],nod:.12,lean:3}), // puts the cap right
    t=>({lh:[.42,1.28,.12],grip:[.16+.02*sin(t*3),1.30,.22],yaw:16,lean:0}), // stretches a shoulder
    t=>({pel:[0,.87,0],lf:[.12,.05,8,0,max(0,sin(t*8))*.07],rf:[-.12,-.03,-8,0,max(0,-sin(t*8))*.07],lean:5,grip:[-.26,1.08,.20],lh:[.26,1.08,.20]}), // keeps his feet warm
    t=>({grip:[-.17,.86+.05*sin(t*11),.15],lh:[.24,.92,.10],nod:.35,lean:7})]; // the bowler shines the ball on his trousers
  const PUFF=t=>({pel:[0,.80,-.06],lean:40,lf:[.16,.05,8,0],rf:[-.16,-.03,-8,0],grip:[-.17,.62,.20],lh:[.17,.62,.20],nod:-.35}); // out of breath: hands on the knees
  const quiet=()=>G.st=='hold'||G.st=='run'&&D&&(G.aim||D.t<-1.2);
  function man(q,i,dt){const s=st[i]||(st[i]={x:q.x,z:q.z,ef:0,br:i*1.3,k:0,h:null,w:2+R()*6,lk:null,lw:1+R()*4,tg:null,a:0}),v=dt>0?min(9,hypot(q.x-s.x,q.z-s.z)/dt):0;s.x=q.x;s.z=q.z;
    s.ef=clamp(s.ef+(v>2.5?dt*.17*(v/5):-dt*.07));s.br+=dt*(1.5+4.6*s.ef);
    const idle=v<.4&&!q.gg&&!q.sig&&(q.st=='idle'||!q.st||G.st=='hold'&&q.st=='up')&&quiet()&&!calm;
    if(idle&&!s.h&&(s.w-=dt)<0){s.h={f:s.ef>.55?PUFF:i==0?HB[6]:HB[(i*3+(R()<.6?0:floor(R()*6)))%6],t:0,d:s.ef>.55?3.2:1.8+R()*1.8};s.w=4+R()*9}
    if(s.h){s.h.t+=dt;if(!idle||s.h.t>s.h.d)s.out=1;if(s.out&&s.k<.02){s.h=null;s.out=0}}
    s.k+=((s.h&&!s.out?1:0)-s.k)*(1-exp(-dt*(idle?6:16)));
    // where he looks: the ball when it matters, else a mate, the stands or the big screen
    if(idle){if((s.lw-=dt)<0){s.lw=1.4+R()*3.6;const c=R(),m=MEN[floor(R()*MEN.length)];s.tg=c<.35?null:c<.65&&m&&m.on&&m!=q?[m.x,1.6,m.z]:[(R()-.5)*150,8+R()*9,CZ+(R()-.5)*150]}}else s.tg=null;
    s.a+=((s.tg?1:0)-s.a)*(1-exp(-dt*(s.tg?4:14)));if(s.tg)s.lk=s.lk?mix3(s.lk,s.tg,1-exp(-dt*5)):s.tg;return s}
  const up=(p,y)=>p?[p[0],p[1]+y,p[2],...p.slice(3)]:p;
  function breathe(P,b,am){const y=sin(b)*am;return{...P,pel:up(P.pel,y*.35),lean:P.lean-y*110,grip:up(P.grip,y),lh:up(P.lh,y)}}
  function of(q){const i=MEN.indexOf(q),s=st[i];if(TALE.cast||!s||!q.P||S.v==6)return q;let P=q.P;if(s.k>.02&&s.h)P=blend(P,pp(s.h.f(s.h.t)),ss(0,1,s.k));P=breathe(P,s.br,.0045+.014*s.ef);return{...q,P,lk:s.a>.02&&s.lk?mix3(q.lk,s.lk,s.a*.9):q.lk}}
  // the batter, until the bowler comes in: weight from foot to foot and the bat tapped on the pitch
  let bt=0;function bat(P,dt=0){if(calm||S.v==6||!(G.st=='run'&&D&&D.t<-.9))return P;bt+=dt;const k=ss(-.9,-1.3,D.t),c=fr(bt/3.7)*3.7,tp=c<1.3?abs(sin(c/1.3*PI*2))*.035:0;return{...breathe(P,bt*1.9,.005),pel:add(P.pel,[.010*sin(bt*1.1)*k,.0,0]),grip:add(P.grip,[0,tp*k+.004*sin(bt*1.9),0])}}
  // a blink every few seconds, each to his own clock
  const blink=i=>{const T=2.6+1.9*fr(i*.377+.2),p=fr((S.t+i*1.71)/T)*T;return p<.17?sin(p/.17*PI):0};
  // ---------- the afternoon goes by: from the first ball of the match to the last one the sun sinks and the light turns gold. By day only: the city plays at night, and Mars has its own light
  let dy=0,dl=0;function day(){const now=S.t;if(now-dl>.2||now<dl){dl=now;let p=0;if(S.v>0&&S.v!=4&&S.v!=6&&G.mode!='nets'&&G.st!='menu'&&G.max){const inn=G.mt&&(G.mt.inn==2||G.mt.so)||!G.mt&&G.mode=='chase'?1:0;p=typeof TT!='undefined'&&TT.t?.85*TT.t.d/(TT.t.ov*6):(inn+clamp(G.balls/G.max))/2}dy=ss(.12,1,p)*(S.v==3?.5:1)}return window.DAY??(TALE.cur&&TALE.day!=null?TALE.day:dy)}
  // ---------- the look on a face: smile, open mouth, brows. It follows what has just happened, and it takes a moment to change
  const FX=new Map(),osc=(f,k=0)=>.5+.5*sin(S.t*f+k);let force=null;
  function mien(R,i){if(R===star||i==12)return'bat';if(i==10||i==11)return'ump';return i==0?'bowl':'field'}
  function wish(who,i){if(force)return force(who,i)||[0,0,0];const r=G.last,hold=G.st=='hold',t=G.t,own=CONF.scene,n=G.mode!='nets';
    if(own){const talks=own=='b'?i==12:i==3||i==2;return talks?[.25,.18+.62*osc(17,i)*osc(5.3),.35*osc(3)]:who=='ump'?[0,0,0]:[t>2?.7:.1,0,.25]}
    /* in the films between the matches the villain moves his mouth when he speaks */
    if(TALE.cur&&TALE.cast){const w=TALE.cast[i],on=w&&TALE.say(w);return on?[.25,.15+.70*osc(17,i)*osc(5.3),.15]:[.25,0,.05]}
    if(TALE.cur&&i==10){const on=TALE.cues(TALE.cur).some(([k,a,b])=>k.startsWith('pinku')&&G.t>=a&&G.t<=b);return on?[.10,.15+.70*osc(17)*osc(5.3),-.35]:[.25,0,-.45]}
    if(who=='ump')return[0,0,0];if(G.st=='end')return G.sideW||G.runs>=G.target==(G.side=='bat')?[1,.45,.4]:[-.6,0,-.7];
    if(hold&&n&&r!=null){const big=r>=4,out=r==='W',beat=r===0&&W&&!W.hit&&W.k!='block';
      if(who=='bat')return out?[-.8,t<.8?.35:0,t<.8?.8:-.8]:r==6?[1,.55,.5]:big?[.9,.2,.3]:beat?[-.35,t<1?.35:.05,-.55]:r>0?[.4,0,.1]:[0,0,-.15];
      if(who=='bowl')return out?[.8,.55+.4*osc(9),.4]:big?[-.7,0,-.85]:beat?[.1,.5,.7]:r===0?[.25,0,0]:[-.2,0,-.3];
      return out?[.95,.30+.5*osc(8,i),.35]:r==6?[-.45,0,-.4]:beat?[.15,.45,.6]:big?[-.3,0,-.3]:(i*7+G.balls)%5==0?[.45,.3*osc(12,i),.15]:[0,0,0]}
    if(G.st=='run'&&D){if(who=='bowl')return D.t>-1.6?[-.2,D.t>-.3?.45:.18,-.8]:[0,0,-.25];if(who=='bat'){const c=CONF.bat();return i==12?[0,0,0]:D.t>-1?[-.08,0,-.55]:[.45*c,0,c<-.4?-.45:0]}return[0,0,-.1]}
    if(G.st=='field'){if(who=='bat')return RN.on?[0,.30+.12*osc(9),-.2]:B&&B.air&&B.v[1]>5?[.1,.25,.5]:[0,0,0];return i&&MEN[i]&&MEN[i].st=='go'?[0,.35,-.35]:[0,0,0]}
    return[0,0,0]}
  function face(R,i){if(i==null){i=-1;for(const q of MEN)if(q.o===R)i=q.i}const w=wish(mien(R,i),i);let s=FX.get(R);if(!s)FX.set(R,s={v:[0,0,0],t:S.t});const d=clamp(S.t-s.t,0,.2);s.t=S.t;for(let k=0;k<3;k++)s.v[k]+=(w[k]-s.v[k])*(1-exp(-d*(k==1?22:9)));return s.v}
  // ---------- the pitch stays as it was at the first ball: no marks, no cracks, no rough
  function fresh(){wear=0;n=0;marks=[];seen=null;W_.t=99;H_[3]=0;clap=[0,0];still=0;last=-60}
  function ball(d){if(!d||d===seen)return;seen=d;n++;const p=d.pts&&d.pts[d.b];if(p&&d.b>0&&p[2]>-1){marks.push([p[0],p[2],R()]);if(marks.length>12)marks.shift()}}
  const worn=()=>0; // the owner wants a pitch that stays as good as new, 28 December
  // ---------- the crowd: a wave round the ground, people on their feet where a six comes down, applause, a slow clap in a tight finish
  const W_={t:99,a:0,d:1},H_=[0,0,0,0];let clap=[0,0],still=0,last=-60;
  const wave=()=>{if(S.v>3)return;W_.t=0;W_.a=R()*6.28;W_.d=R()<.5?1:-1;last=S.t};
  function after(r,txt){if(G.mode=='nets')return;const w=r=='W';if(r===6){const b=S.ball.p;H_[0]=b[0];H_[1]=b[1];H_[2]=b[2];H_[3]=1.2}
    if(w)clap=[.75,4.5];else if(r>=1&&r<=3)clap=[.30+.12*r,2.2];else if(r===4)clap=[.9,3];if(txt=='NOT OUT')still=1.8;
    if((r===4||r===6)&&S.t-last>50&&R()<.4||G.balls%6==0&&S.t-last>75&&R()<.5)wave()}
  const tight=()=>G.target&&G.st=='run'&&D&&D.t<0&&G.max-G.balls<=12&&G.target-G.runs>0&&G.target-G.runs<=2.2*(G.max-G.balls);
  function tick(dt){W_.t+=dt;H_[3]=max(0,H_[3]-dt*.26);still=max(0,still-dt);clap[1]=max(0,clap[1]-dt);if(D&&D.t>0&&G.st!='menu'&&G.st!='end')ball(D);wear=worn();MEN.forEach((q,i)=>{if(q.on)man(q,i,dt)})}
  function crowd(u){const k=W_.t<12?min(1,W_.t*1.2,(12-W_.t)*.8):0,c=tight()?.85:clap[1]>0?clap[0]*min(1,clap[1]):0;gl.uniform4f(u.uWv,W_.a+W_.d*W_.t*1.08,max(0,k),c,tight()?1:0);gl.uniform4fv(u.uHt,H_);gl.uniform1f(u.uSt,still>0?1:0)}
  const MB=new Float32Array(36);function pitch(u){MB.fill(0);if(worn())marks.slice(TIER>1?-5:-12).forEach((m,i)=>MB.set([m[0],m[1],1],i*3));{const d=G.tday||(typeof TT!='undefined'?TT.look():0);gl.uniform1f(u.uWr,d?0:wear);gl.uniform1f(u.uTp,d)}gl.uniform3fv(u.uBm,MB)}
  return{of,bat,blink,day,face,set force(f){force=f;FX.clear()},fresh,ball,after,tick,crowd,pitch,wave,man,st,H:H_,W:W_,HB,PUFF,get wear(){return wear},get n(){return n},set n(v){n=v;wear=worn()},get marks(){return marks},set marks(v){marks=v},get clap(){return clap},set clap(v){clap=v}}})();
//@0.48.0
