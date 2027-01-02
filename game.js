'use strict';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let best=0;try{best=+localStorage.getItem('nn_best')||0}catch{}
const G={H:1,st:'menu',side:'bat',mt:null,mp:false,co:false,coE:null,ctl:null,card:null,fld:'normal',aim:false,t:0,mode:'chase',lvl:1,runs:0,wk:0,balls:0,max:12,target:26,log:[],loft:false,ov:2,diff:5,bw:0,br:0,bb:0,wmax:3,kmh:120,len:'mix',mov:'mix',pause:false,hold:false,name:'RIYA MEHTA',num:'26',streak:0,top:0};
let D=null,W=null,cur=PS.hero,pose=PS.hero,B=null,rec=[],trail=[],dust=[],broke=0,brokeV=0,look=[0,1.7,17],lookT=[0,1.7,17],camE=[0,2,-5],camC=[0,1,0],camF=40,ts=1,cheer=0,prevHead=null;
// ---------- sound, made on the fly
let AC,crowd,crowdM,crowdG,crowdF,mach,roarEnd=0,bedT=0;
function audio(){if(AC){AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch{return}MIX=AC.createGain();MIX.connect(AC.destination);
  const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.93+(random()*2-1)*.07;d[i]=l*4*(.8+.2*sin(i/n*2*PI*3))}
  audio.noise=b;crowd=AC.createBufferSource();crowd.buffer=b;crowd.loop=true;const f=crowdF=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.45;crowdG=AC.createGain();crowdG.gain.value=.05;crowdM=AC.createGain();crowdM.gain.value=HUSHED;crowd.connect(f).connect(crowdG).connect(crowdM).connect(MIX);crowd.start();
  const o=AC.createOscillator(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=92;lp.type='lowpass';lp.frequency.value=320;mach=AC.createGain();mach.gain.value=0;o.connect(lp).connect(mach).connect(MIX);o.start()}
// ---------- a phone takes the sound away from a page when somebody rings, when you go to another app, or when another app plays something. It does not give it back by itself, so every tap looks after it:
// first the old sound is woken up. If its clock still stands still, the next tap builds a new one. An iPhone can also come back with a clock that runs and no sound at all, so there the first tap after an absence always builds a new one
const WAKE={apple:/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1,away:0,dead:0,busy:0,n:0,
  renew(){if(typeof REC!='undefined')REC.cut();const o=AC;AC=null;WAKE.dead=WAKE.away=0;WAKE.n++;audio();if(!AC){AC=o;return}AC.resume().catch(()=>{});try{o.close().catch(()=>{})}catch{}},
  tap(){if(!AC)return;const film=typeof TALE!='undefined'&&TALE.cur,clip=typeof CLIP!='undefined'&&CLIP.on;if(!film&&!clip&&(AC.state=='closed'||WAKE.dead||WAKE.away&&WAKE.apple)){WAKE.renew();return}WAKE.away=0;if(AC.state!='running')AC.resume().catch(()=>{});
    if(WAKE.busy)return;WAKE.busy=1;const c=AC,t=c.currentTime;setTimeout(()=>{WAKE.busy=0;if(AC==c&&!document.hidden)WAKE.dead=c.currentTime<=t?1:0},500)}};
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,()=>WAKE.tap(),{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){WAKE.away=1;return}if(AC&&AC.state!='running')AC.resume().catch(()=>{})});addEventListener('pageshow',e=>{if(e.persisted)WAKE.away=1});
function hitS(f,g,dur,ty='bandpass',q=1){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime;s.buffer=audio.noise;b.type=ty;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b).connect(a).connect(MIX);s.start(t,random()*2,dur+.05)}
function tone(f,g,dur,f2=f,ty='sine'){if(!AC)return;const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(a).connect(MIX);o.start(t);o.stop(t+dur)}
const crack=(q,edge)=>{if(GS.bat(q,edge))return;tone(980,.5*q,.07,420,'triangle');tone(240,.7*q,.10,110);hitS(2600,1.1*q,.05,'bandpass',.8)};
// how tight the match is, 0 to 1: late in the chase, with the rate neither hopeless nor a stroll
function tension(){if(G.mode!='chase'||!G.target||G.st=='menu'||G.st=='end')return 0;const left=G.max-G.balls,need=G.target-G.runs;if(left<=0||need<=0)return 0;const r=need/left,close=clamp(1-abs(r-1.35)/(1.75+6/left)),late=clamp(1-left/max(12,G.max*.28)),wk=clamp((G.wk-G.wmax+3)/3);return clamp(close*(.15+.85*late)+wk*.25*late)}
// a finish that could go either way: the commentators and the crowd both know
const tight=()=>tension()>.45&&G.mode=='chase'&&!!(G.mt||G.chal||G.seed!=null);
// the crowd bed breathes with the match: a murmur early, a wall of noise late, a hush as the bowler runs in
function bed(){if(!AC||!crowdG||S.t<bedT||S.t<roarEnd)return;bedT=S.t+.25;const T_=tension(),run=G.st=='run'&&D&&D.t>-1.3&&D.t<.15,wait=G.st=='scene';let g=S.v==6?.004:.030+.075*T_;if(run)g*=T_>.45?.16:.7;if(wait)g*=.55;if(document.body.className!='play')g=.022;g*=GS.bed(g);const t=AC.currentTime;crowdG.gain.setTargetAtTime(g,t,run?.35:.8);crowdF.frequency.setTargetAtTime(run?500:600+260*T_,t,.6)}
function roar(k){if(S.v==6)return;k*=1+.35*tension();const real=GS.roar(k);roarEnd=S.t+1.6+1.6*k;if(crowdF){const t=AC.currentTime;crowdF.frequency.cancelScheduledValues(t);crowdF.frequency.setTargetAtTime(640+520*k,t,.10);crowdF.frequency.setTargetAtTime(640,t+1+1.5*k,.8)}
  cheer=max(cheer,min(1,k));if(AC){const g=crowdG.gain,t=AC.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime((.05+.42*k)*(real?.28:GS.has('hum')?.55:1),t,.12);g.setTargetAtTime(.05,t+1.1+1.6*k,.9)}}
// ---------- HUD
// difficulty: timing window, ball speed as felt, fielders' legs, safe hands, target, batters' legs
// 1 to 10. Each row is the value at levels 1, 5, 8 and 10, with a straight line in between
// 0.45.1: every level plays about two steps easier than its number did before: 5 is what 3 was, 8 is what 6 was, and 1 is easier than anything there was
const EASE=l=>l<=5?mix(0,3,(l-1)/4):l<=8?mix(3,6,(l-5)/3):mix(6,8.7,(l-8)/2);
const LV0=(a,b,c,d,l)=>l<=5?mix(a,b,(l-1)/4):l<=8?mix(b,c,(l-5)/3):mix(c,d,(l-8)/2);/* safe hands stay as they were: a catch that goes down is no fun for anybody */
const LV=(a,b,c,d,l_=G.diff,l=EASE(l_))=>l<=5?mix(a,b,(l-1)/4):l<=8?mix(b,c,(l-5)/3):mix(c,d,(l-8)/2),lvlOf=d=>({easy:2,medium:5,hard:8})[d]||(d>=1&&d<=10?Math.round(d):5);
// in the gully everybody fields in chappals and the runs are quick ones
// in the lane the other side takes its time: slower legs, and a longer look at the ball before the throw. Your own fielders stay as quick as they were, so that their score does not go up as well
const LAZY=()=>S.v==5&&(G.mp||G.side=='bat')&&G.mode!='nets'?window.GL||1.6:1;
const DF=()=>{const d=DF1(),p=G.ro&&G.on&&G.mode!='nets'&&G.ro[G.on[0]];if(STARS.has(p)){d.win*=STARS.win(p);d.run*=STARS.legs(p)}if(p)d.win*=CONF.win();if(S.v==5){d.fld*=LAZY()>1?window.GF||.45:.60;d.run*=1.30;d.hands*=.84}return d};
// two phones against each other work out every ball on their own, so both have to use the very same numbers, whoever bats
const DF1=()=>{const vs=G.mp&&!G.co,l=vs?5:G.diff,z=clamp((l-1)/4);/* 0.47: a little tougher, in full from level 5 on and not at all at level 1 */return G.side=='bowl'&&!vs?{win:1,ts:1,tgt:1,fld:LV(1.08,1,.95,.86,l)*(1-.02*z),hands:LV(1.12,1,.91,.74,l)*(1-.03*z),run:LV(.95,1,1.04,1.09,l)*(1+.02*z)}:vs?{win:LV(1.5,1,.78,.50,l),ts:LV(.80,.95,1.07,1.25,l),fld:LV(.86,1,1.08,1.20,l),hands:LV0(.70,1,1.08,1.12,l),tgt:LV(.80,.94,1.07,1.32,l),run:LV(1.06,1,1,.96,l)}/* two friends play on even terms, as before */:{win:LV(1.5,1,.78,.50,l)*(1-.06*z),ts:LV(.80,.95,1.07,1.25,l)*(1+.025*z),fld:LV(.86,1,1.08,1.20,l)*(1+.025*z),hands:LV0(.70,1,1.08,1.12,l),tgt:LV(.80,.94,1.07,1.32,l)*(1+.03*z),run:LV(1.06,1,1,.96,l)}};
// overs: balls, wickets, first target, reviews. Every batter in the order is her
const FMT={1:{w:2,t:9,r:1},2:{w:3,t:20,r:1},5:{w:5,t:45,r:2},10:{w:11,t:85,r:2},20:{w:11,t:160,r:2},50:{w:11,t:300,r:3}};
const targetOf=()=>{const f=FMT[G.ov];return Math.round((G.ov==2?16+G.lvl*4:f.t*(1+.06*(G.lvl-1)))*DF().tgt)};
const nice=s=>s.toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase()),first=()=>nice(G.name.split(' ')[0]);
// two batters at a time, each with their own score; G.on holds [striker, non striker]
function crease(){const a=G.ro[G.on[0]],b=G.ro[G.on[1]]||a;G.name=a.name;G.num=a.num;G.sex=a.sex;G.oname=b.name;G.br=G.pr[G.on[0]]||0;G.bb=G.pb[G.on[0]]||0;for(const q of[a,b])if(!q.cv&&!q.star)TEAM.dress(q);star.pl=a;MEN[PT].o.pl=b;G.H=a.hand=='l'?-1:1;S.lone=G.on[1]>=G.ro.length}
const swap=()=>{if(G.on[1]<G.ro.length)G.on.reverse()};
function hud(){$('sc').textContent=G.runs+'/'+G.wk;const o=floor(G.balls/6)+'.'+G.balls%6,ch=G.mode!='nets',full=floor(G.max/6)+(G.max%6?'.'+G.max%6:'');$('ov').textContent=ch?o+' of '+full+' ov'+(innerWidth<520?'':', bat '+min(G.wk+1,G.wmax)+' of '+(G.side=='bowl'?G.wmax:G.team?11:G.wmax))+(FS.phase().tag?', '+FS.phase().tag:''):o+' ov';
  $('bn').textContent=MATCH.bowlerName();$('need').textContent=G.mode=='set'?(G.max-G.balls)+(G.max-G.balls==1?' ball left':' balls left'):ch?(G.runs>=G.target?'Target reached':(G.side=='bowl'?'They need ':'Need ')+(G.target-G.runs)+' off '+(G.max-G.balls)):'Best shot '+G.top+' m';RAIN.meter();
  $('log').innerHTML=G.log.slice(-6).map(x=>`<i class="${x=='W'?'w':x==6?'s':x==4?'f':''}">${x}</i>`).join('');$('nm').textContent=first()+' '+G.br+' ('+G.bb+')';if(TT.on())TT.hud()}
// five invented bowlers share the overs
const BOWL=[{n:'Kabir Rao',h:'कबीर',no:'9',s:0,b:.9,c:0},{n:'Aman Joshi',h:'अमन',no:'14',s:1,b:0,c:1},{n:'Dev Kulkarni',h:'देव',no:'31',s:2,b:.7,c:0},{n:'Imran Qazi',h:'इमरान',no:'52',s:3,b:1,c:1},{n:'Sahil Nair',h:'साहिल',no:'5',s:1,b:.4,c:0}];
// what each of the computer's bowlers does: speed, how often it moves which way, and where it lands
const TYPE=[{s:'Fast, swings it both ways',v:[131,141],m:{ins:.32,out:.36},l:{york:.12,full:.34,good:.38}},{s:'Medium pace, lots of variety',v:[118,128],m:{ins:.28,out:.28,off:.12},l:{york:.10,full:.30,good:.44}},{s:'Leg spin',v:[80,90],sp:1,m:{leg:.80,off:.08},l:{york:.05,full:.34,good:.55}},{s:'Express pace',v:[141,150],m:{ins:.26,out:.16},l:{york:.24,full:.18,good:.28}},{s:'Off spin',v:[76,87],sp:1,m:{off:.80,leg:.08},l:{york:.06,full:.34,good:.54}}];
// the other captain sets the order: nobody twice running, nobody over the limit, pace early and late, spin in the middle
const rotaFor=(ov,R,keep)=>{let o;for(let n=0;n<300;n++)if((o=rotaTry(ov,R))&&(!keep||ov<2||n>200||o[ov-1]==3))return o;return Array.from({length:ov},(_,i)=>i%5)};
function rotaTry(ov,R){const cap=Math.max(1,Math.ceil(ov/5)),used=[0,0,0,0,0],o=[];for(let i=0;i<ov;i++){const f=ov<2?0:i/(ov-1),spin=ov>2&&f>.25&&f<.75;let c=[0,1,2,3,4].filter(k=>used[k]<cap&&k!=o[i-1]);if(!c.length)return null;
    // whoever still has the most overs to get through is likelier, so nobody is left over at the end
    const w=c.map(k=>(TYPE[k].sp?spin?2.4:.7:spin?.8:1.8)*(1+2.5*(cap-used[k]-1)/cap)*(k==3&&f>.8?2:1));let r=R()*w.reduce((a,b)=>a+b,0),n=0;while(n<c.length-1&&(r-=w[n])>0)n++;o.push(c[n]);used[c[n]]++}return o}
const bowlerAt=()=>G.mode=='nets'?floor(G.balls/6)%BOWL.length:G.sched?.[floor(G.balls/6)]??floor(G.balls/6)%BOWL.length;
// one ball from the computer: the bowler's own habits, sharper as the level goes up
function plan1(k,R){return CONF.ball(SM.ball(plan0(k,R),k,R),R)}
function plan0(k,R){const p=plan00(k,R);if(TT.on())p.bend*=p.mk=='off'||p.mk=='leg'?TT.turnBy():TT.swing();return p}
function plan00(k,R){const T=TYPE[k],L=G.mp&&!G.co?5:G.diff,up=max(0,(L-5)/5),pick=(o,d)=>{let r=R();for(const q in o)if((r-=o[q])<0)return q;return d};let lk=pick(T.l,'short'),mk=pick(T.m,'none'),v=mix(T.v[0],T.v[1],R());
  if(R()<up*.45&&lk!='york')lk=R()<(T.sp?.25:.6)?'york':'good';if(R()<up*.6&&mk=='none')mk=T.sp?(R()<.5?'off':'leg'):R()<.5?'ins':'out';
  if(!T.sp&&R()<.05+.02*L)v*=mix(.76,.84,R());v*=LV(.90,1,1.05,1.08,L);
  return{lk,mk,kmh:min(158,v),pz:mix(...LZ[lk],R()),ln:R()<.5+up*.25?mix(-.36,-.14,R()):mix(-.12,.12,R()),bend:LV(.65,1,1.25,1.5,L)}}
function setBowler(k){k%=BOWL.length;if(G.bw===k&&setBowler.d)return;setBowler.d=1;G.bw=k;const b=BOWL[k],q=MEN[0];shirt(b.n.toUpperCase(),b.no,1);q.beard=b.b;q.cap=b.c?'cap':null;q.kit.splice(9,3,...SKN[b.s])}
let msgT;function msg(a,b='',cls='',ms=1500){const m=$('msg');m.className='on '+cls;m.innerHTML='<b></b><span></span>';m.firstChild.textContent=a;m.lastChild.textContent=b;clearTimeout(msgT);msgT=setTimeout(()=>m.className='',ms)}
const WK=()=>S.v==5&&G.mode!='nets'?GLY.W():FMT[G.ov].w; // wickets in an innings
function setStumps(dt){if(broke>0)broke+=dt;if(S.v==5){S.stumps=GLY.wicket(broke,brokeE,brokeV);return}const o=[];for(const e of[0,1]){const Z=e?18.9:-1.22,sg=e?1:-1,bk=brokeE==e?broke:0,t=min(bk,1.3);[-.115,0,.115].forEach(x=>{const hit=bk>0&&abs(x-brokeV)<.09,a=bk>0?(hit?min(1.45,t*6):min(.22,t*2)):0;o.push({k:0,m:mm(T(x,hit?max(0,.35*sin(min(t*5,PI))):0,Z+sg*(hit?min(t*2.2,1.2):0)),RX(sg*a))})});
  [-.057,.057].forEach((x,i)=>{let y=.717,z=Z,r=0,xx=x;if(bk>0){y=max(.01,.717+3.1*t-4.9*t*t);const q=y>.01?t:.85;z+=sg*q*2.4;xx+=(i?1:-1)*q*.7;r=q*14}o.push({k:1,m:mm(T(xx,y,z),RY(r*.4),RX(r))})})}S.stumps=o}
