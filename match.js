'use strict';
// ---------- a whole match: toss, two innings, your own bowling, a batting side to bowl at, and the scorecard
const MATCH=(()=>{const el=i=>document.getElementById(i),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const T2='Lakeside XI',NM=[['VIVAAN SOOD',8,'short'],['REHAN BATRA',17,'cap'],['NAKUL HEGDE',4,'quiff'],['FAIZ MERCHANT',22,'short'],['DHRUV LOBO',70,'buzz'],['HARSH BEDI',13,'patka'],['SAHIL NAIR',5,'short'],['AMAN JOSHI',14,'cap'],['KABIR RAO',9,'short'],['DEV KULKARNI',31,'cap'],['IMRAN QAZI',52,'short']];
  const BE=['stubble','','short','','goatee','full','','','short','stubble','full'];let ai11=null;
  const rivals=()=>ai11||(ai11=NM.map(([name,num,hair],i)=>({name,num:String(num),sex:'he',hand:[2,6,9].includes(i)?'l':'r',hair,seed:4001+i*77,wear:i==3?'glasses':'none',fx:{...(BE[i]?{be:BE[i]}:{}),...(i%3==1?{mo:'chevron'}:{}),...(i==9?{hc:'brown'}:{})},kit:THEIRS})));
  const theirs=()=>MP.on&&!MP.co?MP.team:rivals(),theirName=()=>G.mt&&G.mt.vs||(MP.on&&!MP.co?MP.name+"'s XI":T2),mine=()=>G.mt&&G.mt.us?G.mt.us:TEAM.on?'Your XI':nice(TEAM.roster()[0].name.split(' ')[0])+' XI',hero=()=>TEAM.roster()[0];
  let next=null; // the innings about to begin
  const sideNow=()=>G.mt?G.mt.inn==1?G.mt.first:G.mt.first=='bat'?'bowl':'bat':'bat';
  // ---------- scorecard
  const fresh=(who,opp)=>({who,opp,bat:{},bowl:{},runs:0,wk:0,balls:0,ex:0,ov:[]});
  const bowlerName=()=>G.side=='bowl'||G.mp&&!G.co?nice(bowler().name):BOWL[G.bw].n;
  function row(c,i){const p=G.ro[i];return c.bat[i]||(c.bat[i]={n:p?nice(p.name)+(G.side!='bowl'&&!G.team&&!G.mt?.co&&!G.mp&&i?' '+(i+1):''):'',r:0,b:0,f:0,s:0,how:''})}
  function note(r,txt,ran){const c=G.card;if(!c)return;const w=r=='W',a=row(c,G.on[0]);if(G.on[1]<G.ro.length)row(c,G.on[1]);const got=w?ran:r;a.b++;a.r+=got;if(!RN.used&&r===4)a.f++;if(r===6)a.s++;c.balls++;c.runs+=got;c.ov.push(w?'W':r);if(c.ov.length>9)c.ov.shift();
    const b=c.bowl[bowlerName()]||(c.bowl[bowlerName()]={b:0,r:0,w:0});b.b++;b.r+=got;if(w){c.wk++;const o=row(c,G.on[G.pout?1:0]),k=bowlerName().split(' ').pop();o.how=txt=='RUN OUT'?'run out':txt=='BOWLED'?'b '+k:txt=='LBW'?'lbw b '+k:txt=='IN THE HOUSE'?'hit it into a house':txt=='BROKEN GLASS'?'broke the glass':'c, b '+k;if(txt!='RUN OUT')b.w++}}
  const ovs=b=>floor(b/6)+'.'+b%6,rate=(r,b,d=2)=>b?(r/b*6).toFixed(d):'0.00';
  function table(c){const d=mk('div','card'),h=mk('div','ch1');h.append(mk('b','',c.who),mk('strong','',c.runs+'/'+c.wk),mk('span','',ovs(c.balls)+' ov, rate '+rate(c.runs,c.balls)));d.append(h);
    const t=(heads,rows)=>{const e=mk('table'),tr=mk('tr');heads.forEach(x=>tr.append(mk('th','',x)));e.append(tr);for(const r of rows){const q=mk('tr',r.on?'on':'');r.c.forEach((x,i)=>{const z=mk('td','',x);if(!i&&r.sub)z.append(mk('small','',r.sub));q.append(z)});e.append(q)}return e};
    const live=c==G.card&&G.st!='end',B=Object.entries(c.bat).map(([i,p])=>{const at=live&&(+i==G.on[0]||+i==G.on[1])&&!p.how;return{on:at,sub:p.how||(at?'batting'+(+i==G.on[0]?', on strike':''):'not out'),c:[p.n,p.r,p.b,p.f,p.s]}});
    d.append(B.length?t(['Batting','R','B','4s','6s'],B):mk('p','','Nobody has batted yet.'));if(c.ex)d.append(mk('p','ex','Wides: '+c.ex));
    const L=Object.entries(c.bowl).map(([n,b])=>({c:[n,ovs(b.b),b.r,b.w,rate(b.r,b.b,1)]}));if(L.length)d.append(t(['Bowling','O','R','W','Econ'],L));return d}
  function sheet(into,which){into.textContent='';const cards=[G.mt&&G.mt.c1,G.card].filter(Boolean);if(!cards.length)return;let i=which??cards.length-1;
    if(cards.length>1){const n=mk('div','two');cards.forEach((c,k)=>{const b=mk('button','',c.who+' '+c.runs+'/'+c.wk);b.setAttribute('aria-pressed',k==i);b.onclick=()=>sheet(into,k);n.append(b)});into.append(n)}
    if(G.mode=='chase'&&G.st!='end'&&i==cards.length-1){const need=G.target-G.runs,left=G.max-G.balls;if(need>0)into.append(mk('p','eq',(G.side=='bowl'?'They need ':'You need ')+need+' from '+left+(left==1?' ball':' balls')))}
    into.append(table(cards[i]));if(i==cards.length-1&&G.st!='end'){const o=mk('div','ovl');o.append(mk('span','','Last balls'));cards[i].ov.slice(-6).forEach(x=>o.append(mk('i',x=='W'?'w':x==6?'s':x==4?'f':'',x)));into.append(o)}}
  // ---------- the board that comes up after every over
  let bT=0,bGo=null;
  function board(kind){if(!G.card)return;const sb=el('sb');kind=='break'?el('sbb').before(el('sbx')):el('sbb').after(el('sbx'));el('sbt').textContent=kind=='break'?'Innings break':'End of over '+G.balls/6;sheet(el('sbb'));el('sbx').textContent='';clearInterval(bT);let n=kind=='break'?0:7;const go=el('sbg');el('sbs').hidden=true;
    if(kind=='over'&&G.side=='bowl'&&many()&&(!G.co||MP.myOver())){const L=canBowl();if(L.length>1){el('sbx').append(mk('h3','','Who bowls next?'));const g=mk('div','ch');L.forEach(i=>{const b=mk('button','',nice(squad()[i].name));b.setAttribute('aria-pressed',i==G.mt.bwl);b.onclick=()=>{G.mt.bwl=i;halt();dressBowler();for(const z of g.children)z.setAttribute('aria-pressed',z==b)};g.append(b)});el('sbx').append(g)}}
    if(kind=='break'){const nb=G.mt.first=='bat'?'bowl':'bat',tg=RAIN.target(G.runs),rn=G.mt.rn;el('sbx').append(mk('p','eq',(nb=='bat'?'You need ':'They need ')+tg+' from '+(rn?rn.n2:G.max)+' balls'));if(rn&&rn.hit)el('sbx').append(mk('p','','Target set by the Duckworth-Lewis-Stern method.'));el('sbs').hidden=nb!='bowl'||MP.on;bGo=()=>second();go.textContent=nb=='bat'?'Start batting':'Start bowling'}
    else{bGo=()=>{};go.textContent='Next over ('+n+')'}
    const halt=()=>{clearInterval(bT);if(kind!='break')go.textContent='Next over'};el('sbb').onpointerdown=halt;
    if(n)bT=setInterval(()=>{if(document.hidden)return;n--;if(n<=0)shut();else go.textContent='Next over ('+n+')'},1000);sb.hidden=false;G.hold=true;pd=null;el('sbb').scrollTop=0;go.focus({preventScroll:true})}
  function shut(){clearInterval(bT);if(el('sb').hidden)return;el('sb').hidden=true;G.hold=false;const f=bGo;bGo=null;f&&f()}
  // ---------- toss
  let call='';function toss(){if(MP.on){MP.toss();return}el('ts').hidden=false;el('tst').textContent='The toss';el('tsm').textContent=G.ov+(G.ov>1?' overs':' over')+' each. Call it in the air.';el('coin').className='';choices([['Heads',()=>flip('Heads')],['Tails',()=>flip('Tails')]])}
  function choices(a){const g=el('tsc');g.textContent='';a.forEach(([n,f])=>{const b=mk('button','',n);b.onclick=f;g.append(b)})}
  function flip(c){call=c;const up=random()<.5?'Heads':'Tails',won=up==c;spin(up,()=>{if(won){el('tst').textContent='You won the toss';el('tsm').textContent=up+' it is. What will you do?';choices([['Bat first',()=>begin('bat',true)],['Bowl first',()=>begin('bowl',true)]])}else{const them=random()<.5?'bat':'bowl',me=them=='bat'?'bowl':'bat';el('tst').textContent=T2+' won the toss';el('tsm').textContent=up+' it is. They will '+them+' first, so you '+me+'.';choices([[me=='bat'?'Start batting':'Start bowling',()=>begin(me,false)]])}})}
  function spin(up,then){audio();choices([]);el('tsm').textContent='';el('coin').className=up=='Heads'?'h':'t';tone(1900,.18,.5,2300,'triangle');setTimeout(()=>{hitS(3000,.25,.12);then()},calm?300:1750)}
  function begin(first,won){el('ts').hidden=true;G.mt=null;next={first,won,inn:1,c1:null,bwl:10,vs:MP.on&&!MP.co?MP.name+"'s XI":'',co:MP.on&&MP.co?1:0,us:MP.on&&MP.co?MP.pair():'',rn:RAIN.make()};MATCH.toss1={won,first};G.ov=G.ov;start('set')}
  function second(){const m=G.mt;next={...m,inn:2,c1:G.card,bwl:10};MATCH.toss1=null;start('chase')}
  // ---------- called while an innings is being set up
  function enter(from){G.mt=from?from.mt||null:next;next=null;G.side=from?from.side||'bat':sideNow();G.mp=!!(G.mt&&MP.on);G.co=!!(G.mp&&G.mt.co);document.body.dataset.side=G.side;sides(G.side=='bowl');star.bare=false}
  function setup(from){if(G.side=='bowl'){G.ro=theirs();if(!from)G.wmax=min(10,WK())}else if(G.co){G.ro=MP.joint;G.team=true;G.wmax=min(10,WK());CO.start()}else if(G.mp)G.wmax=min(TEAM.on?10:11,WK());if(G.mp)MP.fresh();if(G.mp)G.rev=G.frev=0;
    if(G.mt){if(G.mt.inn==2&&!from)G.target=G.mt.c1.runs+1;if(G.side=='bowl'&&G.mt.bwl==null)G.mt.bwl=10;dressBowler()}if(!from){G.fld='normal';G.fp=G.side=='bowl'?FS.saved():null}
    if(!from||!G.card)G.card=G.mode=='nets'?null:fresh(G.side=='bowl'?theirName():mine());if(from&&G.card&&!G.card.balls&&G.balls){G.card.balls=G.balls;G.card.runs=G.runs;G.card.wk=G.wk}aim={x:-.08,z:5.6};kind='none';spd=1;hist=[];phase=''}
  const title=()=>G.mt?G.side=='bat'?(G.mt.inn==1?['Set a target',G.ov+' overs, '+G.wmax+' wickets, as many as you can']:['Chase '+G.target,G.max+' balls, '+G.wmax+' wickets']):(G.mt.inn==1?['You are bowling','keep '+theirName()+' down']:['Defend '+(G.target-1),theirName()+' need '+G.target+' from '+G.max]):null;
  // ---------- the bowler is your own player
  const squad=()=>G.mt&&G.mt.co?MP.joint:TEAM.list,many=()=>G.mt&&G.mt.co||TEAM.on;
  const bowler=()=>MP.on&&!G.co&&G.side=='bat'?MP.team[MP.bwl]||MP.team[0]:many()?squad()[G.mt?.bwl??10]:hero();
  function canBowl(){const cap=Math.ceil(G.max/30),c=G.card,o=[];for(let i=10;i>=0;i--){const n=nice(squad()[i].name),b=c&&c.bowl[n];if(b&&b.b>=cap*6)continue;if(i==G.mt.last)continue;o.push(i)}return o.length?o:[10]}
  function rota(){if(!many()||!G.mt)return;G.mt.last=G.mt.bwl;const L=canBowl();G.mt.bwl=L[0]}
  function dressBowler(){if(G.side!='bowl'&&(!G.mp||G.co))return;const p=bowler();if(!p.cv&&!p.star)TEAM.dress(p);MEN[0].o.pl=p}
  // ---------- choosing and bowling the ball
  let aim={x:-.08,z:5.6},kind='none',spd=1,phase='',mt_=0,A=null,hist=[],path=null,wideT=0;
  const PACE={none:[106,129,143],ins:[103,126,139],out:[103,126,139],off:[70,82,94],leg:[68,80,92]};
  const shape=(k,pz,v)=>{const turn=min(3.4,.40/max(.12,(pz-.4)/(v*.88)));return k=='ins'?[6.6,0]:k=='out'?[-6.6,0]:k=='off'?[0,turn]:k=='leg'?[0,-turn]:[0,0]};
  function ready(){phase=G.co&&G.side=='bowl'&&!MP.myOver()?'watch':'aim';G.aim=true;A=null;path=null;D.t=-RUNUP-.35;S.ball.on=0;ui()}
  function ui(){const b=el('bwl');if(G.side!='bowl'){b.hidden=true;document.body.dataset.aim=0;return}b.hidden=!(phase=='aim'||phase=='meter'||phase=='watch');el('bk1').hidden=el('bs1').hidden=phase=='watch';document.body.dataset.aim=phase=='aim'||phase=='meter'?1:0;el('bgo').hidden=phase!='aim';el('bmt').hidden=phase!='meter';el('bto').hidden=phase!='aim'&&phase!='watch';el('bhp').hidden=phase!='aim'||G.balls>2;
    document.querySelectorAll('#bk1 button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.k==kind));document.querySelectorAll('#bs1 button').forEach(q=>{q.setAttribute('aria-pressed',+q.dataset.k==spd);q.textContent=['Slower ','Normal ','Quicker '][q.dataset.k]+PACE[kind][q.dataset.k]});document.querySelectorAll('#bf1 button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.k==(G.fld||'normal')));const ph=FS.phase();document.querySelector('#bf1 [data-k=custom]').hidden=S.v==5;el('bfr').textContent=S.v==5?'Six a side, and no circle in the gully':ph.lim>4&&!ph.tag?'Up to 5 fielders outside the circle':ph.name+': up to '+ph.lim+' fielders outside the circle';document.querySelector('#bf1 [data-k=custom]').textContent=G.fld=='custom'?'My field: change':'Set my own';if(phase!='aim'&&phase!='watch')FS.close()}
  function drag(dx,dy){if(phase!='aim')return;const m=2*31*Math.tan(S.cam.f*DG/2)/cv.clientHeight;aim.x=clamp(aim.x+dx*m,-1.0,1.0);aim.z=clamp(aim.z+dy*m*4.2,.9,10.4);path=null}
  function go(){if(phase!='aim'||G.pause||G.hold)return;if(G.co&&!MP.peerReady()){el('wt').textContent='Waiting for '+MP.name+' to finish watching the last ball';return}if(G.co)el('wt').textContent='';phase='meter';mt_=0;ui()}
  const SWEEP=()=>G.mp?.76:LV(1.0,.76,.56,.40);
  function release(){if(phase!='meter')return;const s=SWEEP(),u=(mt_/s)%2,p=u<1?u:2-u,e=abs(p-.5)*2,q=e<.13?3:e<.42?2:1;phase='go';ui();
    msg(q==3?'Perfect':q==2?'Good':'Loose',q==1?'it slipped out':'','',700);const j=()=>random()+random()-1,sx=[0,.34,.13,.03][q],sz=[0,1.9,.75,.14][q],v0=PACE[kind][spd];
    const b={i:MP.on?MP.id():0,px:aim.x+j()*sx,pz:clamp(aim.z+j()*sz+(q==1?(p>.5?-.6:.8):0),.7,11),kmh:Math.round(v0*(q==3?1.02:q==1?.94:1)+j()*2),k:kind,q,seed:floor(random()*1e9),bwl:G.mt?.bwl??10,fld:G.fld||'normal'};if(b.fld=='custom')b.fp=FS.now();
    if(MP.on)MP.send('ball',b);deliver(b)}
  // both sides of a multiplayer match run this with the same numbers and get the same ball
  function deliver(b){const phase0=phase;G.seedB=b.seed;RND=seeded(b.seed,1);const v=b.kmh/3.6,[ax,sm]=shape(b.k,b.pz,v).map(q=>q*G.H);G.fld=b.fld;FS.ball=b.fp||null;if(b.fp&&(G.side=='bat'||!G.fp))G.fp=b.fp;B=null;W=null;rec=[];trail=[];broke=0;star.x=star.z=star.yw=0;star.y=0;RN={on:false,s:0,dir:1,done:0,more:0,used:false,sp:0};DV=0;cur=pose=PS.stance;D=sim(v,b.px,b.pz,ax,sm+rr2(-.1,.1));if(G.co&&G.side=='bat'){RUNUP=1.7;CO.reset()}else if(G.side=='bat'&&MP.on){RUNUP=1.15;MP.bwl=b.bwl;dressBowler()}
    const n=b.pz<2?'york':b.pz<4.7?'full':b.pz<7.5?'good':'short';Object.assign(D,{kmh:Math.round(b.kmh),pz:b.pz,name:LEN[n],mov:MOV[b.k],spin:b.k=='off'||b.k=='leg',t:-RUNUP-.02,q:b.q,k:b.k});home();const z=D.pts[max(0,D.b)];S.mark=[z[0],z[2],0,G.side=='bowl'?0:1];G.aim=false;G.st='run';G.t=0;phase='go';S.ball.on=1;
    if(G.co&&G.side=='bowl'){G.mt.bwl=b.bwl;dressBowler();G.aim=false}if(G.side=='bowl'&&(!MP.on||G.co&&phase0!='watch')){const keep=RND;RND=random;think(b);RND=keep} // the other phone does not think, so this must not use up shared numbers
    hist.push(b);if(hist.length>6)hist.shift();if(MP.on)MP.live(b);CLIP.ball();el('spd').textContent=D.kmh+' km/h';el('len').textContent=D.name;ui()}
  // ---------- how the other side bats
  
  const gauss=()=>{let s=0;for(let i=0;i<6;i++)s+=random();return(s-3)/.707};
  function hunger(){const left=max(1,G.max-G.balls),wl=(G.wmax-G.wk)/G.wmax,base={2:.80,5:.62,10:.46,20:.38,50:.20}[G.ov]??.5;let a=base+(left<G.max*.18?.25:0);if(G.mode=='chase'){const r=(G.target-G.runs)/left;a=clamp((r-.45)/1.55)*.95+.05}return clamp(a*(.55+.55*wl),.05,1)}
  function think(b){const y=at(D,tz(D,.5)),lx=y[0]*G.H,h=y[1],ag=hunger(),same=hist.filter(q=>q.k==b.k&&abs(q.kmh-b.kmh)<7&&hypot(q.px-b.px,(q.pz-b.pz)*.4)<.35).length;let s=LV(.086,.060,.042,.027);
    s*=b.q==3?1.20:b.q==1?.86:1;s*=b.pz<2?1.30:b.pz<4.7?.80:b.pz<7.5?1.12:1.04;s*=D.spin?(b.pz<7?1.14:.95):1;if(b.k=='ins'||b.k=='out')s*=1.12;s*=b.kmh>136?1.10:1;const l=hist[hist.length-1];if(l)s*=l.k!=b.k||abs(l.kmh-b.kmh)>12?1.13:1;s*=same>=3?.72:same==2?.86:1;s*=1+.22*max(0,ag-.5);s*=G.bb>14?.88:G.bb<3?1.12:1;
    A={T:9};const wide=lx<-.60||lx>.48;if(wide&&random()<.9-.45*ag||lx<-.42&&random()<.35*(1-ag))return; // let it go
    const e=clamp(gauss()*s,-.17,.17);if(random()<(1-ag)*(b.pz<7.5&&b.pz>4.5||b.pz<2?.55:.22)){const k='block';A={T:tz(D,ZC[k])-LEAD+e*.75,th:0,tap:1};return}
    // look for a gap among the shots this line and length allow
    let O=h>.95?[-78,-62,-48,86,96]:lx<-.20?[18,42,62,84,96,-8]:lx>.10?[-20,-38,-55,-74,8]:[0,14,-14,30,-34,-52,48];O=O.map(a=>{const d=[-sin(a*DG),cos(a*DG)];let g=9;for(const q of MEN){if(q.i<2||!FI(q.i))continue;const r=hypot(q.x,q.z),c=(q.x*G.H*d[0]+q.z*d[1])/(r||1);if(c>0)g=min(g,Math.acos(min(1,c)))}return{a,g:g+random()*.35}}).sort((p,q)=>q.g-p.g);
    if(S.v==5)O=O.filter(q=>abs(q.a)<80).length?O.filter(q=>abs(q.a)<80):O;const gl=S.v==5&&random()<.5?1:0,th=gl?rr2(-9,9):O[0].a+rr2(-6,6),loft=(S.v!=5||gl)&&random()<ag*(b.pz>1.9&&b.pz<5.2?.62:b.pz>=7.5?.42:.22),y5=h,k=abs(th)<30?'drive':th>0?(y5>.80||th>82?'cut':'drive'):y5>.78?'pull':'flick';A={T:max(-.04,tz(D,ZC[k])-LEAD+e),th,loft,tap:0}}
  let runM=null;function bat(){if(G.st=='run'&&A&&!W&&D.t>=A.T){G.loft=!!A.loft;A.T=9;swing(A.tap?0:A.th*G.H,A.tap)}
    if(G.st!='field'||!B||B.dead||!W)return;if(!B.ai){B.ai=1;runM=rr2(-.18,.42)*LV(.5,1,1.25,1.45)}if(B.t<.22)return;
    if(RN.on){const e=RN.dir>0?1:0;if(!RN.dive&&B.fly&&B.fly.e==e&&short(e)>-.4&&left()*RL<4.9&&random()<.25)diveCall();return}
    if(RN.done>=3||B.held||!B.live)return;const c=B.cp,d=min(hypot(c[0],c[2]+1.2),hypot(c[0],c[2]-18.9)),have=max(0,B.tc-B.t)+(S.v==5?1.5+d/15:.80+d/24)+d*.004,catchy=!c[3]&&c[1]>.3;if(catchy&&RN.done==0&&B.t<.8)return;if(have>17.05/(7*DF().run)+.42+max(.05,runM+.2))runCall()}
  function wide(){const c=G.card;G.runs++;if(c){c.ex++;c.runs++;c.ov.push('Wd');const n=bowlerName(),b=c.bowl[n]||(c.bowl[n]={b:0,r:0,w:0});b.r++}G.log.push('Wd');G.st='hold';G.t=0;msg('WIDE','one run, and bowl it again','',1500);CM.say('wide',true);hud();S.mark=[0,0,0,0];MEN[U1].t=0;MEN[U1].sig=SIG.six0||null;G.q=[wait(1.3)];G.fin=()=>{G.last=null;if(G.mode=='chase'&&G.runs>=G.target)finish();else newBall()}}
  const isWide=x=>!W&&G.card&&G.mt&&(x*G.H<-.92||x*G.H>.50);
  function tick(dt){if(G.mp&&G.aim)MP.readyUp();if(G.side=='bowl'){if(phase=='aim'||phase=='meter'){S.mark=[aim.x,aim.z,1.9,1];MATCH.dots.push([aim.x,.03,aim.z,.16,2.4,.8,.25,0]);if(phase=='meter'){mt_+=dt;const s=SWEEP(),u=(mt_/s)%2;el('bnd').style.left=(u<1?u:2-u)*100+'%'}else if(G.diff<8||G.mp){if(!path){const v=PACE[kind][spd]/3.6,[a,m]=shape(kind,aim.z,v).map(q=>q*G.H),d=sim(v,aim.x,aim.z,a,m);path=d.pts.slice(max(0,d.b),tz(d,-1.2)*240|0)}for(let i=0;i<path.length;i+=9)MATCH.dots.push([...path[i],.055,1.7,.62,.20,0])}}else S.mark[3]=0;if(!MP.on)bat()}else if(G.co)CO.tick(dt)}
  const dots=[];
  // from the far end, on a long lens, as television shows it
  function cam(){return G.side=='bowl'&&(G.st=='run'||!(W&&W.hit)||B&&B.t<.10&&G.st=='field')}
  const view=()=>{const p=port();if(S.v==5)return{e:[-.4,p?3.05:2.7,p?40.5:37],c:[.05,p?.62:.8,p?6.5:5],f:p?20:15};return{e:[-.30,p?5.0:4.6,38.5],c:[.02,p?.55:.75,p?6.0:4],f:p?19.5:13.5}};
  // ---------- finish an innings without playing it
  function simulate(){if(G.mp)return;const c=G.card,W0=G.wmax,par={2:19,5:43,10:82,20:156,50:285}[G.ov]*(DF0().tgt),pw={2:.115,5:.085,10:.062,20:.046,50:.028}[G.ov];
    while(G.balls<G.max&&G.wk<W0&&!(G.mode=='chase'&&G.runs>=G.target)){if(RAIN.quick())break;let m=par/(G.ov*6)/1.12;if(G.mode=='chase')m=clamp((G.target-G.runs)/(G.max-G.balls)*.98,m*.7,m*1.55);const z=min(.9,.58*m/1.23),u=random();let r=0,w=0;if(u<pw*(m>par/(G.ov*6)*1.3?1.5:1))w=1;else if(random()<z){const q=random();r=q<.56?1:q<.67?2:q<.90?4:6}
      G.pout=0;RN.used=r<4;W=null;G.pr[G.on[0]]=(G.pr[G.on[0]]||0)+r;G.pb[G.on[0]]=(G.pb[G.on[0]]||0)+1;note(w?'W':r,['BOWLED','CAUGHT','CAUGHT','LBW'][floor(random()*4)],0);G.balls++;G.runs+=r;if(w){G.wk++;G.on[0]=G.nx++;if(G.on[0]>=G.ro.length)G.on.reverse()}if(r%2)swap();if(G.balls%6==0){swap();if(G.side=='bowl')rota()}}
    RN.used=false;if(G.on[0]<G.ro.length)crease();finish()}
  // ---------- the end of an innings, and of the match
  function done(){const m=G.mt;CLIP.close();if(G.side=='bat'&&G.runs>best){best=G.runs;try{localStorage.setItem('nn_best',best)}catch{}}G.q=[];el('bwl').hidden=true;
    const rn=m.rn||{hit:0,end:''};if(m.inn==1&&!rn.end){if(RAIN.gap(done))return;if(!G.mp)store('nn_inn',{mode:'chase',mt:{...m,inn:2,c1:G.card,bwl:10},side:m.first=='bat'?'bowl':'bat',ov:G.ov,diff:G.diff,team:TEAM.on,max:m.rn?m.rn.n2:G.ov*6,wmax:m.first=='bat'?min(10,WK()):TEAM.on?min(10,WK()):WK(),target:RAIN.target(G.runs),runs:0,wk:0,balls:0,rev:FMT[G.ov].r,frev:FMT[G.ov].r,on:[0,1],nx:2});G.st='hold';G.t=0;{const iv=FUN.interval(),go=()=>{G.st='hold';G.t=0;G.q=[wait(999)];board('break')};if(iv){G.q=[iv];G.fin=go}else go()}CM.say('gap',true);return}
    if(!G.mp)store('nn_inn',null);const none=rn.end=='none',c1r=m.c1?m.c1.runs:null,a=m.first=='bat'?(m.c1?c1r:G.runs):m.c1?G.runs:null,b=m.first=='bat'?(m.c1?G.runs:null):m.c1?c1r:G.runs,got=G.runs>=G.target,tie=!none&&G.runs==G.target-1,win=!none&&!tie&&got==(m.first=='bowl'),left=G.wmax-G.wk,w=(n,s)=>n+' '+s+(n==1?'':'s'),by=got&&rn.end!='par'?w(max(1,left),'wicket'):w(abs(G.runs-(G.target-1)),'run'),dls=rn.hit?' (DLS method)':'',sc=(n,x)=>x==null?n+' did not bat':n+' '+x;
    G.st='end';G.t=0;document.body.className='menu end';document.body.dataset.side='bat';clearTimeout(msgT);el('msg').className='';el('msg').innerHTML='';el('ttl').textContent=none?'No result':tie?'It is a tie':win?'You won':'You lost';el('sub').textContent=(none?'The weather won.':tie?(rn.hit?'Level on the par score'+dls+'.':'Both sides made '+a+'.'):(win?'By ':theirName()+' won by ')+by+dls+'.')+' '+sc(mine(),a)+', '+sc(theirName(),b)+'.';
    el('go').textContent=G.mp?'Play '+MP.name+' again':'Play again';el('go').dataset.n=0;el('rs').hidden=true;el('mkbest').hidden=!CLIP.HL.best;el('mkworst').hidden=!CLIP.HL.worst;el('snd2').textContent='Challenge a friend';el('scb').hidden=false;
    const h=hero();sides(false);star.pl=h;star.bare=false;G.name=h.name;G.sex=h.sex;G.num=h.num;G.sideW=win;if(win)roar(1);if(!none)CM.say(tie?'mtie':win?'mwin':'mlose',true);pose=cur=win?PS.cheer:none?PS.hero:PS.sad}
  function init(){el('bgo').onclick=go;el('bmt').onpointerdown=e=>{e.preventDefault();release()};el('bmt').onclick=e=>{if(!e.detail)release()};document.querySelectorAll('#bk1 button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;path=null;ui()});document.querySelectorAll('#bs1 button').forEach(b=>b.onclick=()=>{spd=+b.dataset.k;path=null;ui()});document.querySelectorAll('#bf1 button').forEach(b=>b.onclick=()=>b.dataset.k=='custom'?FS.open():FS.pick(b.dataset.k));FS.init();
    el('sbg').onclick=shut;el('sbs').onclick=()=>{bGo=null;clearInterval(bT);el('sb').hidden=true;G.hold=false;second();simulate()};el('tsx').onclick=()=>{el('ts').hidden=true;if(MP.on)MP.leave()};el('scb').onclick=()=>{el('sc2').hidden=false;sheet(el('scx'))};el('scc').onclick=()=>el('sc2').hidden=true;el('psim').onclick=()=>{hold0(false);simulate()};
    addEventListener('keydown',e=>{if(e.key!='Escape')return;for(const i of['sc2','ts'])if(!el(i).hidden){e.preventDefault();(i=='ts'?el('tsx'):el('scc')).click();return}})}
  const hold0=()=>{G.hold=false;el('pz').hidden=true;CM.pause(false);AC?.resume()};
  function key(e){if(FS.busy)return;const s=e.shiftKey?.35:.12;if(e.key==' '||e.key=='Enter'){e.preventDefault();phase=='meter'?release():go()}else if(phase=='aim'&&/^Arrow/.test(e.key)){e.preventDefault();aim.x=clamp(aim.x+(e.key=='ArrowRight')*s-(e.key=='ArrowLeft')*s,-1,1);aim.z=clamp(aim.z+(e.key=='ArrowDown')*s*3-(e.key=='ArrowUp')*s*3,.9,10.4);path=null}}
  const carry=()=>{G.co=false;el('wt').textContent='';S.twin0=G.side=='bowl';RUNUP=G.side=='bowl'?1.15:2.55;if(G.side=='bowl'){G.ro=G.ro}};
  return{init,carry,shape,squad,bat,toss,flip,spin,choices,begin,enter,setup,title,ready,deliver,tick,cam,view,drag,go,release,key,note,board,shut,sheet,wide,isWide,simulate,done,rota,bowler,dressBowler,bowlerName,theirName,theirs,mine,hero,dots,ui,toss1:null,get phase(){return phase},set phase(v){phase=v},get aim(){return aim},set aim(v){aim=v;path=null},pickBall:(k,s)=>{kind=k;spd=s}}})();
const DF0=()=>({tgt:LV(.80,1,1.14,1.38)});
