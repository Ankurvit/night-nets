'use strict';
// Recorded commentary: Kokoro voices, made once on GitHub (tools/voices) and saved in voices/. A line is cut into the parts that were recorded and played back to back
const REC=(()=>{
  const GEN={en:['The batter','The batter'],hi:['बल्लेबाज़','बल्लेबाज़']},NUM=/^\{(o|w|t|b|br|bb|need|balls|runs|kmh|m|no|df|cr)\}$/;
  const PACE={en:['Comfortable from here, as long as nobody panics.','Nicely balanced. One boundary changes everything.','That needs a boundary, and it needs it soon.'],hi:['आराम से हो सकता है, बस विकेट बचाकर रखें।','बराबरी का मामला है। एक बाउंड्री और बात बन जाएगी।','अब बड़े शॉट चाहिए, और जल्दी चाहिए।']},
    SPEED={en:['Slow enough to make her do all the work.','Good pace. It is coming on to the bat nicely.','That is seriously quick. Blink and you miss it.'],hi:['धीमी गेंद, बल्लेबाज़ को ख़ुद ताक़त लगानी पड़ेगी।','अच्छी रफ़्तार है, बल्ले पर ठीक से आ रही है।','बहुत तेज़! पलक झपकी और गेंद निकल गई।']};
  const key=(who,s)=>{let h=2166136261,g=5381;for(const c of who+s){const n=c.codePointAt(0);h=Math.imul(h^n,16777619);g=Math.imul(g,33)^n}return(h>>>0).toString(36)+(g>>>0&1023).toString(36)};
  const sents=s=>(s.match(/[^.!?।]+[.!?।]+["”]?|[^.!?।]+$/g)||[]).map(x=>x.trim()).filter(Boolean);
  // a sentence that puts two different players together would need thousands of recordings, so those are left out
  const skip=(s,c)=>/\{(p|rr)\}/.test(s)||/\{x\}/.test(s)&&/\{[nfk]\}/.test(s);
  // template -> parts: {t:text, p:the name whose pack it is in, or ''} or {d:number}
  function parts(s,h,c){const l=h?'hi':'en',out=[];s=s.replace('{pace}',PACE[l][c.pace||0]).replace('{speed}',SPEED[l][c.speed||0]);let plain='';const flush=()=>{if(plain){out.push({t:plain,p:''});plain=''}};
    for(const q0 of sents(s)){if(skip(q0,c)){flush();continue}let q=CM.him(q0,h,c.sex);if(/\{k\}/.test(q)&&/\{[nf]\}/.test(q))q=q.replace(/\{k\}/g,h1(l));if(!/\{/.test(q)){plain+=(plain?' ':'')+q;continue}flush();
      const own=/\{[nf]\}/.test(q)?c.n:/\{k\}/.test(q)?c.k:/\{x\}/.test(q)?c.x:/\{q\}/.test(q)?c.q:'';
      const nm=q.replace(/\{n\}/g,c.n).replace(/\{f\}/g,c.f).replace(/\{k\}/g,c.k).replace(/\{x\}/g,c.x).replace(/\{q\}/g,c.q).replace(/\{me\}/g,c.me).replace(/\{tm\}/g,c.tm).replace(/\{c\}/g,h?'आपके दोस्त':'your friend');
      let bad=0;const L=nm.split(/(\{\w+\})/).map(x=>x.trim()).filter(x=>x&&!/^[\s,.!?।]+$/.test(x)).map(x=>{if(NUM.test(x))return{d:c.num?c.num(x.slice(1,-1)):0};if(/^\{/.test(x))bad=1;let t=x.replace(/^[,.!?।]\s*/,'');t=h?CM.dev(t):t;t=t[0].toUpperCase()+t.slice(1);const o=own&&t.includes(h?CM.dev(own):own)?own:/(बल्लेबाज़|गेंदबाज़|the batter|the bowler)/i.test(t)&&/^(बल्ले|गेंद|The b)/.test(own)?own:'';return{t:t.replace(/\bXI\b/g,'Eleven').replace(/([\w,] )The (batter|bowler|home side|visitors)/g,'$1the $2').replace(/([\w,] )Your friend/g,'$1your friend'),p:o,b:/\{k\}/.test(q)&&!/\{[nf]\}/.test(q)?1:0}});if(!bad)out.push(...L)}
    flush();return out}
  // Hindi is recorded a whole turn at a time
  const NM=/\{(n|f|x|q)\}/;
  function turn(raw,c){let s=CM.him(raw,true,c.sex);if(/\{(runs|w|need)\}/.test(s)){const m=/\{(runs|w|need)\}/.exec(s),v=c.num(m[1]);if(!(v>=0&&v<=(m[1]=='runs'?160:m[1]=='w'?10:60)))return[];if(m[1]=='w'&&v<2)return[{t:v?'बस एक विकेट गिरा है अब तक।':'और विकेट? अभी तक एक भी नहीं!',p:''}];return[{t:s.replace(m[0],HNUM(v)),p:'',num:1,v:m[1]=='runs'?v:0}]}
    const own=NM.test(s)?(/\{x\}/.test(s)?c.x:/\{q\}/.test(s)?c.q:c.n):'';s=s.replace(/\{n\}/g,c.n).replace(/\{f\}/g,c.f).replace(/\{x\}/g,c.x).replace(/\{q\}/g,c.q);return/\{/.test(s)?[]:[{t:CM.dev(s),p:own}]}
  const h1=l=>l=='hi'?'गेंदबाज़':'The bowler';
  const CORE=/^(six|four|runs|dot|out|bowled|appeal|notout|review|drop|close|live|back|start|over|newbat|wide|reply|chat)$/;
  // one breath, one recording: of the parts of a turn, keep the one that carries it. Scores were spliced, so they wait for a proper take
  function one(L,first){const N=L.map((p,i)=>i).filter(i=>L[i].d===undefined&&!(L[i-1]&&L[i-1].d!==undefined)&&!(L[i+1]&&L[i+1].d!==undefined)).map(i=>L[i]);if(N.length<2)return N;const nm=N.find(p=>p.p);return[first&&nm?nm:N.reduce((a,b)=>b.t.length>a.t.length?b:a)]}
  // every sentence of a line is spoken, because the answer may be about any of them. Scores were spliced in, so those parts are left out
  const every=L=>L.filter((p,i)=>p.d===undefined&&!(L[i-1]&&L[i-1].d!==undefined)&&!(L[i+1]&&L[i+1].d!==undefined));
  const slug=n=>/बल्ले|गेंदबाज़|batter|bowler/i.test(n)||!n?'any':n.split(' ')[0].toLowerCase();
  // ---------- on the phone
  let lost=false,man=null,on=false,V='';const packs={},want=[];let busy=0,src=[],bus=null,token=0,ready=null;
  const has=()=>on;
  async function get(id){if(packs[id])return packs[id];return packs[id]=(async()=>{const u='voices/'+id+'.bin?v='+V;let c=null,r=null;try{c=await caches.open('nn-voices');r=await c.match(u)}catch{}if(!r){r=await fetch(u);if(!r.ok)throw Error(id+' '+r.status);if(c)c.put(u,r.clone()).catch(()=>{})}const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);return{b,at:4+n,ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))}})().catch(e=>{delete packs[id];throw e})}
  function next(){while(busy<2&&want.length){const id=want.shift();if(packs[id])continue;busy++;get(id).catch(()=>{}).finally(()=>{busy--;next()})}}
  const load=(ids,first)=>{const a=ids.filter(i=>man&&man.packs.includes(i)&&!packs[i]);if(first)want.unshift(...a);else want.push(...a);next()};
  // everything this match is likely to need, most urgent first
  // is this very take on the phone already? null while its pack is still on the way
  const own=id=>!!(man&&man.sets&&man.sets.includes(id));
  // the romantic pair, the funny pair and the everyday pair are three different couples: the shouts every style shares come from the couple of that style
  const DUO={romance:'-love',funny:'-fun',cuss:'-fun'},duo=(l,p,style)=>{const id='take-'+l+p,d=DUO[style];return d&&own(id+d)?id+d:id};
  const pk={};const take=(id,k)=>{const p=pk[id];if(!p){if(man&&man.sets&&!own(id)&&id!='take-fx')return false;get(id).then(q=>{pk[id]=q}).catch(()=>{});return null}return!!p.ix[k]};
  function warm(style,langs,names,bowlers){if(!on)return;if(man.take){if(man.fx)take('take-fx','');for(const l of langs)for(const p of[duo(l,'',style),'take-'+l+'-'+style,duo(l,'-names',style)])take(p,'');return}if(typeof STORY!='undefined'&&STORY.en[style])for(const l of langs)get('story-'+l+'-'+style).catch(()=>{});const a=[];for(const l of langs){for(const n of names){const q=man.packs.includes(l+'-n-'+slug(n))?slug(n):'any';a.push(l+'-n-'+q,l+'-n-'+q+'-'+style)}for(const n of bowlers)a.push(l+'-k-'+slug(n),l+'-k-'+slug(n)+'-'+style)}for(const l of langs)a.push(l+'-num0');for(const e of['start','four','six','out','bowled','bhit','bwkt','dot','runs','drop','close','appeal','notout','chat'])for(const l of langs)a.push(l+'-'+style+'-'+e);for(const l of langs)a.push(...man.packs.filter(p=>p.startsWith(l+'-g-')),...man.packs.filter(p=>p.startsWith(l+'-'+style+'-')));for(const l of langs)for(const n of names)a.push(l+'-n-'+slug(n)+'-r');load([...new Set(a)])}
  function init(){if(ready)return ready;return ready=(async()=>{if(window.claude||!/^http/.test(location.protocol)||!window.fetch)return false;try{const r=await fetch('voices/index.json?v='+VER);if(!r.ok)return false;man=await r.json();V=man.v;on=true;try{for(const q of await(await caches.open('nn-voices')).keys())if(!q.url.endsWith('v='+V))(await caches.open('nn-voices')).delete(q)}catch{}return true}catch{return false}})()}
  // where a part lives: names and numbers say so themselves, the rest is in the list
  function find(who,l,p){if(p.d!==undefined)return p.d>=0&&p.d<=250?{id:l+'-num'+(p.d<100?0:1),k:who+''+p.d}:null;const k=key(who,p.t);if(p.num)return{id:'hi-num'+Math.min(4,Math.floor(p.v/40)),k};if(p.p){const b=l+(p.b?'-k-':'-n-')+slug(p.p);return{ids:[b,b+'-'+CM.st.style,b+'-r'],k}}const i=man.at[k];return i===undefined?null:{id:man.packs[i],k}}
  const limit=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('slow')),ms))]);
  async function clips(t,C){const l=t.hi?'hi':'en',out=[];if(t.tp){let p;try{p=await limit(get(t.tp[0]),6000)}catch{lost=true;return[]}const e=p.ix[t.tp[1]];return e?[{b:p.b.slice(p.at+e[0],p.at+e[0]+e[1])}]:[]}if(t.sk){let p;try{p=await limit(get('story-'+t.sl+'-'+CM.st.style),6000)}catch{lost=true;return[]}const e=p.ix[t.sk];return e?[{b:p.b.slice(p.at+e[0],p.at+e[0]+e[1])}]:[]}for(const raw of t.all?t.raw:t.raw.slice(-1)){let ok=[];const cut=t.hi?turn:(r,c)=>every(parts(r,false,c)),real=cut(raw,C),any=cut(raw,{...C,n:GEN[l][0],f:GEN[l][1],k:h1(l),x:GEN[l][0],q:GEN[l][0]});
      for(let i=0;i<real.length;i++){let c=null;for(const p of real[i].p&&any.length==real.length?[real[i],any[i]]:[real[i]]){const f=find(t.who,l,p);if(!f)continue;for(const id of f.ids||[f.id]){if(!id||!man.packs.includes(id))continue;let pk;try{pk=await limit(get(id),3500)}catch{lost=true;continue}const e=pk.ix[f.k];if(e){c={b:pk.b.slice(pk.at+e[0],pk.at+e[0]+e[1]),n:real[i].d!==undefined};break}}if(c)break}ok.push(c)}
      // half a sentence is worse than none: numbers need both neighbours
      if(real.some(p=>p.d!==undefined)&&ok.some(x=>!x))ok=ok.filter((x,i)=>x&&!x.n&&!(real[i-1]&&real[i-1].d!==undefined)&&!(real[i+1]&&real[i+1].d!==undefined));out.push(...ok.filter(Boolean))}return out}
  async function say(t,C){const my=++token;lost=false;audio();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}if(!AC)throw Error('no audio');const L=await clips(t,C);if(my!=token)return'cut';if(!L.length)return lost?'none':'skip';const bufs=await Promise.all(L.map(c=>AC.decodeAudioData(c.b)));if(my!=token)return'cut';
    if(!bus){bus=AC.createDynamicsCompressor();bus.threshold.value=-12;bus.ratio.value=6;bus.attack.value=.004;bus.release.value=.15;bus.connect(MIX)}
    // the commentary box: a hand-held microphone and a small room, so that they sit in the ground and not on top of it
    if(!box){box=AC.createBiquadFilter();box.type='highpass';box.frequency.value=105;const q=AC.createBiquadFilter();q.type='peaking';q.frequency.value=2700;q.Q.value=.9;q.gain.value=2.5;box.connect(q);q.connect(bus);const n=AC.sampleRate*.24|0,ir=AC.createBuffer(2,n,AC.sampleRate);for(const c of[0,1]){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/AC.sampleRate*24)*(i<AC.sampleRate*.004?0:1)}const rv=AC.createConvolver(),rg=AC.createGain();rv.buffer=ir;rg.gain.value=.16;q.connect(rv);rv.connect(rg);rg.connect(bus)}
    const m=t.m||{rate:1,vol:.9},big=t.tp&&/^(six|out|bowled|win|mwin)$/.test(t.k),rate=t.tp?(big?1.018:1)+(Math.random()-.5)*.024:Math.max(.95,Math.min(1.1,1+(m.rate-1)*.35)),g=AC.createGain();g.gain.value=(.55+.4*m.vol)*(big?1.14:t.tp&&t.chat?.94:1);g.connect(t.tp?box:bus);let at=AC.currentTime+.03;duck(true,t.tp);
    return new Promise(done=>{let over=0;const end=z=>{if(!over){over=1;if(cur_&&cur_.end==end)cur_=null;done(z)}},mine=[];cur_={g,mine,end};bufs.forEach((b,i)=>{const d=b.getChannelData(0);let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<.012)a++;while(z>a&&Math.abs(d[z])<.012)z--;a=Math.max(0,a-200);z=Math.min(d.length-1,z+500);const s=AC.createBufferSource(),len=(z-a)/b.sampleRate/rate;s.buffer=b;s.playbackRate.value=rate;s.connect(g);if(!i&&t.fx&&t.fx[2]=='start')fx(t.fx[0],t.fx[1],at);s.start(at,a/b.sampleRate,(z-a)/b.sampleRate);at+=len+(L[i].n||L[i+1]&&L[i+1].n?.03:CM.st.style=='boring'?.3:.06);src.push(s);mine.push(s);const last=i==bufs.length-1;
      s.onended=()=>{src=src.filter(x=>x!=s);if(!src.length)duck(false);if(last)end('ok')};
      if(last){const over_=Math.min(t.ov>0?t.ov:0,len*.3);if(t.fx&&t.fx[2]=='end')fx(t.fx[0],t.fx[1],at-.06-Math.min(.18,len*.1));if(over_>.03)setTimeout(()=>end('ok'),Math.max(0,(at-.06-over_-AC.currentTime)*1000))}})})}
  // a laugh, a gasp, a sigh: laid over whatever is being said, a little further from the microphone
  let box=null,cur_=null,lastFx='';function fx(kind,who,at){const p=pk['take-fx'];if(!p)return false;const a=Object.keys(p.ix).filter(k=>k.startsWith(who+kind)),b=a.length>1?a.filter(k=>k!=lastFx):a;if(!b.length)return false;const k=lastFx=b[Math.floor(Math.random()*b.length)],e=p.ix[k];AC.decodeAudioData(p.b.slice(p.at+e[0],p.at+e[0]+e[1])).then(B=>{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=B;s.playbackRate.value=1+(Math.random()-.5)*.06;g.gain.value=.55;s.connect(g);g.connect(box||bus);src.push(s);s.onended=()=>{src=src.filter(x=>x!=s);if(!src.length)duck(false)};s.start(Math.max(AC.currentTime,at))}).catch(()=>{});return true}
  // somebody has to stop in the middle of a word because something has happened
  function cut(){const c=cur_;if(!c||!AC)return;cur_=null;const t=AC.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t+.05,.045);for(const s of c.mine)try{s.stop(t+.32)}catch{}c.end('cutoff')}
  function stop(){token++;cur_=null;for(const s of src)try{s.stop()}catch{}src=[];duck(false)}
  // ---------- on the build machine: every part that can ever be asked for
  function all(own,opp){const J=new Map(),at={};const add=(who,l,p,pack,k)=>{if(p.d!==undefined)return;const sty=/^..-(funny|serious|boring|argue|cuss|romance)-/.exec(pack),id=p.p?l+(p.b?'-k-':'-n-')+slug(p.p)+(sty?'-'+sty[1]:p.b||CORE.test(k)?'':'-r'):pack,kk=key(who,p.t),old=J.get(kk+id);if(!old)J.set(kk+id,{id,k:kk,who,l,t:p.t,e:k})};
    const ctx=(l)=>{const h=l=='hi',cx=[],G2={n:GEN[l][0],f:GEN[l][1]},me=['Riya XI',h?'मेज़बान टीम':'The home side'],tm=['Lakeside XI',h?'मेहमान टीम':'The visitors'],kb=BOWL.map(b=>b.n.split(' ')[0]);
      const nm=p=>({n:cap(p.name.split(' ')[0]),f:cap(p.name),sex:p.sex});
      for(const a of[...own.map(nm),{...G2,sex:'she'},{...G2,sex:'he'}])for(const k of[...kb,h1(l)])for(const i of[0,1])if(i||a.n=='Riya')cx.push({side:'bat',...a,k,x:a.n==G2.n?a.n:a.f,q:a.f,me:me[i],tm:tm[i]});else cx.push({side:'bat',...a,k,x:a.n==G2.n?a.n:a.f,q:a.f,me:me[1],tm:tm[0]});
      for(const a of[...opp.map(nm),{...G2,sex:'he'},{...G2,sex:'she'}])cx.push({side:'bowl',...a,k:kb[0],x:a.f,q:a.f,me:me[0],tm:tm[0]});
      for(const a of own.map(nm))cx.push({side:'bowl',...G2,sex:'he',k:a.n,x:'',q:'',me:me[0],tm:tm[0]});return cx};
    const C={en:ctx('en'),hi:ctx('hi')};
    const line=(l,s,pack,e)=>{const h=l=='hi',w=CM.starts(s);s.split('|').forEach((raw,i)=>{for(const who of w>=0?[(w+i)%2]:[0,1]){const named=/\{(n|f|k|x|q|me|tm)\}/.test(raw),use=[...new Set((raw.match(/\{(n|f|k|x|q|me|tm)\}/g)||[]).map(q=>q.slice(1,-1)))],L=named?[...new Map(C[l].map(c=>[c.side+c.sex+use.map(u=>c[u]).join(),c])).values()]:[C[l][0],{...C[l][0],sex:C[l][0].sex=='he'?'she':'he'}];for(const c of L)for(let z=0;z<(/\{(pace|speed)\}/.test(raw)?3:1);z++)for(const p of parts(raw.trim(),h,{...c,pace:z,speed:z}))add(who,l,p,pack,i?'reply':e)}})};
    const T=CM.lines();
    // Hindi, whole turns
    {const put=(who,raw,c,pack,e)=>{for(const p of turn(raw,c)){const id=p.p?'hi-n-'+slug(p.p)+(CORE.test(e)||e=='air'||e=='gnd'?'':'-r'):p.num?'hi-num'+Math.min(4,Math.floor(p.v/40)):pack,k=key(who,p.t);J.set(id+k,{id,k,who,l:'hi',t:p.t,e})}};
      const nm=(p,side)=>({side,n:cap(p.name.split(' ')[0]),f:cap(p.name),x:cap(p.name),q:cap(p.name),sex:p.sex}),g=GEN.hi[0],W=[...own.map(p=>nm(p,'bat')),...opp.map(p=>nm(p,'bowl')),{side:'any',n:g,f:g,x:g,q:g,sex:'he'},{side:'any',n:g,f:g,x:g,q:g,sex:'she'}],side={lose:'bat',win:'bat',mwin:'bat',mlose:'bat',mtie:'bat',wonbat:'bat',lostbat:'bat',inn2bat:'bat',wonbowl:'bowl',lostbowl:'bowl',inn2bowl:'bowl',start:'bat',roast:'bat',roast2:'bat',review:'bat'};
      for(const e in HC)HC[e].forEach((s,i)=>{const who=i%2;if(NM.test(s)){for(const c of W)if(c.side=='any'||!side[e]||side[e]==c.side||/^m/.test(e))put(who,s,c,'',e in{wonbat:1,lostbat:1,inn2bat:1,wonbowl:1,lostbowl:1,inn2bowl:1}?'start':e)}else for(let n=0;n<=(e=='wk'?10:e=='need'?60:160);n++)put(who,s,{sex:'he',num:()=>n},'hi-g-over',e)});
      const text=(s,pack,e,fix)=>{const w=CM.starts(s);s.split('|').forEach((r,i)=>{if(CM.pure(r))for(const who of fix!==undefined?[(fix+i)%2]:w>=0?[(w+i)%2]:[0,1])for(const sex of['he','she'])put(who,r.trim(),{sex},pack,i||fix!==undefined?'reply':e)})};
      for(const st in T.LINES.hi)for(const e in T.LINES.hi[st])for(const s of T.LINES.hi[st][e])if(CM.pure(s))text(s,'hi-'+st+'-'+e,e);
      for(const st in T.BOWLX.hi)for(const e in T.BOWLX.hi[st])for(const s of T.BOWLX.hi[st][e])if(CM.pure(s))text(s,'hi-'+st+'-b'+e,e=='hit'?'four':'out');
      for(const e in T.EVERY.hi)for(const s of T.EVERY.hi[e]){const r=s.split('|').slice(1).join('|');if(r&&CM.pure(r))text(r,'hi-g-'+e,'reply')}
      for(const e in T.TOSS_IN.hi)for(const s of T.TOSS_IN.hi[e])text(s.split('|').slice(1).join('|'),'hi-g-start','reply',1);
      for(const e in T.BC)for(const s of T.BC[e])if(CM.pure(s))text(s,'hi-cuss-x'+e,e)}
    for(const l of['en']){for(const st in T.LINES[l])for(const e in T.LINES[l][st])for(const s of T.LINES[l][st][e])line(l,s,l+'-'+st+'-'+e,e);for(const st in T.BOWLX[l])for(const e in T.BOWLX[l][st])for(const s of T.BOWLX[l][st][e])line(l,s,l+'-'+st+'-b'+e,e=='hit'?'four':'out');
      for(const e in T.EVERY[l])for(const s of T.EVERY[l][e])line(l,s,l+'-g-'+e,e);for(const e in T.LEAD_IN[l])for(const s of T.LEAD_IN[l][e])line(l,s,l+'-g-'+e,e);for(const e in T.TEAM_IN[l])for(const s of T.TEAM_IN[l][e])line(l,s,l+'-g-'+e,e);
      for(const s of[...T.LIVE[l],...T.LIVE_LONG[l],...T.FREE_OVER[l]])line(l,s,l+'-g-live','live');for(const e in T.TOSS_IN[l])for(const s of T.TOSS_IN[l][e])line(l,s,l+'-g-start','start');for(const e in T.DUEL_IN[l])for(const s of T.DUEL_IN[l][e])line(l,s,l+'-g-duel',e);
      for(const e in T.CALL[l])for(const s of T.CALL[l][e])line(l,s,l+'-g-'+e,e);for(const e in T.SHOT[l])for(const s of T.SHOT[l][e])line(l,s,l+'-g-shot',e=='air'?'four':'runs');for(const s of T.LINK[l])line(l,s,l+'-g-live','chat')}
    for(const l of['en'])for(const who of[0,1])for(let n=0;n<=250;n++)J.set(l+who+n,{id:l+'-num'+(n<100?0:1),k:who+''+n,who,l,t:''+n,e:'num'});
    return[...J.values()]}
  const cap=x=>(x||'').toLowerCase().replace(/(^|\s)\S/g,y=>y.toUpperCase());
  return{init,has,take,own,duo,cut,fx,get nat(){return!!(on&&man&&man.take)},say,stop,warm,all,parts,get man(){return man},get packs(){return packs}}})();
// the crowd steps back a little while somebody is talking
const HUSHED=.36;function duck(on,near){if(!AC||!crowdM)return;crowdM.gain.setTargetAtTime(on?HUSHED*(near?.86:.6):HUSHED,AC.currentTime,on?.12:.5)}
//@0.27.0
