'use strict';
// ---------- clips: the best shot or the worst dismissal, filmed again as a 9:16 video with stadium sound
// Claude's voices play outside the page and never reach it, so a clip carries the crowd, the bat and the stumps but no commentators.
let MIX=null; // every sound goes through this one gain, so a clip can listen in
const CLIP=(()=>{const el=i=>document.getElementById(i),W=720,H=1280,FONT='"Saira Condensed","Arial Narrow",sans-serif';
  let reel=null,HL={},on=null,DL=null,url=null,blob=null,ext='mp4',got='best',acc=0;
  // ---------- while a ball is live, keep every frame of it
  function ball(){reel={fr:[],T:0,hit:-1,brk:-1,pad:-1,res:-1,stop:false,meta:null,sc:null};acc=1}
  function film(dt){const r=reel;if(!r||r.stop||!D)return;const q=G.q&&G.q[0];if(G.st=='scene'||q&&q.go&&q.f){r.stop=true;return}if(D.t<-1.05)return;
    r.T+=dt;acc+=dt;const n=r.fr.length;if(r.hit<0&&G.st=='field')r.hit=n;if(r.brk<0&&broke>0)r.brk=n;if(r.pad<0&&B&&B.pad)r.pad=n;
    if(acc<.0155&&r.hit!=n&&r.brk!=n)return;acc=0;if(n>700){r.stop=true;return}
    r.fr.push({T:r.T,f:tape[tape.length-1],c:S.cam,t:D.t,u:RN.used,s:RN.s,st:G.st})}
  function mark(r,txt,sub){if(!reel||reel.fr.length<20)return;const w=r=='W';reel.res=reel.fr.length-1;
    const ub=G.side=='bowl';reel.sc=ub?(w?{k:'best',v:({BOWLED:260,LBW:235,'RUN OUT':215}[txt]||225)}:r>=4?{k:'worst',v:r==6?60+(parseInt(sub)||70)/10:40}:null):w?{k:'worst',v:({BOWLED:100,'RUN MIX':92,LBW:86}[txt]||80)+max(0,20-G.br)}:r>=4?{k:'best',v:r==6?200+(parseInt(sub)||70):100+G.streak}:r>0?{k:'best',v:10+r}:null;
    const cb=ub&&G.card&&G.card.bowl[MATCH.bowlerName()]||{w:0,r:0};reel.meta={r,txt,sub,ub,hero:ub?MATCH.bowler():star.pl,tw:S.twin0,own:MEN[0].o.pl,fig:(cb.w+(w&&txt!='RUN OUT'?1:0))+' for '+(cb.r+(w?0:r)),pl:star.pl,op:MEN[PT].o.pl,lone:S.lone,bw:G.bw,bn:MATCH.bowlerName(),kmh:D.kmh,hit:W?W.hit:0,runs:G.br,balls:G.bb,out:G.pout?G.oname:G.name}}
  // the best few moments of a match, each cut down to about two seconds
  let TOP=[],seq=0;function note(r){if(!r.sc||r.sc.k!='best'||r.meta.r===0||r.meta.r>0&&r.meta.r<4)return;const F=r.fr,k=r.brk>=0&&r.meta.r=='W'?r.brk:r.hit>=0?r.hit:r.brk>=0?r.brk:r.pad>=0?r.pad:max(0,r.res-30),a=max(0,k-46),b=min(F.length,max(k+75,min(r.res+20,k+110))),z=i=>i<0?-1:i-a;TOP.push({fr:F.slice(a,b),T:r.T,hit:z(r.hit),brk:z(r.brk),pad:z(r.pad),res:Math.min(b-a-1,z(r.res)),key:k-a,meta:r.meta,sc:r.sc,n:seq++});if(TOP.length>5){let w=0;TOP.forEach((q,i)=>{if(q.sc.v<TOP[w].sc.v)w=i});TOP.splice(w,1)}}
  function close(){const r=reel;reel=null;if(!r||!r.sc)return;note(r);const o=HL[r.sc.k];if(!o||r.sc.v>=o.sc.v)HL[r.sc.k]=r}
  const clear=()=>{HL={};reel=null;TOP=[];seq=0};
  // ---------- the edit: face, the ball as it happened, slow motion, reaction
  function cut(r,k){const F=r.fr,n=F.length,a=max(0,F.findIndex(f=>f.t>=-.75)),b0=r.res<0?n-1:r.res;let b=b0;while(b<n-1&&F[b].T-F[b0].T<.8)b++;
    const key=r.brk>=0&&r.meta.r=='W'?r.brk:r.hit>=0?r.hit:r.brk>=0?r.brk:r.pad>=0?r.pad:max(a,b0-30),long=F[b].T-F[a].T,rate=max(1,long/6.2);
    const A=1.9,Bt=long/rate,C=2.3,E=3.3;return{a,b,key:min(key,n-1),rate,A,B:A+Bt,C:A+Bt+C,end:A+Bt+C+E}}
  const idx=(F,T0)=>{let l=0,h=F.length-1;while(l<h){const m=(l+h+1)>>1;F[m].T<=T0?l=m:h=m-1}return l};
  function put(fr,m){show(fr.f);star.pl=m.pl;star.bare=false;S.twin0=m.tw;MEN[0].o.pl=m.own;S.star=true;S.men=true;S.lone=m.lone;const mv=fr.u||star.y||star.x||star.z||star.yw;solve(pose,fr.u?[.42*(1-ss(0,.06,fr.s)),0,0]:S.base,fr.u?toLocal(look,{x:star.x,z:star.z,yw:star.yw,s:1}):look,star,mv?mm(T(star.x,star.y||0,star.z),RY(star.yw)):null);
    MEN.forEach(q=>{q.on=true;if(q.P)placeMan(q)});setStumps(0)}
  function alone(P,m){star.pl=m.hero;star.bare=m.ub;S.twin0=false;S.star=true;S.men=false;S.lone=false;S.ball.on=0;broke=0;star.x=star.z=star.yw=star.y=0;S.ufo=S.rov=null;setStumps(0);pose=P;solve(P,S.base,look,star)}
  // sets the stadium up for one moment of the clip; the same moment always gives the same picture
  function pictureAt(o,t){const{r,c,k}=o,m=r.meta,F=r.fr;S.spr=[];S.mark=[0,0,0,0];S.dof=0;S.focus=null;S.cheer=min(1,cheer*1.6);
    if(t<c.A){const P=blend(PS.hero,PS.hero,0),u=t/c.A,a=.30-.42*u,d=2.45-.30*u,h=[.42,1.45,.05];look=[h[0]+sin(a)*d,1.5,h[2]+cos(a)*d];alone(P,m);S.dof=1;S.cam={e:look,c:[h[0],1.30,h[2]],f:31};return'in'}
    if(t<c.B){const i=min(c.b,idx(F,F[c.a].T+(t-c.A)*c.rate)),f=F[i];put(f,m);S.cam=f.c;comet(F,i);o.i=i;return'live'}
    if(t<c.C){const T0=F[c.key].T-.34+(t-c.B)*.40,i=clamp(idx(F,T0),c.a,c.b),f=F[i],u=(t-c.B)/(c.C-c.B);put(f,m);o.i=i;S.dof=1;
      if(m.txt=='RUN MIX'){const z=f.f.e?17.68:0;S.dof=0;S.cam={e:[7.4-u,1.35,z+(f.f.e?-.8:.8)],c:[.5,.75,z+(f.f.e?.4:-.4)],f:34}}
      else if(m.r=='W'&&r.brk>=0)S.cam={e:[-2.5+u*.8,1.05,3.5-u*.5],c:[.16,.78,-.35],f:36};
      else S.cam=o.alt?{e:[3.0-u*.9,.95,3.0+u*.5],c:[.05,1.05,.2],f:35}:{e:[-2.2+u*.8,1.28,3.9-u*.7],c:[.12,1.04,.25],f:33};S.focus=[.2,1,0];return'slow'}
    const w=k=='worst',Q=blend(w?PS.sad:PS.cheer,w?PS.sad:PS.cheer,0),q=t-c.C;if(!w){const j=abs(sin(q*4.2));Q.pel[1]+=j*.03;Q.grip[1]+=j*.09;Q.lh=add(Q.lh,[0,sin(q*8.4)*.08,0])}
    const a=.16-q*.09,d=2.5-q*.10,e=[.42+sin(a)*d,1.44,.08+cos(a)*d];look=e;alone(Q,m);S.dof=1;S.cam={e,c:[.41,1.26,.08],f:32};return'end'}
  function comet(F,i){if(!S.ball.on||F[i].st=='run'||!F[i].f.on)return;const e=S.cam.e;for(let j=max(reelHit(F),i-44);j<=i;j++){const p=F[j].f.b,a=1-(i-j)/44,d=len(sub(p,e));if(F[j].st=='field'&&!F[j].u)S.spr.push(RED(p,.05+d*.0032,a*a))}const d=len(sub(S.ball.p,e));if(d>12)S.spr.push(RED(S.ball.p,.03+d*.0055,1))}
  const reelHit=F=>max(0,F.findIndex(f=>f.st!='run'));
  // ---------- the best moments one after the other: a title, up to five moments of a little over three seconds, and the score
  const IN=1.7,SEG=3.35,OUT=2.6;const topLen=n=>IN+SEG*n+OUT;
  function dress(m){star.pl=m.pl;MEN[PT].o.pl=m.op;sides(m.ub);setBowler(m.bw);prevHead=null;R.sway=[0,0,0]}
  function part(o,t){const n=o.top.length,i=t<IN?0:min(n-1,floor((t-IN)/SEG));if(o.at!=i){o.at=i;const r=o.top[i],F=r.fr,b=F.length-1;o.sub={r,k:'best',alt:i%2,lab:r.meta.txt+(r.meta.sub?', '+r.meta.sub:''),x:o.x,i:0,s:{},c:{a:0,b,key:r.key,rate:max(.8,(F[b].T-F[0].T)/1.75),A:0,B:1.75,C:SEG,end:SEG}};dress(r.meta)}return o.sub}
  function topFrame(o,t){const q=part(o,t),n=o.top.length,x=o.x,mid=t>=IN&&t<IN+SEG*n,tt=mid?t-IN-o.at*SEG:t<IN?0:SEG-.01;const ph=pictureAt(q,min(tt,SEG-.01));if(ph!='live'&&star.pl&&star.pl.hand=='l'){const c=S.cam;S.cam={...c,e:[-c.e[0],c.e[1],c.e[2]],c:[-c.c[0],c.c[1],c.c[2]]};if(S.focus)S.focus=[-S.focus[0],S.focus[1],S.focus[2]]}render();x.drawImage(cv,0,0,W,H);
    if(mid){letter(x,q,tt,ph);type(x,(o.at+1)+' of '+n,W-48,120,40,800,'#ffc24d','right',300);const u=clamp(tt/.16),v=clamp((SEG-tt)/.16);if(u<1||v<1){x.globalAlpha=(1-min(u,v))*.85;x.fillStyle='#fff1d8';x.fillRect(0,0,W,H);x.globalAlpha=1}cues(q,tt,ph);return}
    x.fillStyle='#170a12b0';x.fillRect(0,0,W,H);const e=o.end,u=1-(1-clamp((t<IN?t:t-IN-SEG*n)/.4))**3;x.globalAlpha=u;if(t<IN){dots(x,48,H*.36,120,26);type(x,'BEST',48,H*.36+190,190);type(x,'MOMENTS',48,H*.36+350,150,800,'#ffc24d');type(x,e.a,48,H*.36+430,46,700)}
    else{if(!o.s.end){o.s.end=1;roar(.9)}type(x,e.t,48,H*.40,84,800,'#ffc24d');type(x,e.s,48,H*.40+70,40,700);if(e.s2)type(x,e.s2,48,H*.40+122,40,700);dots(x,48,H*.40+170,26,78);x.fillStyle='#fff1d8';x.fillRect(74,H*.40+170,300,78);type(x,'NIGHT NETS CRICKET',94,H*.40+225,56,800,'#160b0a','left',260)}x.globalAlpha=1}
  const endCard=()=>{const m=G.mt,c=m&&m.c1,T_=q=>(q||'').trim();const sub=T_(el('sub')&&el('sub').textContent),i=sub.indexOf('. ');return{a:(VN.LIST[S.v]||[''])[0],t:T_(el('ttl')&&el('ttl').textContent)||'Night Nets Cricket',s:i>0?sub.slice(0,i+1):sub,s2:i>0?sub.slice(i+2):''}};
  // ---------- lettering
  const nm=s=>(s||'').toUpperCase();
  function type(x,s,cx,y,px,wt=800,col='#fff1d8',al='left',mw=W-96){x.textAlign=al;let f=px;do{x.font=`${wt} ${f}px ${FONT}`;f-=3}while(x.measureText(s).width>mw&&f>18);x.fillStyle=col;x.shadowColor='#0009';x.shadowBlur=18;x.fillText(s,cx,y);x.shadowBlur=0}
  function dots(x,X,Y,w,h){x.fillStyle='#a92a16';x.fillRect(X,Y,w,h);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle='#fff1d8';for(let a=0;a<w;a+=17)for(let b=0;b<h;b+=17){x.beginPath();x.arc(X+a+8+((b/17)%2?8:0),Y+b+8,2.7,0,7);x.fill()}x.restore()}
  function letter(x,o,t,ph){const{r,c,k}=o,m=r.meta,w=k=='worst',P=(m.ub&&(ph=='in'||ph=='end')?m.hero:m.pl)||NAINY,sh=x.createLinearGradient(0,H*.62,0,H);sh.addColorStop(0,'#170a1200');sh.addColorStop(1,'#170a12e6');x.fillStyle=sh;x.fillRect(0,H*.62,W,H*.38);
    const base=H-250; // clear of the buttons that Reels and Shorts lay over a video
    if(ph=='in'){const u=1-(1-clamp(t/.45))**3;dots(x,48,base-168,14+90*u,20);type(x,nm(P.name),48,base-34,118);type(x,'No. '+P.num+(m.ub?', bowling to '+nice(m.pl.name):', facing '+m.bn),48,base+16,40,700)}
    else if(ph=='live'||ph=='slow'){const T0=ph=='live'?r.fr[o.i].T:1e9,done=r.res>=0&&T0>=r.fr[r.res].T;x.fillStyle='#1c1020e6';x.fillRect(48,base-2,470,72);dots(x,48,base-2,22,72);type(x,nm(P.name),88,base+30,33,800,'#fff1d8','left',410);type(x,ph=='slow'?(o.lab||'Slow motion'):(m.ub?nice(m.hero.name):m.bn)+', '+m.kmh+' km/h',88,base+59,26,500,'#ffc24d','left',410);
      if(done&&ph=='live'){const u=clamp((T0-r.fr[r.res].T)/.16),big=m.txt.length<7?230:120;x.save();x.translate(W/2,H*.40);x.scale(1.5-.5*u,1.5-.5*u);x.globalAlpha=u;type(x,m.txt,0,0,big,800,w?'#ff5a3c':'#ffc24d','center',W-80);x.restore();if(u>=1&&m.sub)type(x,m.sub,W/2,H*.40+54,42,700,'#fff1d8','center')}}
    else{const q=t-c.C,u=1-(1-clamp(q/.35))**3;x.globalAlpha=u;type(x,m.ub?(w?'Hit for '+(m.r==6?'six':'four'):m.txt):w?m.txt:m.r==6?m.sub:m.txt,48,base-128,w?110:104,800,w?'#ff5a3c':'#ffc24d');type(x,m.ub?nm(m.hero.name)+'  '+m.fig:nm(w?m.out:P.name)+'  '+m.runs+' off '+m.balls,48,base-62,58);x.globalAlpha=1;const v=clamp((q-.7)/.3);x.globalAlpha=v;dots(x,48,base-34,26,78);x.fillStyle='#fff1d8';x.fillRect(74,base-34,300,78);type(x,'NIGHT NETS CRICKET',94,base+21,56,800,'#160b0a','left',260);x.globalAlpha=1}}
  // ---------- sound that goes with the picture
  function cues(o,t,ph){const{r,c}=o,m=r.meta,once=(n,f)=>{if(!o.s[n]){o.s[n]=1;f()}};if(ph=='live'){const f=r.fr[o.i];
      if(f.t>=0)once('rel',()=>hitS(700,.35,.10));if(r.hit>=0&&o.i>=r.hit)once('hit',()=>crack([0,.45,.8,1][m.hit]||.4));if(r.brk>=0&&o.i>=r.brk)once('brk',()=>{hitS(1500,1.1,.12);tone(520,.4,.1,260,'triangle')});
      if(r.res>=0&&o.i>=r.res)once('res',()=>{if(o.k=='worst'){roar(.35);tone(220,.2,.5,120,'triangle')}else roar(m.r==6?1:.8)})}
    if(ph=='slow'&&o.i>=c.key)once('slow',()=>{if(r.brk>=0&&m.r=='W')hitS(520,.9,.5);else{tone(150,.6,.5,60);hitS(420,.5,.5,'lowpass')}});if(ph=='end')once('end',()=>o.k=='worst'?tone(300,.16,.9,140,'triangle'):roar(.8))}
  function frame(o,t){const ph=pictureAt(o,t);if(ph!='live'&&star.pl&&star.pl.hand=='l'){const c=S.cam;S.cam={...c,e:[-c.e[0],c.e[1],c.e[2]],c:[-c.c[0],c.c[1],c.c[2]]};if(ph!='slow'){look=S.cam.e;solve(pose,S.base,look,star)}if(S.focus)S.focus=[-S.focus[0],S.focus[1],S.focus[2]]}render();const x=o.x;x.drawImage(cv,0,0,W,H);letter(x,o,t,ph);return ph}
  function tick(dt){const o=on;if(!o)return;o.t+=dt;S.t+=dt;cheer=max(0,cheer-dt*.32);S.flash=0;S.glow=1;if(o.t>=o.c.end){stop(true);return}if(o.top)topFrame(o,o.t);else{const ph=frame(o,o.t);cues(o,o.t,ph)}
    el('clb').style.width=o.t/o.c.end*100+'%';el('cls').textContent='Filming, '+Math.ceil(o.c.end-o.t)+' s left'}
  // ---------- recording
  const TYPES=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  let hold0=null;
  const enter=()=>{hold0={pose,pl:star.pl,op:MEN[PT].o.pl,bw:G.bw,lone:S.lone,tw:S.twin0,own:MEN[0].o.pl,ub:S.ubowl};document.body.classList.add('clipping');CM.pause(true)};
  const leave=()=>{if(!hold0)return;const h=hold0;hold0=null;document.body.classList.remove('clipping');star.pl=h.pl;MEN[PT].o.pl=h.op;S.lone=h.lone;sides(h.ub);S.twin0=h.tw;MEN[0].o.pl=h.own;star.bare=false;setBowler(h.bw);pose=cur=h.pose;S.ball.on=0;broke=0;trail=[];prevHead=null;S.spr=[];CM.pause(false)};
  const begin=k=>{if(k=='top'){const o={top:TOP.slice().sort((a,b)=>a.n-b.n),k,c:{end:topLen(TOP.length)},t:0,s:{},at:-1,end:endCard(),x:el('clc').getContext('2d',{alpha:false})};return o}const r=HL[k],o={r,k,c:cut(r,k),t:0,i:0,s:{},x:el('clc').getContext('2d',{alpha:false})};star.pl=r.meta.pl;MEN[PT].o.pl=r.meta.op;sides(r.meta.ub);setBowler(r.meta.bw);prevHead=null;R.sway=[0,0,0];return o};
  function open(k){if(k=='top'&&TOP.length<2)k='best';if(k!='top'&&!HL[k])k=HL.best?'best':'worst';if(k!='top'&&!HL[k]||on)return;got=k;audio();if(!hold0)enter();drop();el('cl').hidden=false;el('clv').hidden=true;el('clc').hidden=false;el('clsv').hidden=el('clr').hidden=true;el('clp').hidden=false;el('cln').textContent='';el('clh').textContent=k=='top'?'Best moments':k=='best'?'Best shot':'Worst moment';
    for(const q of['best','worst']){el('cl'+q).hidden=!(HL.best&&HL.worst);el('cl'+q).setAttribute('aria-pressed',q==k)}
    const o=begin(k),type=window.MediaRecorder&&el('clc').captureStream?TYPES.find(q=>{try{return MediaRecorder.isTypeSupported(q)}catch{return false}}):null;
    if(!type){el('cln').textContent='This browser can play the clip but not record it. Your phone\'s own screen recorder will catch it.'}
    else try{const st=el('clc').captureStream(30);if(AC){o.dest=AC.createMediaStreamDestination();MIX.connect(o.dest);for(const q of o.dest.stream.getAudioTracks())st.addTrack(q);crowdG.gain.cancelScheduledValues(AC.currentTime);crowdG.gain.setTargetAtTime(.05,AC.currentTime,.1)}
      const parts=[],mr=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:6e6,audioBitsPerSecond:128e3});o.mr=mr;ext=type.includes('mp4')?'mp4':'webm';mr.ondataavailable=e=>e.data&&e.data.size&&parts.push(e.data);mr.onerror=()=>{o.bad=1};
      mr.onstop=()=>{st.getTracks().forEach(q=>q.stop());if(o.dest)try{MIX.disconnect(o.dest)}catch{}if(!o.keep)return;blob=new Blob(parts,{type:type.split(';')[0]});if(!blob.size||o.bad){el('cln').textContent='The recording did not work this time. Try filming it again.';return}
        url=URL.createObjectURL(blob);const v=el('clv');v.src=url;v.hidden=false;el('clc').hidden=true;const can=DL||WEB;el('clsv').hidden=!can;const odd=ext=='webm'||/vp0?[89]|av01/i.test(mr.mimeType||'');el('cln').textContent=can?(odd?'This browser saves video in a format that WhatsApp may not play. Try the game in your phone\'s main browser if it does not send.':''):'Press and hold the video to save it.';v.play().catch(()=>{})};mr.start(500)}catch(e){console.error(e);el('cln').textContent='This browser could not record the clip.'}
    o.top?topFrame(o,0):frame(o,0);on=o}
  function stop(keep){const o=on;on=null;if(!o)return;o.keep=keep;el('clp').hidden=true;el('clr').hidden=false;if(o.mr&&o.mr.state!='inactive')try{o.mr.stop()}catch{}}
  const drop=()=>{const v=el('clv');v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);url=blob=null};
  function shut(){stop(false);drop();el('cl').hidden=true;leave()}
  const fileName=()=>{if(got=='top')return'Night Nets Cricket best moments.'+ext;const m=HL[got].meta;return('Night Nets Cricket '+nm((m.hero||NAINY).name)+' '+m.txt).replace(/[^\p{L}\p{N} ._-]/gu,'')+'.'+ext};
  // on an ordinary web page: the phone's own share sheet, or a plain download where there is none
  async function webSave(){const f=new File([blob],fileName(),{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f],text:'Night Nets Cricket '+LINK});return}catch(e){if(e.name=='AbortError')return}
    const a=document.createElement('a');a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();el('cln').textContent='Saved to your downloads.'}
  async function save(){if(blob&&WEB)return webSave();if(!DL||!blob)return;try{await DL.save({filename:fileName(),data:blob});el('cln').textContent='Done.'}catch(e){const c=e&&e.code;el('cln').textContent=c=='declined'?'':c=='rate_limited'?'One moment, then try again.':c=='host_unavailable'?'This app cannot save files. Open the game in your browser to save the clip.':'It could not be saved here. Try opening the game in your browser.'}}
  function init(){window.claude?.use?.('downloads').then(d=>{DL=d;if(blob)el('clsv').hidden=!d}).catch(()=>{});el('clx').onclick=shut;el('clsv').onclick=save;el('clr').onclick=()=>open(got);el('mktop').onclick=()=>open('top');for(const q of['best','worst']){el('cl'+q).onclick=()=>{if(q!=got||!on){stop(false);open(q)}};el('mk'+q).onclick=()=>open(q)}
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('cl').hidden){e.preventDefault();shut()}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&on){stop(false);el('cln').textContent='Filming stopped because the game was in the background. Film it again when you are ready.'}})}
  return{get reel(){return reel},ball,film,mark,close,clear,tick,init,open,shut,begin,frame,cut,get on(){return on},get HL(){return HL},get TOP(){return TOP},topFrame,get blob(){return blob}}})();
