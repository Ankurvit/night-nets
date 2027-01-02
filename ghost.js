'use strict';
// ---------- the Bhoot League: night over the village, old bulbs on bamboo poles, and players one can see through.
// Only the picture. Nothing here touches the ball or the rules, so a match plays exactly like any other
const GHO=(()=>{let lv=0,lt=-1,fade=1,cu=false;const film=()=>typeof TALE!='undefined'&&!!TALE.cur&&/^bht/.test(TALE.cur),live=()=>typeof CUP!='undefined'&&!!CUP.live&&CUP.live.k=='bht'&&S.v==3;
  let sun=0;const on=()=>film()||live(),night=()=>on()?1-sun:0;
  // who is a ghost: in a film the people it names, in a match everybody of the other side
  const is=i=>film()?TALE.ghosts?TALE.ghosts.has(i):false:live()?G.side=='bowl'?i===PT:i!==PT&&i<12&&FI(i):false;
  const bat=()=>live()&&G.side=='bowl'&&G.st!='menu';
  // they hang a little above the grass
  const lift=i=>live()&&is(i)?.10+.05*sin(S.t*1.5+i*1.9):0;
  const K=new Float32Array([.86,.90,.96,.80,.86,.95,.70,.78,.90,.62,.60,.60,.84,.90,1]);const kit=k=>{const o=Float32Array.from(k);for(let i=0;i<o.length;i++)if(i<9||i>11)o[i]=mix(o[i],K[i%15],.78);return o};
  // drawn last. First only how far away each point is, then the colour over what is behind: so one does not see the inside of a ghost, only through him
  function draw(f,k=1){const a=(film()?.60:.52)*fade*k;if(a<.01)return;gl.colorMask(false,false,false,false);f();gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(.05,.16,.34,a);/* WebGL allows only one kind of constant at a time: first how solid he is, then a cold glow on top */gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);f();if(live())gl.blendColor(.30*a,.60*a,1.1*a,1);else gl.blendColor(.02*a,.12*a,.30*a,1);gl.blendFunc(gl.CONSTANT_COLOR,gl.ONE);f();gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LESS)}
  // the poles and the wire with bulbs
  const LAMPS=[[[[-12,-5],[-12,8.8],[-12,22.5]],[[12,22.5],[12,8.8],[12,-5]]],[[[-6.5,25],[-4.6,33.5],[4.6,33.5],[6.5,25]]]].map((W,f)=>{const B=[],P=W.flat(),H=f?3.55:5.6;for(const w of W)for(let i=0;i<w.length-1;i++)for(let j=0;j<=6;j++){const u=j/6,a=w[i],b=w[i+1];B.push([mix(a[0],b[0],u),H-.55*sin(PI*u),mix(a[1],b[1],u)])}return{B,P,H}}),now=()=>LAMPS[film()?1:0];
  const poles=o=>o.g||(o.g=(()=>{const g=new Geo();for(const[x,z]of o.P)g.lathe([[.045,0],[.038,o.H*.5],[.030,o.H+.15],[.001,o.H+.17]],8,T(x,0,z),[.34,.24,.10],[.7,0,0]);o.B.forEach((p,i)=>{if(i%7)g.tube([o.B[i-1],p].map(q=>[q[0],q[1]+.08,q[2]]),.008,4,[.03,.03,.03],[.6,0,0]);g.box(.045,.07,.045,T(p[0],p[1]+.05,p[2]),[.04,.04,.04],[.5,0,0])});return g.build()})()),
    bulbs=o=>o.b||(o.b=(()=>{const g=new Geo();for(const p of o.B)VN.kit.ball(g,T(p[0],p[1]-.02,p[2]),.055,.07,.055,[1,.66,.26],[7,0,3],8);return g.build()})());
  const props=g=>{if(!on())return;const o=now();g(poles(o));if(night()>.1)g(bulbs(o))};
  const lights=L=>{const k=night();if(k<.1)return;now().B.forEach((p,i)=>{const f=i==9?(sin(S.t*23)+sin(S.t*7.3)>-.6?1:.15):.92+.08*sin(S.t*9+i*3);L.push([p[0],p[1]-.02,p[2],.34,9*f*k,4.6*f*k,1.3*f*k,0])});/* the ball is easy to find, also out there in the dark */if(live()&&S.ball.on){const q=S.ball.p,d=len(sub(q,S.cam.e));if(d>5)L.push([...q,.045+d*.0042,9*k,8*k,6.5*k,0])}for(const s of STARS_)L.push([s[0]+S.cam.e[0],s[1],s[2]+S.cam.e[2],s[3],11*s[4]*k,12*s[4]*k,16*s[4]*k,0]);L.push([-150+S.cam.e[0],150,255+S.cam.e[2],15,30*k,31*k,34*k,0])};
  const STARS_=(()=>{const r=seeded(62,1962);return Array.from({length:170},()=>{const a=r()*2*PI,e=.16+r()*1.1;return[sin(a)*cos(e)*330,sin(e)*330,cos(a)*cos(e)*330,.35+r()*.55,.35+r()*.65]})})();
  const mist=()=>on()?(1.5+.5*sin(S.t*.11))*(1-.55*sun):0;
  return{on,pool:()=>film()?30:8.8,night,mist,is,bat,lift,kit,draw,props,lights,film,live,set sun(v){sun=clamp(v)},get sun(){return sun},set fade(v){fade=clamp(v)},get fade(){return fade},reset(){sun=0;fade=1}}})();
//@0.50.0