function smash(e,v=0){if(broke>0&&brokeE==e)return;broke=.001;brokeE=e;brokeV=clamp(v,-.115,.115);if(!GS.stumps()){hitS(1500,1.1,.12);tone(520,.4,.1,260,'triangle')}}
// ---------- bowling: the machine is gone, but its settings live on
const PRE=[100,120,140];
const LEN={mix:'Mixed',york:'Yorker',full:'Full',good:'Good length',short:'Bouncer'},MOV={mix:'Mixed',none:'Straight',ins:'Inswing',out:'Outswing',off:'Off spin',leg:'Leg spin'};
const LZ={york:[1.1,1.9],full:[2.6,4.4],good:[5,7],short:[7.8,9.6]};
const pace=k=>k<100?mix(.84,.60,clamp((k-60)/40)):mix(.60,.76,clamp((k-100)/60));
// over the wicket the bowling arm comes past the stumps, around the wicket the bowler runs in on their other side. -1 or 1: the side the bowler is NOT on
const SIDE=()=>(G.arm||1)*(G.rnd?-1:1),AROUND=1.24;
function sim(v,px,pz,ax,seam){const p=[(MR[0]+(G.rnd?AROUND:0))*(G.arm||1),MR[1],MR[2]],n=(MR[2]-pz)/v,V=[(px-p[0]-.5*ax*n*n)/n,(.036-p[1]+4.905*n*n)/n,-v],out=[p.slice()],h=1/240;let b=-1;
  while(p[2]>-10&&out.length<1200){V[1]-=9.81*h;if(b<0)V[0]+=ax*h;for(let i=0;i<3;i++)p[i]+=V[i]*h;if(p[1]<.036&&V[1]<0){p[1]=.036;V[1]*=-.60;if(b<0){b=out.length;V[2]*=.88;V[0]=V[0]*.9+seam}}out.push(p.slice())}
  return{pts:out,b,v}}
const at=(d,t)=>{const f=clamp(t*240,0,d.pts.length-1.001),i=floor(f);return mix3(d.pts[i],d.pts[i+1],f-i)};
const tz=(d,z)=>{let i=0;while(i<d.pts.length-1&&d.pts[i][2]>z)i++;return i/240};
let RND=random;const rr2=(a,b)=>a+(b-a)*RND();
let RUNUP=2.55;
// the computer's bowlers change their angle now and then, spinners above all against a left hander. The same over always gives the same answer, so a shared challenge stays the same for everybody
const wayRound=k=>{const o=floor(G.balls/6);return((o*5+k*3)%7==2||TYPE[k].sp&&G.H<0&&o%2==0)?1:0};
function newBall(){SM.before();SM.over();setBowler(bowlerAt());CONF.open();G.arm=G.mode=='nets'?1:MATCH.arm();FS.ball=null;RND=random;if(G.seed!=null)RND=seeded(G.seed,G.balls);let lk,mk,v,pz,ln,bend=1;if(G.mode=='nets'){const L=RND(),M=RND();lk=G.len!='mix'?G.len:L<.12?'york':L<.42?'full':L<.76?'good':'short';mk=G.mov!='mix'?G.mov:M<.3?'none':M<.55?'ins':M<.8?'out':M<.9?'off':'leg';v=G.kmh/3.6*rr2(.985,1.015);pz=rr2(...LZ[lk]);ln=RND()<.52?rr2(-.40,-.12):rr2(-.12,.12);if(SIR.on){const z=SIR.plan();({lk,mk,pz,ln}=z);v=z.kmh/3.6}}
  else{const b=plan1(bowlerAt(),RND);({lk,mk,pz,ln,bend}=b);v=b.kmh/3.6}
  G.rnd=G.mode=='nets'?0:G.side=='bowl'?MATCH.around:wayRound(bowlerAt());
  // batter is right-handed: inswing and off spin move in towards her, outswing and leg spin move away
  // everything is worked out for a right hander; G.H is -1 for a left hander and turns it round
  ln*=G.H;const ax=G.H*(mk=='ins'?rr2(5,8):mk=='out'?-rr2(5,8):0)*bend,turn=bend*rr2(.28,.50)/max(.12,(pz-.4)/(v*.88)),seam=G.H*(mk=='off'?min(turn,3.4):mk=='leg'?-min(turn,3.4):rr2(-.15,.15));
  let px=ln;for(let i=0;i<3;i++){D=sim(v,px,pz,ax,seam);px+=(ln-at(D,tz(D,.4))[0])*(MR[2]-pz)/(MR[2]-.4)}D=sim(v,px,pz,ax,seam);D.P={v,px,pz,ax,seam};
  RND=random;CLIP.close();CLIP.ball();D.kmh=Math.round(v*3.6);D.pz=pz;D.name=LEN[lk];D.lk=lk;D.mk=mk;D.mov=MOV[mk];D.spin=mk=='off'||mk=='leg';
  DIV.reset();B=null;W=null;rec=[];tape=[];trail=[];broke=0;S.ball.on=0;S.star=S.men=true;S.dof=0;solo=-1;D.t=-RUNUP-.35;setBowler(bowlerAt());$('bn').textContent=MATCH.bowlerName();if(G.side=='bat'&&G.mode!='nets'&&(!G.mp||G.co)&&G.balls>0&&G.balls%6==0)msg(BOWL[G.bw].n,TYPE[G.bw].s,'',1700);G.st='run';G.t=0;G.q=[];track=null;
  const q=D.pts[max(0,D.b)];S.mark=[q[0],q[2],0,1];cur=RN.used?PS.stance:pose;RN={on:false,s:0,dir:1,done:0,more:0,used:false,sp:0};star.x=star.z=star.yw=0;home();SM.say();
  if(SIR.on)SIR.place();$('spd').textContent=D.kmh+' km/h';$('len').textContent=D.name+(D.mov=='Straight'?'':', '+D.mov.toLowerCase());$('tip').className=G.balls<2&&G.side=='bat'?'on':'';$('tm').className='';G.aim=false;if(G.side=='bowl'||G.mp){MATCH.ready();if(G.mp)MP.due();if(G.co){if(G.side=='bat')CO.ready();else $('wt').textContent=MP.myOver()?'':MP.name+' is bowling this over. You can set the field'}else if(G.mp&&G.side=='bat')$('wt').textContent=MP.name+' is choosing a ball'}runUI()}
// ---------- poses for everyone else, facing +z in their own space
const pp=o=>POSE({pel:[0,.885,0],yaw:0,lean:3,lf:[.12,.05,8,0],rf:[-.12,-.03,-8,0],grip:[-.24,.92,.12],lh:[.24,.92,.12],dir:[.1,-.8,.5],free:1,...o});
const pRun=(ph,k=1)=>pp({pel:[0,.855+.025*abs(cos(ph)),0],lean:15*k,ch:-14*sin(ph)*k,lf:[.085,.44*sin(ph)*k,0,.45*k,.30*max(0,cos(ph))*k],rf:[-.085,-.44*sin(ph)*k,0,.45*k,.30*max(0,-cos(ph))*k],grip:[-.22,1.08,.14+.27*sin(ph)*k],lh:[.22,1.08,.14-.27*sin(ph)*k]});
const pReady=(k,j=0)=>pp({pel:[0,mix(.88,.64,k),-.06*k],lean:mix(3,42,k),lf:[.22,.06,14,0],rf:[-.22,.0,-14,0],grip:[-.11,mix(.9,.55,k)+j,mix(.14,.42,k)],lh:[.11,mix(.9,.55,k)+j,mix(.14,.42,k)]});
const pUp=t=>pp({pel:[0,.885+.03*abs(sin(t*7)),0],lean:-4,grip:[-.30,1.72+.05*sin(t*9),.10],lh:[.30,1.72+.05*cos(t*9),.10],dir:[.2,.9,.2]});
const pAsk=pp({pel:[0,.80,0],lean:-6,lf:[.26,.22,10,0],rf:[-.26,-.05,-10,.2],grip:[-.22,1.62,.34],lh:[.22,1.62,.34],dir:[.2,.8,.5]});
const pPick=pp({pel:[0,.50,-.04],lean:72,lf:[.14,.26,6,0],rf:[-.16,-.22,-10,.6],grip:[-.05,.13,.44],lh:[.07,.15,.44]});
const pCatch=h=>pp({pel:[0,.84,0],lean:h>1.3?-4:14,lf:[.16,.12,6,0],rf:[-.16,-.06,-10,0],grip:[-.05,clamp(h,.35,1.75),.34],lh:[.06,clamp(h,.35,1.75),.34],dir:[.1,.8,.5]});
// a low catch: full length on the grass with both hands under the ball. k: 0 on the way down, 1 lying there
const pLow=(k,h=.10)=>pp({pel:[0,mix(.62,.215,k),mix(0,.10,k)],lean:mix(48,81,k),nod:mix(-.35,-.95,k),lf:[.13,mix(-.35,-.66,k),0,.6],rf:[-.13,mix(-.60,-.78,k),0,.6],grip:[-.035,mix(.55,h,k),mix(.72,1.00,k)],lh:[.045,mix(.55,h,k),mix(.72,1.00,k)],dir:[.05,.25,.95]});
const pLie=pp({pel:[0,.15,.15],lean:87,lf:[.13,-.74,0,.10],rf:[-.11,-.80,0,.08],grip:[-.12,.09,1.05],lh:[.20,.08,1.0]});
const pDive=pp({pel:[0,.30,.1],lean:78,lf:[.12,-.55,0,.6],rf:[-.12,-.60,0,.6],grip:[-.12,.22,.95],lh:[.16,.22,.92]});
function armOver(al,o){return pp({grip:[-.25,1.36+.56*cos(al),.02+.56*sin(al)],dir:[0,.4,.9],...o})}
const pThrow=u=>blend(armOver(-2.0+3.6*u,{yaw:mix(-70,25,u),lean:mix(-4,24,u),lf:[.12,.36,0,0],rf:[-.12,-.26,-60,.5*u],lh:[.34-.2*u,mix(1.4,.95,u),.35-.3*u]}),PS.sad0,0);
PS.sad0=pp({});
const SIG={wait:()=>pp({lean:4,grip:[-.13,.86,.20],lh:[.13,.86,.20]}),out:t=>pp({grip:[-.24,mix(1.0,1.86,ss(0,.35,t)),.16],dir:[0,1,0],lh:[.20,.86,-.05]}),no:t=>pp({grip:[-.20,.95,.18],lh:[.20,.95,.18],ch:sin(t*7)*9}),
  six:t=>pp({grip:[-.26,mix(1.0,1.88,ss(0,.4,t)),.05],lh:[.26,mix(1.0,1.88,ss(0,.4,t)),.05],dir:[0,1,0]}),four:t=>pp({grip:[-.10+.42*sin(t*6.5),1.18,.36],lh:[.22,.88,.02]}),tv:t=>pp({grip:[-.24+.18*sin(t*5),1.38+.16*cos(t*5),.42],lh:[.24-.18*sin(t*5),1.38+.16*cos(t*5),.42],dir:[0,.5,.8]})};
// the gully umpire has his own way of giving things
const GSIG={
  out:t=>t<.7?pp({lean:-4,grip:[-.10,1.62+.03*sin(t*16),.06],lh:[.30,.98,-.02],yaw:-18}):pp({pel:[.05*sin(t*7),.87,0],lean:-8,grip:[-.24,mix(1.5,1.88,ss(.7,1,t)),.16],dir:[0,1,0],lh:[.28,.98,.02],yaw:14}), // runs a hand through the hair first
  no:t=>pp({grip:[-.20-.22*sin(t*9),1.02,.34],lh:[.20+.22*sin(t*9),1.02,.34],yaw:10*sin(t*4.5),lean:6}),
  six:t=>{const s=sin(t*8);return pp({pel:[.10*s,.84+.03*abs(s),0],yaw:16*s,grip:[-.28+.05*s,1.84,.08],lh:[.28+.05*s,1.84,.08],dir:[0,1,0],lf:[.18,.05,14,0,max(0,s)*.12],rf:[-.18,-.02,-14,0,max(0,-s)*.12]})},
  four:t=>{const k=floor(t*2.2)%2?1:-1;return pp({lean:10,yaw:-26*k,nod:.3,grip:k>0?[-.50,1.70,.12]:[-.04,1.44,.30],lh:k>0?[.04,1.44,.30]:[.50,1.70,.12]})}, // the dab, both sides
  wait:t=>pp({pel:[.05,.87,0],lean:-3,yaw:-8,lf:[.19,.10,24,0],rf:[-.12,-.02,-8,0],grip:[-.27,1.02,.02],lh:[.27,1.02,.02]})};
function pBowl(t){ // t is seconds from release
  if(t<-.42){return null}const g=ss(-.42,-.24,t);
  const al=t<-.30?mix(-3.5,-3.1,ss(-.42,-.30,t)):t<0?mix(-3.1,.10,ss(-.30,0,t)**.9):mix(.10,2.5,1-(1-clamp(t/.30))**2);
  const f=ss(0,.35,t),o=ss(.30,.8,t);
  return pp({pel:[0,mix(.90,mix(.86,.78,f),g),0],yaw:mix(-62,mix(8,34,f),ss(-.26,.0,t)),lean:mix(-6,mix(16,46,f),ss(-.18,.06,t))*(1-o*.6),roll:mix(0,-14,ss(-.2,0,t))*(1-f),
    lf:t<-.06?[.08,mix(.15,.62,ss(-.3,-.06,t)),0,.1,.30*(1-ss(-.2,-.05,t))]:[.08,mix(.62,-.28,ss(-.02,.30,t)),0,.3*f,0],rf:t<.02?[-.08,mix(.05,-.52,ss(-.24,0,t)),-60*(1-f),.6*ss(-.12,0,t),0]:[-.08,mix(-.52,.40,ss(.02,.34,t)),0,.5*(1-f),.26*sin(PI*ss(.02,.34,t))],
    grip:[mix(-.27,.06,ss(.1,.3,t)),1.36+.57*cos(al),.02+.57*sin(al)],lh:[.24,mix(1.85,.95,ss(-.24,.02,t)),mix(.40,-.20,ss(-.2,.08,t))],dir:[0,.6,.8]})}
// ---------- the fielding side
const U1=10,U2=11,PT=12;
const face=(q,p)=>Math.atan2(p[0]-q.x,p[2]-q.z);
// ---------- larking about: what fielders, umpires and the bowler get up to while they wait. It never moves anybody from their place
const MOVES=[
  t=>[{grip:[-.40+.17*sin(t*9),1.74,.10],yaw:8*sin(t*3)}], // a big wave
  t=>{const s=sin(t*6);return[{pel:[.09*s,.86,0],yaw:20*s,grip:[-.30,1.30+.32*s,.26],lh:[.30,1.30-.32*s,.26],lf:[.15,.05,8,0,max(0,s)*.10],rf:[-.15,-.02,-8,0,max(0,-s)*.10]}]}, // disco
  t=>{const s=sin(t*8),c=cos(t*8);return[{pel:[-.10*s,.87,0],grip:[-.16+.34*s,.92,.20*c],lh:[.16+.34*s,.92,-.20*c]}]}, // the floss
  t=>[{lean:-5,grip:[-.40,1.60+.05*sin(t*8),.02],lh:[.40,1.60+.05*sin(t*8+1),.02],yaw:26*sin(t*2.2)}], // showing off the biceps
  t=>[{grip:[-.07,1.70+.03*sin(t*18),.03],lean:2,nod:.15,yaw:-10}], // scratching the head
  t=>[{lean:-10,pel:[0,.80,0],lf:[.24,.18,14,0],rf:[-.24,-.12,-20,0],lh:[.50,1.28+.03*sin(t*5),.24],grip:[-.02,1.00+.09*sin(t*19),.24],nod:.2*abs(sin(t*6)),yaw:10*sin(t*3)}], // air guitar
  t=>{const j=abs(sin(t*5));return[{lf:[.10+.22*j,.02,10,0],rf:[-.10-.22*j,-.02,-10,0],grip:[-.52+.20*j,1.0+.84*j,.05],lh:[.52-.20*j,1.0+.84*j,.05]},.26*j]}, // star jumps
  t=>[{lean:-13*sin(min(1,t)*PI/2),grip:[-.16,1.84,-.06],lh:[.16,1.86,-.06],yaw:14*sin(t*1.6),nod:-.25}], // a long stretch
  t=>[{lh:[.115,1.55,.08],grip:[-.20,1.04,.14],yaw:24*sin(t*1.3),nod:.12*sin(t*4)}], // a very important phone call
  t=>[{grip:[-.12,1.665,.15],lean:-3,lh:[.20,.88,.0],lf:[.06,.02,14,0],rf:[-.06,.02,-14,0]}], // a salute
  t=>{const s=sin(t*7),u=max(0,s),d=max(0,-s);return[{pel:[.05*s,.87,0],grip:[-.32,1.74+.10*s,.12],lh:[.32,1.74-.10*s,.12],lf:[.14,.12*u,10,.4*u,.30*u],rf:[-.14,.12*d,-10,.4*d,.30*d]},.07*abs(s)]}, // bhangra
  t=>[{pel:[.09*cos(t*7),.88,.07*sin(t*7)],grip:[-.25,1.06,.04],lh:[.25,1.06,.04],lean:3}], // hula hoop
  t=>{const s=floor(t*3)%4;return[{yaw:[-30,0,30,0][s],grip:s%2?[-.36,1.42,.30]:[-.36,.92,.30],lh:s%2?[.36,.92,.30]:[.36,1.42,.30],lean:0}]}, // the robot
  t=>[{pel:[0,.62,0],lean:22,lf:[.30,.02,40,0],rf:[-.30,.02,-40,0],grip:[-.34+.05*sin(t*9),.98,.18],lh:[.34-.05*sin(t*9),.98,.18],nod:-.1}]]; // a crab, or possibly sumo
