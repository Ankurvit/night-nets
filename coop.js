'use strict';
// ---------- two friends on the same side. Each batter runs on their own, and whoever is out picks who comes in next
const CO=(()=>{const el=i=>document.getElementById(i),run0=()=>({on:false,s:0,dir:1,done:0,more:0,used:false,sp:0,back:false,dive:null,down:0,arr:0,ph:0});
  let A=run0(),P=run0(),clock=0,relay=0; // A faced the ball, P was at the other end. s is how far each has gone from where they started
  const on=()=>!!(G.co&&G.side=='bat'),letter=()=>MP.role=='host'?'h':'g',mineIs=i=>G.ctl&&G.ctl[i]===letter(),striker=()=>mineIs(G.on[0]),me=()=>MP.L.lead?0:1,R=w=>w?P:A;
  function reset(){A=run0();P=run0();clock=0;relay=0}
  // ---------- where everyone is. End 0 is where the ball was faced, end 1 is the bowler's
  const prog=(w,e)=>w==e?1-R(w).s:R(w).s,reach=(w,e)=>{const r=R(w);return r.dive&&r.dive.ok&&r.dive.t>.08&&(r.dir>0?1-w:w)==e?1.5:0};
  const gap=(w,e)=>(CR-prog(w,e))*RL-reach(w,e); // metres from home, below zero is safe
  function short(e){const a=gap(0,e),b=gap(1,e);if(a<=0||b<=0){const w=a<b?0:1;return{d:max(-1,min(a,b)),w:Math.abs(a-b)<.01?w:R(0).on&&a<=0?0:R(1).on&&b<=0?1:w}}
    const o=1-e,ha=gap(0,o)<=0,hb=gap(1,o)<=0;if(ha&&hb){const w=A.arr>P.arr?0:1;return{d:RL*CR-1,w}}if(ha)return{d:b,w:1};if(hb)return{d:a,w:0};return a<b?{d:a,w:0}:{d:b,w:1}}
  const home=()=>{for(const w of[0,1]){const r=R(w),e=r.dir>0?1-w:w;if(r.on&&!r.back&&gap(w,e)<=0){r.done++;r.s=r.dir>0?1:0;r.on=false;r.arr=++clock}}mirror()};
  const open=()=>[0,1].some(e=>short(e).d>0),any=()=>A.on||P.on;
  function mirror(){RN.on=any()||(A.used||P.used)&&open();RN.used=A.used||P.used;RN.s=A.s;RN.sp=A.sp;RN.done=min(A.done,P.done);RN.dir=A.dir;RN.more=0;RN.dive=A.dive}
  // ---------- the three buttons, for either batter
  function act(w,a){const r=R(w);if(G.st!='field'||!B||B.dead||W&&W.k=='x')return;if(a=='r'){if(r.down&&r.down<1.6||r.dive)return;r.down=0;if(!r.on){r.on=r.used=true;r.sp=r.sp||1;r.dir=r.s<.5?1:-1;r.back=false;if(w==me()){tone(660,.12,.08)}else{tone(520,.16,.12,700);el('wt').textContent=MP.name+' is running';STRIP.friend('go')}}else if(!r.more){r.more=1;tone(880,.1,.07);if(w!=me())STRIP.friend('two')}}
    else if(a=='b'){if(!r.on||r.back||r.dive)return;r.dir*=-1;r.back=true;r.more=0;r.sp*=.2;tone(330,.14,.1);if(w!=me()){el('wt').textContent=MP.name+' has turned back';STRIP.friend('back')}}
    else if(a=='d'){if(!r.on||r.dive)return;const m=(r.dir>0?1-r.s:r.s)*RL;r.dive={t:0,ok:m<5.2,m};r.more=0;tone(420,.16,.16,180);hitS(500,.35,.25);if(m>=5.2&&w==me())msg('Too early','','out',900)}
    mirror();ui()}
  function press(a){if(G.pause||G.hold||!MP.L.on||G.st!='field')return;if(MP.L.lead){if(MP.input(a,{w:0}))act(0,a)}else{MP.send('ask',{i:MP.L.i,a});if(a=='r'&&!P.on)el('rc').textContent='calling'}}
  function ask(a){if(!on()||!MP.L.on||!MP.L.lead||!['r','b','d'].includes(a)||G.hold||G.pause)return;if(MP.input(a,{w:1}))act(1,a)}
  function ui(){const r=R(me()),f=G.st=='field'&&B&&!B.dead,o=R(1-me()),hit=striker();el('shot').hidden=!hit||G.st=='field'&&r.on;el('dv').hidden=!(G.st=='field'&&r.on);el('dv').disabled=!!r.dive;el('rn').disabled=!f||!!r.dive;el('bk').disabled=!f||!r.on||r.back;el('rn').firstChild.textContent=r.on?(r.more?'Two on':'Again'):'Run';el('rc').textContent=o.on?'partner is off':r.on?'going':RN.done?RN.done+' done':'';if(any())el('tm').className=''}
  function move(r,w,dt){if(r.down)r.down+=dt;if(!r.on)return;const dv=r.dive;if(dv){dv.t+=dt;r.sp=dv.ok?10.5:dv.t<.36?8.4:dv.t<1.25?max(0,r.sp-34*dt):min(6,r.sp+9*dt)}else r.sp=min(7*DF().run,r.sp+15*dt);r.s+=r.dir*r.sp*dt/RL;
    if(r.dir>0?r.s>=1:r.s<=0){r.s=r.dir>0?1:0;if(!r.back)r.done++;r.back=false;r.arr=++clock;if(r.more&&!B.dead){r.more=0;r.dir*=-1;r.sp=1.2}else{r.on=false;r.sp=0;if(r.dive)r.down=1}r.dive=null;ui()}}
  const bat=o=>{o.dir=[-.10,-.35,.92];o.face=[1,0,.1];return o};
  function body(r,dt){r.ph+=r.sp/VN.stride()*dt;const mv=r.on?clamp(r.sp/5,.2,1):0;if(r.dive?r.dive.ok||r.dive.t<1.25:r.down&&r.down<3){const up=r.dive?0:ss(1.4,2.2,r.down);return blend(pp({pel:[0,.20,-.05],lean:84,lf:[.12,-.72,0,.75,0],rf:[-.10,-.80,0,.75,.06],grip:[-.16,.20,1.02],lh:[.30,.16,.72],dir:[0,-.10,1],face:[0,1,.1]}),bat(pp({})),up)}
    if(r.on&&!r.more&&!VN.low()&&(r.dir>0?1-r.s:r.s)<.12)return pp({pel:[0,.66,0],lean:46,lf:[.1,.5,0,0],rf:[-.1,-.45,0,.7],grip:[-.22,.50,.62],dir:[0,-.42,.9],face:[1,0,0]});const q=bat(r.on?pRun(r.ph,mv):pp({}));q.grip=[-.27,.98,.22+.2*sin(r.ph)*mv];return q}
  function running(dt){if(G.st!='field'){A.on=P.on=false;A.sp=P.sp=0}move(A,0,dt);move(P,1,dt);mirror();if(!RN.used)return;const t=(o,a)=>{let d=a-o.yw;d=atan2(sin(d),cos(d));o.yw+=d*(1-exp(-dt*11))};
    star.z=mix(0,17.35,A.s)+(A.used?.05:0);star.x=mix(0,.62,ss(0,.08,A.s))*G.H;t(star,A.on?(A.dir>0?0:PI):star.yw);pose=blend(pose,body(A,dt),1-exp(-dt*(A.dive?22:12)));
    const q=MEN[PT];q.x=1.35*SIDE();q.z=mix(17.55,.2,P.s);t(q,P.on?(P.dir>0?PI:0):q.yw);ease(q,body(P,dt),dt,14)}
  // a throw to one end can be sent straight on to the other if nobody is home there
  function again(e,r){if(relay>2||short(1-e).d<=0)return false;relay++;B.end=1-e;B.held=r.i+1;r.st='hold';r.t=0;r.aim=[0,1,B.end?18.9:-1.22];return true}
  // ---------- the computer's bowler. The striker's phone makes the ball up and sends it
  function ball(){G.rnd=wayRound(bowlerAt());const b=plan1(bowlerAt(),random),k=b.mk,v=b.kmh/3.6,[ax,sm]=MATCH.shape(k,b.pz,v).map(q=>q*G.H),ln=b.ln*G.H;let px=ln;for(let i=0;i<3;i++){const d=sim(v,px,b.pz,ax,sm);px+=(ln-at(d,tz(d,.4))[0])*(MR[2]-b.pz)/(MR[2]-.4)}
    return{i:MP.id(),px:clamp(px,-1.6,1.6),pz:b.pz,kmh:b.kmh,k,q:2,seed:floor(random()*1e9),bwl:0,fld:'normal',rw:G.rnd,bd:+CONF.bend().toFixed(2),cf:CONF.give()}}
  let wait0=0;function tick(dt){if(!on()||!G.aim)return;wait0+=dt;if(striker()&&MP.peerReady()&&wait0>.8){const b=ball();MP.send('ball',b);MATCH.deliver(b)}}
  function ready(){wait0=0;el('wt').textContent=striker()?'You are on strike':'You are at the other end. '+MP.name+' is on strike'}
  // ---------- picking the next batter: 15 seconds for whoever got out, then 15 for the partner, then the next name on the list
  const SEC=15;let pk=null,got=null,tm=0,early={};const other=l=>l=='h'?'g':'h';
  // who decides: two friends in turn, only me, or my opponent on the other phone
  const mode=()=>on()?'co':G.co||G.mode=='nets'||SIR.on||!G.card?'':G.side=='bat'?(G.team?'me':''):G.mp&&!MP.solo?'he':'';
  const free=()=>{let i=0;while(i<G.ro.length&&(G.card.bat[i]||G.on.includes(i)))i++;return i},asks=()=>(m=>m=='me'||m=='he')(mode())&&!got&&options().length>1;
  const options=()=>G.ro.map((p,i)=>i).filter(i=>!(G.card&&G.card.bat[i])&&!G.on.includes(i));
  function alone(){const md=mode();pk={w:G.wk,slot:G.pout?1:0,owner:'',turn:md=='me'?letter():other(letter()),opts:options(),in:{},due:0,left:SEC,at:performance.now(),md};G.st='hold';G.t=0;G.q=[wait(1e9)];const e=early[pk.w];if(e&&e.nb!=null&&pk.opts.includes(e.nb)){settle(e.nb);return}draw();clearInterval(tm);if(G.mp)tm=setInterval(beat,250)}
  function pick(){if(mode()!='co'){alone();return}const slot=G.pout?1:0,owner=G.ctl[G.on[slot]];pk={w:G.wk,slot,owner,turn:owner,opts:options(),in:{},due:0,left:SEC,at:performance.now()};G.st='hold';G.t=0;G.q=[wait(1e9)];if(pk.opts.length<2){settle(pk.opts[0]??0);return}pk.in[letter()]=1;MP.send('pe',{w:pk.w});
    const e=early[pk.w]||{};if(e.pe)pk.in[other(letter())]=1;if(e.nb!=null){settle(e.nb);return}draw();if(e.turn)turn(e.turn);clearInterval(tm);tm=setInterval(beat,250);if(e.pk!=null)want(e.pk)}
  function beat(){if(!pk){clearInterval(tm);return}if(G.hold&&!el('lost').hidden)return;const n=performance.now();if(!pk.t0)pk.t0=n;const l=max(0,Math.ceil(SEC-(n-pk.t0)/1000));if(l!=pk.left){pk.left=l;if(l<=5&&l>0&&pk.turn==letter())tone(700,.12,.08);count()}
    if(pk.md){if(pk.md=='me'&&l<=0)want0(pk.opts[0]);return}if(MP.role!='host')return;if(!pk.due&&(pk.in[pk.turn]||n-pk.at>30000))pk.due=n+SEC*1000+(pk.turn=='h'?0:1300);if(pk.due&&n>pk.due){if(pk.turn==pk.owner){const t=other(pk.owner);MP.send('pt',{w:pk.w,t});turn(t)}else decide(pk.opts[0])}}
  function turn(t){if(!pk)return;pk.turn=t;pk.t0=0;pk.due=0;pk.left=SEC;draw()}
  const count=()=>{el('pkc').textContent=pk.md&&!G.mp?'':pk.left};
  function draw(){const mine=pk.turn==letter(),late=pk.turn!=pk.owner,g=el('pkl');g.textContent='';el('pk').hidden=false;el('pkh').textContent=mine?'Pick the next batter':MP.name+' is picking the next batter';el('pkm').textContent=mine?(late?MP.name+' ran out of time, so it is your call.':'You are out. Choose who comes in for you.'):late?'You ran out of time, so your partner gets to choose.':'You can pick if the time runs out.';if(pk.md){el('pkh').textContent=mine?'Who bats next?':MP.name+' is choosing who bats next';el('pkm').textContent=mine?(G.mode=='chase'?'You need '+(G.target-G.runs)+' from '+(G.max-G.balls)+'. ':'')+G.runs+'/'+G.wk+', '+(G.max-G.balls)+' balls left.':'Get your next plan ready.'}count();
    pk.opts.forEach(i=>{const p=G.ro[i],b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span'),n=document.createElement('b'),s=document.createElement('small');c.width=72;c.height=88;n.textContent=nice(p.name);t.append(n);if(STARS.has(p)){t.insertAdjacentHTML('beforeend',face5(p.rb));s.textContent=(p.hand=='l'?'Left':'Right')+' handed, down to bat at '+(i+1)+'. '+(p.kp?'Keeper':STARS.TYPE[p.bt]+' '+p.rw)}else s.textContent='No. '+p.num;t.append(s);b.append(c,t);b.disabled=!mine;b.onclick=()=>want0(i);g.append(b);try{if(!p.cv&&!p.star)TEAM.dress(p);TEAM.thumb(c,p)}catch{}});if(mine)g.firstChild.focus({preventScroll:true})}
  const face5=v=>`<b class="st5" role="img" aria-label="${v} out of 5 batting stars"><i style="width:${v*20}%">★★★★★</i>★★★★★</b>`;
  function want0(i){if(!pk||pk.turn!=letter())return;if(pk.md){if(G.mp)MP.send('nb',{w:pk.w,p:i});settle(i);return}for(const b of el('pkl').children)b.disabled=true;if(MP.role=='host')decide(i);else MP.send('pk',{w:pk.w,p:i})}
  function want(i){if(MP.role=='host'&&pk&&pk.turn=='g'&&pk.opts.includes(i))decide(i)}
  function decide(i){MP.send('nb',{w:pk.w,p:i});settle(i)}
  function settle(i){clearInterval(tm);const p=pk;if(G.mp)MP.nbNote(p.w,i);pk=null;el('pk').hidden=true;got={i,slot:p.slot,owner:p.owner};G.q=[];next()}
  const take=()=>{const i=got.i;got=null;return i};
  // the new batter goes to the end where the wicket fell
  function place(){const g=got;got=null;G.ctl[g.i]=g.owner;const stay=G.on[1-g.slot];G.on=G.pout||G.coE!=null?(G.coE===1?[stay,g.i]:[g.i,stay]):[g.i,stay];G.coE=null;G.nx=max(G.nx,3);return g.i}
  function heard(m){const w=m.w|0;early[w]=early[w]||{};const e=early[w],live=pk&&pk.w==w;if(m.k=='pe'){e.pe=1;if(live)pk.in[other(letter())]=1}else if(m.k=='pk'){if(live)want(m.p|0);else e.pk=m.p|0}else if(m.k=='pt'){const t=m.t=='h'?'h':'g';if(live)turn(t);else e.turn=t}else if(m.k=='nb'){const i=m.p|0;if(live){if(pk.opts.includes(i))settle(i)}else e.nb=i}}
  const clear=()=>{pk=got=null;early={};clearInterval(tm);el('pk').hidden=true};
  function start(){reset();clear();G.ctl={0:'h',1:'g'};G.coE=null}
  // the friend has gone: whatever was being decided is decided here
  function drop(){clearInterval(tm);el('pk').hidden=true;const p=pk;pk=null;got=null;return!!p}
  const settle0=()=>{const i=pk.opts[0];settle(i)};return{me,settle0,asks,free,take,clear,face5,on,home,reset,short,act,press,ask,ui,running,again,tick,ready,pick,place,heard,start,drop,striker,letter,any,get got(){return got},get A(){return A},get P(){return P},get picking(){return pk}}})();
//@0.47.1
