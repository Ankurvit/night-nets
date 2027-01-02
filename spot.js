'use strict';
// ---------- what the commentators see: where the ball went, who took it, what kind of shot it was, how the chase stands, and who has just been moved.
// Every line is a recording. A pack holds one language and one pair of voices, and a line's name says what it is for: 'ball-four-cover-1', 'sit-last_over-0', 'num-need-11'
const SPOT=(()=>{const R=Math.random,CAST={romance:'love',funny:'fun',cuss:'fun'},cast=s=>CAST[s]||'main',id=(l,s)=>'ball-'+l+'-'+cast(s),hid=(l,s)=>'hello-'+l+'-'+cast(s);
  // how many of the new stories there are, and how many lines each has. st-<style>-<story>-<line>
  const MORE={"bho-argue":[10,10,10,10,10,10,10,10,10,10],"bho-boring":[10,10,10,10,10,10,10,10,10,10],"bho-cuss":[10,10,10,10,10,10,10,10,10,10],"bho-funny":[10,10,10,10,10,10,10,10,10,10],"bho-romance":[10,10,10,10,10,10,10,10,10,10],"bho-serious":[10,10,10,10,10,10,10,10,10,10],"en-argue":[12,12,12,12,12,12,12,12,12],"en-boring":[12,12,12,12,12,12,12,12,14],"en-cuss":[12,12,12,12,12],"en-funny":[12,12,12,12,12,12,12,14,12],"en-romance":[12,12,12,12,12,12,12,12,12],"en-serious":[12,12,12,12,12,12],"har-argue":[10,10,10,10,10,10,10,10,10,10],"har-boring":[10,10,10,10,10,10,10,10,10,10],"har-cuss":[10,10,10,10,10,10,10,10,10,10],"har-funny":[10,10,10,10,10,10,10,10,10,10],"har-romance":[10,10,10,10,10,10,10,10,10,10],"har-serious":[10,10,10,10,10,10,10,10,10,10],"hi-argue":[12,12,12,12,12,12,12,12,12],"hi-boring":[12,12,12,12,12,12,12,12,12],"hi-cuss":[12,12,12,12,12],"hi-funny":[12,12,12,14,12,12,12,12,12],"hi-romance":[12,12,12,12,12,12,12,12,12],"hi-serious":[12,12,12,12,12,12,12],"pan-argue":[10,10,10,10,10,10,10,10,10,10],"pan-boring":[10,10,10,10,10,10,10,10,10,10],"pan-cuss":[10,10,10,10,10,10,10,10,10,10],"pan-funny":[10,10,10,10,10,10,10,10,10,10],"pan-romance":[10,10,10,10,10,10,10,10,10,10],"pan-serious":[10,10,10,10,10,10,10,10,10,10]};
  // true facts about cricket, ten in every language and style, told between two stories. fact-<style>-<fact>-<line>, in the same pack as the stories
  const FACT={"bho-argue":[4,2,2,4,2,2,2,4,2,2],"bho-boring":[2,2,2,2,2,2,2,2,2,2],"bho-cuss":[2,2,2,2,2,2,2,2,2,2],"bho-funny":[2,2,2,2,2,2,2,2,2,2],"bho-romance":[2,2,2,2,2,2,2,2,2,2],"bho-serious":[2,2,2,2,2,2,2,2,2,2],"en-argue":[4,4,3,4,4,4,4,4,4,3],"en-boring":[4,3,4,3,3,4,3,4,3,4],"en-cuss":[3,2,3,2,4,2,2,3,2,2],"en-funny":[4,2,4,4,4,4,4,3,2,2],"en-romance":[2,3,2,3,3,2,2,3,2,2],"en-serious":[3,2,2,3,3,2,3,2,2,2],"har-argue":[4,2,2,4,2,2,2,4,2,2],"har-boring":[2,2,2,2,2,2,2,2,2,2],"har-cuss":[2,2,2,2,2,2,2,2,2,2],"har-funny":[2,2,2,2,2,2,2,2,2,2],"har-romance":[2,2,2,2,2,2,2,2,2,2],"har-serious":[2,2,2,2,2,2,2,2,2,2],"hi-argue":[4,4,3,4,4,4,4,4,4,3],"hi-boring":[4,3,4,3,3,4,3,4,3,4],"hi-cuss":[3,2,3,2,4,2,2,3,2,2],"hi-funny":[4,2,4,4,4,4,4,3,2,2],"hi-romance":[2,3,2,3,3,2,2,3,2,2],"hi-serious":[3,2,2,3,3,2,3,2,2,2],"pan-argue":[4,2,2,4,2,2,2,4,2,2],"pan-boring":[2,2,2,2,2,2,2,2,2,2],"pan-cuss":[2,2,2,2,2,2,2,2,2,2],"pan-funny":[2,2,2,2,2,2,2,2,2,2],"pan-romance":[2,2,2,2,2,2,2,2,2,2],"pan-serious":[2,2,2,2,2,2,2,2,2,2]};
  const facts=(l,s)=>FACT[l+'-'+s]||[];
  const more=(l,s)=>(MORE[l+'-'+s]||[]),moreId=(l,s)=>'more-'+l+'-'+s;
  const tok=(pack,who,key,k,l)=>({raw:[''],text:'',who,hi:l!='en',tp:[pack,who+key],k,sp:key});
  // the names the field screen uses, and the sixteen places the commentators know
  const NM={'Long off':'longoff','Long on':'longon','Deep extra cover':'sweeper','Deep point':'sweeper','Deep midwicket':'deepmid','Deep square leg':'deepsq','Deep backward square':'deepsq','Deep backward point':'third','Third':'third','Short third':'third','Fine leg':'fine','Short fine leg':'fine','Mid off':'midoff','Mid on':'midon','Extra cover':'cover','Cover':'cover','Point':'point','Backward point':'bpoint','Gully':'bpoint','Midwicket':'midwicket','Square leg':'square','Backward square leg':'square','First slip':'slip','Second slip':'slip','Third slip':'slip'};
  const place=(x,z)=>NM[FS.name(x,z,[[x,z]])]||null;
  // a boundary goes past the fielders inside the circle, a six over the ones on the rope
  const angle=(x,z)=>atan2(-x,z)/DG;
  const four=(x,z)=>{const a=angle(x,z),q=abs(a);return q>168?null:a>=0?(q<34?'midoff':q<50?'xcover':q<74?'cover':q<98?'point':q<124?'bpoint':'third'):q<34?'midon':q<76?'midwicket':q<110?'square':'fine'};
  const six=(x,z)=>{const a=angle(x,z),q=abs(a);return a>=0?(q<34?'longoff':q<98?'sweeper':null):q<34?'longon':q<74?'deepmid':q<122?'deepsq':q<168?'fine':null};
  // the place this ball belongs to. In the gully there are walls and shops and no point or cover, so none of this there
  function where(e){if(S.v==5||!B||B.pad)return null;const h=G.H;if(e=='four')return RN.done?null:four(B.p[0]*h,B.p[2]);if(e=='six')return six(B.p[0]*h,B.p[2]);const a=B.at;if(!a)return null;if(e=='out')return B.catch&&a[2]>1&&!G.pout?place(a[0]*h,a[1]):null;return a[2]==1&&place(a[0]*h,a[1])!='slip'?null:place(a[0]*h,a[1])}
  const FAR=/^(cover|longoff|longon|deepmid|deepsq|third|bpoint)$/;
  function keys(e){const p=where(e),o=[];if(p){if(e=='runs'){if(G.last==1||G.last==2&&FAR.test(p))for(let i=0;i<3;i++)o.push('ball-run-'+p+'-'+i)}else for(let i=0;i<3;i++)o.push('ball-'+(e=='out'?'catch':e)+'-'+p+'-'+i)}
    return o}
  function shot(e){const w=W,o=[],a=n=>o.push('sit-'+n+'-0','sit-'+n+'-1');if(!D)return o;if(e=='dot'||e=='bowled'){if(!w||w.hit)return o;if(D.lk=='york')a('yorker');else if(D.lk=='short'&&e=='dot')a('bouncer');else if(D.spin)a('turn');return o}
    if(!w||!w.hit||!/^(four|six|runs)$/.test(e))return o;if(w.edge){a('edge');return o}if(w.hit<2)return o;if(w.st>.2&&!w.sp)a('step');const n={sweep:'sweep',rev:'reverse',scoop:'scoop',pull:'pull',drive:'drive',cut:'cut',late:'cut'}[w.k];if(n&&!(n=='drive'&&w.loft))a(n);return o}
  // of these lines, the ones on the phone, said by this one if possible
  function find(l,s,L,who,k,must){const p=id(l,s),a=[];if(!REC.own(p))return null;for(const w of[who,1-who]){for(const x of L)if(REC.take(p,w+x))a.push(tok(p,w,x,k,l));if(a.length)break}return a.length?HUMAN.choose(a,t=>l+t.sp,must):null}
  const ODDS={four:.6,six:.55,runs:.55,dot:.4,out:.7,bowled:.5};
  // something has just happened: a line that fits exactly this ball, or nothing
  function ball(l,s,e,who,k,sure){if(!ODDS[e]||G.mode=='nets'&&e=='dot')return null;if(s=='boring'&&!/^(runs|dot)$/.test(e))return null;if(!sure&&R()>(window.CHATFREE?ODDS[e]:min(.95,ODDS[e]*1.4)))return null;const a=keys(e),b=shot(e),L=a.length&&(!b.length||R()<.62)?a:b.length?b:a;return L.length?find(l,s,L,who,k,/^(four|six|out|bowled)$/.test(e)):null}
  // the other one cannot keep quiet
  const react=(l,s,e,who)=>s=='boring'||R()>(tight()?.85:.42)?null:find(l,s,(/out|bowled/.test(e)?[1,4,6,9]:[0,1,2,3,4,5,6,7,8,9,10]).map(i=>'sit-react-'+i),who,'reply',false);
  // ---------- between two balls: how the match stands
  let M={};const fresh=()=>{const n=(G.mt?G.mt.inn+'/'+(G.mt.so?G.mt.so.n:0):'')+G.mode+G.target;if(M.n!=n||G.balls<M.b)M={n,b:0,said:{},at:-9,num:99,fld:null,ph:null};M.b=G.balls};
  const men=()=>MEN.filter((q,i)=>i>1&&FI(i)).map(q=>[q.hx??q.x,q.hz??q.z]);
  function now(){const c=G,left=c.max-c.balls,need=c.target-c.runs,ch=c.mode=='chase'&&!!c.target,L=c.log,z=L.slice(-3),o=[],p=(n,once=1)=>{const t=M.said[n];if(t==null||!once&&c.balls-t>10)o.push(n)};
    if(ch&&need==1){p('level');p('one_run')}
    if(ch&&left==1&&need>=5&&need<=6)p('need_six');
    const five=c.mt&&c.mt.ts;/* in a Test nobody hurries: quiet overs are good batting, and the runs an over say nothing */if(left==6&&c.max>6)p('last_over');
    if(o.length)return o;
    if(L.slice(-6).filter(x=>x==='W').length>1&&L[L.length-1]==='W')p('collapse',0);
    if(c.br==49)p('near50',0);
    if(!five&&z.length>2&&z.every(x=>x===0))p('stuck',0);
    if(z.length>1&&z.slice(-2).every(x=>x>=4))p('hot',0);
    if(o.length)return o;
    if(c.team&&c.wmax>8&&c.wk>=c.wmax-3)p('tail');
    if(c.team&&c.wk&&!c.bb)p('newbie',0);
    if(!five&&ch&&left>6&&need>0){const r=need/left;if(r<.75&&c.balls>5)p('easy');if(r>2)p('hard')}
    return o}
  const last_=()=>G.max-G.balls<=6&&tight();
  function sit(l,s){if(G.mode=='nets'||G.chal&&!G.chal.daily||!REC.own(id(l,s))||G.st!='run'&&!G.aim)return null;fresh();if(M.at==G.balls)return null;{const t=eve(l,s);if(t)return t}const go=(L,who,n,k='live')=>{const t=find(l,s,L,who,k,true);if(t){M.at=G.balls;if(n)M.said[n]=G.balls}return t},who=R()<.5?0:1;
    if(S.v!=5){const ph=FS.phase().tag,was=M.ph;M.ph=ph;if(was==null&&ph&&!G.balls||was&&!ph){const t=go(['sit-pp-'+(ph?0:1)],0,'pp'+ph);if(t)return t}}
    const a=now();if(a.length&&(!last_()||/last_over|need_six|one_run|level/.test(a[0]))&&R()<.8){const n=a[Math.floor(R()*a.length)],t=go([0,1,2].map(i=>'sit-'+n+'-'+i),who,n);if(t)return t}
    const left=G.max-G.balls,need=G.target-G.runs;if(G.mode=='chase'&&need>1&&need<=40&&left<=24&&left>0&&M.num-left>=(left>6?4:tight()?1:2)){/* in a close last over they say it before every ball */const p=id(l,s),x='0num-need-'+(need-1),y='num-off-'+(left-1);if(REC.take(p,x)&&REC.take(p,'0'+y)){M.num=left;M.at=G.balls;return{...tok(p,0,y,'live',l),nm:[p,x]}}}
    if(S.v!=5&&MEN.length){const F={};for(const[x,z]of men()){const n=place(x*G.H,z);if(n)F[n]=(F[n]||0)+1}const old=M.fld;M.fld=F;if(old&&G.balls-(M.mv??-9)>7){const out=men().filter(q=>FS.isOut(q)).length,d=out-(M.out??out);M.out=out;const n=Object.keys(F).filter(k=>!old[k]);if(n.length&&R()<.55){M.mv=G.balls;if(Math.abs(d)>2&&R()<.6){const t=go(['sit-'+(d>0?'spread':'attack')+'-0','sit-'+(d>0?'spread':'attack')+'-1'],who);if(t)return t}const k=n[Math.floor(R()*n.length)],t=go(['ball-move-'+k+'-0','ball-move-'+k+'-1'],who);if(t)return t}}else if(!old)M.out=men().filter(q=>FS.isOut(q)).length}
    return null}
  // ---------- the match in their own way: the pair that flirts flirts about the shot, the pair that argues argues about it. Two lines, her then him: talk-<style>-<what>-<which>-<who>
  // a line that claims something may only be said when it is so
  let snap=null;
  function truth(){const w=W,hit=!!(w&&w.hit),swung=!!w,F=new Set(MEN.length&&S.v!=5?men().map(([x,z])=>place(x*G.H,z)).filter(Boolean):[]),far=men().filter(q=>FS.isOut(q)).length,key=[...F].sort().join(),was=snap;snap={key,balls:G.balls};
    return{hit,miss:swung&&!hit,left:!swung,swung,fast:!!D&&!D.spin,bowled:/BOWLED/i.test(G.how||'')&&!/caught/i.test(G.how||''),caught:/caught/i.test(G.how||''),moved:!!was&&was.balls<G.balls&&was.key!=key,has:n=>F.has(n),far,ring:far<=3,dots:G.log.slice(-3).length==3&&G.log.slice(-3).every(x=>x===0),field:S.v!=5&&F.size>4}}
  const CLAIM={dot:{romance:[t=>t.miss,t=>t.left,0],argue:[0,t=>t.swung,0],funny:[t=>t.miss,t=>t.hit,t=>t.miss],cuss:[t=>t.swung,t=>t.miss,t=>t.swung],serious:[0,t=>t.miss&&t.fast,t=>t.dots],boring:[0,t=>t.hit,t=>!t.hit]},
    out:{romance:[0,t=>t.bowled,0],argue:[t=>t.bowled||t.caught,0,t=>t.bowled||t.caught],funny:[0,t=>t.bowled,0],cuss:[t=>t.bowled,0,0],serious:[t=>t.bowled||t.caught,t=>t.bowled||t.caught,0],boring:[0,0,0]},
    field:{romance:[t=>!t.has('cover')&&!t.has('xcover'),t=>t.far>6,t=>t.has('slip')&&t.far<5],argue:[t=>!t.has('cover')&&t.has('midwicket'),0,0],funny:[t=>t.far>6,t=>t.moved,t=>!t.has('third')],cuss:[0,t=>t.moved&&!t.has('cover'),t=>t.has('longon')],serious:[t=>t.moved&&t.has('midwicket'),t=>!t.has('cover')&&!t.has('xcover'),t=>t.ring],boring:[t=>t.moved,t=>!t.has('third'),t=>t.far>1]},
    quick:{serious:[0,0,t=>t.has('deepsq')]},spin:{funny:[0,t=>t.miss,0]}};
  // English recordings that say he. BAT: he is the batter, BWL: he is the bowler. When she is a woman these are left out
  const HE={BAT:{argue:'dot-0 set-1 set-2 spin-2',serious:'four-1 six-2 dot-1 runs-2 set-0 spin-0 spin-2',boring:'six-0 dot-1 out-0 set-0 set-1',funny:'four-0 runs-0 out-0 set-0 set-1',cuss:'dot-0 dot-1 dot-2 out-1 set-0 quick-1 spin-1',romance:'dot-1'},BWL:{argue:'over-1 quick-2 spin-1',serious:'six-1 dot-1 spin-0 quick-1',boring:'quick-0 quick-1 spin-2',funny:'four-2 over-1 quick-0'}};
  // the same lines once more with she, one or both halves of an exchange: talkf-<style>-<what>-<which>-<who>
  const ALT=new Set("argue-dot-0-0 argue-set-1-0 argue-set-2-0 argue-set-2-1 argue-spin-2-0 serious-four-1-0 serious-six-2-1 serious-dot-1-1 serious-runs-2-0 serious-runs-2-1 serious-set-0-0 serious-set-0-1 serious-spin-0-1 serious-spin-2-0 boring-six-0-0 boring-dot-1-0 boring-out-0-0 boring-out-0-1 boring-set-0-0 boring-set-0-1 boring-set-1-0 funny-four-0-1 funny-runs-0-1 funny-out-0-0 funny-out-0-1 funny-set-0-1 funny-set-1-0 cuss-dot-0-1 cuss-dot-1-1 cuss-dot-2-1 cuss-out-1-0 cuss-out-1-1 cuss-set-0-0 cuss-quick-1-1 cuss-spin-1-1 romance-dot-1-0".split(' ')),half=(l,s,k,w)=>(l=='en'&&she().bat&&ALT.has(s+'-'+k+'-'+w)?'talkf-':'talk-')+s+'-'+k+'-'+w,altOK=(l,s,k)=>{const p=moreId(l,s);return[0,1].every(w=>!ALT.has(s+'-'+k+'-'+w)||REC.take(p,w+'talkf-'+s+'-'+k+'-'+w))};
  const she=()=>{const b=G.side=='bowl'&&MATCH.bowler&&MATCH.bowler();return{bat:G.sex!='he',bwl:!!b&&b.sex=='she'}},wrong=(l,s,k)=>{if(l!='en')return false;const w=she(),has=(o)=>(' '+(o[s]||'')+' ').includes(' '+k+' ');return w.bat&&has(HE.BAT)&&!altOK(l,s,k)||w.bwl&&has(HE.BWL)};
  function talks(s){const t=truth(),o=[],put=(k,n)=>{const c=(CLAIM[k]||{})[s]||[];for(let e=0;e<9;e++)if(!c[e]||c[e](t))for(let i=0;i<n;i++)o.push(k+'-'+e)/* 3 to 8 fit every ball of their kind and are only there when they have been recorded */},left=G.max-G.balls,need=G.target-G.runs,L=G.log;
    const e=G.last==='W'?'out':G.last>=6?'six':G.last==4?'four':G.last==1?'runs':G.last===0?'dot':null;if(e&&!(W&&W.edge&&/four|six/.test(e))&&!(e=='dot'&&B&&(B.gone||B.glass)))put(e,4);
    if(G.balls&&G.balls%6==0&&left>0)put('over',5);if(e=='out')return o;
    if(G.mode=='chase'&&G.target&&need>1&&left>0&&left<=Math.max(6,G.max/3)&&need/left>.7&&need/left<2.6)put('chase',3);
    if((G.team?G.br:G.runs)>=20)put('set',1);if(D&&e!='four'&&e!='six'){if(D.spin)put('spin',2);else if(D.kmh>=132)put('quick',2)}
    if(t.field&&G.mode!='nets')put('field',1);if(!(G.mt&&G.mt.ts)&&L.length>5&&L.slice(-6).every(x=>x===0||x===1)&&L.slice(-6).reduce((a,b)=>a+b,0)<4)put('slow',3);return o}
  // ---------- in a tournament: it is announced, its people and things come up in the breaks, and what happens is told as part of it.
  // lg-<style>-<league>-<what>-<which>-<who>, what: open, semi, final, art, ahead, behind, out, big
  const cup=()=>G.mt&&G.mt.cup&&!G.mp?G.mt.cup:null,lgk=(l,s,w,e)=>{const p=moreId(l,s),k='lg-'+s+'-'+cup().k+'-'+w+'-'+e;return REC.take(p,'0'+k+'-0')&&REC.take(p,'1'+k+'-1')?k:null},lgt=(l,s,k,m,x)=>[0,1].map(w=>({...tok(moreId(l,s),w,k+'-'+w,m,l),duo:1,...x}));
  // how the match of the hero's side stands: 1 ahead, -1 behind, 0 open
  const stands=()=>{const left=G.max-G.balls,need=G.target-G.runs;if(G.mode!='chase'||!G.target||left<1||need<1||G.balls<3)return 0;const r=need/left,a=r<1.1?1:r>2.3?-1:0;return G.side=='bat'?a:-a};
  function league(l,s,w){const c=cup();if(!c||!REC.own(moreId(l,s)))return null;if(w=='open'){const g=CUP.LIST[c.k]&&CUP.LIST[c.k].G[c.n],k=g&&g.r=='Final'?lgk(l,s,'final',0):g&&g.ko?lgk(l,s,'semi',0):lgk(l,s,'open',c.n?1:0);return k?lgt(l,s,k,'start',{lg:1}):null}
    const a=[],put=(w,n)=>{for(let e=0;e<n;e++){const k=lgk(l,s,w,e);if(k)a.push(k)}},own=G.side=='bat',last=G.last;if(own&&last==='W')put('out',2);else if(own&&last>=4)put('big',2);else{const q=stands();if(q)put(q>0?'ahead':'behind',2)}const k=a.length?HUMAN.choose(a,x=>l+x,false):null;return k?lgt(l,s,k,'live',{lg:1}):null}
  const arts=(l,s)=>{const c=cup();if(!c)return 0;let n=0;while(n<12&&lgk(l,s,'art',n))n++;return n},jokes=(l,s)=>{const p=moreId(l,s);if(!REC.own(p))return 0;let n=0;while(n<40&&REC.take(p,'0joke-'+s+'-'+n+'-0')&&REC.take(p,'1joke-'+s+'-'+n+'-1'))n++;return n};
  function talk(l,s){const p=moreId(l,s);if(!REC.own(p)||G.mode=='nets')return null;if(cup()&&R()<.34){const x=league(l,s);if(x)return x}const a=talks(s).filter(k=>!wrong(l,s,k)&&REC.take(p,'0talk-'+s+'-'+k+'-0')&&REC.take(p,'1talk-'+s+'-'+k+'-1'));const k=a.length?HUMAN.choose(a,x=>'talk'+l+s+x,false):null;return k?[0,1].map(w=>({...tok(p,w,half(l,s,k,w),'live',l),duo:1})):null}
  // ---------- a match that can still go either way has recordings of its own: fin-<style>-<moment>-<which>-<who>, two lines, and <which> says who begins (0 her, 1 him).
  // Every exchange comes once in a match. After that the ordinary lines take over again
  let H_=null,used={},turn={};const hkey=()=>G.mode+(G.mt?G.mt.inn+'/'+(G.mt.so?G.mt.so.n:0):'')+'/'+G.target;
  // hot: it is close now, or it was until the ball that has just been bowled. The winning hit ends the tension, but not the shouting
  const hot=()=>{const k=hkey();if(tight()){if(!H_||H_.k!=k||G.balls<H_.b)used={};H_={k,b:G.balls}}return!!H_&&H_.k==k&&G.balls>=H_.b&&G.balls-H_.b<=1};
  const FIN={four:'four',six:'six',out:'out',bowled:'out',pout:'out',dot:'dot',runs:'run',drop:'drop',win:1,mwin:1,lose:1,mlose:1,mtie:1,pre:'pre',last:'last',home:'home'},CHANCE={pre:.5,dot:.55,run:.55};
  // how it ended is told from the side that was chasing
  const moment=k=>FIN[k]===1?(G.runs>=G.target?'win':k=='mtie'?'tie':'hold'):FIN[k];
  // what a line claims has to be so: somebody new can only come in when somebody is left, nobody played a shot at a run out, and the gully has no rope
  const TRUE={out:{serious:[0,()=>!!G.team&&G.wk<G.wmax],boring:[0,()=>!!G.team&&G.wk<G.wmax],argue:[()=>!G.pout,0]},four:{serious:[0,()=>S.v!=5],argue:[0,()=>!G.log.slice(-6,-1).some(x=>x>=4)]},run:{boring:[()=>!S.lone,0]}};
  function fin(l,s,k,sure){if(!hot()||G.mode=='nets')return null;const m=moment(k),p=moreId(l,s);if(!m||!REC.own(p)||!sure&&R()>(CHANCE[m]||1))return null;const key=(e,w)=>'fin-'+s+'-'+m+'-'+e+'-'+w,c=(TRUE[m]||{})[s]||[],a=[0,1].filter(e=>!used[m+e]&&(!c[e]||c[e]())&&REC.take(p,'0'+key(e,0))&&REC.take(p,'1'+key(e,1)));if(!a.length)return null;
    const t=l+s+m,e=a.length>1?turn[t]=turn[t]==null?Math.floor(R()*2):1-turn[t]:a[0];used[m+e]=1;return[e,1-e].map(w=>({...tok(p,w,key(e,w),m=='pre'||m=='last'?'live':k,l),duo:1,fin:m}))}
  // the walk back to the pavilion: walk-<style>-<good|mid|low>-<which>-<who>, her then him
  // ---------- a Test match: two halves for the whole pair. funny and cuss share theirs, serious, boring and argue share theirs
  const five=(l,s,e)=>{const p=moreId(l,s),k='tst-'+e;return REC.take(p,'0'+k+'-0')&&REC.take(p,'1'+k+'-1')?[0,1].map(w=>({...tok(p,w,k+'-'+w,'live',l),duo:1,wk:1})):null};
  function walk(l,s,k){const p=moreId(l,s);if(!REC.own(p)||G.mode=='nets')return null;const key=(e,w)=>'walk-'+s+'-'+k+'-'+e+'-'+w,a=[0,1,2,3].filter(e=>!(e==({argue:2,romance:1})[s]&&k=='good'&&(S.v==5||S.v==3||S.v==4))/* forty thousand people do not fit into a lane or a village */&&REC.take(p,'0'+key(e,0))&&REC.take(p,'1'+key(e,1)));const e=a.length?HUMAN.choose(a,x=>'walk'+l+s+k+x,true):null;return e==null?null:[0,1].map(w=>({...tok(p,w,key(e,w),'live',l),duo:1,wk:1}))}
  // before the ball
  const eve=(l,s)=>{const left=G.max-G.balls,need=G.target-G.runs;if(!hot()||!tight()||need<1||left<1||M.fb==G.balls)return null;const t=left==1?fin(l,s,'last',true):G.balls-(M.fp??-9)>2?fin(l,s,'pre'):null;if(t){M.fb=M.at=G.balls;if(left>1)M.fp=G.balls}return t};
  // the welcome
  // the welcome, and then a word of praise for the ground they are sitting in: ground-<style>-<ground>-<which>-<who>, her then him
  const GND=['city','beach','snow','farm','mars','gully'],gl={},ground=(l,s)=>{const p=moreId(l,s),g=GND[S.v];if(!g||!GROUNDS||G.mode=='nets'||!REC.own(p))return[];const k=l+s+g,e=gl[k]=gl[k]==null?Math.floor(R()*2):1-gl[k];return[0,1].map(w=>({...tok(p,w,'ground-'+s+'-'+g+'-'+e+'-'+w,'start',l),duo:1,gnd:1}))};
  const GROUNDS=1,hello=(l,s)=>{const p=hid(l,s);return REC.own(p)?[tok(p,0,'hello-0','start',l),tok(p,1,'hello-1','start',l),...ground(l,s)]:null};
  const warm=(l,s)=>{for(const p of[hid(l,s),id(l,s),moreId(l,s)])if(REC.own(p))REC.take(p,'');STRIP.warm()};
  return{tight:()=>tight(),league,arts,jokes,cup,stands,ball,walk,wrong,HE,ALT,fin,five,hot,moment,talk,talks,truth,react,sit,hello,ground,warm,more,facts,moreId,tok,place,four,six,where,keys,shot,now,find,get M(){return M},set M(v){M=v},id}})();
//@0.48.0