const larking=()=>G.st=='run'&&D&&(G.aim||D.t<-1.2)||G.st=='hold';
function lark(q,dt,rate=.22){if(calm||!larking()){q.gg=null;return false}if(!q.gg){if(random()>rate*dt)return false;q.gg={k:floor(random()*MOVES.length),t:0,d:1.8+random()*1.8}}const g=q.gg;g.t+=dt;if(g.t>g.d){q.gg=null;return false}const[o,y]=MOVES[g.k](g.t);ease(q,pp(o),dt,13);q.y=max(q.y||0,(y||0)*(VN.low()?2.2:1));return true}
// how a batter takes it: head shakes, facepalms, a tantrum, a bow
const OUTS=[
  t=>({yaw:-8+24*sin(t*7),lean:8,grip:[-.34,.90,.16],lh:[.24,.98,.06],nod:.1}),
  t=>({lean:14,nod:.42,lh:[.04,1.585,.17],grip:[-.34,.88,.16],yaw:6*sin(t*5)}),
  t=>({lean:-12,nod:-.5,grip:[-.52,1.34,.18],dir:[-.6,.75,.2],lh:[.52,1.36,.18],yaw:0}),
  t=>{const s=sin(t*11),u=max(0,s),d=max(0,-s);return{pel:[.03*s,.86,0],lean:12,lf:[.13,.05,8,.2*u,.26*u],rf:[-.13,.0,-8,.2*d,.26*d],grip:[-.32,1.10+.10*s,.26],dir:[-.2,.9,.2],lh:[.32,1.10-.10*s,.26]}},
  t=>({lean:74*ss(.5,1.1,t)*(1-ss(2.0,2.6,t))+4,grip:[-.46,1.16-.45*ss(.5,1.1,t)*(1-ss(2.0,2.6,t)),.10],dir:[-.8,.1,.3],lh:[.10,1.12-.45*ss(.5,1.1,t)*(1-ss(2.0,2.6,t)),.26]}),
  t=>{const k=abs(sin(t*5.5));return{lean:10+16*(1-k),grip:[-.26,.86+.62*k,.32],dir:[-.1,-1+1.7*k,.5],lh:[.26,1.16,.22],yaw:-14}},
  t=>({lean:3,grip:[-.03,1.30,.34],dir:[0,1,.05],face:[0,0,1],lh:[.05,1.60,.34],nod:.1*sin(t*8)}),
  t=>({lean:5,grip:[-.36,1.0,.10],dir:[.35,.9,-.2],lh:[.40,1.62+.04*sin(t*10),.26],yaw:14*sin(t*2.4),nod:-.1}),
  t=>({pel:[0,.50,-.05],lean:30,lf:[.16,.30,8,0],rf:[-.14,-.30,-10,.8,.05],grip:[-.32,.72,.34],dir:[0,-.9,.3],lh:[.10,1.00,.36],nod:.45})];
const near=q=>q.i==1||q.i>1&&hypot(q.x,q.z)<14;
function home(){const F9=FS.now();MEN.forEach((q,i)=>{q.on=true;q.st='idle';q.t=0;q.ph=i;q.v=0;q.sig=null;q.dv=0;q.aim=null;q.y=0;q.dir=null;if(i>1&&FI(i)){const f=F9[(i==13?10:i)-2];q.x=f[0]*G.H;q.z=f[1]}q.has=0});MEN[1].x=-.25*G.H;MEN[1].z=-9.5;const b=MEN[0];b.x=-.62*SIDE();b.o.tw=0;b.z=17.4+RUNUP*6.1;b.yw=PI;
  if(D&&(D.spin||D.kmh<92)){MEN[1].z=-6.6;for(const q of MEN)if(q.i>1&&FI(q.i)&&q.z<-6&&hypot(q.x,q.z)<16){q.z*=.71;q.x*=.83}}
  const u=MEN[U1];u.x=.62*SIDE();u.z=20.6;u.yw=PI;const v=MEN[U2];v.x=21*G.H;v.z=-.5;v.yw=-PI/2*G.H;const p=MEN[PT];p.x=1.35*SIDE();p.z=18.2;p.yw=PI;for(const q of MEN)q.lk=[0,1,0]}
const turn=(q,a,dt,k=10)=>{let d=a-q.yw;d=atan2(sin(d),cos(d));q.yw+=d*(1-exp(-dt*k))};
function runTo(q,x,z,sp,dt){const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);if(d<.12){q.v=0;return true}q.v=min(sp,q.v+14*dt,sqrt(2*16*d)+.4);const s=min(d,q.v*dt);q.x+=dx/d*s;q.z+=dz/d*s;q.ph+=q.v/VN.stride()*dt;turn(q,atan2(dx,dz),dt,12);q.P=blend(q.P||PS.sad0,pRun(q.ph,clamp(q.v/5,.25,1)),1-exp(-dt*18));return false}
const ease=(q,P,dt,k=11)=>{q.P=q.P?blend(q.P,P,1-exp(-dt*k)):P};
// on Mars they bound along, and jump for anything above their heads
function leap(q,i,dt){let y=0;if(!FI(i)){q.y=0;return}if(i==0&&G.st=='run'){const t=D?D.t:9;y=t>-RUNUP&&t<-.42?VN.hop(q.ph,1)*ss(-.42,-.75,t):0}else if(q.st=='go')y=VN.hop(q.ph,q.v/5);else if(q.st=='up')y=1.0*abs(sin(q.t*2.6+i));
  if(q.air&&(q.ch||0)>1.75&&B&&(q.st=='go'||q.st=='set')){const w=abs(B.tc-B.t),L=q.ch-1.55;if(B.who==i&&!B.held&&w<.6)y=max(y,L*cos(w/.6*PI/2));else if(B.held==i+1)y=max(0,(q.y||0)-1.9*dt)}q.y=VN.bound(q.y,y,dt)}
function team(dt){const mars=VN.low();const bp=S.ball.on?S.ball.p:[0,1,G.st=='run'?17:0],t=D?D.t:0;
  MEN.forEach((q,i)=>{if(i==PT)return;q.t+=dt;if(solo!=i)q.lk=bp;if(mars)leap(q,i,dt);else q.y=GHO.lift(i);
    if(i==0&&G.st=='run'&&t<1.05){q.lk=[0,.5,0];if(t<-RUNUP){q.yw=PI;if(lark(q,dt,.35))return;ease(q,pp({grip:[-.08,1.02,.26],lh:[.10,1.0,.26]}),dt);q.yw=PI;return}
      if(t<-.42){q.z-=6.1*dt;q.ph+=6.1/VN.stride()*dt;q.P=blend(q.P,pRun(q.ph,clamp((t+RUNUP)*2,.3,1)),1-exp(-dt*16))}else{q.z-=mix(6.1,t<.1?3.2:1.2,ss(-.42,.0,t))*dt*(t<.75?1:0);const P=pBowl(t);q.o.tw=ss(-.38,-.16,t)*(1-ss(.06,.4,t));q.P=blend(q.P,P,t<-.25?1-exp(-dt*26):t>.6?1-exp(-dt*10):1-exp(-dt*60))}q.yw=PI;return}
    if(i==U1&&SIR.on){SIR.pose(q,dt);return}
    if(i==U1){turn(q,face(q,i==U1&&G.st!='run'?bp:[0,0,0]),dt,3);if(q.sig||!lark(q,dt,.30))ease(q,q.sig?q.sig(q.t):S.v==5?GSIG.wait(q.t):SIG.wait(),dt);return}
    if(i==U2){if(!q.sig&&lark(q,dt,.30))return;ease(q,q.sig?q.sig(q.t):SIG.wait(),dt);return}
    if(q.st=='idle'&&lark(q,dt)){turn(q,face(q,[0,0,8]),dt,4)}
    else if(q.st=='idle'){const k=G.st=='run'?ss(-.7,-.1,t):.25;if(G.st=='run'&&t>-1.6&&t<-.3&&!near(q)){const f=face(q,[0,0,4]);q.x+=sin(f)*dt*.9;q.z+=cos(f)*dt*.9;q.ph+=dt*3.4;ease(q,pRun(q.ph,.32),dt)}else ease(q,pReady(near(q)?mix(.5,1,k):k*.8),dt);turn(q,face(q,bp[2]>14&&G.st=='run'?[0,0,8]:bp),dt,6)}
    else if(q.st=='go'){if(runTo(q,q.tx,q.tz,q.sp||6.9,dt))q.st='set'}
    else if(q.st=='dive'||q.st=='down')DIV.pose(q,dt,mars);
    else if(q.st=='set'){turn(q,face(q,bp),dt,12);q.air&&(q.ch||1.2)<.5&&B&&(B.held==i+1||B.who==i&&B.tc-B.t<.22)?ease(q,pLow(1),dt,15):ease(q,q.air?pCatch(clamp((q.ch||1.2)-(q.y||0),.35,1.75)):pReady(.75),dt)}
    else if(q.st=='pick'){ease(q,q.dv==2&&q.t<.62?pLie:q.dv==2?pPick:q.dv?pDive:pPick,dt,20)}
    else if(q.st=='hold'){turn(q,face(q,q.aim||bp),dt,14);ease(q,pThrow(0),dt,16)}
    else if(q.st=='throw'){turn(q,face(q,q.aim),dt,20);q.P=blend(q.P,pThrow(clamp(q.t/.22)),1-exp(-dt*40))}
    else if(q.st=='recv'){turn(q,face(q,bp),dt,14);ease(q,pCatch(.95),dt)}
    else if(q.st=='up'){const k=(i*5+G.balls*3+G.wk)%(MOVES.length+4);if(k<4||calm)ease(q,pUp(q.t+i),dt,9);else{const[o,y]=MOVES[k-4](q.t);ease(q,pp(o),dt,11);q.y=max(q.y||0,(y||0)*(mars?2.2:1))}}
    else if(q.st=='ask'){turn(q,face(q,[MEN[U1].x,0,MEN[U1].z]),dt,8);ease(q,pAsk,dt,12)}
    else if(q.st=='low')ease(q,pp({pel:[0,.87,0],lean:20,grip:[-.17,.88,.14],lh:[.17,.88,.14],nod:.3}),dt,6)})}
// where the ball will be, so a fielder can run to meet it rather than chase it
function advance(p,v,s,dt){const sp=len(v);if(s.air){v[1]-=VN.fall()*dt;const k=.0052*sp*dt;for(let i=0;i<3;i++)v[i]*=1-k;const w=G.mt&&(G.mt.rn?G.mt.rn.w:TT.on()&&TT.today()?TT.today().w:null);if(w){v[0]+=w[0]*dt;v[2]+=w[1]*dt}}else{const h=hypot(v[0],v[2]),n=max(0,h-(G.mt&&G.mt.rn&&G.mt.rn.k=='snow'?6.2:3.3)*dt)/(h||1);v[0]*=n;v[2]*=n}for(let i=0;i<3;i++)p[i]+=v[i]*dt;if(S.v==6)SIR.hit(p,v);if(S.v==5)GLY.hit(p,v,s,s===B&&G.st=='field'?B:null);
  if(p[1]<.036&&s.air){p[1]=.036;s.first=1;s.tip=(s.tip||0)+1;if(v[1]<-1.1){v[1]*=VN.mars()?-.56:-.42;v[0]*=.84;v[2]*=.84;return 1}v[1]=0;s.air=false}return 0}
function plan(){const p=B.p.slice(),v=B.v.slice(),s={air:B.air,first:B.first,tip:B.tip},gy=S.v==5,path=[],h=1/60;let t=0;while(t<9){advance(p,v,s,h);t+=h;path.push([p[0],p[1],p[2],gy&&GLY.tip&&!B.low&&s.tip==1&&s.air?0:s.first]);if((gy?s.out||abs(p[0])>GLY.X+.1:hypot(p[0],p[2]-CZ)>66)||(!s.air&&hypot(v[0],v[2])<.25))break}
  const out=gy?!!s.out||abs(p[0])>GLY.X+.1:hypot(p[0],p[2]-CZ)>66,top=VN.reach();let bst=[];for(let i=0;i<14;i++){if(!FI(i))continue;const q=MEN[i];let g=null;for(let k=0;k<path.length;k++){const a=path[k],tt=(k+1)*h;if(a[1]>top)continue;if(i==1&&!a[3]&&B.edge?false:false)continue;const d=hypot(a[0]-q.x,a[2]-q.z),re=(i==0?.7:near(q)?.15:.42)+(gy?.25:0);if(d<=max(0,tt-re)*5.7*DF().fld+.6){g={i,t:tt,p:a,d};break}}
      if(!g){const a=path[path.length-1];g={i,t:out?99:path.length*h+max(0,hypot(a[0]-q.x,a[2]-q.z)/(5.7*DF().fld)),p:a,d:99}}bst.push(g)}
  bst.sort((a,b)=>a.t-b.t);const c=bst[0];DIV.plan(path,c);B.who=c.i;B.tc=B.t+c.t;B.cp=c.p;B.live=c.t<99;B.slow=c.d==99;const cand=c.t<99?bst.slice(0,2):bst.map(g=>({...g,dd:hypot(g.p[0]-MEN[g.i].x,g.p[2]-MEN[g.i].z)})).sort((a,b)=>a.dd-b.dd).slice(0,2);
  cand.forEach((g,k)=>{if(k&&(g.i<2)||DIV.busy(g.i))return;const q=MEN[g.i],r=hypot(g.p[0],g.p[2]-CZ),l=r>65?65/r:1;q.st='go';q.air=!g.p[3]&&g.p[1]>.3;q.ch=g.p[1];q.tx=gy?clamp(g.p[0]+(k?1.3:0),-4.5,4.7):g.p[0]*l+(k?1.6:0);q.tz=CZ+(g.p[2]-CZ)*l+(k?1.4:0);q.sp=6.2*DF().fld});
  if(B.who!=1){const k=MEN[1];k.st='go';k.tx=.35;k.tz=-1.95;k.sp=6.2}if(B.who!=0){const k=MEN[0];k.st='go';k.tx=-.45;k.tz=19.6;k.sp=5.5}else{const k=spare(18.9);B.cov=k.i;if(k.st!='go'){k.st='go';k.tx=-.45;k.tz=19.6;k.sp=6.6}}if(B.who==1){const k=spare(-1.22);B.cov=k.i;if(k.st!='go'){k.st='go';k.tx=.35;k.tz=-1.95;k.sp=6.2}}}
