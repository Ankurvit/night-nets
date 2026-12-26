'use strict';
// ---------- Sharma Sir ki Class: net practice on a school ground at six in the morning, with a coach who watches every ball and says what he saw
const SIR=(()=>{const el=i=>document.getElementById(i),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  let on=false,tip='',cfg={lang:'hi',lv:5,bowl:'sir',n:24,snd:true},keep=null,A=[],st=null,cur=null,said={};
  const NAMES={sir:'Sir decides',fast:'Fast',spin:'Spin',york:'Yorkers',short:'Bouncers'},CATN={york:'Yorkers',full:'Full balls',good:'Good length',short:'Short balls',spin:'Spin',swing:'Swing'};
  // ---------- the ground
  const M=[.85,0,0],X=2.25,Zb=-3.9,Zf=14.5;
  function build(kit){const{ball,box,rod,man}=kit,g=new Geo(),I=M0,net=(a,b,h,s)=>{const d=sub(b,a),L=len(d),n=nrm(cross(d,[0,1,0]));g.grid(10,6,(u,v)=>{const sag=.10*sin(u*PI)*v*v,p=add(a,d,u);return[[p[0]+n[0]*.07*sin(u*13+s)*(1-v),v*h-sag,p[2]+n[2]*.07*sin(u*13+s)*(1-v)],n,[.045,.085,.065],[.9,0,12],[u*L,v*h]]})};
    // the nets: poles that have seen better days, and netting that has seen worse
    for(const s of[-1,1]){net([s*X,0,Zb],[s*X,0,Zf],3.1,s*2);for(let i=0;i<5;i++){const z=mix(Zb,Zf,i/4);rod(g,I,[s*X,0,z],[s*(X+.03*((i*7)%3-1)),3.15,z],.034,[.30,.17,.10],[.7,.3,0])}g.tube([[s*X,3.12,Zb],[s*X,3.02,(Zb+Zf)/2],[s*X,3.12,Zf]],.012,5,[.12,.12,.12],M)}net([-X,0,Zb],[X,0,Zb],3.1,5);
    for(const z of[Zb,mix(Zb,Zf,.5),Zf])g.tube([[-X,3.13,z],[0,3.10,z],[X,3.13,z]],.022,6,[.30,.17,.10],[.7,.3,0]);
    for(const s of[-1,1])for(let i=0;i<3;i++)rod(g,I,[s*X,3.1,mix(Zb,Zf,i/2)],[s*(X+1.5),0,mix(Zb,Zf,i/2)],.008,[.35,.33,.28],M);
    // the school: two long floors of classrooms with a corridor in front, in the yellow that all of them are painted
    const Q=T(-6,0,62),yel=[.56,.41,.16],wh=[.55,.53,.47],dk=[.05,.055,.06];for(let f=0;f<2;f++){box(g,Q,0,2+f*3.9,3.6,58,3.6,6,yel,[.88,0,8]);box(g,Q,0,.12+f*3.9,-.7,59,.24,2.8,wh);for(let i=0;i<20;i++){const x=-27.5+i*2.9;box(g,Q,x,2+f*3.9,-1.9,.34,3.6,.34,wh);if(i<19){const door=i%3==1;box(g,Q,x+1.45,(door?1.2:1.75)+.3+f*3.9,.56,door?1.0:1.35,door?2.2:1.15,.08,door?[.10,.20,.16]:dk,[.4,.1,0])}}for(let i=0;i<19;i++)if(f)box(g,Q,-26.05+i*2.9,.75+f*3.9,-1.9,2.6,.10,.08,[.20,.30,.28])}
    box(g,Q,0,8.15,2.4,60,.34,9,wh);box(g,Q,0,8.6,-1.9,60,.7,.2,yel,[.88,0,8]);box(g,Q,0,9.6,-1.7,9,1.7,.3,wh);for(let i=0;i<6;i++)box(g,Q,-3.2+i*1.28,9.6,-1.9,.8,.9,.06,[.12,.15,.30]);
    rod(g,I,[12,0,50],[12,10.5,50],.06,[.62,.62,.60],[.4,.3,0]);[[.80,.27,.03],[.80,.79,.75],[.03,.27,.06]].forEach((c,k)=>g.grid(10,1,(u,v)=>[[12+u*2.5,10.3-.55*(k+v)+.05*sin(u*5),50+.22*sin(u*6)*u],[0,.1,-1],c,M,[u,v]]));
    // a low wall all round, neem trees, a goal nobody has painted, and the roller nobody can move
    for(const[x0,z0,x1,z1]of[[-58,-34,-58,74],[52,-34,52,74],[-58,-34,52,-34]]){const L=hypot(x1-x0,z1-z0);g.box(x0==x1?.25:L,1.9,x0==x1?L:.25,T((x0+x1)/2,.95,(z0+z1)/2),[.46,.40,.31],[.88,0,8])}
    const neem=(x,z,k,s)=>{g.tube([[x,0,z],[x+.15*k,1.9*k,z+.1],[x-.05,3.6*k,z]],v=>(.26-.10*v)*k,9,[.16,.11,.075],M);for(let i=0;i<4;i++){const a=i*1.7+s;g.tube([[x,2.6*k,z],[x+cos(a)*1.1*k,3.9*k,z+sin(a)*1.1*k],[x+cos(a)*1.9*k,4.7*k,z+sin(a)*1.9*k]],v=>.10*k*(1-v*.6),6,[.16,.11,.075],M)}for(let i=0;i<30;i++){const a=i*2.4+s,r=(.5+2.3*sqrt(((i*7)%30)/30))*k,y=(4.3+1.9*(((i*11)%30)/30)-.10*r*r/k)*k,q=.62+.35*((i*13)%7)/7;ball(g,T(x+cos(a)*r,y,z+sin(a)*r),q*k,q*.62*k,q*k,[.035+.022*((i*5)%4)/3,.095+.05*((i*3)%5)/5,.022],M,8)}};
    [[-17,24,1.25,0],[-25,41,1.5,2],[19,30,1.35,4],[27,46,1.6,1],[-36,12,1.5,3],[34,8,1.6,5],[-22,-18,1.4,2],[24,-20,1.5,0]].forEach(a=>neem(...a));
    for(const s of[-1,1])rod(g,I,[22+s*3.4,0,18],[22+s*3.4,2.3,18],.055,[.50,.49,.45]);rod(g,I,[18.6,2.3,18],[25.4,2.3,18],.055,[.50,.49,.45]);
    {const q=T(-7.4,0,13);g.lathe([[.001,-.65],[.42,-.65],[.44,-.62],[.44,.62],[.42,.65],[.001,.65]],22,mm(q,T(0,.44,0),RZ(PI/2)),[.33,.31,.28],M);g.tube([[-7.4-.7,.44,13],[-7.4-.72,.8,12.1],[-7.4,1.02,11.4],[-7.4+.72,.8,12.1],[-7.4+.7,.44,13]],.022,6,[.10,.09,.08],[.6,.4,0])}
    // the tea stall under the tree, with a kettle that is always on
    {const q=mm(T(-6.6,0,20.5),RY(.75));box(g,q,0,.45,0,1.7,.9,.8,[.10,.24,.30]);box(g,q,0,.93,0,1.85,.06,.95,[.36,.24,.13]);for(const[x,z]of[[-.85,-.42],[.85,-.42],[-.85,.42],[.85,.42]])rod(g,q,[x,.9,z],[x,2.2,z],.025,[.25,.16,.09]);g.grid(6,4,(u,v)=>[mp(q,[(u-.5)*2.3,2.32-.32*abs(v-.5)*2-.05*sin(u*9),(v-.5)*1.6]),nrm(md(q,[0,1,(v-.5)])),floor(u*6)%2?[.62,.09,.06]:[.66,.62,.54],M,[u,v]]);g.lathe([[.001,0],[.14,0],[.17,.10],[.14,.22],[.06,.26],[.001,.28]],16,mm(q,T(-.62,.98,0)),[.42,.42,.42],[.25,.8,0]);g.tube([mp(q,[-.47,1.06,0]),mp(q,[-.35,1.14,0]),mp(q,[-.29,1.24,0])],.022,6,[.42,.42,.42],[.25,.8,0]);for(let i=0;i<5;i++)g.lathe([[.001,0],[.030,0],[.040,.09],[.036,.09],[.028,.01],[.001,.01]],10,mm(q,T(.30+i*.11,.96,.16*(i%2)-.05)),[.50,.30,.16],[.2,.1,0]);box(g,mm(q,T(0,0,1.45)),0,.42,0,1.6,.06,.34,[.30,.19,.10]);for(const x of[-.65,.65])box(g,mm(q,T(0,0,1.45)),x,.2,0,.06,.4,.30,[.30,.19,.10])}
    return{G:g.build(),mv:[],cr:[],sheet:TCR?TCR.t:TB}}
  // ---------- the people: Sir himself, two children waiting for their turn, the tea man, and the dog with the good attendance
  const BODY={name:'SIR',num:'1',sex:'he',hand:'r',hair:'cap',seed:8123,wear:'glasses',ump:4,ven:6,fx:{mo:'walrus',hc:'grey',tone:'#a06a4a',ck:.35,jw:.15},kit:[[.030,.055,.16],[.030,.055,.16],[.66,.64,.60],[.62,.60,.54]]};
  let PR=null;const props=()=>PR||(PR=(()=>{const P=GLY.person,w=new Geo(),{ball}=VN.kit;w.tube([[-.055,1.44,.02],[-.05,1.36,.115],[-.015,1.24,.150],[.0,1.205,.152],[.015,1.24,.150],[.05,1.36,.115],[.055,1.44,.02]],.0035,6,[.60,.05,.04],[.7,0,0]);ball(w,T(0,1.185,.156),.014,.020,.014,[.70,.70,.68],[.15,.9,0],10);return{w:w.build(),k1:P({c:[.62,.61,.57],p:[.03,.05,.13],h:s=>[s*.16,1.02,.18]}),k2:P({c:[.62,.61,.57],p:[.03,.05,.13],h:s=>s<0?[-.14,1.50,.24]:[.24,.95,.06]}),tea:P({c:[.50,.30,.12],p:[.30,.28,.25],tash:1,h:s=>[s*.18,1.08,.32]}),bat:(()=>{const g=new Geo();g.box(.108,.55,.045,T(0,.30,0),[.60,.42,.25],[.45,0,0]);g.tube([[0,.57,0],[0,.72,0],[0,.88,0]],.017,8,[.05,.10,.35],[.7,0,0]);return g.build()})()}})());
  let blow=0,talkP=0;
  function draw(g){if(S.v!=6)return;const q=MEN[U1];if(q.o.pl!==BODY){if(!BODY.skin)TEAM.dress(BODY);q.o.pl=BODY}const p=props();if(q.on&&q.P&&S.men)g(p.w,Array.from(q.o.B.slice(32,48)));const k=[mm(T(4.1,0,6.4),RY(-1.9),SC(.80,.80,.80)),mm(T(4.7,0,7.3),RY(-2.2+.1*sin(S.t*.7)),SC(.76,.76,.76))];g(p.k1,k[0]);g(p.k2,k[1]);g(p.bat,mm(k[0],T(.05,.36,.24),RX(.12)));g(p.tea,mm(T(-7.25,0,21.1),RY(2.3+.12*sin(S.t*.9))));if(GLY.dog){const d=GLY.dog();g(d.d,mm(T(-3.9,-.21,3.1),RY(.7),RZ(.05)));[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,b])=>g(d.l,mm(T(-3.9,-.21,3.1),RY(.7),T(a*.10,.30,b*.17),RX(b*1.25),SC(1,.8,1))))}
    if(random()<.10)dust.push([-6.35+(random()-.5)*.1,1.32,20.3,.05,.30,0,1.7,.10,.12,.12,.12])}
  // he leans on the pole, follows the ball, nods, and uses his hands when he talks
  function pose(q,dt){const t=S.t,b=S.ball.on?S.ball.p:[0,1,4];q.lk=st&&talkP>0||G.st!='run'?[.1,1.5,.2]:b;turn(q,face(q,[0,0,G.st=='run'&&D&&D.t<.2?9:1]),dt,4);let P=pp({pel:[.05,.87,0],lean:4,lf:[.17,.16,20,0],rf:[-.11,-.02,-10,0],grip:[-.16,1.12,.26],lh:[.14,1.10,.27],nod:.05*sin(t*1.3)}); // arms folded
    if(talkP>0){talkP-=dt;const s=sin(t*5.2),c=sin(t*3.1+1);P=cur&&cur.mood>0?pp({pel:[.03,.87,0],lean:7,lf:[.15,.12,16,0],rf:[-.12,-.02,-10,0],grip:[-.30,1.26+.10*s,.38],lh:[.18,1.02,.22],nod:.10+.10*abs(s)}):pp({pel:[.03,.87,0],lean:9,lf:[.15,.16,16,0],rf:[-.12,-.04,-10,0],grip:[-.20+.10*c,1.20+.09*s,.42],lh:[.22-.08*c,1.18-.08*s,.40],nod:.12+.06*s})}
    ease(q,P,dt,7)}
  const place=()=>{const q=MEN[U1];q.x=-2.7;q.z=11.9;q.sig=null;MEN[PT].x=99};
  // ---------- the ball in the nets
  function hit(p,v){const inZ=p[2]<Zf&&p[2]>Zb-.1;if(inZ)for(const s of[-1,1])if(p[0]*s>X-.05&&p[0]*s<X+.6&&p[1]<3.05){p[0]=s*(X-.05);if(abs(v[0])>2)hitS(900,.18,.10,'bandpass');v[0]=-s*abs(v[0])*.06;v[2]*=.30;v[1]*=.4}if(p[2]<Zb+.06&&p[2]>Zb-1){p[2]=Zb+.06;v[2]=abs(v[2])*.05;v[0]*=.3}}
  function field(dt){B.t+=dt;for(let i=0;i<4;i++){advance(B.p,B.v,B,dt/4);S.ball.r+=len(B.v)*dt*.75}if(B.t>(W.loft&&W.hit>1?2.1:W.hit==3&&W.k!='block'?1.5:1.15))result(0,'','','')}
  // ---------- what happened, in cricket terms
  const cat=d=>d.spin?'spin':(d.mk=='ins'||d.mk=='out')&&d.lk!='short'&&d.lk!='york'?'swing':d.lk;
  function judge(bowled){const y=at(D,tz(D,.5)),x=y[0]*G.H,h=y[1],e_=at(D,tz(D,-1.2)),stumps=abs(e_[0])<.17&&e_[1]<.78,c=cat(D),w=W,o={c,lk:D.lk,mk:D.mk,bowled:!!bowled,e:null,hit:w?w.hit:-1,k:w?w.k:'leave',timing:null,choice:100,foot:null,code:'good',ix:null,mood:1};
    if(!w){o.good=!stumps;o.choice=stumps?15:x<-.20||x>.20||h>1.05?100:70;o.code=stumps?(bowled?'bowled':'leavebad'):'leavegood';o.mood=stumps?-1:1;o.score=o.choice;return o}
    const e=o.e=w.e,a=abs(e),w0=DF().win,big=a>.125;o.timing=Math.round(w.k=='block'?(w.hit?92:35):w.hit==3?100:clamp(1-(a-.034*w0)/.15,.05,.93)*100);
    const front=w.k!='pull'&&w.k!='cut',full=D.lk!='short';o.foot=D.lk=='good'?85:front==full?100:30;
    const T_=e<0?(big?'early2':'early'):(big?'late2':'late');
    if(w.k=='block'){o.choice=D.lk=='short'&&h>1.1?60:90;o.code=w.hit?'block':T_}
    else if(w.fit<1&&w.k=='drive'){o.choice=35;o.foot=25;o.code='driveshort'}
    else if(w.k=='cut'&&h<.55){o.choice=30;o.foot=30;o.code='pullfull'}
    else if(w.k=='cut'&&w.fit<1){o.choice=40;o.code='cutclose'}
    else if(w.k=='flick'&&w.fit<1){o.choice=40;o.code='wrongside';o.ix=0}
    else if(w.th>34&&x>.14){o.choice=45;o.code='wrongside';o.ix=1}
    else if(D.lk=='york'&&w.hit<3){o.choice=45;o.code='yorkswing'}
    else if(w.hit==0&&D.mk=='out'&&x<-.22){o.choice=45;o.code='outswing'}
    else if(w.edge)o.code=D.mk=='out'?'outswing':'edge';
    else if(w.hit==0&&D.spin&&random()<.5)o.code='spinmiss';
    else if(w.loft&&w.hit&&w.hit<3){o.choice=60;o.code='loft'}
    else o.code=w.hit==3?(w.loft?'loftgood':'perfect'):w.hit==2?'good':T_;
    if(bowled)o.choice=min(o.choice,55);o.good=w.hit>=2&&o.choice>=60||w.k=='block'&&!!w.hit;o.mood=o.good?1:-1;o.T=T_;o.score=Math.round((o.timing+o.choice+(o.foot??80))/3*(w.hit?1:.55));return o}
  // ---------- the lesson: what to bowl next
  const DR={dstraight:{n:3,b:()=>['full','none',0],ok:o=>o.k=='drive'&&o.hit>=2&&!o.loft&&abs(o.th)<26,t:'Straight drives'},dblock:{n:3,b:()=>[random()<.5?'good':'full','none',0],ok:o=>o.k=='block'&&o.hit,t:'Defend'},dleave:{n:4,b:()=>random()<.55?['good','out',-.62]:['good','none',0],ok:o=>o.wide?o.k=='leave':o.k!='leave'&&o.hit>0,t:'Leave or play'},
    dpull:{n:3,b:()=>['short','none',random()<.5?.05:-.30],ok:o=>(o.k=='pull'||o.k=='cut')&&o.hit>=2,t:'Pull or cut'},dspin:{n:3,b:()=>[random()<.6?'good':'full',random()<.5?'off':'leg',0],ok:o=>o.hit>=2,t:'Play the spin'},dyork:{n:3,b:()=>['york','none',0],ok:o=>o.hit>=1&&!o.bowled,t:'Keep out yorkers'},dloft:{n:2,b:()=>['full','none',0],ok:o=>o.loft&&o.hit==3&&abs(o.th)<35,t:'Loft it straight'}};
  const order=()=>cfg.lv<=3?['dstraight','dblock','dpull','dspin','dleave']:cfg.lv<=6?['dstraight','dpull','dleave','dspin','dyork','dloft']:['dleave','dyork','dspin','dpull','dloft','dstraight'];
  const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,byCat=(L=A)=>{const o={};for(const x of L)(o[x.c]=o[x.c]||[]).push(x.score);return o};
  function weakest(min_=2){const o=byCat();let k=null,v=62;for(const c in o)if(o[c].length>=min_&&avg(o[c].slice(-4))<v){v=avg(o[c].slice(-4));k=c}return k?{k,v}:null}
  function ballFor(c){const L=.5+.5*random();return c=='spin'?[L>.75?'full':'good',random()<.5?'off':'leg',0]:c=='swing'?[random()<.5?'full':'good',random()<.5?'ins':'out',0]:[c,'none',c=='short'&&random()<.4?-.28:0]}
  function plan(){let z;const s=st;if(cfg.bowl=='fast')z=ballFor(['york','full','good','good','short','swing'][floor(random()*6)]);else if(cfg.bowl=='spin')z=ballFor('spin');else if(cfg.bowl=='york')z=ballFor(random()<.82?'york':'full');else if(cfg.bowl=='short')z=ballFor(random()<.82?'short':'good');else if(s.drill)z=DR[s.drill].b();else if(s.weak)z=ballFor(s.weak);else z=ballFor(['full','good','full','swing','short','spin','good','york'][(s.free++*3+s.seed)%8]);
    const[lk,mk,ln]=z,sp=mk=='off'||mk=='leg',kmh=(sp?mix(74,86,random()):lk=='york'?mix(122,134,random()):mix(116,132,random()))*LV(.80,1,1.09,1.16,cfg.lv);s.wide=ln<-.5;return{lk,mk,kmh,ln:ln+(random()-.5)*(cfg.lv>6?.22:.14)-(ln?0:.06),pz:mix(...LZ[lk],random())}}
  // ---------- after every ball
  function after(bowled){const o=judge(bowled),s=st;o.th=W?W.th*G.H:0;o.loft=!!(W&&W.loft);o.wide=s.wide;const prev=A[A.length-1];A.push(o);cur=o;const L=[];
    const dir=o.e==null||o.hit==3?0:o.e<0?-1:1,bad=o.hit>=0&&o.hit<3&&o.k!='block'&&abs(o.e)>.034*DF().win;s.run=bad&&dir?(Math.sign(s.run)==dir?s.run+dir:dir):o.hit==3||o.k=='block'?0:s.run;
    if(abs(s.run)>=3&&/early|late|edge|bowled/.test(o.code)){L.push([s.run<0?'early3':'late3']);s.run=0}
    else if(o.bowled&&o.k!='leave'){L.push(['bowled']);if(o.T)L.push([o.T])}
    else if(o.hit>=2&&prev&&prev.e!=null&&abs(prev.e)>.06&&abs(o.e)<abs(prev.e)*.55&&o.choice>=60&&!o.loft&&random()<.75)L.push(['better']);
    else L.push([o.code,o.ix]);
    // drills and weak spots, only while he is the one deciding
    if(cfg.bowl=='sir'){if(s.drill){const d=DR[s.drill];s.tries++;if(d.ok(o))s.got++;if(s.got>=d.n){L.push(['dok']);s.done++;s.drill=null;s.rest=3}else if(s.tries>=d.n+4){L.push(['dfail']);s.drill=null;s.rest=3}}
      else if(s.weak){if(--s.wl<=0){const now_=avg(A.filter(x=>x.c==s.weak).slice(-4).map(x=>x.score));if(now_>s.was+10)L.push(['weakdone']);s.weak=null;s.rest=2}}
      else if(--s.rest<=0&&cfg.n-A.length>=4){const w=A.length>=7&&!s.last.includes('w')?weakest():null;if(w){s.weak=w.k;s.was=w.v;s.wl=4;s.last='w';L.push(['weak'+w.k])}else{const Q=order(),d=Q[s.di++%Q.length];s.drill=d;s.got=s.tries=0;s.last='d';L.push([d])}}
      if(L.length==1&&!s.drill&&!s.weak&&A.length>4&&A.length-s.joke>9&&random()<.5){s.joke=A.length;L.push(['joke'])}}
    L.forEach(x=>say(...x));hud()}
  // the ball that follows waits for him to finish, but not for ever
  const hold=()=>{const t0=performance.now();return{ask:0,get d(){return busy()&&performance.now()-t0<9000&&!window.NOWAIT?90:.25}}};
  function next(){G.q=[];S.dof=0;camE=[-.3,2.3,-5.4];camC=[0,1.3,6];G.last=null;if(A.length>=cfg.n){finish();return}hud();newBall()}
  // ---------- his voice: the recordings first, then Claude's voice, then the one in the phone
  let Q=[],talking=false,tok=0,src=null,packs={},lastAt=0;const busy=()=>talking||Q.length>0;
  const pack=l=>packs[l]=packs[l]||(async()=>{if(window.claude||!/^http/.test(location.protocol))return null;try{const r=await fetch('voices/sir-'+l+'.bin?v='+VER);if(!r.ok)return null;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);return{b,at:4+n,ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))}}catch{return null}})();
  // the same words are never used twice in a row
  function say(k,ix){const L=SIRL[cfg.lang][k];if(!L)return;let i=ix??floor(random()*L.length);if(ix==null&&L.length>1&&i==said[k])i=(i+1)%L.length;said[k]=i;heard.push([k,i]);const t={k,i,x:L[i],at:performance.now()};if(!cfg.snd)return;Q.push(t);while(Q.length>3)Q.shift();pump()}
  let heard=[];
  async function pump(){if(talking||!Q.length||!on)return;const t=Q.shift(),my=++tok;talking=true;talkP=1.2+t.x.length*.062;duck(true);try{await Promise.race([speak(t,my),new Promise(r=>setTimeout(r,14000))])}catch{}if(my!=tok)return;talking=false;duck(false);setTimeout(pump,220)}
  async function speak(t,my){const l=cfg.lang,p=await pack(l);if(my!=tok)return;const e=p&&p.ix[t.k+t.i];audio();if(e&&AC){const b=await AC.decodeAudioData(p.b.slice(p.at+e[0],p.at+e[0]+e[1]));if(my!=tok)return;return new Promise(r=>{const s=src=AC.createBufferSource(),g=AC.createGain();g.gain.value=1.05;s.buffer=b;s.connect(g).connect(MIX);talkP=b.duration;s.onended=r;s.start()})}
    const T=CM.T;if(T){try{await T.resume().catch(()=>{});await T.add([{text:t.x,voice:'rounded',language:l,rate:1}]);return}catch{}}const y=window.speechSynthesis;if(!y)return;return new Promise(r=>{const u=new SpeechSynthesisUtterance(t.x),c=CM.cast(y.getVoices(),l=='hi',1);if(c){u.voice=c.v;u.pitch=c.p}u.lang=l=='hi'?'hi-IN':'en-IN';u.rate=.98;u.onend=u.onerror=r;if(y.speaking)y.cancel();y.speak(u)})}
  function quiet(){tok++;Q=[];talking=false;talkP=0;try{src&&src.stop()}catch{}if(on&&CM.T)CM.T.stop().catch(()=>{});try{window.speechSynthesis&&speechSynthesis.cancel()}catch{}duck(false)}
  const mute=()=>{cfg.snd=!cfg.snd;store('nn_class',cfg);if(!cfg.snd)quiet();snd()},snd=()=>el('mute').setAttribute('aria-pressed',!cfg.snd);
  // the whistle, and the birds that are up even earlier than he is
  const whistle=()=>{tone(2350,.10,.16,2450,'square');setTimeout(()=>tone(2350,.12,.42,2500,'square'),210)};let bird=0;
  function tick(dt){if(!on)return;if((bird-=dt)<0){bird=1.6+random()*4;const f=2600+random()*1900,n=2+floor(random()*4);for(let i=0;i<n;i++)setTimeout(()=>tone(f*(1+.08*(i%2)),.018,.09,f*1.25,'sine'),i*130)}}
  // ---------- score board, in his terms
  function hud(){if(!on)return;const s=st,d=s.drill&&DR[s.drill];el('sc').textContent=A.length+'/'+cfg.n;el('ov').textContent='Level '+cfg.lv;el('nm').textContent=A.length?A.filter(x=>x.good).length+' good':'Class begins';el('need').textContent=d?d.t+': '+s.got+' of '+d.n:s.weak?'Working on '+CATN[s.weak].toLowerCase():cfg.bowl=='sir'?'Free batting':NAMES[cfg.bowl];el('log').innerHTML=A.slice(-6).map(x=>`<i class="${x.good?'f':'w'}">${x.good?'✓':'✗'}</i>`).join('');void 0}
  // ---------- report card
  const pct=a=>{const v=avg(a.filter(x=>x!=null));return v==null?null:Math.round(v)};
  function report(){const R={n:A.length,timing:pct(A.map(x=>x.timing)),choice:pct(A.map(x=>x.choice)),foot:pct(A.map(x=>x.foot)),mid:A.filter(x=>x.hit==3).length,good:A.filter(x=>x.good).length};{let v=0,w=0;for(const[x,k]of[[R.timing,.6],[R.choice,.25],[R.foot,.15]])if(x!=null){v+=x*k;w+=k}R.total=Math.round(v/(w||1))}const o=byCat(),c=Object.keys(o).filter(k=>o[k].length>1).sort((a,b)=>avg(o[b])-avg(o[a]));R.top=c[0]||null;R.low=c.length>1&&avg(o[c[c.length-1]])<75?c[c.length-1]:null;
    const E=A.filter(x=>x.e!=null&&x.hit<3&&x.k!='block'),er=E.filter(x=>x.e<0).length,lt=E.length-er,lv=A.filter(x=>x.code=='leavebad'||x.code=='outswing').length,C=[['fnone',74],['ftime',R.timing??100],['fshot',(R.choice??100)-4],['ffoot',(R.foot??100)-4]].sort((a,b)=>a[1]-b[1])[0][0];R.fix=lv>=3?'fleave':C=='ftime'?(er>=lt?'fearly':'flate'):C;return R}
  const grade=v=>v>=90?'A+':v>=80?'A':v>=70?'B':v>=58?'C':v>=45?'D':'E';
  const FIX={fearly:'You are early. Let the ball come to you.',flate:'You are late. Get the bat up sooner.',fshot:'Shot selection. Match the shot to the length of the ball.',ffoot:'Your feet. Forward to the full ones, back to the short ones.',fleave:'Know your off stump. Leave what is wide, play what is straight.',fnone:'Nothing big today. Do the same again tomorrow.'};
  function finish(){const R=report(),old=store('nn_sir')||{},key=cfg.lv+'';R.was=old.last??null;const best=old.best?.[key]??0;R.best=R.total>best&&R.n>=12;store('nn_sir',{last:R.total,n:(old.n||0)+1,best:{...old.best,[key]:max(best,R.total)}});SIR.R=R;G.st='hold';G.t=0;G.q=[{d:1e9,ask:1,f:t=>{S.star=false;S.ball.on=0;S.dof=0;solo=U1;const q=MEN[U1];return{e:[q.x+1.9,1.55,q.z-2.6+.1*sin(t*.3)],c:[q.x+.05,port()?.86:1.3,q.z],f:port()?42:34}}}];
    whistle();say(R.total>=80?'endtop':R.total>=55?'endok':'endlow');say(R.fix);if(R.best&&best)say('best');else if(R.total>=85&&cfg.lv<10)say('up');else if(R.total<42&&cfg.lv>1)say('down');
    const b=el('srb');b.textContent='';const t=mk('div','srt');t.append(mk('strong','',grade(R.total)),mk('span','',R.total+' out of 100, level '+cfg.lv+(R.was!=null?R.total>R.was?'. Up '+(R.total-R.was)+' from last time':R.total<R.was?'. Down '+(R.was-R.total)+' from last time':'. Same as last time':'')));b.append(t);
    for(const[n,v]of[['Timing',R.timing],['Shot choice',R.choice],['Footwork',R.foot]]){const r=mk('div','srm'),i=mk('i'),u=mk('u');u.style.width=(v??0)+'%';i.append(u);r.append(mk('span','',n),mk('b','',v==null?'none':v+''),i);b.append(r)}
    b.append(mk('p','',R.mid+' of '+R.n+' from the middle, '+R.good+' good balls.'+(R.top?' Best against '+CATN[R.top].toLowerCase()+(R.low?', weakest against '+CATN[R.low].toLowerCase():'')+'.':'')));const f=mk('div','srf');f.append(mk('b','','One thing to fix'),mk('p','',FIX[R.fix]));b.append(f);el('srp').hidden=false;document.body.dataset.mini=1;el('sra').focus({preventScroll:true})}
  // ---------- in and out of class
  function begin(){el('sir').hidden=true;el('srp').hidden=true;delete document.body.dataset.mini;store('nn_class',cfg);if(!keep)keep={v:S.v,diff:G.diff,H:G.hold};on=true;A=[];heard=[];cur=null;st={drill:null,weak:null,rest:4,wl:0,was:0,tries:0,got:0,done:0,di:0,free:0,seed:floor(random()*8),run:0,last:'',joke:0,wide:false};G.diff=cfg.lv;VN.use(6);document.body.dataset.cls=1;snd();tip=tip||el('tip').textContent;el('tip').textContent='Swipe the way you want to hit as the ball pitches. Tap to defend. Leave the wide ones alone.';pack(cfg.lang);audio();start('nets');place();MEN[U1].P=null;hud();whistle();setTimeout(()=>on&&say('hello'),700)}
  function leave(){if(!on)return;quiet();on=false;CM.sync();el('tip').textContent=tip;el('srp').hidden=true;delete document.body.dataset.cls;delete document.body.dataset.mini;MEN[PT].x=1.35;if(keep){G.diff=keep.diff;VN.use(keep.v);keep=null}}
  function open(){if(MP.on)return;Object.assign(cfg,store('nn_class')||{});cfg.lv=lvlOf(cfg.lv);if(!NAMES[cfg.bowl])cfg.bowl='sir';if(![12,24,36].includes(cfg.n))cfg.n=24;if(!SIRL[cfg.lang])cfg.lang='hi';ui();el('sir').hidden=false;document.body.classList.add('sheet1');el('sig').focus({preventScroll:true})}
  const close=()=>{el('sir').hidden=true;document.body.classList.remove('sheet1')};
  function ui(){for(const[id,k]of[['sil','lang'],['sib','bowl'],['sin','n']])el(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==cfg[k]));el('siv').textContent=cfg.lv+' of 10, '+DWORD[cfg.lv-1]}
  function init(){const row=(id,k,L)=>L.forEach(([v,n])=>{const b=mk('button','',n);b.dataset.k=v;b.onclick=()=>{cfg[k]=v;ui()};el(id).append(b)});row('sil','lang',[['hi','हिंदी'],['en','English']]);row('sib','bowl',Object.entries(NAMES));row('sin','n',[[12,'12 balls'],[24,'24 balls'],[36,'36 balls']]);el('nets').onclick=open;el('six').onclick=close;el('sig').onclick=()=>{close();begin()};el('sim').onclick=()=>{cfg.lv=max(1,cfg.lv-1);ui()};el('sip').onclick=()=>{cfg.lv=min(10,cfg.lv+1);ui()};el('sra').onclick=()=>{quiet();begin()};el('srq').onclick=()=>el('quit').click();addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('sir').hidden){e.preventDefault();close()}})}
  return{build,draw,pose,place,hit,field,after,hold,next,plan,tick,hud,begin,leave,open,init,say,quiet,mute,report,judge,busy,DR,cfg,get on(){return on},get A(){return A},get st(){return st},get heard(){return heard}}})();
