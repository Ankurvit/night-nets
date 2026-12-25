'use strict';
// ---------- two players on two phones: one bats, the other bowls
// The batter's phone runs the ball. The bowler's phone gets the same ball, the same seed and the batter's taps, and plays the same thing a moment later.
const MP=(()=>{const el=i=>document.getElementById(i),SITE='https://ankurvit.github.io/night-nets/',LIB='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  let raw=null,me='',them='',role='',code='',on=false,name='Friend',team=[],bwl=0,share=false,seen=0,ids=0,joinT=0;
  let out=[],seqO=1,seqI=1,part='',early=new Map(),wait_=null;
  // ---------- the wire: numbered packets, confirmed and sent again if lost, whatever carries them
  const ascii=s=>s.replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  function send(k,d={}){if(!them)return;const s=ascii(JSON.stringify({k,...d}));for(let i=0;i<s.length;i+=2200)out.push({s:seqO++,e:i+2200>=s.length?1:0,d:s.slice(i,i+2200),t:0});flush()}
  function flush(){const n=performance.now();for(const p of out.slice(0,14))if(n-p.t>900){p.t=n;put({s:p.s,e:p.e,d:p.d})}}
  const put=o=>{try{raw&&raw.send({f:me,to:them,...o})}catch(e){console.warn(e)}};
  function heard(o){if(!o||typeof o!='object'||o.f===me||typeof o.f!='string')return;
    if(role=='host'&&o.j&&(!them||them==o.f)){if(!them){them=o.f;hello()}put({w:1});seen=performance.now();return}
    if(role=='host'&&o.j){try{raw.send({f:me,to:o.f,full:1})}catch{}return}
    if(o.to!==me)return;if(o.full&&!them){say('That match already has two players.');close();return}
    if(role=='guest'&&o.w&&!them){them=o.f;clearInterval(joinT);hello()}if(o.f!==them)return;seen=performance.now();
    if(o.a){out=out.filter(p=>p.s>o.a);flush()}if(o.s){if(o.s>=seqI&&o.s<seqI+400)early.set(o.s,o);while(early.has(seqI)){const p=early.get(seqI);early.delete(seqI++);part+=String(p.d||'');if(part.length>3e6)part='';if(p.e){const m=part;part='';let z=null;try{z=JSON.parse(m)}catch{}if(z)try{got(z)}catch(e){console.error(e)}}}put({a:seqI-1})}}
  setInterval(()=>{if(!them)return;flush();put({h:1});if(performance.now()-seen>25000)lost()},1500);
  // ---------- what carries it: Claude's room, a direct link between two browsers, or two tabs while testing
  const lib=()=>window.Peer?Promise.resolve():new Promise((r,x)=>{const s=document.createElement('script');s.src=LIB;s.onload=r;s.onerror=()=>x(new Error('lib'));document.head.append(s)});
  async function connect(){if(window.NN_TABS){const c=new BroadcastChannel('nn-'+code);c.onmessage=e=>heard(e.data);return{send:o=>c.postMessage(o),close:()=>c.close()}}
    if(!WEB){const R=await window.claude.use('room').catch(()=>null);if(!R)throw new Error('noroom');const r=await R.join('play-'+code);r.on('m',m=>{if(!m.sameTab)heard(m.data)},()=>lost());return{send:o=>{r.emit('m',o).catch(()=>{})},close:()=>r.leave().catch(()=>{})}}
    await lib();return new Promise((ok,no)=>{let c=null,done=0;const p=role=='host'?new Peer('nightnets-'+code):new Peer(),L=new Set(),api={send:o=>{const m=JSON.stringify(o);for(const q of L)if(q.open)q.send(m)},close:()=>p.destroy()},T=setTimeout(()=>{if(!done){done=1;no(new Error('time'))}},20000),fin=()=>{if(!done){done=1;clearTimeout(T);ok(api)}};
      const use=q=>{q.on('open',()=>{L.add(q);if(role=='guest')fin()});q.on('data',m=>{let o=null;try{o=JSON.parse(m)}catch{}q.nn=o&&o.f;heard(o)});q.on('close',()=>{L.delete(q);if(q.nn&&q.nn===them)lost()});q.on('error',()=>L.delete(q))};
      p.on('open',()=>{if(role=='host')fin();else use(p.connect('nightnets-'+code,{reliable:true,serialization:'none'}))});p.on('connection',use);p.on('disconnected',()=>{if(role=='host'&&!them)try{p.reconnect()}catch{}});p.on('error',e=>{if(!done){done=1;clearTimeout(T);p.destroy();no(new Error(e.type||'peer'))}})})}
  // ---------- meeting up
  const myName=()=>(el('mpn').value.trim()||nice(TEAM.roster()[0].name.split(' ')[0])).slice(0,12),say=s=>{el('mpm').textContent=s};
  const page=k=>{for(const[i,q]of[['a','mpa'],['b','mpb'],['c','mpd']])el(q).hidden=i!=k};
  function open(k='a'){el('mp').hidden=false;if(!el('mpn').value)el('mpn').value=store('nn_me')||'';say('');page(on||them?'c':k);el('mph').textContent=on||them?'Playing with '+name:'Play with a friend'}
  const ERR=e=>({noroom:'This view cannot connect two players. Use the web version instead: '+SITE,lib:'The connection tool did not load. Check your internet and try again.','peer-unavailable':'No match found with that code. Ask your friend to keep the game open on the invite screen.','unavailable-id':'That code is taken. Try again.',time:'It took too long to connect. Try again, or have one of you switch between Wi-Fi and mobile data.'})[e&&e.message]||'The connection did not work. Try again.';
  async function host(){audio();reset();store('nn_me',myName());role='host';me='h'+rid();const A='abcdefghjkmnpqrstuvwxyz23456789';code=Array.from({length:6},()=>A[floor(random()*A.length)]).join('');say('Opening the match');try{raw=await connect()}catch(e){say(ERR(e));raw=null;return}page('b');say('');el('mpc').textContent=code;const t=invite();el('mpt').value=t;el('mpw').href='https://wa.me/?text='+encodeURIComponent(t)}
  const rid=()=>floor(random()*1e12).toString(36),invite=()=>`${myName()} wants to play you at Night Nets, live. One of you bats, the other bowls. Tap to join: ${LINK}#play-${code}\n\nOr open the game, tap Play a friend live and enter the code ${code}.`;
  async function join(c){audio();c=(c||'').toLowerCase().replace(/^.*play-/s,'').replace(/[^a-z0-9]/g,'').slice(0,6);if(c.length!=6){say('The code has 6 letters and numbers.');return}reset();store('nn_me',myName());role='guest';me='g'+rid();code=c;say('Joining the match');try{raw=await connect()}catch(e){say(ERR(e));raw=null;return}
    let n=0;const knock=()=>{if(them){clearInterval(joinT);return}if(++n>20){clearInterval(joinT);say(ERR({message:'peer-unavailable'}));close();return}try{raw.send({f:me,j:1})}catch{}};knock();joinT=setInterval(knock,1000)}
  const slim=p=>({name:p.name,num:p.num,sex:p.sex,hair:p.hair,seed:p.seed,own:!!p.own,wear:p.wear,fx:p.fx||{},face:share&&p.face||null});
  function hello(){seen=performance.now();const r=TEAM.on?TEAM.list:[TEAM.roster()[0]];share=el('mpf').checked;send('hi',{v:1,name:myName(),team:r.map(slim)})}
  // everything that comes from the other phone is checked before it is used
  const num=(v,a,b,d=0)=>Number.isFinite(+v)?clamp(+v,a,b):d,word=(s,n)=>String(s??'').replace(/[^\p{L}\p{M}\p{N} .'-]/gu,'').trim().slice(0,n);
  function clean(p,i){const f=p&&p.fx||{},pick=(v,o)=>Object.hasOwn(o,v)?v:undefined,fx={};for(const k of['es','ck','jw','nw','lf'])if(f[k])fx[k]=num(f[k],-1,1);if(f.bl)fx.bl=num(f.bl,0,1);if(f.bw)fx.bw=num(f.bw,0,2)|0;for(const[k,o]of[['hc',LOOK.HAIRC],['ec',LOOK.IRIS],['lc',LOOK.LIPC]])if(pick(f[k],o))fx[k]=f[k];if(LOOK.TONES.includes(f.tone))fx.tone=f.tone;if(['pencil','chevron','handlebar','walrus'].includes(f.mo))fx.mo=f.mo;if(['stubble','goatee','short','full'].includes(f.be))fx.be=f.be;
    const own=!!(p&&p.own),face=p&&typeof p.face=='string'&&p.face.length<2e5&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.face)?p.face:null;return{name:(word(p&&p.name,14)||'PLAYER '+(i+1)).toUpperCase(),num:String(num(p&&p.num,0,99)|0),sex:p&&p.sex=='he'?'he':'she',hair:pick(p&&p.hair,LOOK.STYLES)||'short',seed:num(p&&p.seed,1,1e6,7)|0,wear:['glasses','dark','shades'].includes(p&&p.wear)?p.wear:'none',fx,own,face,kit:THEIRS}}
  function got(m){switch(m.k){
    case'hi':{name=word(m.name,12)||'Friend';const L=(Array.isArray(m.team)?m.team:[]).slice(0,11).map(clean);if(!L.length)L.push(clean({},0));team=L.length<11?Array(12).fill(L[0]):L;for(const p of L)if(p.face){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);p.img=c;p.cv=null;p.star=false;TEAM.dress(p)};im.src=p.face}
      on=true;page('c');open('c');el('mpg').hidden=false;el('mpw2').textContent=name+' is here. '+(role=='host'?'Toss the coin when you are both ready.':'Either of you can toss the coin.');tone(880,.2,.2,1320);break}
    case'toss':{if(role=='host'&&tossAt&&performance.now()-tossAt<4000)break;G.ov=[2,5,10,20].includes(m.ov)?m.ov:2;menuUI();showToss(m.up=='Tails'?'Tails':'Heads',!m.win);break}
    case'pick':begin(m.first=='bat'?'bowl':'bat',false);break;
    case'ball':{const b={i:num(m.i,0,1e9)|0,px:num(m.px,-1.6,1.6),pz:num(m.pz,.5,12,5),kmh:num(m.kmh,55,160,120),k:Object.hasOwn(MOV,m.b)?m.b:'none',q:num(m.q,1,3,2)|0,seed:num(m.seed,0,2e9)|0,bwl:num(m.bwl,0,10)|0,fld:Object.hasOwn(FIELD,m.fld)?m.fld:'normal'};wait_=b;break}
    case'in':if(L.on&&!L.lead&&m.i==L.i)L.q.push({n:num(m.n,0,1e6)|0,a:m.a,th:num(m.th,-180,180),tap:m.tap?1:0,loft:!!m.loft});break;
    case't':if(L.on&&!L.lead&&m.i==L.i)L.last=max(L.last,num(m.n,0,1e9));break;
    case'res':if(m.i==L.i){const a=Array.isArray(m.a)?m.a:[0,'No run','',''];L.res={n:num(m.n,0,1e6)|0,a:[a[0]=='W'||a[0]=='Wd'?a[0]:num(a[0],0,6)|0,String(a[1]??'').slice(0,20),String(a[2]??'').slice(0,60),a[3]=='big'||a[3]=='out'?a[3]:'',a[4]?1:0,num(a[5],0,6)|0],odd:!!m.odd,po:!!m.po,ru:!!m.ru};if(L.pend){L.pend=false;force()}}break;
    case'pz':el('wt').textContent=m.on?name+' has paused':'';L.pz=!!m.on;break;
    case'bye':them='';lost(true);break}}
  // ---------- toss
  let tossAt=0;function toss(){tossAt=performance.now();const up=random()<.5?'Heads':'Tails',w=random()<.5;send('toss',{up,win:w?1:0,ov:min(20,G.ov)});if(G.ov>20){G.ov=20;menuUI()}showToss(up,w)}
  function showToss(up,won){el('mp').hidden=true;el('ts').hidden=false;el('tst').textContent='The toss';const c=el('coin');c.className='';void c.offsetWidth;MATCH.spin(up,()=>{el('tst').textContent=won?'You won the toss':name+' won the toss';el('tsm').textContent=up+' it is. '+(won?'What will you do?':'Waiting for '+name+' to choose.');if(won)MATCH.choices([['Bat first',()=>{send('pick',{first:'bat'});begin('bat',true)}],['Bowl first',()=>{send('pick',{first:'bowl'});begin('bowl',true)}]])})}
  function begin(first,won){wait_=null;L.on=false;el('mp').hidden=true;if(document.body.className=='play')CM.end();MATCH.begin(first,won)}
  // ---------- one ball, twice
  const L={on:false,lead:false,i:0,n:0,last:-1,q:[],res:null,pend:false,over:null,pz:false};let accT=0,rep=false;
  function live(b){Object.assign(L,{on:true,lead:G.side=='bat',i:b.i,n:0,last:-1,q:[],res:null,pend:false,over:null});el('wt').textContent=''}
  function input(a,d={}){if(!G.mp||rep)return true;if(!L.on||!L.lead)return false;send('in',{i:L.i,n:L.n,a,...d});return true}
  function steps(r){accT=min(accT+r*(!L.lead&&L.on&&L.last-L.n>40&&L.last<1e8?1.3:1),.12);let k=0;while(accT>=1/60&&k++<7){if(L.on&&!L.lead&&L.n>=L.last){accT=0;break}
      if(L.on&&!L.lead)for(const q of L.q)if(q.n==L.n){rep=true;if(q.a=='s'){G.loft=q.loft;swing(q.th,q.tap)}else if(q.a=='r')runCall();else if(q.a=='b')backCall();else if(q.a=='d')diveCall();rep=false}
      const was=L.on;step(1/60);accT-=1/60;if(was&&L.on){L.n++;if(L.lead&&L.n%5==0)send('t',{i:L.i,n:L.n});if(!L.lead&&L.res&&!L.pend&&L.n>L.res.n+420)force()}}}
  const force=()=>{el('tv').hidden=true;solo=-1;S.star=true;track=null;G.fin=null;L.on=true;result(...L.res.a)};
  // the batter's phone has the last word on what happened
  function settleUp(a){if(!L.on)return a;if(L.lead){L.on=false;const w=a[0]=='W',odd=(RN.done%2)&&!(a[0]>=4&&!RN.done);L.over={odd:!!odd,po:!!G.po,ru:RN.used};send('res',{i:L.i,n:L.n,a,odd:odd?1:0,po:G.po?1:0,ru:RN.used?1:0});send('t',{i:L.i,n:1e9});return a}
    if(!L.res){L.pend=true;G.st='hold';G.t=0;G.q=[{d:1e9,f:0}];return null}L.on=false;L.over=L.res;G.po=L.res.po;RN.used=L.res.ru;return L.res.a}
  function lost(bye){if(!on&&!them&&!raw)return;const was=on&&document.body.className=='play';close();if(!was){if(!el('mp').hidden||!el('ts').hidden){el('ts').hidden=true;open('a');say(bye?name+' has left.':'The connection to '+name+' was lost.')}return}
    G.hold=true;el('lost').hidden=false;el('lsm').textContent=bye?name+' has left the match.':'The connection to '+name+' was lost.'}
  function close(){clearInterval(joinT);const r=raw;raw=null;them='';on=false;L.on=false;out=[];try{r&&r.close()}catch{}el('wt').textContent=''}
  function reset(){close();seqO=seqI=1;out=[];early.clear();part='';wait_=null;L.pz=false;ids=0}
  function leave(){if(them)send('bye');const r=raw;setTimeout(()=>{if(raw==r||!raw)try{r&&r.close()}catch{}},400);raw=null;them='';on=false;L.on=false;out=[];el('wt').textContent=''}
  function init(){el('mpo').onclick=()=>open();el('mpx').onclick=()=>{el('mp').hidden=true;if(!on&&raw)close()};el('mpv').onclick=host;el('mpj').onclick=()=>join(el('mpi').value);el('mpq').onclick=()=>{leave();open('a')};el('mpg').onclick=()=>toss();el('mpn').oninput=()=>store('nn_me',el('mpn').value.trim());
    el('mpy').onclick=()=>{const t=el('mpt');navigator.clipboard?navigator.clipboard.writeText(t.value).then(()=>say('Copied. Paste it into any chat.'),()=>{t.focus();t.select();say('Press and hold the message to copy it.')}):(t.focus(),t.select())};
    el('lsc').onclick=()=>{el('lost').hidden=true;G.mp=false;G.hold=false;G.rev=G.frev=0;MATCH.carry();newBall()};el('lsq').onclick=()=>{el('lost').hidden=true;$('quit').click()};
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('mp').hidden){e.preventDefault();el('mpx').click()}});
    const h=()=>{const m=/^#play-([a-z0-9]{6})$/i.exec(location.hash);if(m&&G.st=='menu'&&!on){open('a');el('mpi').value=m[1].toLowerCase();el('mph').textContent='You are invited to play';say('Type your name, then tap Join.')}};addEventListener('hashchange',h);h()}
  return{init,open,host,join,toss,send:(k,d)=>send(k,k=='ball'?{...d,k:k,b:d.k}:d),live,input,steps,settleUp,leave,lost,id:()=>++ids+(role=='host'?0:5e8),get on(){return on},get name(){return name},get team(){return team},get bwl(){return bwl},set bwl(v){bwl=v},get L(){return L},get code(){return code},take:()=>{const b=wait_;wait_=null;return b},pauseSay:p=>on&&send('pz',{on:p?1:0})}})();