// the fielder closest to the stumps when the bowler or the keeper has gone after the ball
const spare=z=>MEN.filter(q=>q.i>1&&FI(q.i)).sort((a,b)=>hypot(a.x,a.z-z)-hypot(b.x,b.z-z))[0];
const recvAt=e=>e?(B.who==0?MEN[B.cov]||spare(18.9):MEN[0]):(B.who==1?MEN[B.cov]||spare(-1.22):MEN[1]);
// ---------- running between the wickets
let RN={on:false,s:0,dir:1,done:0,more:0,used:false,sp:0};
let DV=0;const RL=17.05,CR=.94; // crease to crease, and how much of a run counts as home with the bat stretched out
function runCall(){if(CO.on()){CO.press('r');return}if(S.v==5&&B&&B.back&&G.st=='field'){if(G.side=='bat')msg('No run','behind the wicket does not count','',900);return}if(G.st!='field'||G.pause||G.hold||B.dead||W.k=='x'||RN.down&&RN.down<1.6||!MP.input('r'))return;RN.down=0;if(!RN.on){if(!RN.used&&W&&W.st>.3)RN.s=min(.09,W.st/RL);RN.on=true;RN.used=true;RN.sp=RN.sp||1;RN.dir=RN.s<.5?1:-1;RN.back=false;tone(660,.12,.08)}else if(!RN.more){RN.more=1;tone(880,.1,.07)}runUI();STRIP.pressed('r')}
function backCall(){if(CO.on()){CO.press('b');return}if(G.st!='field'||!RN.on||RN.back||!MP.input('b'))return;RN.dir*=-1;RN.back=true;RN.more=0;RN.sp*=.2;tone(330,.14,.1);runUI();STRIP.pressed('b')}
// a dive covers the last stretch faster and reaches further, but go too early and you are lying in the middle of the pitch
const left=()=>RN.dir>0?1-RN.s:RN.s;
function diveCall(){if(CO.on()){CO.press('d');return}if(G.st!='field'||!RN.on||RN.dive||G.pause||G.hold||!MP.input('d'))return;const m=left()*RL;RN.dive={t:0,ok:m<5.2,m};RN.more=0;tone(420,.16,.16,180);hitS(500,.35,.25);if(m>=5.2)msg('Too early','',"out",900);runUI()}
function runUI(){if(CO.on()&&G.mp){CO.ui();return}$('shot').hidden=!!(G.st=='field'&&RN.on);$('dv').hidden=!(G.st=='field'&&RN.on);$('dv').disabled=!!RN.dive;const f=G.st=='field'&&B&&!B.dead;$('rn').disabled=!f||!!RN.dive;$('bk').disabled=!f||!RN.on||RN.back;$('rn').firstChild.textContent=RN.on?(RN.more?'Two on':'Again'):'Run';$('rc').textContent=RN.done?RN.done+' done':RN.on?'going':''}
function running(dt){if(CO.on()){CO.running(dt);return}if(RN.on){const dv=RN.dive;if(dv){dv.t+=dt;RN.sp=dv.ok?10.5:dv.t<.36?8.4:dv.t<1.25?max(0,RN.sp-34*dt):min(6,RN.sp+9*dt);if(dv.t<.4&&dv.t>.12)for(let i=0;i<2;i++)dust.push([star.x+(random()-.5)*.6,.05,star.z+(random()-.5),(random()-.5)*2,random()*1.3,RN.dir*random()*2,.6,.06,.16,.12,.075])}else RN.sp=min(7*DF().run,RN.sp+15*dt);RN.s+=RN.dir*RN.sp*dt/RL;const end=RN.dir>0?1:0;if(RN.dir>0?RN.s>=1:RN.s<=0){RN.s=end;if(!RN.back)RN.done++;RN.back=false;if(RN.more&&!B.dead){RN.more=0;RN.dir*=-1;RN.sp=1.2}else{RN.on=false;RN.sp=0;if(RN.dive)RN.down=1}RN.dive=null;runUI()}}
  if(!RN.used)return;const s=RN.s,lane=ss(0,.08,max(RN.on?.05:0,s));star.z=mix(0,17.35,s)+.05;star.x=mix(0,.62,lane)*G.H;const mv=RN.on?clamp(RN.sp/5,.2,1):0,yaw=RN.on?(RN.dir>0?0:PI):star.yw;let d=yaw-star.yw;d=atan2(sin(d),cos(d));star.yw+=d*(1-exp(-dt*11));star.ph=(star.ph||0)+RN.sp/VN.stride()*dt;
  const near=RN.on&&(RN.dir>0?1-s:s)<.12,bat=o=>{o.grip=[-.27,.98,.22+.2*sin(star.ph)*mv];o.dir=[-.10,-.35,.92];o.face=[1,0,.1];return o};let P=bat(RN.on?pRun(star.ph,mv):pp({}));const lying=RN.dive?RN.dive.ok||RN.dive.t<1.25:RN.down&&(RN.down+=dt)<2.0;if(lying){const rise=RN.dive?0:ss(1.4,2.0,RN.down);P=blend(pp({pel:[0,.20,-.05],lean:84,lf:[.12,-.72,0,.75,0],rf:[-.10,-.80,0,.75,.06],grip:[-.16,.20,1.02],lh:[.30,.16,.72],dir:[0,-.10,1],face:[0,1,.1]}),pp({}),rise)}else if(near&&!RN.more&&!VN.mars())P=pp({pel:[0,.66,0],lean:46,lf:[.1,.5,0,0],rf:[-.1,-.45,0,.7],grip:[-.22,.50,.62],dir:[0,-.42,.9],face:[1,0,0]});
  pose=blend(pose,P,1-exp(-dt*(RN.dive?22:12)));if(RN.dive||RN.down){DV=1}else DV=0;
  const q=MEN[PT];q.z=mix(17.55,.2,s);q.x=1.35*SIDE();let e=(RN.on?(RN.dir>0?PI:0):q.yw)-q.yw;e=atan2(sin(e),cos(e));q.yw+=e*(1-exp(-dt*11));q.ph=star.ph+1.4;const Q=lying?blend(P,P,0):RN.on?pRun(q.ph,mv):pp({});Q.dir=[-.10,-.35,.92];Q.face=[1,0,.1];ease(q,Q,dt,14)}
// is each end safe right now? returns how many metres short the batter heading there is
const short=e=>{if(CO.on())return CO.short(e).d;if(!RN.on)return-1;const togo=(RN.dir>0)==(e==1)?RN.s:1-RN.s,rch=RN.dive&&RN.dive.ok&&RN.dive.t>.08?1.5:0;return max(-1,(CR-togo)*RL-rch)};
// ---------- batting
const LEAD=.155,ZC={late:.02,glance:.44,drive:.56,pull:.71,cut:.15,flick:.585,block:.45,sweep:.84,rev:.84,scoop:.90},SPN={late:'Late cut',glance:'Leg glance',sweep:'Sweep',rev:'Reverse sweep',scoop:'Scoop'};
// coming down the ground: how far out of the crease the batter is, and the two quick steps that take them there
const STEP=1.35,FAR=()=>D&&D.st!=null&&!RN.used?STEP*ss(D.st,D.st+.46,D.t):0;
function stepOut(ai){if(G.side!='bat'&&!G.co&&!ai||G.pause||G.hold||G.st!='run'||!D||W||G.aim||D.st!=null||D.t<-2.4||D.t>.10||!MP.input('o'))return false;D.st=max(D.t,-.22);tone(520,.08,.05);$('tip').className='';return true}
function walk(P,z,t){if(!z)return P;const o=blend(P,P,0),u=D&&D.st!=null?clamp((t-D.st)/.46):1,a=sin(u*2*PI)*(u<1?1:0);for(const k of['pel','grip','lh'])o[k]=[o[k][0],o[k][1],o[k][2]+z];o.lf=[o.lf[0],o.lf[1]+z+.16*a,o.lf[2],o.lf[3],(o.lf[4]||0)+.10*max(0,a)];o.rf=[o.rf[0],o.rf[1]+z-.16*a,o.rf[2],o.rf[3],(o.rf[4]||0)+.10*max(0,-a)];return o}
function swing(th,tap,sp=0,lag=0){if(G.pause||G.hold||G.st!='run'||!D||W||G.aim||D.t<-.05||!MP.input('s',{th,tap:tap?1:0,loft:G.loft?1:0,sp,lag}))return;th*=G.H;const hx=SM.sx,hz=SM.sz,y0=at(D,tz(D,.5+hz)),y=[y0[0]*G.H-hx,y0[1]],a=abs(th);let k,F='driveF',fit=1;
  if(tap)k='block';else if(a<30)k='drive';else if(th>0)k=y[1]>.80||th>82?'cut':'drive';else k=y[1]>.78?'pull':'flick';
  if(k=='pull'){F='pullF'}if(k=='cut'){F='cutF';if(y[0]>-.02)fit=.72;if(y[1]<.35)fit*=.8}if(k=='flick'){F='flickF';if(y[0]<-.34)fit=.74}if(k=='drive'&&y[1]>1.02)fit=.7;if(G.loft&&k=='drive')F='loftF';if(k=='block')F='block';
  // sp 1: a swipe that bends to one side, sp 2: straight down. The side decides between the sweep and the reverse sweep, whichever hand the batter uses
  let wm=1;const z0=FAR(),stp=D.st!=null;if(sp==3){/* late cut and leg glance: the pace of the ball does the work, the bat only turns it behind the wicket */k=th>0?'late':'glance';F=k+'F';if(k=='late'){wm=.86;fit=y[0]<-.10?1:y[0]<.02?.8:.5;if(y[1]>1.05)fit*=.7}else{wm=.96;fit=y[0]>-.10?1:y[0]>-.26?.75:.5;if(y[1]>1.1)fit*=.75}th=(k=='late'?1:-1)*mix(k=='late'?134:128,158,clamp((a-112)/34))}
  else if(sp){k=sp==2?'scoop':th<0?'sweep':'rev';F=k+'F';const fast=ss(100,140,D.kmh),low=y[1];
    if(k=='scoop'){wm=mix(.72,.92,ss(85,120,D.kmh));fit=(low>1.05?.55:low>.80?.8:1)*mix(.74,1.02,ss(80,135,D.kmh));th=Math.sign(th||1)*(180-clamp(180-a,0,40)*.8)}
    else{wm=mix(1.05,.60,fast)*(k=='rev'?.80:1);fit=(low>1.0?.55:low>.82?.85:1.08)*(k=='rev'?.95:1);th=(k=='rev'?1:-1)*clamp(a>100?mix(62,86,clamp((150-a)/50)):a,58,86)}}
  if(stp){if(y[1]>1.0&&!sp)fit*=.62;else if(k=='drive'||k=='flick')fit*=1.10;wm*=.92}
  if(y[0]<-1.0||y[0]>.72)fit*=.65; // out of reach from where he stands
  if(hz<-.15)wm*=1.10;else if(hz>.3)wm*=.94;
  const zr=hz+(stp?STEP*ss(D.st,D.st+.46,min(D.t+LEAD,D.st+.46)):0),tA=tz(D,ZC[k]+zr),e=D.t-lag+LEAD-tA;if(D.t>tA+(lag?.05:.02))return;
  const q=abs(e),w0=DF().win*wm,hit=k=='block'?q<.13*min(1.2,w0):q<.034*w0?3:q<.070*w0?2:q<.112*w0?1:0;const b=at(D,tA);W={k,F,th,fit,e,hit,t0:D.t,tc:hit?max(tA,D.t+.03):D.t+LEAD,from:pose,loft:G.loft&&!tap,b,st:zr-hz,sp};
  const base=S.base,c=PS[k],sw=add(add(c.grip,nrm(c.dir),.5),base),dx=clamp(b[0]*G.H-sw[0],-.42,sp?.30:.42),dy=clamp(b[1]-sw[1],-.32,.5);
  const sh=(p,m)=>{const o=blend(p,p,0);o.pel=add(o.pel,[dx*.8,clamp(dy*.35,-.1,.045)*m,0]);o.lf=[o.lf[0]+dx*.8,...o.lf.slice(1)];o.rf=[o.rf[0]+dx*.45,...o.rf.slice(1)];o.grip=add(o.grip,[dx,dy*m,0]);return o};
  {const zs=zr-hz;W.D=walk(sh(sp&&sp<3?blend(PS.lift,c,.55):PS.down,.4),zs,9);W.C=walk(sh(c,1),zs,9);W.Fp=walk(sh(PS[F],.25),zs,9)};hitS(900,.16,.18,'bandpass',.6);
  const tm=$('tm');tm.className=G.side=='bat'?'on':'';/* it stays for two seconds, also when they run at once */clearTimeout(swing.t);swing.t=setTimeout(()=>{if(!G.pause)tm.className=''},2100);$('nd').style.left=clamp(50+e/(.14*w0)*50,2,98)+'%';$('tl').textContent=(sp?SPN[k]+': ':stp?'Down the ground: ':'')+(!hit?(e<0?'Too early':'Too late'):hit==3||k=='block'?'Perfect':(hit==2?'Good, ':'')+(e<0?'early':'late'))}
function launch(){const w=W,b=at(D,D.t);let v,el,th=w.th,down=false;
  if(w.k=='block'){v=rr2(4,9);el=-2;th=rr2(-35,35)}
  else{const j=()=>RND()-.5;th+=clamp(w.e*330,-38,38)*(w.hit==3?.3:1)+j()*7;const Q=[0,.60,.88,1][w.hit]*w.fit*rr2(.92,1.04)*STARS.power(G.mode!='nets'&&G.ro&&G.ro[G.on[0]])*CONF.power();
    if(w.loft){v=34.5*Q;el=w.hit==3?rr2(31,37):w.hit==2?rr2(27,42):rr2(42,62)}else{v=31*Q;el=w.hit==3?rr2(1,4):w.hit==2?rr2(2,8):rr2(3,26)}
    down=!w.loft&&w.k!='scoop'&&(G.mp||G.side=='bat');/* Ground means ground, also when the timing is off: the bat comes down on the ball, and a bad one is only slower and goes elsewhere */
    if(w.k=='scoop'){v=(w.loft?25:22)*max(.62,Q);el=w.hit==3?rr2(34,44):w.hit==2?rr2(36,54):rr2(58,74)}else if(w.sp==3){const d=S.v==5?95:D?D.kmh:110;v=mix(17,28,ss(80,145,d))*[0,.62,.88,1][w.hit]*mix(.6,1,w.fit)*rr2(.94,1.06);el=w.loft?rr2(10,20)+(3-w.hit)*8:w.hit==3?rr2(1,4):rr2(2,9)}else if(w.sp&&!w.loft)el=w.hit==3?rr2(1,5):w.hit==2?rr2(3,11):rr2(8,30);
    if(w.k!='scoop'&&w.hit==1&&RND()<.38*CONF.edge()){th=RND()<.62?rr2(168,186):rr2(140,168);v=rr2(17,25);el=rr2(4,13);w.edge=1}if(down&&!w.edge){el=w.hit==3?rr2(-5,-1.5):w.hit==2?rr2(-7,-2):rr2(-12,-3);v*=w.hit>1?1.12:1.06}}
  if(CONF.cocky()&&w.loft&&RND()<.05){v*=.80;el=min(74,el+22)}/* too sure of himself: now and then one goes straight up */
  th*=DG;el*=DG;if(VN.mars()&&el>.17){v*=.88;el=min(1.2,el+.13)}if(S.v==5)v*=w.loft?.80:1.02; // a taped tennis ball does not fly like a leather one
  const h=v*cos(el);B={p:b.slice(),v:[-sin(th)*h*G.H,v*sin(el),cos(th)*h],t:0,air:true,th,first:0,o:b.slice(),spd:v,max:0,edge:w.edge,back:cos(th)<-.02,tip:0,low:down&&!w.edge};G.st='field';G.t=0;W.lt=D.t;S.mark=[0,0,0,0];FUN.launch();if(!SIR.on)plan();runUI();
  crack(w.k=='block'?.35:[0,.45,.8,1][w.hit],w.edge);if(w.hit==3&&w.k!='block'){S.flash=calm?0:.10;ts=.10;roar(.45);if(navigator.vibrate)try{navigator.vibrate(25)}catch{}}
  for(let i=0;i<14;i++)dust.push([...b,(random()-.5)*2,random()*1.6,(random()-.5)*2,.35,.012,1.6,1.3,.9]);
  if(w.edge&&!SIR.on)msg('Edged','');$('tip').className=''}
function region(){let a=B.th/DG;a=((a+540)%360)-180;const o=a>0;a=abs(a);return a<14?'straight':a<38?(o?'long off':'long on'):a<68?(o?'covers':'midwicket'):a<105?(o?'point':'square leg'):a<145?(o?'backward point':'fine leg'):o?'third man':'fine leg'}
// ---------- the ball in the field
function field(dt){const st=4,h=dt/st;B.t+=dt;if(B.re&&B.t>B.re){B.re=0;if(!B.held)plan()}if(B.t>16){RN.on=false;settle();return}
  for(let s=0;s<st&&G.st=='field';s++){const p=B.p,v=B.v;
    if(B.held){const q=MEN[B.held-1];B.p=mix3(q.o.gr.slice(12,15),q.o.gl.slice(12,15),q.st=='pick'||q.st=='set'||q.st=='recv'?.5:0)}
    else if(B.fly){B.fly.t+=h;const f=B.fly,u=clamp(f.t/f.T);B.p=mix3(f.a,f.b,u);B.p[1]+=4*f.h*u*(1-u);S.ball.r+=h*30;if(u>=1)f.to!=null?DIV.caught(f.to):arrive(f.e);if(G.st!='field')return}
    else{const bn=advance(p,v,B,h);S.ball.r+=len(v)*h*3;if(bn)for(let i=0;i<6;i++)dust.push([p[0],.05,p[2],(random()-.5)*2,random()*2,(random()-.5)*2,.4,.05,.12,.14,.05]);if(B.first===1)B.first=hypot(p[0],p[2])||1;
      const d=hypot(p[0],p[2]),Rc=hypot(p[0],p[2]-CZ);B.max=max(B.max,d);FUN.field();if(S.v==5&&GLY.done(B))return;
      if(Rc>66){const six=!B.first;G.top=max(G.top,Math.round(d));RN.on=false;six?result(6,'SIX',Math.round(d+p[1]*.8)+' metres','big'):result(4,'FOUR','through '+region(),'big');return}
      if(DIV.step()){if(G.st!='field')return;if(B.held)continue}
      const q=MEN[B.who];if(B.live&&!B.dead&&!DIV.busy(B.who)){const dd=hypot(p[0]-q.x,p[2]-q.z);if(dd<1.05&&p[1]<VN.reach()+.05&&B.t>.12||B.t>B.tc+.05&&dd<1.6&&p[1]<VN.reach()+.05){take(q,dd);if(G.st!='field')return}else if(B.t>B.tc+.5){plan()}}
      // a ball that is rolling out or has stopped belongs to whoever is next to it. And if it was expected to reach the rope but will not, somebody is sent for it
      if(!B.held&&!B.dead&&!B.air&&B.t>.6){const w=hypot(v[0],v[2]);if(w<5){let m=null,md=1.15;MEN.forEach((k,i)=>{if(FI(i)&&!DIV.busy(i)){const e=hypot(p[0]-k.x,p[2]-k.z);if(e<md){md=e;m=k}}});if(m){B.who=m.i;take(m,min(md,.8));if(G.st!='field')return}else{if(!B.live&&w<4&&!(B.re>B.t)&&B.t>(B.pl||0)){B.pl=B.t+.4;plan()}
        // it is dying in the grass: the nearest man goes to the ball itself, not to the place where it was expected to end
        if(w<2.5&&B.t>(B.nx||0)){B.nx=B.t+.2;DIV.walk();let n=null,nd=1e9;MEN.forEach((k,i)=>{if(FI(i)){const e=hypot(p[0]-k.x,p[2]-k.z)+(i<2&&hypot(p[0]-k.x,p[2]-k.z)>2?5:0);if(e<nd){nd=e;n=k}}});if(n){n.st='go';n.air=0;n.tx=p[0]+v[0]*.35;n.tz=p[2]+v[2]*.35;n.sp=(nd>9?7.8:6.6)*DF().fld;B.who=n.i;B.live=true;B.tc=max(B.tc,B.t+nd/n.sp)}}}}}}}
  // gather, look up, throw
  const q=B.held?MEN[B.held-1]:null;if(q&&q.st=='pick'&&DIV.relay(q)){}else if(q&&q.st=='pick'&&q.t>(S.v==5?.95*LAZY():.42)+(q.dv==2?.60:0)){const a=short(0),b=short(1);B.end=RN.on?(b>a+.01?1:0):(q.z>9?1:0);q.aim=[0,1,B.end?18.9:-1.22];q.st='hold';q.t=0;if(!RN.on&&hypot(q.x,q.z-(B.end?18.9:-1.22))<4){arrive(B.end,1);return}}
  else if(q&&q.st=='hold'&&q.t>(S.v==5?.42*LAZY():.24)){q.st='throw';q.t=0}
  else if(q&&q.st=='throw'&&q.t>.14){const e=B.end,a=q.o.gr.slice(12,15),b=[0,.72,e?18.9:-1.22],d=len(sub(b,a)),r=recvAt(e);if(r!=q&&r.st!='recv'){r.st='go';r.tx=e?-.3:.3;r.tz=e?19.45:-1.8;r.sp=7}B.held=0;B.fly={a,b,t:0,T:max(.12,d/(S.v==5?15:24)),h:d*d*(S.v==5?.0050:.0021),e};B.p=a;q.st='idle';hitS(1100,.2,.12)}
  if(B.dead){B.dead+=dt;if(!RN.on&&B.dead>.35)settle()}}
