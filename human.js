'use strict';
// ---------- what makes two people sound like people: they talk over each other, stop to think, laugh, gasp, go quiet for a while, and do not say the same thing twice in a match
const HUMAN=(()=>{const R=Math.random,rr=(a,b)=>a+(b-a)*R(),said=new Map();let fxAt=-1e5,quiet=0,told=0;
  // style: how often they talk over each other and by how much, then how often they stop to think and for how long. In seconds
  const WAY={argue:[.65,.20,.55,.05,.15,.35],cuss:[.55,.15,.45,.10,.15,.45],funny:[.42,.10,.32,.18,.25,.70],romance:[.10,.05,.18,.62,.30,.88],serious:[.20,.05,.20,.32,.20,.60],boring:[0,0,0,.85,.45,1.3]};
  // what was said in earlier matches is remembered on the phone, so that a new match does not begin with the same lines again. Each line gets the number of the match it was last heard in
  let old=null,no=0;const LS='nn_said',hk=s=>{let h=5381;for(const c of String(s))h=Math.imul(h,33)^c.codePointAt(0);return(h>>>0).toString(36)};
  const mem=()=>{if(!old){const o=store(LS)||{};old=o.m&&typeof o.m=='object'?o.m:{};no=+o.n||0}return old},keep=()=>{const m=mem(),k=Object.keys(m);if(k.length>5000){k.sort((a,b)=>m[a]-m[b]);for(const x of k.slice(0,1500))delete m[x]}store(LS,{n:no,m})};
  const ago=s=>{const v=mem()[hk(s)];return v==null?1e6:no-v};
  const reset=()=>{mem();no++;keep();said.clear();fxAt=-1e5;quiet=told=0};
  // a line nobody has said in this match. When they are all gone the oldest may come back, but a small remark only after a quarter of an hour
  let kt=0;const keepSoon=()=>{if(!kt)kt=setTimeout(()=>{kt=0;keep()},1500)};
  function choose(a,text,must){const was=x=>a.length>1||ago(text(x))>1;if(!a.length)return null;const now=performance.now();let f=a.filter(x=>!said.has(text(x)));if(!f.length){const old=a.reduce((p,q)=>said.get(text(q))<said.get(text(p))?q:p);if(!must&&now-said.get(text(old))<9e5)return null;f=[old]}if(f.length>1){/* the ones heard longest ago, never heard before first */const g=f.map(x=>ago(text(x))),top=Math.max(...g);f=f.filter((x,i)=>g[i]>=Math.min(top,1e6)-(top<1e6?1:0))}else if(!must&&!was(f[0]))return null;const x=f[Math.floor(R()*f.length)];said.set(text(x),now);mem()[hk(text(x))]=no;keepSoon();return x}
  // more than nothing: the next one starts that much too early. Less than nothing: a pause
  function over(style,t,next){const w=WAY[style]||WAY.funny;if(style!='boring'&&next&&next.who!=t.who&&tight())return rr(.12,.45);if(next&&next.who==t.who)return-.05;if(!t.chat&&next&&style!='boring')return R()<.7?rr(.18,.5):-rr(.02,.22);const r=R();return r<w[0]?rr(w[1],w[2]):r<w[0]+w[3]?-rr(w[4],w[5]):-rr(0,.09)}
  // a sound to go with this line: [what, who makes it, 'start' or 'end']
  function sound(style,t,last){if(style=='boring'&&!t.chat)return null;const now=performance.now(),o=1-t.who,free=now-fxAt>6500,out=(k,w,at)=>{fxAt=now;return[k,w,at]},r=R();
    if(!t.chat){if(t.i)return null;if(/^(out|bowled|pout)$/.test(t.k)&&r<.5)return out(style=='cuss'||style=='argue'?'groan':r<.25?'gasp':'sigh',o,'end');if(t.k=='drop'&&r<.6)return out('gasp',o,'start');if((t.k=='six'||t.k=='four')&&free&&r<(t.k=='six'?.4:.2))return out(style=='funny'||style=='romance'?'laugh':'gasp',o,'end');return null}
    if(last&&r<.75&&/funny|cuss|romance|argue/.test(style))return out(style=='romance'?(r<.4?'sigh':'chuckle'):style=='argue'?'sigh':'laugh',r<.4?t.who:o,'end');
    if(!free||r>({funny:.24,cuss:.16,romance:.14,argue:.12,serious:.06,boring:.16})[style])return null;return out({funny:'chuckle',cuss:'chuckle',romance:'chuckle',argue:'sigh',serious:'cough',boring:R()<.5?'sigh':'cough'}[style],o,'end')}
  // after a story they watch the cricket for a bit. The more stories are gone, the longer
  function rest(style,len=16){const k=Math.min(1,len/14);told+=k;quiet=performance.now()+1e3*k*(style=='boring'?rr(5,9):rr(3.5,8)+Math.min(10,told*1.2))}
  const dull=(k,style)=>R()<(k=='dot'?{serious:.5,boring:.55}[style]??.45:.28);
  return{reset,choose,ago,keep,get match(){return no},forget(){old={};no=0;said.clear();store(LS,null)},over,sound,rest,dull,get quiet(){return quiet},set quiet(v){quiet=v},get said(){return said}}})();
//@0.49.0
