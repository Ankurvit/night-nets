'use strict';
// ---------- two players on two phones: one bats, the other bowls
// The batter's phone runs the ball. The bowler's phone gets the same ball, the same seed and the batter's taps, and plays the same thing a moment later.
const MP=(()=>{const el=i=>document.getElementById(i),SITE='https://ankurvit.github.io/night-nets/',LIB='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  let raw=null,me='',them='',role='',code='',on=false,co=false,name='Friend',team=[],list=[],joint=[],solo=false,old=false,bwl=0,share=false,seen=0,ids=0,joinT=0;
  let out=[],seqO=1,seqI=1,part='',early=new Map(),wait_=[];
  // ---------- the wire: numbered packets, confirmed and sent again if lost, whatever carries them
  const ascii=s=>s.replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  function send(k,d={}){if(!them)return;const s=ascii(JSON.stringify({k,...d}));for(let i=0;i<s.length;i+=2200)out.push({s:seqO++,e:i+2200>=s.length?1:0,d:s.slice(i,i+2200),t:0});flush()}
  function flush(){const n=performance.now();for(const p of out.slice(0,14))if(n-p.t>1500){p.t=n;put({s:p.s,e:p.e,d:p.d})}}
  const put=o=>{try{raw&&raw.send({f:me,to:them,...o})}catch(e){console.warn(e)}};
  function heard(o){if(!o||typeof o!='object'||o.f===me||typeof o.f!='string')return;
    if(role=='host'&&o.j&&(!them||them==o.f)){if(!them){them=o.f;hello()}put({w:1});seen=performance.now();return}
    if(role=='host'&&o.j){try{raw.send({f:me,to:o.f,full:1})}catch{}return}
    if(o.to!==me)return;if(o.full&&!them){say('That match already has two players.');close();return}
    if(role=='guest'&&o.w&&!them){them=o.f;clearInterval(joinT);hello()}if(o.f!==them)return;seen=performance.now();
    if(o.a){out=out.filter(p=>p.s>o.a);flush()}if(o.s){if(o.s>=seqI&&o.s<seqI+400)early.set(o.s,o);while(early.has(seqI)){const p=early.get(seqI);early.delete(seqI++);part+=String(p.d||'');if(part.length>3e6)part='';if(p.e){const m=part;part='';let z=null;try{z=JSON.parse(m)}catch{}if(z)try{got(z)}catch(e){console.error(e)}}}put({a:seqI-1})}}
  setInterval(()=>{if(!them)return;flush();put({h:1});if(performance.now()-seen>60000)lost()},1500);
  // ---------- what carries it: Claude's room, a direct link between two browsers, or two tabs while testing
  const lib=()=>window.Peer?Promise.resolve():new Promise((r,x)=>{const s=document.createElement('script');s.src=LIB;s.onload=r;s.onerror=()=>x(new Error('lib'));document.head.append(s)});
  async function connect(){if(window.NN_TABS){const c=new BroadcastChannel('nn-'+code);c.onmessage=e=>heard(e.data);return{send:o=>c.postMessage(o),close:()=>c.close()}}
    if(!WEB){const R=await window.claude.use('room').catch(()=>null);if(!R)throw new Error('noroom');const r=await R.join('play-'+code);r.on('m',m=>{if(!m.sameTab)heard(m.data)},()=>lost());return{send:o=>{r.emit('m',o).catch(()=>{})},close:()=>r.leave().catch(()=>{})}}
    // two ways at once: the relay always works, a direct link is quicker where the networks allow it
    let near=null,nearT=-1e9,R=null,shut=false;const viaNear=o=>{nearT=performance.now();heard(o)};R=await RELAY.open(code,o=>heard(o)).catch(()=>null);direct(viaNear).then(d=>{if(shut)d.close();else near=d},()=>{});
    for(let i=0;i<100&&!(R&&R.up)&&!near;i++)await new Promise(r=>setTimeout(r,120));if(!(R&&R.up)&&!near){shut=true;R&&R.close();throw new Error('time')}
    return{send:o=>{if(near)near.send(o);if(R&&!(near&&performance.now()-nearT<4000))R.send(o)},wake:f=>{R&&R.wake(f)},close:()=>{shut=true;R&&R.close();near&&near.close()}}}
  async function direct(heard){await lib();return new Promise((ok,no)=>{let c=null,done=0;const p=role=='host'?new Peer('nightnets-'+code):new Peer(),L=new Set(),api={send:o=>{const m=JSON.stringify(o);for(const q of L)if(q.open)q.send(m)},close:()=>p.destroy()},T=setTimeout(()=>{if(!done){done=1;p.destroy();no(new Error('time'))}},45000),fin=()=>{if(!done){done=1;clearTimeout(T);ok(api)}};
      const use=q=>{q.on('open',()=>{L.add(q);if(role=='guest')fin()});q.on('data',m=>{let o=null;try{o=JSON.parse(m)}catch{}q.nn=o&&o.f;heard(o)});q.on('close',()=>L.delete(q));q.on('error',()=>L.delete(q))};
      p.on('open',()=>{if(role=='host')fin();else use(p.connect('nightnets-'+code,{reliable:true,serialization:'raw'}))});p.on('connection',use);p.on('disconnected',()=>{if(role=='host'&&!them)try{p.reconnect()}catch{}});p.on('error',e=>{if(!done){done=1;clearTimeout(T);p.destroy();no(new Error(e.type||'peer'))}})})}
  // ---------- meeting up
  const myName=()=>(el('mpn').value.trim()||nice(TEAM.roster()[0].name.split(' ')[0])).slice(0,12),say=s=>{el('mpm').textContent=s};
  const page=k=>{for(const[i,q]of[['a','mpa'],['b','mpb'],['c','mpd']])el(q).hidden=i!=k};
  function open(k='a'){el('mp').hidden=false;if(!el('mpn').value)el('mpn').value=store('nn_me')||'';say('');page(on||them?'c':k);el('mph').textContent=on||them?'Playing with '+name:'Play with a friend'}
  const ERR=e=>({noroom:'This view cannot connect two players. Use the web version instead: '+SITE,lib:'The connection tool did not load. Check your internet and try again.','peer-unavailable':'No match found with that code. Ask your friend to keep the game open on the invite screen.','unavailable-id':'That code is taken. Try again.',time:'Could not reach the internet relays. Check your signal and try again.'})[e&&e.message]||'The connection did not work. Try again.';
  async function host(){audio();reset();store('nn_me',myName());role='host';me='h'+rid();const A='abcdefghjkmnpqrstuvwxyz23456789';code=Array.from({length:6},()=>A[floor(random()*A.length)]).join('');say('Opening the match');try{raw=await connect()}catch(e){say(ERR(e));raw=null;return}page('b');say('');el('mpc').textContent=code;const t=invite();el('mpt').value=t;el('mpw').href='https://wa.me/?text='+encodeURIComponent(t)}
  const rid=()=>floor(random()*1e12).toString(36),invite=()=>`${myName()} wants to play you at Night Nets, live. One of you bats, the other bowls. Tap to join: ${LINK}#play-${code}\n\nOr open the game, tap Play a friend live and enter the code ${code}.`;
  async function join(c){audio();c=(c||'').toLowerCase().replace(/^.*play-/s,'').replace(/[^a-z0-9]/g,'').slice(0,6);if(c.length!=6){say('The code has 6 letters and numbers.');return}reset();store('nn_me',myName());role='guest';me='g'+rid();code=c;say('Joining the match');try{raw=await connect()}catch(e){say(ERR(e));raw=null;return}
    let n=0;const knock=()=>{if(them){clearInterval(joinT);return}if(++n>240){clearInterval(joinT);say(ERR({message:'peer-unavailable'}));close();return}if(n==8)say('Waiting for your friend. Check the code is right, and ask them to come back to the game screen.');try{raw.send({f:me,j:1})}catch{}};knock();joinT=setInterval(knock,1000)}
  const slim=p=>({name:p.name,num:p.num,sex:p.sex,hand:p.hand=='l'?'l':'r',hair:p.hair,seed:p.seed,own:!!p.own,wear:p.wear,fx:p.fx||{}});
  function hello(){seen=performance.now();share=el('mpf').checked;send('hi',{v:6,name:myName(),solo:TEAM.on?0:1,team:TEAM.mine().map(slim)});if(share)TEAM.mine().forEach((p,i)=>{if(p.face)send('face',{n:i,face:p.face})})}
  // everything that comes from the other phone is checked before it is used
  const num=(v,a,b,d=0)=>Number.isFinite(+v)?clamp(+v,a,b):d,word=(s,n)=>String(s??'').replace(/[^\p{L}\p{M}\p{N} .'-]/gu,'').trim().slice(0,n);
  function clean(p,i){const f=p&&p.fx||{},pick=(v,o)=>Object.hasOwn(o,v)?v:undefined,fx={};for(const k of['es','ck','jw','nw','lf'])if(f[k])fx[k]=num(f[k],-1,1);if(f.bl)fx.bl=num(f.bl,0,1);if(f.bw)fx.bw=num(f.bw,0,2)|0;for(const[k,o]of[['hc',LOOK.HAIRC],['ec',LOOK.IRIS],['lc',LOOK.LIPC]])if(pick(f[k],o))fx[k]=f[k];if(LOOK.TONES.includes(f.tone))fx.tone=f.tone;if(['pencil','chevron','handlebar','walrus'].includes(f.mo))fx.mo=f.mo;if(['stubble','goatee','short','full'].includes(f.be))fx.be=f.be;
    const own=!!(p&&p.own),face=p&&typeof p.face=='string'&&p.face.length<2e5&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.face)?p.face:null;return{name:(word(p&&p.name,14)||'PLAYER '+(i+1)).toUpperCase(),num:String(num(p&&p.num,0,99)|0),sex:p&&p.sex=='he'?'he':'she',hand:p&&p.hand=='l'?'l':'r',hair:pick(p&&p.hair,LOOK.STYLES)||'short',seed:num(p&&p.seed,1,1e6,7)|0,wear:['glasses','dark','shades'].includes(p&&p.wear)?p.wear:'none',fx,own,face,kit:THEIRS}}
  function got(m){if((m.k=='in'||m.k=='t'||m.k=='res'||m.k=='ask')&&m.i!=L.i&&wait_.some(b=>b.i==m.i)){ahead.push(m);if(ahead.length>4000)ahead.shift();return}
    switch(m.k){
    case'face':{const p=list[m.n|0],f=clean({face:m.face},0).face;if(p&&f){p.face=f;p.own=true;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);p.img=c;p.cv=null;p.star=false;TEAM.dress(p)};im.src=f}break}
    case'hi':{old=!(m.v>=6);if(old)co=false;name=word(m.name,12)||'Friend';const L=(Array.isArray(m.team)?m.team:[]).slice(0,11).map(clean);if(!L.length)L.push(clean({},0));list=L;solo=!!m.solo||L.length<11;team=solo?Array(12).fill(L[0]):L;for(const p of L)if(p.face){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);p.img=c;p.cv=null;p.star=false;TEAM.dress(p)};im.src=p.face}
      on=true;page('c');open('c');el('mpg').hidden=false;el('mpw2').textContent=name+' is here. '+'Choose how to play, then toss the coin.';modes();tone(880,.2,.2,1320);break}
    case'toss':{if(role=='host'&&tossAt&&performance.now()-tossAt<4000)break;G.ov=[2,5,10,20].includes(m.ov)?m.ov:2;co=!!m.co;if(co)G.diff=lvlOf(m.diff);VN.use(num(m.ven,0,4)|0);RAIN.shared={p:num(m.rp,0,100),s:num(m.rs,0,1e9)|0};modes();menuUI();showToss(m.up=='Tails'?'Tails':'Heads',co?false:!m.win,co?(m.win?'they':m.them=='bat'?'bat':'bowl'):'');break}
    case'pick':begin(co?(m.first=='bat'?'bat':'bowl'):m.first=='bat'?'bowl':'bat',co);break;
    case'ask':if(L.on&&L.lead&&m.i==L.i)CO.ask(m.a);break;
    case'rdy':peerN=max(peerN,num(m.n,0,1e9)|0);break;
    case'fld':if((G.co&&G.side=='bowl'||!G.co&&G.side=='bat'&&G.mp)&&(m.fld=='custom'||Object.hasOwn(FIELD,m.fld))){const fp=m.fld=='custom'?FS.clean(m.fp):null;if(m.fld=='custom'&&!fp)break;G.fld=m.fld;if(fp)G.fp=fp;if(G.aim)home();MATCH.ui()}break;
    case'pe':case'pk':case'pt':case'nb':if(G.co)CO.heard(m);break;
    case'ball':{const b={i:num(m.i,0,1e9)|0,px:num(m.px,-1.6,1.6),pz:num(m.pz,.5,12,5),kmh:num(m.kmh,55,160,120),k:Object.hasOwn(MOV,m.b)?m.b:'none',q:num(m.q,1,3,2)|0,seed:num(m.seed,0,2e9)|0,bwl:num(m.bwl,0,10)|0,fld:Object.hasOwn(FIELD,m.fld)?m.fld:'normal'};if(m.fld=='custom'&&(b.fp=FS.clean(m.fp)))b.fld='custom';wait_.push(b);break}
    case'in':if(L.on&&!L.lead&&m.i==L.i)L.q.push({n:num(m.n,0,1e6)|0,a:m.a,w:m.w?1:0,th:num(m.th,-180,180),tap:m.tap?1:0,loft:!!m.loft});break;
    case't':if(L.on&&!L.lead&&m.i==L.i)L.last=max(L.last,num(m.n,0,1e9));break;
    case'res':if(m.i==L.i){const a=Array.isArray(m.a)?m.a:[0,'No run','',''];L.res={n:num(m.n,0,1e6)|0,a:[a[0]=='W'||a[0]=='Wd'?a[0]:num(a[0],0,6)|0,String(a[1]??'').slice(0,20),String(a[2]??'').slice(0,60),a[3]=='big'||a[3]=='out'?a[3]:'',a[4]?1:0,num(a[5],0,6)|0],odd:!!m.odd,po:!!m.po,ru:!!m.ru,e:m.e==null?null:m.e?1:0};if(L.pend){L.pend=false;force()}}break;
    case'pz':el('wt').textContent=m.on?name+' has paused':'';L.pz=!!m.on;break;
    case'bye':them='';lost(true);break}}
  // ---------- toss
  let tossAt=0;function toss(){const rs=floor(random()*1e9);tossAt=performance.now();const up=random()<.5?'Heads':'Tails',w=random()<.5;const them=random()<.5?'bat':'bowl';send('toss',{up,win:w?1:0,ov:min(20,G.ov),co:co?1:0,diff:G.diff,them,ven:S.v,rp:RAIN.pct,rs});RAIN.shared={p:RAIN.pct,s:rs};if(G.ov>20){G.ov=20;menuUI()}showToss(up,w,co&&!w?them:'')}
  // in a joint team the friends win or lose the toss together; whoever tossed makes the choice
  function showToss(up,won,cpu=''){matchNo++;const same=cpu=='bat'||cpu=='bowl';el('mp').hidden=true;el('ts').hidden=false;el('tst').textContent='The toss';const c=el('coin');c.className='';void c.offsetWidth;MATCH.spin(up,()=>{el('tst').textContent=same?'Lakeside XI won the toss':won||cpu=='they'?'You won the toss':name+' won the toss';if(same){const f=cpu=='bat'?'bowl':'bat';el('tsm').textContent=up+' it is. They will '+cpu+' first, so you both '+f+'.';MATCH.choices([[f=='bat'?'Start batting':'Start bowling',()=>begin(f,false)]]);return}el('tsm').textContent=up+' it is. '+(won?'What will you do?':'Waiting for '+name+' to choose.');if(won)MATCH.choices([['Bat first',()=>{send('pick',{first:'bat'});begin('bat',true)}],['Bowl first',()=>{send('pick',{first:'bowl'});begin('bowl',true)}]])})}
  function begin(first,won){if(co)join2();wait_=[];ahead=[];L.on=false;el('mp').hidden=true;if(document.body.className=='play')CM.end();MATCH.begin(first,won)}
  // ---------- one ball, twice
  let peerN=0,myN=0,matchNo=0,owed=false,ahead=[];const myOver=()=>(floor(G.balls/6)%2==0)==(role=='host'),fresh=()=>{myN=matchNo*1e4+(G.mt?G.mt.inn:1)*1e3},due=()=>{myN++;owed=true},readyUp=()=>{if(owed){owed=false;send('rdy',{n:myN})}},peerReady=()=>peerN>=myN;
  // the joint eleven: the two friends open, then both lists take turns, without repeating a name
  function join2(){const own=TEAM.mine().map((p,i)=>({p,c:clean(slim(p),i)})),his=list.map(p=>({p:{...p,kit:undefined,tex:null},c:p})),a=role=='host'?own:his,b=role=='host'?his:own,o=[],seen=new Set();for(let i=0;i<11&&o.length<11;i++)for(const q of[a[i],b[i]]){if(!q||o.length>10)continue;if(i&&seen.has(q.c.name))continue;seen.add(q.c.name);o.push(q.p)}joint=o}
  const pair=()=>(role=='host'?[myName(),name]:[name,myName()]).join(' and '),modes=()=>{el('mpv1').setAttribute('aria-pressed',!co);el('mpv2').setAttribute('aria-pressed',co);el('mpv2').disabled=el('mpg').disabled=old;el('mpe').textContent=old?name+' has an older version of the game. Ask them to refresh the page, then connect again.':co?'You bat together against the computer. Each of you runs your own batter, and you take turns to bowl the overs.':'One of you bats while the other bowls, then you swap.'};
  const L={on:false,lead:false,i:0,n:0,last:-1,q:[],res:null,pend:false,over:null,pz:false};let accT=0,rep=false;
  function live(b){Object.assign(L,{on:true,lead:G.co?(G.side=='bat'?CO.striker():myOver()):G.side=='bat',i:b.i,n:0,last:-1,q:[],res:null,pend:false,over:null});el('wt').textContent='';const a=ahead.filter(m=>m.i==b.i);ahead=ahead.filter(m=>m.i!=b.i);a.forEach(got)}
  function input(a,d={}){if(!G.mp||rep)return true;if(!L.on||!L.lead)return false;send('in',{i:L.i,n:L.n,a,...d});return true}
  function steps(r){accT=min(accT+r*(!L.lead&&L.on&&L.last-L.n>40&&L.last<1e8?1.3:1),.12);let k=0;while(accT>=1/60&&k++<7){if(L.on&&!L.lead&&L.n>=L.last){accT=0;break}
      if(L.on&&!L.lead)for(const q of L.q)if(q.n==L.n){rep=true;if(q.a=='s'){G.loft=q.loft;swing(q.th,q.tap)}else if(CO.on())CO.act(q.w,q.a);else if(q.a=='r')runCall();else if(q.a=='b')backCall();else if(q.a=='d')diveCall();rep=false}
      if(L.on&&L.lead&&G.co&&G.side=='bowl')MATCH.bat(); // decided between steps, like a tap, so both phones see it at the same moment
      const was=L.on;step(1/60);accT-=1/60;if(was&&L.on){L.n++;if(L.lead&&L.n%5==0)send('t',{i:L.i,n:L.n});if(!L.lead&&L.res&&!L.pend&&L.n>L.res.n+420)force()}}}
  const force=()=>{el('tv').hidden=true;solo=-1;S.star=true;track=null;G.fin=null;L.on=true;result(...L.res.a)};
  // the batter's phone has the last word on what happened
  function settleUp(a){if(!L.on)return a;if(L.lead){L.on=false;const c2=CO.on(),bd=a[3]=='big',odd=c2?a[0]!='W'&&a[0]!='Wd'&&!bd&&CO.A.s>.5:(RN.done%2)&&!(a[0]>=4&&!RN.done);if(c2&&a[1]!='RUN OUT')G.coE=null;const e=c2?G.coE:null;L.over={odd:!!odd,po:!!G.po,ru:RN.used,e};send('res',{i:L.i,n:L.n,a,odd:odd?1:0,po:G.po?1:0,ru:RN.used?1:0,e});send('t',{i:L.i,n:1e9});return a}
    if(!L.res){L.pend=true;G.st='hold';G.t=0;G.q=[{d:1e9,f:0}];return null}L.on=false;L.over=L.res;G.po=L.res.po;if(G.co)G.coE=L.res.e;RN.used=L.res.ru;return L.res.a}
  function lost(bye){if(!on&&!them&&!raw)return;const was=on&&document.body.className=='play';close();if(!was){if(!el('mp').hidden||!el('ts').hidden){el('ts').hidden=true;open('a');say(bye?name+' has left.':'The connection to '+name+' was lost.')}return}
    G.hold=true;el('lost').hidden=false;el('lsm').textContent=bye?name+' has left the match.':'The connection to '+name+' was lost.'}
  function close(){clearInterval(joinT);const r=raw;raw=null;them='';on=false;L.on=false;out=[];try{r&&r.close()}catch{}el('wt').textContent=''}
  function reset(){close();seqO=seqI=1;out=[];early.clear();part='';wait_=[];ahead=[];matchNo=peerN=0;L.pz=false;ids=0}
  function leave(){if(them)send('bye');const r=raw;setTimeout(()=>{if(raw==r||!raw)try{r&&r.close()}catch{}},400);raw=null;them='';on=false;L.on=false;out=[];el('wt').textContent=''}
  function init(){el('mpo').onclick=()=>open();el('mpx').onclick=()=>{el('mp').hidden=true;if(!on&&raw)close()};el('mpv').onclick=host;el('mpj').onclick=()=>join(el('mpi').value);el('mpq').onclick=()=>{leave();open('a')};el('mpg').onclick=()=>toss();el('mpv1').onclick=()=>{co=false;modes()};el('mpv2').onclick=()=>{co=true;modes()};el('mpn').oninput=()=>store('nn_me',el('mpn').value.trim());
    el('mpy').onclick=()=>{const t=el('mpt');navigator.clipboard?navigator.clipboard.writeText(t.value).then(()=>say('Copied. Paste it into any chat.'),()=>{t.focus();t.select();say('Press and hold the message to copy it.')}):(t.focus(),t.select())};
    el('lsc').onclick=()=>{el('lost').hidden=true;G.mp=false;G.hold=false;G.rev=G.frev=0;const p=CO.drop();MATCH.carry();if(p){G.q=[];next()}else newBall()};el('lsq').onclick=()=>{el('lost').hidden=true;$('quit').click()};
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('mp').hidden){e.preventDefault();el('mpx').click()}});
    const h=()=>{const m=/^#play-([a-z0-9]{6})$/i.exec(location.hash);if(m&&G.st=='menu'&&!on){open('a');el('mpi').value=m[1].toLowerCase();el('mph').textContent='You are invited to play';say('Type your name, then tap Join.')}};addEventListener('hashchange',h);h();
    // back from another app: phones cut the line while the game is hidden
    let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=performance.now();return}seen=performance.now();if(raw&&raw.wake)raw.wake(performance.now()-hid>4000);if(them)for(const p of out)p.t=0})}
  return{myOver,fresh,due,readyUp,peerReady,pair,get role(){return role},get co(){return co},get joint(){return joint},init,open,host,join,toss,send:(k,d)=>send(k,k=='ball'?{...d,k:k,b:d.k}:d),live,input,steps,settleUp,leave,lost,id:()=>++ids+(role=='host'?0:5e8),get on(){return on},get name(){return name},get team(){return team},get bwl(){return bwl},set bwl(v){bwl=v},get L(){return L},get code(){return code},get key(){let h=7;for(const c of code||'x')h=(h*31+c.charCodeAt(0))%99991;return h+matchNo*13},take:()=>wait_.shift(),pauseSay:p=>on&&send('pz',{on:p?1:0})}})();