function take(q,dd){const p=B.p,c=!B.first;B.at=[p[0],p[2],q.i];if(!c&&S.v==5&&GLY.tip&&!B.low&&B.tip==1&&B.air&&p[1]>.22&&RND()<.55*min(1.1,DF().hands)*(dd>.85?.7:1)){B.held=q.i+1;q.st='set';q.air=1;q.ch=p[1];GS.gloves(.5)||hitS(500,.6,.09);RN.on=false;B.catch=1;MEN.forEach((m,i)=>{if(FI(i)&&m!=q){m.st='up';m.t=0}});result('W','CAUGHT','one tip, one hand','out');return}if(c&&p[1]>.12){const hard=dd>.85||(near(q)&&len(B.v)>19);if(RND()<min(.985,(hard?.82:.97)*(q.i==1?STARS.gloves(MATCH.gloveman()):1)*(DF().hands<1?1-(1-DF().hands)*.45:DF().hands))){B.held=q.i+1;q.st='set';q.air=1;q.ch=p[1];GS.gloves(.5)||hitS(500,.6,.09);RN.on=false;const low=p[1]<.42;MEN.forEach((m,i)=>{if(FI(i)&&m!=q){m.st='up';m.t=0}});B.catch=1;
      const who=q.i==1?'caught behind':q.i>1&&q.x*G.H<0&&q.z<-5&&hypot(q.x,q.z)<16?'caught at slip':q.i==0?'caught and bowled':region()=='straight'?'caught down the ground':'caught at '+region();G.st='hold';if(low&&S.v!=5&&RND()<.75){msg('Is it clean?','umpires want a look','',1500);DRS.caught(q.i,0);const ok=RND()<.78,A={i:q.i,t:S.t,ok,clip:tape.slice()};G.q=[wait(.9),ump('tv',1.4),{d:7.2,raw:1,on(){this.o=DRS.clean({...A,clip:A.clip.concat(tape.filter(f=>f.t>A.t))});this.o.on()},f(t,dt){return this.o.f(t,dt)},end(){this.o.end()}}];G.fin=()=>verdict(ok,()=>ok?result('W','CAUGHT',who,'out',1):result(0,'NOT OUT','it touched the grass','',1))}else{DRS.caught(q.i,hard||q.dv||hypot(q.x,q.z-CZ)>58);result('W','CAUGHT',who,'out')}return}
    CONF.dropped();GS.drop();msg('Dropped','','out',1100);CM.say('drop',true);roar(.5);B.first=1;B.v=[(RND()-.5)*3,1.5,(RND()-.5)*3];B.air=true;B.live=false;B.re=B.t+.28;q.st='pick';q.t=-.3;return}
  B.first=B.first||1;B.held=q.i+1;q.st='pick';q.t=0;q.dv=dd>.9&&len(B.v)>9;hitS(400,.3,.08)}
// ball reaches the stumps at end e
function arrive(e,soft){const r=recvAt(e),d=soft?-1:short(e);B.fly=null;B.held=r.i+1;r.st='recv';r.t=0;
  const cz=CO.on()?CO.short(e):null;if(cz&&!soft&&d<=0&&CO.again(e,r))return;if(!soft&&RN.on&&d>-.95){smash(e,rr2(-.1,.1));B.held=0;B.v=[rr2(-1,1),1,e?1.4:-1.4];B.p=[0,.6,e?19.1:-1.4];B.air=true;const out=d>0,close=abs(d)<1.5&&S.v!=5,s=(cz?!cz.w:(RN.dir>0)==(e==1))?NAME():nice(G.oname);G.po=cz?!!cz.w:!((RN.dir>0)==(e==1));if(cz)G.coE=e;const dv=cz?(cz.w?CO.P:CO.A).dive:RN.dive;RN.fz=1;G.st='hold';MEN.forEach((m,i)=>{if(FI(i)){m.st=close?'ask':out?'up':'low';m.t=0}});
    if(!out){if(cz)CO.home();else if(RN.on&&!RN.back&&d<=0){RN.done++;RN.s=RN.dir>0?1:0;RN.on=false}} // home in time, so the run counts
    const n=RN.done;if(close){msg('Run out?','sent upstairs','',1700);CM.say('close',true);MEN[U1].sig=MEN[U2].sig=SIG.tv;MEN[U1].t=0;G.q=[wait(1.25),card('Checking the run out'),replayRun(e)];G.fin=()=>verdict(out,()=>out?result('W','RUN OUT',s+(dv?' dived, short by ':' short by ')+Math.round(d*100)+' cm','out',1,n):result(n+0,n?n+(n>1?' RUNS':' RUN'):'SAFE',(dv?'the dive saved it by ':'made it by ')+Math.round(-d*100)+' cm','',1))}
    else if(out)result('W','RUN OUT',s+' well short','out',0,n);else result(n,n?n+(n>1?' RUNS':' RUN'):'SAFE',(dv?'the dive saved it by ':'made it by ')+Math.round(-d*100)+' cm','',1);return}
  if(!B.dead)B.dead=.001;hitS(400,.3,.08);RN.more=0;runUI()}
const NAME=()=>G.name[0]+G.name.slice(1).toLowerCase().replace(/ (.)/g,(m,c)=>' '+c.toUpperCase());
function settle(){if(S.v==5&&B&&B.back){GLY.dead();return}const r=RN.done;result(r,r?r+(r>1?' RUNS':' RUN'):W.k=='block'?'Defended':'No run',r?region():'','')}
// ---------- leg before
function padHit(prev,p){if(W&&W.hit)return;if(D.st!=null){if(D.by==null)D.by=RND()<.75;if(D.by)return} // down the ground and beaten: it usually goes past the pads as well
  for(const f of[pose.lf,pose.rf]){const lx=(S.base[0]+f[0])*G.H,lz=S.base[2]+f[1]+.06;if(prev[2]>lz&&p[2]<=lz&&abs(p[0]-lx)<.25&&p[1]<.80){if(S.v>4){hitS(260,1,.10,'lowpass');B={p:p.slice(),v:[rr2(-1.2,1.2),.6,rr2(.3,1.4)],t:0,air:true,th:0,first:1,pad:1};G.st='hold';result(0,'On the pads','no leg before in the gully','');return true}lbw([p[0],p[1],lz]);return true}}}
function lbw(at0){hitS(260,1,.10,'lowpass');const s=D.pts.find(q=>q[2]<=-1.22)||D.pts[D.pts.length-1],pit=D.pts[D.b],x=s[0],y=s[1];
  const L={imp:at0,st:s,pit,pitch:pit[0]*G.H>.115?'Outside leg':pit[0]*G.H<-.115?'Outside off':'In line',impact:at0[0]*G.H<-.15?'Outside off':at0[0]*G.H>.15?'Outside leg':abs(at0[0])>.115?"Umpire's call":'In line'};
  const hit=abs(x)<.15&&y<.747,part=hit&&(abs(x)>.115||y>.711);L.wkts=!hit?'Missing':part?"Umpire's call":'Hitting';L.dead=L.pitch=='Outside leg'||(L.impact=='Outside off'&&W)||!hit;L.uc=!L.dead&&(part||L.impact=="Umpire's call");
  B={p:at0.slice(),v:[rr2(-.8,.3),.6,rr2(.3,1.2)],t:0,air:true,th:0,first:1,pad:1};S.mark=[0,0,0,0];G.st='hold';$('tip').className='';MEN.forEach((m,i)=>{if(FI(i)){m.st='ask';m.t=0}});msg('HOWZAT?','','out',1300);roar(.5);tone(300,.3,.35,520,'sawtooth');CM.say('appeal',true);
  const truth=!L.dead,given=L.uc?RND()<.5:RND()<.80?truth:!truth;
  DRS.appeal({kind:'lbw',name:'leg before',truth,given,uc:L.uc,L,n:DRS.N&&DRS.N.d===D?DRS.N:null,done:o=>o?result('W','LBW',D.kmh+' km/h '+D.name.toLowerCase(),'out',1):result(0,'NOT OUT',L.dead?(L.pitch=='Outside leg'?'pitched outside leg':L.wkts=='Missing'?'missing the stumps':'hit him outside the line'):'no run','',1)})}
// ---------- scenes: umpires, replays, ball tracking
let solo=-1,track=null,tape=[];
const wait=d=>({d,f:0});
function ump(sg,d,on){return{d,on:()=>{MEN[U1].t=0;MEN[U1].sig=sg?S.v==5&&GSIG[sg]||SIG[sg]:null;on&&on()},f:(t,dt)=>{const u=MEN[U1];solo=U1;S.star=false;S.dof=1;u.yw=PI;u.lk=[u.x-.2,1.75,u.z-5];u.P=u.sig?blend(u.P,u.sig(t),1-exp(-dt*12)):blend(u.P,SIG.wait(),1-exp(-dt*8));return{e:[u.x-.55,1.62,u.z-(port()?3.5:3.1)],c:[u.x,1.36,u.z],f:port()?33:30,o:[u.x,1.5,u.z]}}}}
function card(t){return{d:1.15,on:()=>{$('tv').hidden=false;$('tv').className='';$('tvt').textContent=t;$('tvr').innerHTML='';tone(520,.12,.2,700)},f:()=>{S.star=true;solo=-1;return null},end:()=>{}}}
function verdict(out,then,sub=''){G.st='scene';G.t=0;G.q=[{d:1.7,on:()=>{$('tv').hidden=false;$('tv').className=out?'vo':'vn';$('tvt').textContent=out?'OUT':'NOT OUT';$('tvr').textContent=sub;roar(out?.35:.7);tone(out?220:660,.3,.5,out?120:880,'triangle')},f:()=>null,end:()=>{$('tv').hidden=true}},ump(out?'out':'no',1.2)];G.fin=then}
const snap=()=>({t:S.t,s:[star.x,star.z,star.yw,pose,S.star,star.y||0],m:MEN.map(q=>[q.x,q.z,q.yw,q.P,q.lk,q.y||0]),b:S.ball.p.slice(),on:S.ball.on,k:broke,e:brokeE,v:brokeV,l:look.slice()});
function show(f){[star.x,star.z,star.yw,pose]=f.s;star.y=f.s[5];look=f.l;MEN.forEach((q,i)=>{[q.x,q.z,q.yw,q.P,q.lk,q.y]=f.m[i]});S.ball.p=f.b;S.ball.on=f.on;broke=f.k;brokeE=f.e;brokeV=f.v}
function playT(t,back,rate){const i0=max(0,tape.length-1-floor(back*60)),i=min(tape.length-1,i0+floor(t*rate*60));if(tape[i])show(tape[i]);return i>=tape.length-1}
function replayRun(e){let hold;return{d:4.6,raw:1,on:()=>{hold=tape.length;$('tv').className='mini';$('tvt').textContent='Third umpire';$('tvr').textContent='Run out check';let j=tape.findIndex(f=>f.k>0&&f.e==e);if(j<0)j=tape.length-1;tape=tape.slice(0,min(tape.length,j+7))},f:t=>{S.star=true;solo=-1;playT(max(0,t-.25),.95,.26);const z=e?17.68:0;S.dof=0;return{e:[port()?9.6:6.4,1.5,z+(e?-.6:.6)],c:[.6,.75,z+(e?.1:-.1)],f:port()?42:30}},end:()=>{$('tv').hidden=true}}}
function replayTape(back,k,q){return{d:back/.42+.6,raw:1,on:()=>{$('tv').className='mini';$('tvt').textContent='Third umpire';$('tvr').textContent='Was it a clean catch?'},f:t=>{S.star=true;solo=-1;playT(t,back,.42);S.dof=1;const a=q.yw;return{e:[q.x+sin(a+.6)*4,1.0,q.z+cos(a+.6)*4],c:[q.x,.8,q.z],f:port()?36:30,o:[q.x,1,q.z]}},end:()=>{$('tv').hidden=true}}}
function tracking(L){return{d:5.2,raw:1,on:()=>{$('tv').className='mini';$('tvt').textContent='Ball tracking';$('tvr').innerHTML='<p>Pitching<b></b></p><p>Impact<b></b></p><p>Wickets<b></b></p>';broke=0},f:t=>{S.star=false;solo=99;S.ball.on=1;S.dof=0;track=L;L.t=t;const T0=tz(D,-1.22),u=clamp(t/3.0),k=u*T0;S.ball.p=at(D,min(k,T0));L.k=min(k,T0);const r=$('tvr').querySelectorAll('b'),set=(i,v,c)=>{if(r[i]&&!r[i].textContent){r[i].textContent=v;r[i].className=c;tone(700+i*120,.18,.14)}},cl=v=>v=='In line'||v=='Hitting'?'g':v=="Umpire's call"?'y':'n';
    if(t>1.4)set(0,L.pitch,L.pitch=='Outside leg'?'n':'g');if(t>2.7)set(1,L.impact,L.impact=='Outside off'&&!W?'g':cl(L.impact));if(t>3.6)set(2,L.wkts,cl(L.wkts));const a=ss(0,3,t);return{e:[mix(.5,.95,a),mix(2.6,1.15,a),mix(13,4.6,a)],c:[0,mix(.5,.36,a),mix(2,-1.2,a)],f:port()?mix(40,34,a):28}},end:()=>{track=null;$('tv').hidden=true;S.star=true;solo=-1}}}