// ---------- challenges: the score, the overs and the seed of every ball travel in the link, so a friend faces the same bowling
// outside Claude the game lives at its own address
const WEB=!window.claude&&/^http/.test(location.protocol),LINK=WEB?location.origin+location.pathname.replace(/index\.html$/,'')+(window.UNCUT?'?uncut':''):'https://claude.ai/artifact/MHLhSGrHMdzsxinhMpZopC';
const seeded=(a,b)=>{let s=(a*2654435761^(b+1)*1597334677)>>>0;return()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const DUEL=(()=>{const el=i=>document.getElementById(i),D1=l=>'abcdfgijkl'[l-1],D2=c=>({e:2,m:5,h:8})[c]||'abcdfgijkl'.indexOf(c)+1;let prev=null,arm=false,offer=null,ov=2,mine=null;
  const sum=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%1296;return h.toString(36).padStart(2,'0')},plain=s=>(s||'').normalize('NFD').replace(/[^a-z]/gi,'').slice(0,12).toLowerCase()||'friend',cap=s=>s[0].toUpperCase()+s.slice(1);
  const pack=c=>{const s=[c.ov+D1(c.diff),c.runs,c.balls,c.wk,c.kmh,c.seed.toString(36).padStart(4,'0'),plain(c.name)].join('-');return'nn-'+s+'-'+sum(s)};
  // reads a code out of a link or a whole pasted message; anything that does not add up is refused
  function read(txt){const m=/nn-(([25])([a-m])-(\d{1,3})-(\d{1,2})-(\d{1,2})-(\d{2,3})-([a-z0-9]{4})-([a-z]{1,12}))-([a-z0-9]{2})(?![a-z0-9])/i.exec((txt||'').toLowerCase());if(!m||sum(m[1])!=m[10])return null;const c={ov:+m[2],diff:D2(m[3]),runs:+m[4],balls:+m[5],wk:+m[6],kmh:+m[7],seed:parseInt(m[8],36),name:cap(m[9])};
    return c.balls>=1&&c.balls<=c.ov*6&&c.runs<=c.balls*8&&c.wk<=FMT[c.ov].w&&c.kmh>=60&&c.kmh<=160?c:null}
  function lock(c){if(!prev)prev={ov:G.ov,diff:G.diff,kmh:G.kmh,len:G.len,mov:G.mov};G.ov=c.ov;G.diff=c.diff;G.kmh=c.kmh;G.len=G.mov='mix';syncBowl();arm=true}
  // called at the start of every innings: anything that is not a challenge gets the player's own settings back
  function enter(){if(arm){arm=false;return}leaveIt()}
  function leaveIt(){DAILY.leave();if(G.chal&&G.chal.quick)RAIN.day='';G.chal=null;G.seed=null;if(prev){Object.assign(G,prev);prev=null;syncBowl()}ui(false)}
  const ui=on=>{el('side').disabled=on;el('chg').hidden=on};
  function set(o=ov){const d=prev?prev.diff:G.diff;lock({ov:o,diff:d,kmh:clamp(G.kmh,60,160)});G.chal=null;G.seed=floor(random()*1679616);mine=null;close();start('set');ui(true)}
  function take(c){lock(c);G.chal=c;G.seed=c.seed;offer=null;mine=null;close();card();start('chase');ui(true)}
  const card=()=>{const c=offer;el('chal').hidden=!c;if(c){el('cht').textContent=c.name+' made '+c.runs+' off '+c.balls;el('chd').textContent='You face the same '+c.balls+(c.balls>1?' balls':' ball')+', on level '+c.diff+'. Make '+(c.runs+1)+' to win.'}};
  function hash(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const c=read(h);if(c&&c.balls&&G.st=='menu'){offer=c;close();card()}}
  const me=()=>el('dme').value.trim();
  function message(){if(!mine)return'';const code=pack({...mine,name:me()||mine.name}),who=me()||'I';return`${who} made ${mine.runs} off ${mine.balls} ${mine.balls>1?'balls':'ball'} on Night Nets Cricket. Same bowling, your turn. Beat it: ${LINK}#${code}\n\nIf the challenge does not open, tap Send a challenge in the game and paste this message.`}
  const refresh=()=>{const t=message();el('dtx').value=t;el('dwa').href='https://wa.me/?text='+encodeURIComponent(t)};
  function open(send){el('du').hidden=false;el('dsend').hidden=!send;el('dset').hidden=!!send;el('dn').textContent='';el('duh').textContent=send?'Send your score':'Challenge a friend';if(send){if(!me())el('dme').value=store('nn_me')||'';el('dms').textContent=mine.runs+' off '+mine.balls;refresh()}else{document.querySelectorAll('#dov button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k==ov));el('dgo').textContent='Bat '+ov+' overs';el('dpa').value=''}el('dux').focus({preventScroll:true})}
  const close=()=>{el('du').hidden=true};
  // what the end screen says after a challenge innings
  function done(){if(G.chal&&G.chal.daily)return DAILY.done();if(G.chal&&G.chal.quick)return QK.done();mine={ov:G.ov,diff:G.diff,runs:G.runs,balls:G.balls,wk:G.wk,kmh:G.kmh,seed:G.seed,name:nice(G.name.split(' ')[0])};const c=G.chal,sc=G.runs+' off '+G.balls;if(!c)return[sc,G.runs?'Send it to a friend. They face the same bowling.':'Nothing on the board. Have another go before you send it.'];
    return G.runs>c.runs?['You beat '+c.name,sc+' against '+c.runs+' off '+c.balls+'. Send it back and see if they can answer.']:G.runs==c.runs?['Level with '+c.name,'You both made '+c.runs+'. One more would have won it.']:[c.name+' still leads',sc+' against '+c.runs+' off '+c.balls+'.']}
  function init(){el('dl').onclick=()=>open(false);el('dux').onclick=close;el('dgo').onclick=()=>set();document.querySelectorAll('#dov button').forEach(b=>b.onclick=()=>{ov=+b.dataset.k;open(false)});
    el('dpg').onclick=()=>{const c=read(el('dpa').value);if(c)take(c);else el('dn').textContent=el('dpa').value.trim()?'That does not have a working challenge in it. Copy the whole message and paste it again.':'Paste the message your friend sent you first.'};
    el('dme').oninput=()=>{store('nn_me',me());refresh()};el('dcp').onclick=()=>{const t=el('dtx');const by=()=>{t.focus();t.select();el('dn').textContent='Press and hold the message to copy it.'};navigator.clipboard?navigator.clipboard.writeText(t.value).then(()=>{el('dn').textContent='Copied. Paste it into any chat.'},by):by()};
    el('chg0').onclick=()=>offer&&GUIDE.before(()=>offer&&take(offer));el('chn').onclick=()=>{offer=null;card()};el('snd2').onclick=()=>mine?open(true):open(false);el('home').onclick=()=>el('quit').click();
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('du').hidden){e.preventDefault();close()}});el('c').addEventListener('pointerdown',()=>{if(!el('du').hidden)close()});addEventListener('hashchange',hash);hash()}
  return{init,enter,leave:leaveIt,set,take,read,pack,done,message,open,close,get mine(){return mine},get offer(){return offer}}})();
//@0.45.5
