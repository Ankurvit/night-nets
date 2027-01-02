'use strict';
// ---------- the Test match on the screen: five days joined to the ordinary game. The laws are in days.js
const TT=(()=>{const el=i=>document.getElementById(i),DAYN={20:20,40:50,60:50,90:50},RATE={20:4.6,40:4.0,60:3.7,90:3.5};let sel=0;
  const T=()=>G.mt&&G.mt.ts||null,on=()=>!!T()&&G.mode!='nets',can=()=>!MP.on&&!CUP.live&&!G.chal&&S.v!=5,want=()=>sel&&can()?sel:0;
  const us=s=>s=='bat',nm=s=>us(s)?MATCH.mine():MATCH.theirName(),w=(n,s)=>n+' '+s+(n==1?'':'s'),L=()=>DAYS.lead(T()),ORD=['','first','second','third','fourth'];
  // ---------- beginning
  const prep=()=>{if(want()&&!TEAM.on){TEAM.on=true;TEAM.sync()}};
  function begin(n){const o=want();if(!o)return;n.ts={...DAYS.make(o,n.first),cards:[],ev:[],ov0:G.ov,sky:'sunny',wx:weather(n.rn)};n.ts.sky=n.ts.wx[0].k;n.rn=null;G.ov=DAYN[o]}
  // every day has its own weather. Rain that was asked for comes on most days, and never on all five; a grey sky follows the chance of rain that was set
  function weather(m){const k=m?m.k:'sunny',p=m?m.p:0,o=[];for(let i=0;i<5;i++){const wet=m&&m.pick?random()*100<RAIN.eff():k=='rain'?random()<.62:k=='cloudy'?random()*100<p:false,d={k:wet?'rain':m&&m.pick?['sunny','cloudy','sunny','windy'][floor(random()*4)]:k=='rain'?'cloudy':k};if(d.k=='windy'){const a=random()*6.28;d.w=[cos(a)*1.4,sin(a)*1.4]}if(wet){d.at=mix(.08,.85,random());d.L=random()<.12?99:mix(.10,.42,random())}o.push(d)}if(o.every(d=>d.L))delete o[floor(random()*5)].L;return o}
  const today=()=>{const t=T();return t&&t.wx?t.wx[Math.min(4,t.day-1)]:null};
  // the rain of this day, if it is due: how many overs it takes
  function shower(){const t=T(),d=today();if(!d||!d.L||d.off||t.res||t.d<d.at*t.ov*6||t.d>=t.ov*6||t.d%6)return 0;d.off=1;return Math.min(Math.ceil(t.ov-t.d/6),d.L>90?999:Math.max(1,Math.round(d.L*t.ov)))}
  const room=()=>DAYS.ballsLeft(T())+DAYS.cur(T()).balls;
  // called while an innings is being set up
  function setup(from){white(on());if(!on())return;const t=T();G.wmax=10;G.rev=from?G.rev:2;if(!from){G.max=room();G.target=t.inn==4?DAYS.target(t):0;G.sched=null}}
  // white clothes, and the caps keep the colours of the two teams
  let wh=false;const W1=[.74,.73,.68],W2=[.70,.69,.64];function white(v){if(v==wh)return;wh=v;KITS(v?[W1,W2]:null)}
  // ---------- each ball
  function ball(n,wk,legal){const t=T();if(!t)return;t.ev.push(...DAYS.ball(t,n,wk,legal));G.max=room()}
  const closed=()=>{const t=T();return!!t&&(!!t.res||!!DAYS.cur(t).end)};
  const big=()=>{const e=T().ev;return e.find(x=>x=='stumps')||e.find(x=>x=='lunch'||x=='tea')||''};
  const NAMES={lunch:'Lunch',tea:'Tea',stumps:'Stumps',dark:'Bad light'};
  const day=t=>t.ev.includes('stumps')&&!t.res?t.day-1:t.day; // at stumps the count is on the next day already
  const standing=()=>{const t=T(),c=DAYS.cur(t),l=L();return t.inn==4?(us(c.side)?'You need ':'They need ')+w(Math.max(0,DAYS.target(t)-c.runs),'more run'):t.inn==1?nm(c.side)+' '+c.runs+' for '+c.wk:us(c.side)==(l>0)?l?'You lead by '+w(Math.abs(l),'run'):'The scores are level':'You trail by '+w(Math.abs(l),'run')};
  function battle(){const b=T().last;if(!b)return'';return'This session: '+w(b.r,'run')+', '+w(b.w,'wicket')+'. '+(b.b==1?'You won it.':b.b==2?nm('bowl')+' won it.':'Nobody won it.')}
  const sessions=()=>{const s=T().won;return'Sessions: you '+s[1]+', they '+s[2]+(s[0]?', level '+s[0]:'')};
  const aiDeclares=()=>{const t=T();return!us(DAYS.cur(t).side)&&DAYS.wantsDeclare(t,RATE[t.ov]*1.1)&&DAYS.declare(t)};
  const tell=e=>!!CM.five&&CM.five(e);
  // an over is done. Gives back true when something else than the usual board has come up
  function over(){const t=T();let b=big();t.sky=today()?today().k:t.sky;if(!b){const n=shower();if(n){t.ev.push(...DAYS.lose(t,n));if(!t.res)G.max=room();const e=big();RAIN.halt({L:n,day:e=='stumps'||t.res?1:0},()=>{if(t.res){MATCH.done();return}newBall();if(!over2(e)&&G.side=='bowl')MATCH.board('over')});return true}}return over2(b)}
  function over2(b){const t=T();if(!b&&!t.res&&DAYS.dark(t,t.sky,random())){t.ev.push(...DAYS.badLight(t));b='dark';if(t.res){MATCH.done();return true}G.max=room()}
    if(aiDeclares()){MATCH.done();return true}
    const mine=G.side=='bat';if(!mine){}else if(DAYS.renew(t))setTimeout(()=>{if(G.st=='run'){msg('New ball','it swings again','',1700);tell('newball')}},60);
    if(b){const d=day(t);t.ev=[];save();MATCH.board('ts',{title:NAMES[b]+', day '+d,lines:[standing(),battle(),sessions()].concat(b=='dark'?['The umpires have taken the players off.']:[]),go:b=='lunch'||b=='tea'?'Play on':'Start day '+t.day,acts:acts(),then:/^(stumps|dark)$/.test(b)&&t.day>=4?()=>{if(t.seen!=t.day){t.seen=t.day;tell('worn')}}:null});tell({stumps:'stumps',dark:'dark'}[b]||'pause')||CM.say('over');return true}
    t.ev=[];if(mine){msg('End of over '+G.balls/6,G.runs+'/'+G.wk+', day '+t.day,'',1700);CM.say('over');return true}return false}
  // what a captain may decide now
  function acts(){const t=T(),a=[];if(!t||t.res)return a;if(G.side=='bat'&&DAYS.canDeclare(t))a.push(['Declare at '+G.runs+' for '+G.wk,()=>declare(),1]);if(G.side=='bowl'&&DAYS.due(t))a.push(['Take the new ball',()=>{DAYS.renew(t);save();msg('New ball','it swings again','',1700);tell('newball')}]);return a}
  function declare(){const t=T();if(!DAYS.canDeclare(t))return;DAYS.declare(t);MATCH.noBoard();G.hold=false;MATCH.done()}
  // ---------- between two innings
  function done(){const t=T(),c=DAYS.cur(t);AU.off();CLIP.close();G.q=[];el('bwl').hidden=true;if(!c.end&&!t.res){c.end='all out'}if(t.res){end();return}
    const b=big(),d=day(t),ours=us(c.side),may=DAYS.mayFollow(t),ask=may&&!ours;t.ev=[];t.cards.push(G.card);G.st='hold';G.t=0;G.q=[wait(9999)];
    const how=nm(c.side)+(c.end=='declared'?' declared at ':' all out for ')+c.runs+(c.end=='declared'?' for '+c.wk:''),go=f=>{const m=G.mt,n=turn(m,f);G.card=null;MATCH.follow(n)};
    const f0=may&&ours&&DAYS.wantsFollow(t);/* kept now, as if the board had been closed in the usual way, so that leaving here loses nothing */keep(turn(JSON.parse(JSON.stringify(G.mt)),f0));
    const nx=DAYS.next(JSON.parse(JSON.stringify(t)),f0),l=-DAYS.lead(t),goal=t.inn==3?DAYS.lead(t)+1:0;
    MATCH.board('ts',{title:b?NAMES[b]+', day '+d:'End of the '+ORD[t.inn]+' innings',lines:[how+'.',t.inn==3?(us(nx.side)?'You need ':'They need ')+goal+' to win, in '+Math.ceil(DAYS.ballsLeft(t)/6)+' overs.':t.inn==1&&DAYS.cur(t).runs>=DAYS.FO[t.ov]?'To avoid the follow-on '+(us(nx.side)?'you':'they')+' need '+w(DAYS.cur(t).runs-DAYS.FO[t.ov]+1,'run')+'.':t.inn==2?(l==0?'The scores are level.':(l>0==!ours?'You lead by ':'You trail by ')+w(Math.abs(l),'run')+'.'):'',f0?'They ask you to follow on.':ask?'They are '+l+' behind. You can make them follow on.':'',sessions()].filter(Boolean),go:ask?'Bat again':us(nx.side)?'Start batting':'Start bowling',then:()=>go(f0),acts:ask?[['Make them follow on',()=>{tell('follow');go(true)},1]]:[]});roar(.8);tell(f0?'follow':c.end=='declared'?'declare':b=='stumps'?'stumps':'pause')}
  function turn(m,f){const t=m.ts;DAYS.next(t,f);const s=DAYS.cur(t).side;return{...m,inn:t.inn==4?2:1,first:t.inn==4?DAYS.other(s):s,c1:t.cards[t.cards.length-1],bwl:10,last:null,ts:t}}
  function keep(m){const t=m.ts,s=DAYS.cur(t).side;store('nn_inn',{mode:t.inn==4?'chase':'set',mt:m,side:s,ov:G.ov,diff:G.diff,team:true,max:DAYS.ballsLeft(t),wmax:10,target:t.inn==4?DAYS.target(t):0,runs:0,wk:0,balls:0,rev:2,frev:2,on:[0,1],nx:2,ven:S.v})}
  // ---------- the end
  function end(){const t=T(),r=t.res,win=r.win=='bat',a=s=>t.cards.concat(G.card||[]).filter((c,i)=>t.I[i]&&t.I[i].side==s).map((c,i,A)=>c.runs+(c.wk<10?'/'+c.wk:'')).join(' and '),line=MATCH.mine()+' '+(a('bat')||'did not bat')+', '+MATCH.theirName()+' '+(a('bowl')||'did not bat');
    store('nn_inn',null);if(r.win)DAILY.match(win);const by=r.what=='innings'?'an innings and '+w(r.by,'run'):r.what=='wickets'?w(r.by,'wicket'):w(r.by||0,'run');
    G.ov=FMT[t.ov0]?t.ov0:2;G.st='end';G.t=0;document.body.className='menu end';document.body.dataset.side='bat';clearTimeout(msgT);el('msg').className='';el('msg').innerHTML='';
    el('ttl').textContent=r.draw?'The Test is drawn':r.tie?'The Test is tied':win?'You won the Test':'You lost the Test';el('sub').textContent=(r.draw?'Five days, and nobody won.':r.tie?'Only a few Tests have ever ended like this.':(win?'By ':MATCH.theirName()+' won by ')+by+', on day '+t.day+'.')+' '+line+'. '+sessions()+'.';
    DAILY.told();el('cpn').hidden=true;el('go').textContent='Play again';el('go').dataset.n=0;el('rs').hidden=true;el('mktop').hidden=CLIP.TOP.length<2;el('mkbest').hidden=!CLIP.HL.best;el('mkworst').hidden=!CLIP.HL.worst;el('snd2').textContent='Challenge a friend';el('scb').hidden=false;
    const h=MATCH.hero();sides(false);star.pl=h;star.bare=false;G.name=h.name;G.sex=h.sex;G.num=h.num;G.sideW=win;if(win)roar(1);if(r.win)CM.say(win?'mwin':'mlose',true);else if(r.draw)tell('draw');pose=cur=win?PS.cheer:r.win?PS.sad:PS.hero}
  // ---------- what the rest of the game asks
  const title=()=>{const t=T(),c=DAYS.cur(t);return['Day '+t.day+', '+ORD[t.inn]+' innings',t.inn==4?(us(c.side)?'get ':'stop them before ')+DAYS.target(t):t.inn==1?(us(c.side)?'bat as long as you can':'take ten wickets'):t.fo&&t.inn==3?(us(c.side)?'you follow on':'they follow on'):standing()]};
  function hud(){const t=T();if(!t)return;const o=Math.floor(t.d/6)+'.'+t.d%6;el('ov').textContent='Day '+t.day+', '+o+' of '+t.ov+' ov';el('need').textContent=t.inn==4?(G.runs>=G.target?'Target reached':(G.side=='bowl'?'They need ':'Need ')+(G.target-G.runs)):t.inn==1?w(G.balls?Math.floor(G.balls/6):0,'over')+' gone':standing()}
  // how hungry the batters are: patient in a long match, quicker when a declaration or a win is near, and they shut up shop when only a draw is left
  function hunger(a){const t=T();if(!t)return a;const c=DAYS.cur(t),left=Math.max(1,DAYS.ballsLeft(t)),b={20:.34,40:.24,60:.19,90:.15}[t.ov];let x=b*(.7+.3*(1-c.wk/10));
    if(t.inn==4){const need=(DAYS.target(t)-c.runs)/left;x=need>1.35||c.wk>=8&&need>.5?.05:Math.max(b*.8,Math.min(.9,need*.75))}else if(t.inn==3&&DAYS.lead(t)>DAYS.FO[t.ov])x+=.25;return x}
  const odds=()=>{const t=T();return t?{par:RATE[t.ov]/6*1.02,pw:{20:.062,40:.036,60:.025,90:.0175}[t.ov]*(1+.45*DAYS.wear(t))*(G.side=='bat'?1.12:.90)}:null};
  // new ball: it swings. Worn pitch: it turns. Old and dry: it reverses, late and for the fast bowlers only
  const swing=()=>{const t=T();if(!t)return 1;const s=DAYS.shine(t);return .55+.85*s.new+.55*s.rev},turnBy=()=>{const t=T();return t?.62+.95*DAYS.wear(t)+.10*DAYS.shine(t).old:1};
  const look=()=>{const t=T();return t&&G.st!='menu'?Math.min(5,t.day+.8*t.d/(t.ov*6)):0};
  // a tail-ender goes in to guard the last overs of the day. Gives back the place in the order
  function watchman(){const t=T();if(!t||G.side!='bowl'||!DAYS.wantsWatchman(t))return-1;for(let i=8;i>G.nx+1;i--)if(!G.card.bat[i]&&!G.on.includes(i))return i;return-1}
  // over on the phone's own: the rest of an innings, with the computer's captain and the clock at work
  const simStop=()=>{const t=T();if(!t)return false;if(G.balls%6==0&&G.balls){t.ev=[];if(G.side=='bat'||DAYS.due(t))DAYS.renew(t);t.sky=today()?today().k:t.sky;const n=shower();if(n){t.ev.push(...DAYS.lose(t,n));G.max=room()}if(!t.res&&!DAYS.cur(t).end&&DAYS.dark(t,t.sky,random())){t.ev.push(...DAYS.badLight(t));G.max=room()}aiDeclares()}return closed()};
  // ---------- the rules in short. They stand in the match settings, at the toss and behind the pause button
  const rules=(o=want())=>o?['Five days, '+o+' overs a day. Both sides bat twice.','You win by taking all ten wickets twice, or by passing their total with your last innings. If time runs out first, it is a draw.','Follow-on: lead by '+DAYS.FO[o]+' runs or more after both first innings and you can make them bat again at once.','Declare: after any over you may close your innings, to have time to bowl them out.','New ball: after '+Math.ceil(o*.8)+' overs. It swings again.','Rain and bad light only cost overs. The target never changes.','The match is saved after each ball.']:[];
  const list=(box,o)=>{const R=rules(o);if(!box)return;box.textContent='';box.hidden=!R.length;if(!R.length)return;const s=document.createElement('summary');s.textContent='Test match rules';const u=document.createElement('ul');R.forEach(x=>{const l=document.createElement('li');l.textContent=x;u.append(l)});box.append(s,u)};
  // ---------- the menu
  function ui(){const g=el('tmt');if(!g)return;const ok=can();g.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',want()==+b.dataset.k);b.disabled=!ok});const B=el('tmb'),w=!!want();B.disabled=!ok;B.setAttribute('aria-pressed',w);B.setAttribute('aria-expanded',w);el('tov5').hidden=!w;B.lastElementChild.textContent=w?'Five days, '+want()+' overs a day':'Five days, two innings each';if(w)document.querySelectorAll('#fmt button').forEach(b=>b.setAttribute('aria-pressed',false));list(el('tmr'));el('tmh').textContent=S.v==5?'Not in the gully':MP.on?'Not with a friend yet':want()?'Every ball is played, and the match is saved after each one':''}
  const pickTest=k=>{sel=sel==k?0:k;store('nn_tov',sel);if(sel)store('nn_tlo',sel);menuUI()},off=()=>{if(sel){sel=0;store('nn_tov',0)}};
  const rest=s=>{const t=s.mt&&s.mt.ts;return t?'Test match, day '+t.day+', '+ORD[t.inn]+' innings: '+s.runs+' for '+s.wk:''};
  function init(){const o=store('nn_tov');sel=[20,40,60,90].includes(o)?o:0;document.querySelectorAll('#tmt button').forEach(b=>b.onclick=()=>{if(sel!=+b.dataset.k)pickTest(+b.dataset.k)});
    // one button for the Test match. The overs a day only show once it is chosen; it starts with the ones used last time
    el('tmb').onclick=()=>{if(!sel)pickTest([20,40,60,90].includes(store('nn_tlo'))?store('nn_tlo'):20)};const p=el('pdec');if(p)p.onclick=()=>{el('pz').hidden=true;declare()}}
  const pause=()=>{const p=el('pdec');if(!p)return;const t=T();list(el('pz5'),t?t.ov:0);el('pz5').hidden=!t;p.hidden=!(t&&G.side=='bat'&&!t.res&&DAYS.canDeclare(t)&&G.st=='run');if(!p.hidden)p.textContent='Declare at '+G.runs+' for '+G.wk};
  return{rules,list,today,shower,on,want,prep,begin,setup,ball,over,done,declare,closed,title,hud,hunger,odds,swing,turnBy,look,watchman,simStop,acts,ui,off,pickTest,rest,init,pause,white,get t(){return T()},get sel(){return sel}}})();
//@0.50.0