function batReplay(){return{d:9,raw:1,on:()=>{rec.i=0;rec.u=0;const k=clamp((W.tc-.45)*0,0,1)},f:(t,dt)=>{S.star=true;solo=99;const T0=rec[0].t;rec.u+=dt*.42;let i=0;while(i<rec.length-1&&rec[i].t-T0<rec.u)i++;const f=rec[i];star.x=star.z=star.yw=0;pose=f.P;S.ball.p=f.b;S.ball.on=1;look=f.l;const a=rec.u*.35;S.dof=1;trail=[];if(i>=rec.length-1)G.t=99;return{e:[(-2.1+a*.7)*G.H,1.28,3.9-a*.6],c:[.12*G.H,1.02,.28],f:port()?31:27}}}}
function mood(w){let P0,O=OUTS[floor(random()*OUTS.length)];return{d:w?2.9:1.9,raw:1,on:()=>{P0=pose;star.x=star.z=star.yw=0;S.ball.on=0},end:()=>{star.y=0},f:t=>{S.star=true;solo=99;const Q=w?POSE({...PS.sad,yaw:-12,face:[0,0,1],free:1,...O(t)}):blend(PS.cheer,PS.cheer,0);if(!w){const j=abs(sin(t*(VN.low()?2.3:4.2)));star.y=VN.low()?j*.8:0;Q.pel[1]+=j*.03;Q.grip[1]+=j*.09;Q.lh=add(Q.lh,[0,sin(t*8.4)*.08,0])}pose=blend(P0,Q,ss(0,.45,t));const a=.10-t*.12,d=w?3.1:2.7;S.dof=1;const e=[(.42-sin(a)*d)*G.H,1.42,.1+cos(a)*d];look=e;return{e,c:[.40*G.H,w?1.18:1.30,.1],f:port()?30:28}}}}
function bowlerJoy(){const q=MEN[0];return{d:1.7,on:()=>{q.t=0},f:(t,dt)=>{S.star=false;solo=0;q.st='up';S.dof=1;q.yw=PI;return{e:[q.x-.4+t*.25,1.55,q.z-3.3],c:[q.x,1.42,q.z],f:port()?33:30,o:[q.x,1.5,q.z]}}}}
// ---------- closing off a ball
function result(r,txt,sub,cls,fast,ran=0){if(SIR.on){G.balls++;G.bb++;G.st='hold';G.t=0;G.last=r;RN.on=false;$('tip').className='';S.mark=[0,0,0,0];G.q=[SIR.hold()];G.fin=SIR.next;SIR.after(r=='W');runUI();return}if(G.mp){const z=MP.settleUp([r,txt,sub,cls,fast,ran]);if(!z)return;if(z[0]=='Wd'){MATCH.wide();return}[r,txt,sub,cls,fast,ran]=z}{const z=GLY.trial(r,txt,ran);if(z)[r,txt,sub,cls,fast,ran]=z}const w=r=='W',nets=G.mode=='nets',b0=G.br;G.balls++;G.bb++;G.odd=(RN.done%2)==1&&(w||r>0&&!(r>=4&&RN.done<r));/* a four or a six, or a ball that does not count: both batters go back to their own ends */G.log.push(r);if(G.log.length>12)G.log.shift();if(w){if(!nets)G.wk++;G.runs+=ran;G.br+=ran;G.streak=0}else{G.runs+=r;G.br+=r;G.streak=r>=4?G.streak+1:0}G.pr[G.on[0]]=G.br;G.pb[G.on[0]]=G.bb;if(G.mp&&MP.L.over)G.odd=MP.L.over.odd;G.mile=w?0:b0<100&&G.br>=100?100:b0<50&&G.br>=50?50:0;G.newBat=w
  G.how=w?String(txt):'';G.bad=w?(G.bad||0)+2:r===0&&txt!='NOT OUT'?(G.bad||0)+(W&&!W.hit?1.5:W&&W.k=='block'?.5:1):r>=4?0:max(0,(G.bad||0)-1);G.st='hold';G.t=0;G.last=r;if(r===6)G.m=parseInt(sub)||70;G.pout=w&&txt=='RUN OUT'&&G.po&&!S.lone;CONF.after(r,txt,ran);MATCH.note(r,txt,ran);DAILY.ball(r,ran);$('tip').className='';/* the lines for a dot ball speak of blocks and misses, not of a ball inside a house */if(r===0&&/HOUSE|GLASS/.test(txt))CM.say('home');else CM.say(G.mile?(G.mile==100?'ton':'fifty'):w?(txt=='BOWLED'?'bowled':'out'):r>=6?'six':r==4?'four':r>0?'runs':txt=='NOT OUT'?'notout':'dot',w||r>=4||txt=='NOT OUT'||G.mile);if(G.mile)setTimeout(()=>{const a=G.mile==100?'HUNDRED':'FIFTY',b=first()+', '+G.br+' off '+G.bb;msg(a,b,'big'+(BOOM.show('gold',a,b,2100)?' bm':''),2200)},1100);msg(txt,ran?sub+', '+ran+' scored':sub,cls+BOOM.ball(r,txt,ran?sub+', '+ran+' scored':sub),w||r>=4?2200:1300);hud();S.mark=[0,0,0,0];RN.more=0;runUI();CLIP.mark(r,txt,sub);
  if(r>=4){roar(r==6?1:.8);S.glow=1.5}else if(w){roar(.3);tone(220,.2,.5,120,'triangle')}
  MEN[U1].sig=null;const q=[wait(fast?.7:w?1.35:r>=4?1.35:nets?.85:1.25)];
  if(!calm){if(r===6||(r===4&&!RN.done)){if(rec.length>12)q.push({...batReplay(),usual:1});q.push(ump(r==6?'six':'four',1.35));if(r==6||G.streak>1)q.push(mood(0))}else if(w){if(!fast&&!/RUN|BOWLED/.test(txt))q.push(ump('out',1.2));if(/BOWLED|LBW/.test(txt))q.push(bowlerJoy());q.push(mood(1))}}
  /* on Mars the visitors bring the ball back after every six, also on a phone with few animations, and before the umpire */if(r===6&&S.v==4){const i=q.findIndex(x=>x.usual);q.splice(i<0?1:i+1,0,VN.ufo())}
  if(w)MEN.forEach((m,i)=>{if(FI(i)&&m.st!='set'){m.st='up';m.t=0}});if(!calm&&S.v==4&&!nets&&G.ov>1&&G.balls==floor(G.ov/2)*6&&G.balls<G.max&&G.wk<G.wmax)q.push(VN.drinks());LIFE.after(r,txt);GS.after(r,txt);if(!RPL.after(r,txt,q))DRS.after(r,txt,q);GLY.after(txt,q);FUN.after(r,q);if(!nets){if(w&&MATCH.gone)q.push(WB.out());BRD.after(r,q);q.push(listen())}G.q=q;G.fin=next}
// the bowler waits for the commentators to finish with this ball, but not for ever. Two phones wait equally long
const listen=()=>G.mp?wait(.8):{d:18,on:()=>{G.sk=0;TVC.start()},end:()=>TVC.end(),f:t=>{if(G.last==='W'&&!calm&&!G.mp)S.star=false;/* the crease stays empty until the next one is there. A story, a joke or a fact is being told: the bowler waits. A tap brings him in */if(CM.tell&&!G.sk&&t<16)return TVC.cam(t);if(G.sk||t>.35&&!CM.busy||t>3.2&&!CM.duo||t>4.5&&!CM.mid)G.t=99;return TVC.cam(t)}};
const store=(k,v)=>{try{return v===undefined?JSON.parse(localStorage.getItem(k)||'null'):v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const KEEP=['sched','who','diff','ov','max','wmax','target','runs','wk','balls','log','rev','frev','top','lvl','bad','on','nx','pr','pb','team','odd','mode','mt','side','card','fld','fp','fk','ven','cf'];
function save(){if(G.mode=='nets'||G.chal||G.mp||G.mt&&G.mt.co||G.seed!=null)return;const o={};for(const k of KEEP)o[k]=G[k];store('nn_inn',o)}
function start(mode,from){QK.leave();RPL.fresh();DUEL.enter();MATCH.enter(from);/* one match, one pitch */if(!(G.mt&&(G.mt.inn==2||G.mt.so||G.mt.ts&&G.mt.ts.inn>1)))LIFE.fresh();if(!(G.mt&&(G.mt.inn==2||G.mt.ts&&G.mt.ts.inn>1)&&!from))CLIP.clear();audio();G.mode=mode;G.runs=G.wk=G.balls=G.streak=G.top=G.br=G.bb=G.bad=G.mile=0;G.log=[];const f=FMT[G.ov];G.max=G.ov*6;G.wmax=WK();G.rev=G.frev=f.r;G.on=[0,1];G.nx=2;G.pr=Array(12).fill(0);G.pb=Array(12).fill(0);G.odd=false;G.last=null;G.team=TEAM.on;G.who=TEAM.who;G.sched=null;if(from)for(const k of KEEP)if(from[k]!=null)G[k]=from[k];if(from&&from.ven!=null&&from.ven!=S.v)VN.use(from.ven);G.ven=S.v;if(G.team!=TEAM.on){TEAM.on=!!G.team;TEAM.sync()}if(!G.team&&G.who!=TEAM.who)TEAM.choose(G.who??-1);G.ro=TEAM.roster();if(G.team&&!from&&f.w>10&&S.v!=5)G.wmax=10;if(S.v==5&&mode!='nets'){G.rev=G.frev=0;GLY.fresh()}if(!from)G.target=mode=='set'?0:targetOf();if(mode!='nets'&&!G.sched)G.sched=rotaFor(G.ov,G.seed!=null?seeded(G.seed,997):G.co?seeded(MP.key+(G.mt?G.mt.inn+(G.mt.so?2*G.mt.so.n:0):1),997):random);MATCH.setup(from);CONF.start(from,!!(G.mt&&(G.mt.inn==2||G.mt.so)));if(G.mt&&G.mt.so)G.wmax=2;if(!from&&!(G.mt&&(G.mt.inn==2||G.mt.ts&&G.mt.ts.inn>1))&&!(G.mt&&G.mt.so))DAILY.begin();if(GLY.live())G.ro=G.ro.slice(0,GLY.N);if(!from&&G.mt)RAIN.enter();crease();if(G.chal){G.max=G.chal.balls;G.target=G.chal.runs+1;if(G.chal.wmx)G.wmax=G.chal.wmx;if(G.chal.sched)G.sched=G.chal.sched.slice()}RUNUP=G.side=='bowl'||G.mp?1.75:G.ov>=10&&mode!='nets'?2.3:2.55;setBowler(bowlerAt());if(mode=='chase'&&!from&&!G.chal)store('nn_inn',null);
  document.body.className='play';hud();cur=pose=PS.stance;RN.used=false;S.dof=0;camE=[-.3,3,-9];$('tv').hidden=$('rv').hidden=true;$('side').disabled=$('chg').hidden=G.mode!='nets';newBall();const mt=!from&&MATCH.title();msg(from?'Innings resumed':mt?mt[0]:G.chal?(G.chal.quick?'One over':G.chal.daily?'Daily challenge':'Beat '+G.chal.name):mode=='set'?'Set a score':mode=='chase'?'Chase '+G.target:'Free nets',mt?mt[1]:G.chal?G.target+' to win off '+G.max:mode=='set'?G.max+' balls, '+G.wmax+' wickets, as many as you can':from?G.runs+'/'+G.wk+', chasing '+G.target:mode=='chase'?'Level '+G.diff+', '+G.ov+' overs, '+G.wmax+' wickets, '+G.rev+(G.rev>1?' reviews':' review'):'wickets do not count','',1900);if(SIR.on){msg('Sharma Sir ki Class','level '+SIR.cfg.lv,'',1900);SIR.hud()}else CM.begin();G.open=mode!='nets'&&!SIR.on&&!from&&!G.mp&&!!G.mt&&G.mt.inn==1&&!G.mt.so&&!(G.mt.ts&&G.mt.ts.inn>1)}
// before the first ball: a look round the ground while the pair welcomes everybody and says where they are. Without voices there is nothing to wait for
function opening(){if(G.st!='run'||!D||W||D.t>-.8){G.open=false;return}if(!CM.busy||G.hold||G.pause)return;G.open=false;G.st='scene';G.t=0;G.sk=0;G.fin=()=>newBall();G.q=[{d:22,on:()=>{G.sk=0;document.body.classList.add('tour')},end:()=>document.body.classList.remove('tour'),f:t=>{if(G.sk&&t>.3||t>.5&&!CM.busy||t>21)G.t=99;return calm?null:TVC.tour(t)}}]}
function finish(){if(G.mt){MATCH.done();return}$('scb').hidden=!G.card;CLIP.close();if(G.mode=='chase'&&!G.chal)store('nn_inn',null);const win=G.mode=='set'?G.runs>0:G.runs>=G.target;G.st='end';G.t=0;if(G.runs>best){best=G.runs;try{localStorage.setItem('nn_best',best)}catch{}}
  document.body.className='menu end';clearTimeout(msgT);$('msg').className='';$('msg').innerHTML='';$('ttl').textContent=win?'Chased down':G.wk>=G.wmax?'All out':G.target-G.runs>10?'Not this time':'So close';$('sub').textContent=`${G.runs}/${G.wk} in ${floor(G.balls/6)}.${G.balls%6} overs, target ${G.target}. Best score ${best}.`;
  $('mktop').hidden=CLIP.TOP.length<2;$('mkbest').hidden=!CLIP.HL.best;$('mkworst').hidden=!CLIP.HL.worst;$('snd2').textContent=G.seed!=null&&G.runs?'Send to a friend':'Challenge a friend';const dd=G.seed!=null?DUEL.done():null;if(dd){$('ttl').textContent=dd[0];$('sub').textContent=dd[1]}if(!win||dd)$('go').textContent=G.mode=='set'?'Bat again':G.chal&&G.chal.daily?'Practise it again':G.chal&&G.chal.quick?QK.label():'Try again';
  if(dd){}else if(win){G.lvl++;$('go').textContent='Next: chase '+targetOf();G.lvl--}$('rs').hidden=true;$('go').dataset.n=win&&!dd?1:0;DAILY.told();if(win)roar(1);if(G.mode!='set')CM.say(win?'win':'lose',true);pose=cur=win?PS.cheer:PS.sad}
let PH='';
function next(){G.q=[];S.dof=0;camE=[-.3,2.3,-5.4];camC=[0,1.3,6];let fresh=null;if(G.last!=null){if(G.last=='W'&&CO.on()){if(G.wk<G.wmax&&G.balls<G.max){if(!CO.got){CO.pick();return}G.lastOut=G.ro[G.on[G.pout?1:0]]?.name;fresh=CO.place();G.odd=false}}else if(G.last=='W'&&G.mode!='nets'){if(G.wk<G.wmax&&G.balls<G.max&&!(G.mode=='chase'&&G.runs>=G.target)&&CO.asks()){CO.pick();return}if(G.card)while(G.card.bat[G.nx]||G.on.includes(G.nx))G.nx++;const i=G.pout?1:0;G.lastOut=G.ro[G.on[i]]?.name;if(CO.got){G.on[i]=CO.take();G.pr[G.on[i]]=G.pr[G.on[i]]||0;G.nx=CO.free()}else{if(TT.on())while(G.nx<11&&(G.card.bat[G.nx]||G.on.includes(G.nx)))G.nx++;const nw=TT.on()?TT.watchman():-1;if(nw>=0){G.pr[nw]=G.pr[nw]||0;G.on[i]=nw;setTimeout(()=>G.st=='run'&&msg('Night watchman','to guard the last overs of the day','',1700),2100)}else{G.pr[G.nx]=G.pr[G.nx]||0;G.on[i]=G.nx++}}fresh=G.on[i];if(G.on[0]>=G.ro.length&&G.on[1]<G.ro.length)G.on.reverse()}if(G.odd)swap();if(G.balls>0&&G.balls%6==0){swap();if(G.side=='bowl')MATCH.rota()}if(G.on[0]<G.ro.length)crease()}if(G.mode!='nets'&&(G.mode=='chase'&&G.runs>=G.target||G.wk>=G.wmax||G.balls>=G.max||TT.on()&&TT.closed())){finish();return}if(fresh!=null&&G.team&&fresh<G.ro.length){const p=G.ro[fresh];setTimeout(()=>G.st=='run'&&msg(p.name,'number '+p.num+(fresh==G.on[0]?', on strike':', at the other end'),'',1900),50);G.nb=p;CM.say('newbat',true)}G.last=null;const go=()=>{hud();save();const eo=G.balls>0&&G.balls%6==0;if(eo&&G.card)G.card.ov=[];newBall();if(G.side=='bowl'){MATCH.dressBowler()}if(eo&&TT.on()&&TT.over())return;if(eo&&G.mode!='nets'){MATCH.board('over');CM.say('over');return}if(eo){if(fresh==null||!G.team)msg('End of over '+G.balls/6,G.runs+'/'+G.wk+(G.mode=='chase'?', need '+(G.target-G.runs)+' off '+(G.max-G.balls):''),'',1900);if(fresh==null||!G.team)CM.say('over')}};if(G.mode!='nets'&&G.mt&&G.balls&&RAIN.hit(go)){hud();return}WB.enter(fresh,go)}
// run the scene queue; returns a camera or null to keep the live one
function scenes(dt){let c=G.q[0];if(c&&!c.go){c.go=1;G.t=0;if(c.f)$('tm').className='';c.on&&c.on()}if(!c||G.t>c.d){if(c){c.end&&c.end();G.q.shift();G.t=0;S.star=true;solo=-1;S.dof=0;if(G.q[0])return scenes(dt)}const f=G.fin;G.fin=null;if(f)f();return null}
  return c.f?c.f(G.t,dt):null}
// ---------- every frame
const port=()=>cv.clientWidth<cv.clientHeight;let brokeE=0;
const el_team=$('team');function step(dt){S.t+=dt;SIR.tick(dt);RAIN.tick(dt);FUN.tick(dt);LIFE.tick(dt);bed();G.t+=dt;if(G.open)opening();const wob=sin(S.t*2.1);cheer=max(0,cheer-dt*.32);S.cheer=min(1,cheer*1.6);S.flash=max(0,S.flash-dt*.7);S.glow=mix(S.glow,1,dt);
  let ce,cc,cf,kC=1-exp(-dt*5);S.focus=null;
  if(G.st=='menu'||G.st=='end'){S.star=true;S.men=false;S.lone=false;star.x=star.z=star.yw=0;const P=G.st=='menu'?PS.hero:pose;const b=blend(P,P,0);b.pel[1]+=wob*.004;b.grip=add(b.grip,[0,wob*.005,0]);b.roll+=sin(S.t*.7)*1.2;S.dof=1;S.ball.on=0;S.mark=[0,0,0,0];
    const a=(calm?.15:.15+sin(S.t*.28)*.38)+(G.st=='end'?.1:0),p=port(),d=p?2.65:2.9,h=[.42,1.45,.05];ce=[h[0]+sin(a)*d-.1,1.50,h[2]+cos(a)*d];cc=[h[0]+(p?0:-.62*cos(a)),p?1.17:1.28,h[2]+(p?0:.62*sin(a))];cf=p?30:27;look=[h[0]+sin(a*.7)*d,1.50,3];if(document.body.classList.contains('facing')){const q=calm?.2:sin(S.t*.55)*.55,e=1.25;look=[h[0]+sin(q*.35)*3,1.5,3];ce=[h[0]+sin(q)*e,1.52,h[2]+cos(q)*e];cc=p?[h[0],1.36,h[2]]:[h[0]-.36*cos(q),1.5,h[2]+.36*sin(q)];cf=p?34:30;if(p){const v=clamp((el_team.getBoundingClientRect().top-6)/cv.clientHeight,.22,1),H=.47/v,m=1.545-H*(.5-v/2)*1.0;cf=clamp(2*atan2(H/2,e)/DG,20,72);cc=[h[0],m,h[2]];ce[1]=m+.06}}if(star.pl&&star.pl.hand=='l'){ce[0]*=-1;cc[0]*=-1;look[0]*=-1}broke=0;kC=1;setStumps(0);pose=b;solve(pose,S.base,look,star);trail=[];cur=pose;pose=P}
  else{let inPlay=G.st=='run',C=null,raw=false;
    if(G.st=='hold'||G.st=='scene'){const c=G.q[0];C=scenes(dt);raw=!!(c&&c.raw&&c===G.q[0]);inPlay=G.st=='run'}
    if(!raw&&G.st!='end'&&D){
      ts=inPlay?(D.t<-.30?1:pace(D.kmh)*DF().ts):mix(ts,1,1-exp(-dt*(G.st=='field'&&B.t<.05?1.2:9)));const sd=dt*ts;MATCH.dots.length=0;if(G.aim){const b=G.mp&&(G.side=='bat'||G.co||MP.re!=null)&&MP.take();if(b){MATCH.deliver(b)}}else D.t+=sd;MATCH.tick(sd);SM.tick();const t=D.t;
      if(!RN.used){if(W){const w=W,m=mix(w.t0,w.tc,.52);if(t<m)pose=blend(w.from,w.D,ss(w.t0,m,t));else if(t<w.tc)pose=blend(w.D,w.C,clamp((t-m)/(w.tc-m)));else{const u=clamp((t-w.tc)/.24),q=1-(1-u)**2;pose=w.k=='block'?w.C:blend(w.C,w.Fp,q);const rl=ss(.85,1.7,t-w.tc);if(rl>0)pose=blend(pose,PS.stance,rl)}}
        else if(inPlay||t<1){const s=blend(cur,PS.stance,ss(-2.8,-2.1,t)),tap=max(0,sin(S.t*7.5))*.035*(1-ss(-.3,-.1,t));s.grip[1]+=tap+wob*.004;s.pel[1]+=wob*.004;pose=walk(blend(s,PS.lift,ss(-.10,.22,t)),FAR(),t)}}
      if(inPlay){if(G.aim&&G.side=='bat')S.mark[3]=0;else if(G.side=='bat')S.mark[3]=ss(-1.5,-1.2,t)*(1-ss(.1,.3,t));const h=MEN[0].o.gr;
        if(t<0){S.ball.on=1;S.ball.p=BD.ball(MEN[0].o,S.twin0);lookT=[-.5,1.5,min(26,MEN[0].z)]}
        else{if(!D.f){D.f=1;hitS(700,.35,.10);D.h0=sub(S.ball.p,MR)}const pv=S.ball.p,p=add(at(D,t),D.h0,max(0,1-t/.12));S.ball.p=p;S.ball.r+=sd*55;lookT=p;
          if(t*240>=D.b&&!D.bb){D.bb=1;hitS(300,.5,.07,'lowpass');const q=D.pts[D.b];for(let i=0;i<16;i++)dust.push([q[0],.04,q[2],(random()-.5)*1.4,random()*1.5,-random()*2.2,.5,.045,.16,.12,.075])}
          if(W&&W.hit&&t>=W.tc)launch();
          else if(DRS.near(p),!padHit(pv,p)){if(p[2]<=-1.2&&!D.pass){D.pass=1;if(abs(p[0])<.155&&p[1]<.76){smash(0,p[0]);B={p:p.slice(),v:[rr2(-1,1),1.5,-3],air:true,first:1,t:0,th:0};result('W','BOWLED',D.kmh+' km/h '+D.name.toLowerCase(),'out')}}
            else if(SIR.on){if(p[2]<-2.9){hitS(700,.2,.12,'bandpass');B={p:p.slice(),v:[0,-.5,-1],air:true,t:0,th:0,first:1};result(0)}}
            else if(p[2]<MEN[1].z+.5&&MATCH.isWide(at(D,tz(D,.2))[0])){B={p,v:[0,0,0],t:0,th:0,first:1,held:2};MEN[1].st='recv';GS.gloves()||hitS(500,.4,.08);if(G.mp){const z=MP.settleUp(['Wd','WIDE','','',0,0]);if(z)z[0]=='Wd'?MATCH.wide():result(...z)}else MATCH.wide()}
            else if(p[2]<MEN[1].z+.5&&(D.st!=null||SM.sz>.40)&&!(W&&W.k=='block'&&W.hit)&&RND()<(MEN[1].z>-8?.88:D.st!=null?.34:.12)*STARS.gloves(MATCH.gloveman())){B={p,v:[0,0,0],t:0,th:0,first:1,held:2};MEN[1].st='recv';GS.gloves()||hitS(500,.4,.08);smash(0,.02);result('W','STUMPED',MEN[1].z>-8?'out of the crease, and the keeper was quick':'a direct hit from the keeper','out')}
            else if(p[2]<MEN[1].z+.5){B={p,v:[0,0,0],t:0,th:0,first:1,held:2};MEN[1].st='recv';GS.gloves()||hitS(500,.4,.08);if(!DRS.behind(p))result(0,W?'Beaten':'Left alone',W?'swing and a miss':'','')}}}}
      else if(G.st=='field'){SIR.on?SIR.field(sd*1.08):field(sd*1.08);if(B)S.ball.p=B.p;lookT=S.ball.p}
      else if(B){if(B.held){const q=MEN[B.held-1];B.p=mix3(q.o.gr.slice(12,15),q.o.gl.slice(12,15),.5)}else if(B.v&&!(track)){const s=B;advance(B.p,B.v,B,dt*(G.last==4?.7:1));if(G.last===6&&hypot(B.p[0],B.p[2]-CZ)>78)S.ball.on=0}S.ball.p=B.p;lookT=B.p}
      if(!RN.fz&&!WB.on)running(sd);STRIP.frame();CONF.tick();GS.tick();if(G.st!='field'&&!RN.on)RN.fz=0;if(VN.low()){const c=CO.on()&&G.mp,a=c?CO.A:RN,b=c?CO.P:RN;star.y=VN.bound(star.y,RN.used&&a.on&&!a.dive?VN.hop(c?a.ph:star.ph,a.sp/5):0,sd);MEN[PT].y=VN.bound(MEN[PT].y,RN.used&&b.on&&!b.dive?VN.hop(c?b.ph:MEN[PT].ph,b.sp/5):0,sd)}
      team(sd);if(!RN.used&&!WB.on){const q=MEN[PT];q.t+=dt;q.lk=S.ball.p;const k=ss(-.4,.1,t);const P=pp({lean:mix(5,20,k),lf:[.12,mix(.05,.3,k),0,0],grip:[-.25,.80,.24],dir:[-.05,-.92,.35],face:[0,.3,1]});ease(q,P,dt);turn(q,PI,dt)}
      if(D&&t>max(0,(W?W.tc:9)-.5)&&W&&t<W.tc+.5&&W.hit&&!RN.used)rec.push({t,P:pose,b:S.ball.p.slice(),l:lookT.slice()});
      look=mix3(look,lookT,1-exp(-dt*(inPlay?30:9)));tape.push(snap());if(tape.length>150)tape.shift();CLIP.film(dt)}
    if(G.st=='end')return step(dt);
    const lk=RN.used?toLocal(look,{x:star.x,z:star.z,yw:star.yw,s:1}):look;if(S.star)solve(LIFE.bat(pose,dt),RN.used?[S.base[0]*(1-ss(0,.06,RN.s)),0,S.base[2]*(1-ss(0,.06,RN.s))]:S.base,lk,star,RN.used||star.x||star.z||star.yw||star.y?mm(T(star.x,star.y||0,star.z),RY(star.yw)):null);
    MEN.forEach((q,i)=>{q.on=(solo<0||solo==i)&&(S.v<5||(S.v==6?i==0||i==U1:FI(i)||i==U1||i==PT));if(q.on&&q.P)placeMan(LIFE.of(q))});setStumps(raw?0:dt);
    if(G.st=='run'&&D&&D.t<0&&S.ball.on&&MEN[0].P)S.ball.p=BD.ball(MEN[0].o,S.twin0); // the ball moves with the hand that holds it, not one frame later
    const p=port(),far0=!C&&MATCH.cam(),cut=far0!=!!G.farC;G.farC=far0;G.tvc=!!C;if(C){ce=C.e;cc=C.c;cf=C.f;kC=1;S.focus=C.o||null}
    else if(far0){const v=MATCH.view();ce=v.e;cc=v.c;cf=v.f;kC=1}
    else{ce=p?[-.10,1.74,-4.05]:[-.40,1.70,-4.0];cc=p?[-.02,1.17,6]:[-.05,1.40,6];cf=p?46:40;ce[0]*=G.H;cc[0]*=G.H;
      if(B&&!B.pad&&(G.st=='field'||G.st=='hold'||G.st=='scene')&&!(G.last=='W'&&brokeE==0&&broke>0&&!W?.hit)){const b=S.ball.p,far=hypot(b[0],b[2]);if(far>6&&!B.fly&&!B.dead)B.qd=nrm([b[0],0,b[2]]);const q=B.qd||[0,0,1],d=len(sub(b,ce)),k=ss(.05,.5,G.st=='field'?B.t:1),bk=B.fly||B.dead?1:0;
        ce=mix3(ce,[-q[0]*(6+bk*3)-.3,3.8+d*.04+bk*2,-q[2]*(6+bk*3)+bk*4],k);cc=mix3(cc,[b[0],b[1]*.72+.6,b[2]],k);if(bk)cc=mix3(cc,[0,.6,b[2]>9?14:3],.6);cf=mix(cf,clamp(1700/(d+22),p?22:17,48),k);kC=1-exp(-dt*(bk?4:7))}if(cut)kC=1}if(S.v==5&&!C){ce[0]=clamp(ce[0],-4.0,4.2);ce[2]=clamp(ce[2],-9.6,44.5);ce[1]=min(ce[1],3.3)}}
  const hd=R.eye;if(prevHead){const v=mul(sub(hd,prevHead),1/max(dt,.004));const f=len(v)>12?0:1;const tg=[clamp(-v[0]*.035*f,-.07,.07),clamp(-v[1]*.02*f,-.03,.03),clamp(-v[2]*.035*f,-.07,.07)];R.sway=mix3(R.sway,add(tg,[sin(S.t*1.3)*.004,0,cos(S.t*1.1)*.004]),1-exp(-dt*9))}prevHead=hd.slice();
  {const ph=G.st=='run'?'run':G.st=='field'?'field':G.tvc&&G.st!='menu'&&G.st!='end'?'tv':RN.on?'field':'hold';if(PH!=ph)document.body.dataset.ph=PH=ph;/* the small map is there to read the field in the run-up, and out of the way once the ball has left the hand */{const y=ph=='run'&&D&&D.t>-.12?'1':'0';if(document.body.dataset.fly!=y)document.body.dataset.fly=y}const rb=!((ph=='tv'||ph=='hold')&&G.st=='hold'&&document.body.className=='play'&&RPL.can()&&!CO.picking&&$('sb').hidden);if($('rpb').hidden!=rb)$('rpb').hidden=rb;}
  camE=mix3(camE,ce,kC);camC=mix3(camC,cc,kC);camF=mix(camF,cf,kC);{const k=BOOM.kick(dt);S.cam=k?{e:add(camE,k),c:add(camC,k),f:camF}:{e:camE,c:camC,f:camF}}
  if(S.ball.on&&G.st=='field'&&B&&!B.held&&!B.fly&&W&&W.k!='block'){trail.push([...S.ball.p,S.t]);if(trail.length>46)trail.shift()}
  dust=dust.filter(d=>(d[6]-=dt)>0);for(const d of dust){d[4]-=4*dt;d[0]+=d[3]*dt;d[1]=max(.02,d[1]+d[4]*dt);d[2]+=d[5]*dt}
  S.spr=[...EDGE(trail.map((p,i)=>{const a=i/trail.length*max(0,1-(S.t-p[3])*1.4),d=len(sub(p,camE));return RED(p,(.05+d*.0032)*(.45+.55*i/trail.length),a)})),...dust.map(d=>[d[0],d[1],d[2],d[7],d[8]*min(1,d[6]*3),d[9]*min(1,d[6]*3),d[10]*min(1,d[6]*3),.2*min(1,d[6]*3)])];
  if(track&&!track.ov){const T1=track.k,Ti=tz(D,track.imp[2]);for(let q=0;q<T1;q+=.0035){const c=at(D,q),i=q>Ti;S.spr.push([...c,.046,...(i?[.15,.55,2.2]:[2.0,.22,.12]),.55])}}
  // a live ball gets a pale rim, and is drawn a little bigger far away, so the eye can hold on to it
  S.ball.k=1;if(S.ball.on&&(G.st=='field'&&B&&!B.held||G.st=='run'&&D&&D.t>=0)){const d=len(sub(S.ball.p,camE)),h=S.v==5?.95:.6;S.ball.k=1+.7*clamp((d-4)/12);S.spr.push([...S.ball.p,.036*S.ball.k*1.9+d*.0016,1.25*h,1.2*h,1.1*h,h])}
  if(MATCH.dots.length)S.spr.push(...MATCH.dots);
  if(S.ball.on&&G.st=='field'){const d=len(sub(S.ball.p,camE));if(d>12)S.spr.push(RED(S.ball.p,.03+d*.0055,1))}
  if(document.body.className=='play')radar()}
// the trail that shows where the ball went: solid red, since see-through red over grass turns yellow
function RED(p,r,a){a=min(1,a*2.2);return[p[0],p[1],p[2],r*1.45,1.7*a,.01*a,.04*a,a]}
const EDGE=L=>S.v==4?[...L.filter(s=>s[7]>.25).map(s=>[s[0],s[1],s[2],s[3]*1.9,.9*s[7],.9*s[7],.9*s[7],.8*s[7]]),...L]:L; // on the red ground of Mars it gets a white edge
// ---------- plan view of the field, so runs can be judged
function radar(){const c=$('rad'),hide=solo>=0||!$('tv').hidden;c.style.visibility=hide?'hidden':'';if(hide)return;const x=c.getContext('2d'),w=c.width,dummy=0;let k=w/140,X=a=>w/2-a*k,Y=a=>w/2-(a-CZ)*k;x.clearRect(0,0,w,w);x.fillStyle='#1f5a2ae0';x.beginPath();x.arc(w/2,w/2,66*k,0,7);if(S.v==5){k=w/62;X=a=>w/2-a*k;Y=a=>w/2-(a-17.5)*k;GLY.radar(x,X,Y,k)}else{x.fill();FS.ground(x,X,Y,k)}
  const dot=(a,b,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(X(a),Y(b),r,0,7);x.fill()};if(solo<0)MEN.forEach((q,i)=>{if(FI(i))dot(q.x,q.z,5,'#5fd0e0')});dot(MEN[PT].x+4,MEN[PT].z,5,'#ffb199');dot(star.x-3,RN.used?star.z:0,6,'#ff4a2a');if(S.ball.on)dot(S.ball.p[0],S.ball.p[2],5,'#fff')}
// ---------- input
// before the ball is bowled the batter can be dragged about in the crease. The same finger can go on and play the shot
// a point of the ground on the screen
const toScr=p=>{const c=S.cam,f=nrm(sub(c.c,c.e)),r=nrm([-f[2],0,f[0]]),u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],d=sub(p,c.e),o=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=o(d,f),k=cv.clientHeight/2/Math.tan(c.f*DG/2);return z<.2?null:[cv.clientWidth/2+o(d,r)/z*k,cv.clientHeight/2-o(d,u)/z*k]};
const onHim=(x,y)=>{if(!SM.open()||S.mvp==0)return false;const a=toScr([S.base[0]*G.H,0,S.base[2]]),b=toScr([S.base[0]*G.H,1.75,S.base[2]]);if(!a||!b)return false;const w=max(46,abs(a[1]-b[1])*.34),m=(a[0]+b[0])/2;return abs(x-m)<w&&y>min(a[1],b[1])-24&&y<max(a[1],b[1])+34};
function moveHim(x,y){if(!SM.open())return false;const m=pd.mv,d=max(3,len(sub([S.base[0]*G.H,1,S.base[2]],S.cam.e))),k=2*d*Math.tan(S.cam.f*DG/2)/cv.clientHeight,dx=x-m[2],dy=y-m[3];if(hypot(dx,dy)>5)pd.mvd=1;SM.shift(m[0]-dx*k*G.H,m[1]-dy*k*1.7);return true}
let pd=null;cv.addEventListener('pointerdown',e=>{if(G.hold)return;if(!G.pause&&GLY.tap())return;if(G.pause){$('com').hidden?sheet(false):CM.open(false);return}pd={x:e.clientX,y:e.clientY,f:0};if(G.side=='bat'&&onHim(e.clientX,e.clientY)){pd.mv=[SM.sx,SM.sz,e.clientX,e.clientY];return}if(G.side=='bowl'&&G.aim)return;if((G.st=='hold'||G.st=='scene')&&G.q[0]&&!G.q[0].ask&&!G.q[0].mini&&G.t>(G.q[0].keep||.35)){G.t=99;pd=null}});
addEventListener('pointermove',e=>{if(pd&&G.side=='bowl'){MATCH.drag(e.clientX-pd.x,e.clientY-pd.y);pd.x=e.clientX;pd.y=e.clientY;return}if(pd&&pd.mv){if(moveHim(e.clientX,e.clientY))return;pd.x=e.clientX;pd.y=e.clientY;pd.mv=null;return}if(!pd||pd.f)return;const x=e.clientX-pd.x,y=e.clientY-pd.y,d=hypot(x,y);
  // up or to the side is a shot at once. A swipe slanting down is a late cut or a leg glance, also at once. One that sets off straight down is watched a little longer: on and on is a scoop, a bend to either side is a sweep. The wait does not count against the timing
  if(d>30&&!pd.dn){const a=atan2(x,-y)/DG,b=abs(a);if(b<112){pd.f=1;swing(a);return}/* sets off slanting down: past the slips or down the leg side */if(b<147){pd.f=1;swing(a,0,3);return}pd.dn=1;pd.td=D?D.t:0;pd.at=performance.now();pd.tm=setTimeout(()=>low(pd),110)}
  if(pd.dn){pd.lx=x;pd.ly=y;if(d>95||abs(x)>58)low(pd)}});
function low(q){if(!q||q.f||!q.dn)return;q.f=1;clearTimeout(q.tm);const x=q.lx,y=q.ly,bend=abs(x)>max(20,.42*abs(y)),lag=D&&G.st=='run'?clamp(D.t-q.td,0,.2):0;swing(bend?(x<0?-1:1)*clamp(180-atan2(abs(x),y)/DG,64,150):(x<0?-1:1)*(180-clamp(atan2(abs(x),y)/DG,0,40)),0,bend?1:2,lag)}
let tapT=-9;const early=()=>G.st=='run'&&D&&!G.aim&&!W&&D.t<-.04;
addEventListener('pointerup',()=>{FT.up();if(pd&&pd.mvd){pd=null;return}if(pd&&pd.dn&&!pd.f)low(pd);else if(pd&&!pd.f&&G.side=='bat'){const two=S.t-tapT<.45;if(two&&stepOut())tapT=-9;else if(early())tapT=S.t;else swing(0,1)}pd=null});addEventListener('pointercancel',()=>{FT.up();pd=null});
const keys={};addEventListener('keyup',e=>{keys[e.key]=0;if(e.key==' '||e.key=='Enter')FT.up()});addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||document.body.className!='play'||G.pause||G.hold)return;keys[e.key]=1;if(G.side=='bowl'&&G.aim){MATCH.key(e);return}if(G.side=='bowl'||e.repeat)return;if(e.key==' '||e.key=='Enter'){e.preventDefault();if(GLY.tap())return;const x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),y=(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0);y<0?swing(x?x*84:180,0,x?1:2):swing(x||y?atan2(x,y)/DG:0)}if(e.key=='o')stepOut();if(e.key=='l')setLoft(!G.loft);if(e.key=='q')diveCall();if(e.key=='b')swing(0,1);if(e.key=='r')runCall();if(e.key=='e')backCall()});
$('rn').onclick=runCall;$('bk').onclick=backCall;$('rvy').onclick=()=>G.review&&G.review();$('rvn').onclick=()=>G.leave&&G.leave();
const setLoft=v=>{G.loft=v;$('sg').setAttribute('aria-pressed',!v);$('sl').setAttribute('aria-pressed',v)};$('sg').onclick=()=>setLoft(false);$('sl').onclick=()=>setLoft(true);$('dv').onclick=diveCall;
$('go').onclick=()=>{if(document.body.classList.contains('end')&&$('go').dataset.n=='1')G.lvl++;if(G.mode=='set')DUEL.set(G.ov);else if(G.chal&&G.chal.daily)DAILY.play();else if(G.chal&&G.chal.quick)QK.next();else if(G.chal)DUEL.take(G.chal);else MATCH.toss()};{const f=$('go').onclick;$('go').onclick=f}SIR.init();RPL.init();CUP.init();QK.init();
// ---------- pause
$('pzcm').onclick=()=>{hold(false);CM.open(true)};
let cdT;function hold(on){if(document.body.className!='play'||!$('sb').hidden||!$('lost').hidden||on&&GUIDE.on)return;if(RPL.on)RPL.close();MP.pauseSay(on);clearTimeout(cdT);if(on){if(!$('com').hidden)CM.open(false);if(G.pause)sheet(false);G.hold=true;pd=null;$('msg').className='';CM.pause(true);SIR.on&&SIR.quiet();$('gate').hidden=true;MATCH.sheet($('pzs'));TT.pause();$('pzr').hidden=!RPL.can();$('pzt').hidden=!(G.mt&&G.mt.cup&&!G.mp);$('pzau').hidden=!(AU.can()||G.mt&&!G.mp&&G.seed==null&&!SIR.on);{const a=AU.can();$('psa').textContent=a?(AU.on?'Skip to the end':AU.st=='asked'?'Yes, autoplay their innings':'Autoplay their innings'):'Autoplay this over';$('psim').textContent=a?(AU.on?'Bowl again':'No, we bowl'):'Autoplay whole innings';$('psim').hidden=a&&!AU.on&&AU.st!='asked'}$('pz').hidden=false;$('res').focus({preventScroll:true});AC?.suspend();return}
  $('pz').hidden=true;document.activeElement?.blur();const go=()=>{G.hold=false;CM.pause(false);AC?.resume()};
  if(G.st=='run'&&D&&D.t>-.9||G.st=='field'){let n=3;const tick=()=>{if(!n)return go();msg(String(n--),'','big',560);cdT=setTimeout(tick,600)};tick()}else go()}
$('pau').onclick=()=>hold(true);$('res').onclick=()=>hold(false);$('pq').onclick=()=>$('quit').click();$('pzt').onclick=()=>CUP.leave();
// the way back to the start screen, asked once so a stray tap does not end a match
let was_=false;function leave(on){if(on){was_=G.hold;$('xps').textContent=G.mp?MP.name+' will be told that you have left.':SIR.on?'Sharma Sir will not be able to give you a report card.':G.mode=='nets'||G.seed!=null?'This innings will not be kept.':'Your match is saved. Tap Resume on the main menu to carry on.';$('xp').hidden=false;if(!was_){hold(true);$('pz').hidden=true}G.hold=true;$('xpk').focus({preventScroll:true})}else{$('xp').hidden=true;if(!was_)hold(false)}}
$('ext').onclick=()=>leave(true);$('xpk').onclick=()=>leave(false);$('xpm').onclick=()=>{$('xp').hidden=true;$('quit').click()};addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('xp').hidden){e.preventDefault();leave(false)}});
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.repeat)return;if(e.key=='p'||e.key=='P')hold($('pz').hidden)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(true)});
$('quit').onclick=()=>{TALE.leave();CUP.live=null;$('cpn').hidden=true;if(CO.picking&&CO.picking.md=='me'&&!G.mp)CO.settle0();$('xp').hidden=true;RPL.close();SIR.leave();RAIN.off();FS.close();CM.end();CLIP.clear();DUEL.leave();if(G.mt&&G.mt.so)G.ov=G.mt.so.main.ov;if(MP.on)MP.leave();G.mt=null;G.mp=G.co=false;CO.drop();G.side='bat';document.body.dataset.side='bat';G.aim=false;sides(false);star.bare=false;$('sb').hidden=$('ts').hidden=$('sc2').hidden=$('scb').hidden=true;$('bwl').hidden=true;$('com').hidden=true;clearTimeout(cdT);G.hold=false;$('pz').hidden=true;$('msg').className='';AC?.resume();G.pause=false;$('bowl').hidden=true;document.body.className='menu';G.st='menu';D=null;G.hold=false;B=null;W=null;trail=[];DRS.clear();$('tv').hidden=$('rv').hidden=true;delete document.body.dataset.pm;$('ttl').textContent='Night Nets Cricket';$('sub').textContent='Win the toss, then bat and bowl';CUP.undress();QK.leave();menuUI();CUP.ui();QK.ui()};
// ---------- bowling controls, on the start screen and in play
function syncBowl(){document.querySelectorAll('#pace button').forEach((c,j)=>c.setAttribute('aria-pressed',PRE[j]==G.kmh));$('kv').textContent=G.kmh+' km/h';$('kr').value=G.kmh;for(const k of['len','mov'])document.querySelectorAll('#o'+k+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==G[k]))}
for(const[k,o]of[['len',LEN],['mov',MOV]]){for(const q in o){const b=document.createElement('button');b.dataset.k=q;b.textContent=o[q];b.onclick=()=>{G[k]=q;syncBowl()};$('o'+k).append(b)}}
document.querySelectorAll('#pace button').forEach((b,i)=>b.onclick=()=>{G.kmh=PRE[i];syncBowl()});
$('kr').oninput=()=>{G.kmh=+$('kr').value;syncBowl()};const nudge=d=>()=>{G.kmh=clamp(G.kmh+d,60,160);syncBowl()};$('km').onclick=nudge(-5);$('kp').onclick=nudge(5);
function sheet(on){if(on&&SIR.on)return;G.pause=on;CM.pause(on);$('bowl').hidden=!on;$('side').setAttribute('aria-expanded',on);pd=null;if(on)$('bowl').querySelector('#done').focus({preventScroll:true});else if(G.st=='run'&&D&&D.t<-.45&&!W){newBall()}}
$('side').onclick=()=>{if(G.mode=='nets'||G.pause)sheet(!G.pause)};$('done').onclick=()=>sheet(false);addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('bowl').hidden){e.preventDefault();sheet(false)}});
syncBowl();
// ---------- match length and carrying on an unfinished innings
const DWORD=['very easy','easy','gentle','fair','medium','tricky','tough','hard','very hard','brutal'];
function menuUI(){if(DAILY.st.day)DAILY.ui();if(document.body.className.includes('menu'))TEAM.sync&&star.pl&&TEAM.sync();document.querySelectorAll('#fmt button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k==G.ov));$('dfr').value=G.diff;$('dfr').style.setProperty('--p',(G.diff-1)/9*100+'%');$('dfv').textContent=G.diff+' of 10, '+DWORD[G.diff-1];$('go').textContent=MP.on?'Toss with '+MP.name:'Play';document.querySelector('#fmt [data-k="50"]').disabled=!!MP.on;if(typeof VN!='undefined')VN.ui();$('go').dataset.n=0;const s=store('nn_inn');const ok=s&&FMT[s.ov]&&(s.balls>0||s.mt&&(s.mt.inn==2||s.mt.ts&&s.mt.ts.inn>1));$('rs').hidden=!ok;if(ok){const o=floor(s.balls/6)+'.'+s.balls%6,a=document.createElement('b'),c=document.createElement('small');a.textContent='Continue your last match';c.textContent=TT.rest(s)||(s.side=='bowl'?'You are bowling: ':'You are batting: ')+s.runs+' runs, '+s.wk+' out, '+(s.mode=='set'?o+' of '+s.ov+' overs':(s.side=='bowl'?'they need ':'need ')+(s.target-s.runs)+' off '+(s.max-s.balls));$('rs').replaceChildren(a,c)}if(typeof VN!='undefined')VN.ui();TT.ui();if(!MP.on)$('go').textContent=ok?'Play new match':'Play';HOME.ui(ok)}
// the home page is one Play button and four tabs. Play opens everything about the next match
const HOME={open(){document.body.dataset.pm=1;menuUI();$('menu').scrollTop=0;AC?.resume()},close(){delete document.body.dataset.pm;menuUI()},ui(ok){$('hp').textContent=MP.on?'Toss with '+MP.name:'Play';const t=[...document.querySelectorAll('#vnb button b')].slice(0,4).map(b=>b.textContent);$('hl').textContent=ok?'You have a match to finish':t.length==4?[t[0],t[1],t[2].replace(/^.*, /,''),t[3].replace(/,? rain 0%/,'')].map((x,i)=>i>1?x.toLowerCase():x).join(', '):'Pick the ground and the overs'}};
for(const k of['hp','hpt','hl'])$(k).onclick=HOME.open;$('pmx').onclick=HOME.close;
document.querySelectorAll('#fmt button').forEach(b=>b.onclick=()=>{TT.off();G.ov=+b.dataset.k;G.lvl=1;store('nn_ov',G.ov);menuUI();MP.share()});
$('fn').addEventListener('input',()=>TEAM.typed());$('fnum').addEventListener('input',()=>TEAM.typed());
$('dfr').oninput=()=>{G.diff=lvlOf(+$('dfr').value);G.lvl=1;store('nn_diff',G.diff);menuUI();MP.share()};
{const t=on=>{$('tm1').hidden=!on;document.body.classList.toggle('sheet1',on)};$('tmo').onclick=()=>t(true);$('tmx').onclick=()=>t(false);for(const i of['bat','edt','myb'])$(i).addEventListener('click',()=>t(false));$('cmi').onclick=()=>CM.open(true);addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('tm1').hidden){e.preventDefault();t(false)}})}
$('rs').onclick=()=>GUIDE.before(()=>{const s=store('nn_inn');if(!s||!FMT[s.ov])return;G.ov=s.ov;if(s.fld==null)s.fld='normal';start(s.mode||'chase',s)});
TT.init();{const d=store('nn_diff');if(d)G.diff=lvlOf(d);const o=store('nn_ov');G.ov=FMT[o]?o:2}menuUI();
// ---------- boot
let last=0,acc=[],frozen=0,up=0,calmF=0,tries=0;function loop(n){const r=(n-last)/1000;last=n;const dt=clamp(r,.001,.05);
  if(!frozen){try{if(CLIP.on)CLIP.tick(clamp(r,.001,.25));else if(!document.body.classList.contains('clipping')){if(!G.pause&&!G.hold&&!MP.away){if(MP.on&&G.mp&&document.body.className=='play')MP.steps(min(r,.12));else{const q=clamp(r,.001,.15),k=q>.05?3:1;for(let i=0;i<k&&!G.hold;i++)step(q/k)}}if(RPL.on)RPL.tick(clamp(r,.001,.1));render()}}catch(e){bootFail(e);return}
    // drop resolution quickly when frames are slow, very slow ones above all
    // and give it back once they are quick again. The first seconds do not count: the phone is still busy loading
    if(!document.hidden&&r<4&&up>90){acc.push(r);if(acc.length>=(r>.09?12:50)){const a=acc.sort((x,y)=>x-y)[acc.length>>1];if(a>.024&&HQ&&QG>0){QG=a>.045?0:QG-1;calmF=0;}else if(a>.024&&scale>.5){if(HQ&&scale<.75)try{GOLIGHT(0)}catch{}scale=max(.5,scale*(a>.09?.66:a>.045?.8:.9));calmF=0;tries++}else if(a>.04&&!S.slow){S.slow=1;try{GOLIGHT(1)}catch{}}else if(a<.0195&&scale<1&&++calmF>=(tries>3?14:4)){scale=min(1,scale*1.12);calmF=0}acc=[]}}}
  if(++up==40)bootOK();requestAnimationFrame(loop)}
let booted=0;async function boot(d){if(booted++)return;try{
  if(d&&d.name){$('fn').value=d.name;$('fnum').value=d.num;G.lvl=d.lvl||1;G.kmh=d.kmh||PRE[d.pace??1];G.len=d.len||'mix';G.mov=d.mov||'mix';syncBowl()}
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),paint=t=>{$('lt').textContent=t;return wait(30)};
  await paint('Turning on the floodlights');try{await Promise.race([document.fonts.load('800 50px "Saira Condensed"'),wait(1200)])}catch{}
  led();await TEAM.init();G.bw=-1;setBowler(0);await Promise.race([Promise.all([faceReady,face2Ready]),wait(6000)]);
  await paint('Letting the crowd in');MEN.forEach((q,i)=>{q.P=pp({})});home();MEN.forEach(placeMan);crowdSheet();
  GUIDE.init();CLIP.init();DUEL.init();DAILY.init();MATCH.init();CONF.init();MP.init();NEWS.init();VN.init();SQ.init();RAIN.init();await paint('Players walking out');step(.016);render();$('load').remove();setTimeout(window.BODYGO,60);requestAnimationFrame(n=>{last=n;loop(n)})}catch(e){bootFail(e)}}
CM.init();
$('gfx').textContent=TIER>1?'Use full graphics':'Use lighter graphics';$('gfx').onclick=()=>{try{localStorage.setItem('nn_tier',TIER>1?'0':'2');localStorage.setItem('nn_gfx','1');localStorage.removeItem('nn_auto');localStorage.removeItem('nn_boot');localStorage.removeItem('nn_hq')}catch{}location.reload()};
const hot=window.claude?.hot;try{hot?.snapshot?.(()=>({name:$('fn').value,num:$('fnum').value,lvl:G.lvl,kmh:G.kmh,len:G.len,mov:G.mov}))}catch{}
boot(window.HOTD||(hot&&hot.data));
// a tap while the bowler waits for the commentators: he comes in now
addEventListener('pointerdown',()=>{G.sk=1},{passive:true});
//@0.50.0
