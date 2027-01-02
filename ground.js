'use strict';
// ---------- the sound of the ground: real recordings of bat, ball, stumps, gloves and crowd. They come in one file after the page has opened. Until then, and on a phone that cannot play them, the sounds the game makes itself are heard as before
const GS=(()=>{let ix=null,raw=null,at=0,asked=false;const buf={},src={};
  async function load(){if(asked)return;asked=true;try{const r=await fetch('tales/ground.bin?v='+VER);if(!r.ok)return;raw=await r.arrayBuffer();const n=new DataView(raw).getUint32(0,true);at=4+n;ix=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n)));ready()}catch{ix=null}}
  let busy=false;async function ready(){if(!ix||!AC||busy)return;busy=true;for(const k in ix)if(!buf[k])try{const[a,n]=ix[k];buf[k]=await AC.decodeAudioData(raw.slice(at+a,at+a+n))}catch{delete ix[k]}busy=false}
  // the crowd has a volume of its own, and steps back to under half when somebody speaks
  let N=null;const node=()=>{if(!N||N.context!=AC){N=AC.createGain();N.gain.value=1;N.connect(MIX)}return N},duck=on=>{if(N&&N.context==AC)N.gain.setTargetAtTime(on?.45:1,AC.currentTime,on?.12:.6)};
  const has=k=>!!(AC&&buf[k]);let last={};
  // one sound. Crowd sounds go where the crowd is, so they step back when somebody speaks
  function play(k,g=1,rate=1,crowdy=false){if(!has(k))return false;GS.log.push(k);if(GS.log.length>40)GS.log.shift();const s=AC.createBufferSource(),a=AC.createGain(),t=AC.currentTime;s.buffer=buf[k];s.playbackRate.value=rate*(crowdy?.97+random()*.06:.96+random()*.08);a.gain.value=g;s.connect(a).connect(crowdy?node():MIX);s.start(t);last[k]={a,t};return true}
  // a new cheer ends the one before it
  function crowdS(k,g,rate=1){for(const n of['roar','clap','gasp','groan'])if(last[n]&&last[n].a.context==AC&&AC.currentTime-last[n].t<9)last[n].a.gain.setTargetAtTime(0,AC.currentTime,.25);return play(k,g,rate,true)}
  // ---------- bat and ball. How it sounds tells how well it was hit
  const bat=(q,edge)=>edge?play('edge',.8):q>=.95?play('sweet',.95):q>=.7?play('sweet',.62,.94):q<=.35?play('dull',.42,1.12):play('dull',.75);
  const pitch=()=>play('pitch',.30*(D&&D.kmh?clamp(D.kmh/120,.6,1.1):1)),stumps=()=>play('stumps',.9),gloves=(g=.6)=>play('gloves',g);
  // ---------- the crowd
  const loud=()=>S.v==4||S.v==6?0:S.v==5?.42:S.v==3?.55:1;
  function roar(k){const v=loud();if(!v||!has('roar'))return false;return k>=.75?crowdS('roar',.62*v*min(1.25,k)):k>=.4?crowdS('clap',1.5*v*k):false}
  // what has just happened: your own side is what they came to see
  function after(r,txt){const v=loud();if(!v||G.mode=='nets')return;const own=G.side=='bat';if(r=='W')crowdS(own?'groan':'roar',own?.42*v:.60*v);else if(r===4||r===6)return;else if(r===0&&W&&!W.hit&&W.k!='block'&&D&&D.kmh>90)crowdS('gasp',.42*v);else if(r===0&&W&&W.edge)crowdS('gasp',.6*v);else if(r>1)crowdS('clap',.45*v)}
  const drop=()=>{const v=loud();if(v)crowdS('groan',.5*v)};
  // the murmur that never stops: a full stadium, the lane with its sparrows, a village with wind in the trees
  const BED={0:'hum',1:'hum',2:'hum',3:'field',5:'lane'},LV={hum:.95,field:1.5,lane:.95};let cur='';
  function bed(g){const k=document.body.className=='play'||S.v==5||S.v==3?BED[S.v]||'':S.v==4||S.v==6?'':BED[S.v]||'';if(k!=cur){const o=src[cur];if(o&&o.a.context==AC){o.a.gain.setTargetAtTime(0,AC.currentTime,.5);const z=o.s;setTimeout(()=>{try{z.stop()}catch{}},2500);delete src[cur]}cur=has(k)?k:''}
    if(!cur)return 1;let o=src[cur];if(!o||o.a.context!=AC){const s=AC.createBufferSource(),a=AC.createGain(),P=ix[cur][2];s.buffer=buf[cur];s.loop=true;s.loopStart=.2;s.loopEnd=.2+P;a.gain.value=0;s.connect(a).connect(node());s.start(0,.2+random()*(P-1));o=src[cur]={s,a}}o.a.gain.setTargetAtTime(LV[cur]*clamp(g/.030,.25,2.6),AC.currentTime,.6);return cur=='hum'?.40:.18}
  // the village: five animals near and far, never the same one twice running, and quiet while somebody is bowling
  const ANI=['cow','goat','dog','rooster','hen'];let herd=[],aT=4;
  function animal(){if(!herd.length){const l=last.ani;herd=ANI.slice().sort(()=>random()-.5);if(herd[0]==l)herd.push(herd.shift())}const k=herd.shift();if(!has('ani-'+k))return false;last.ani=k;const s=AC.createBufferSource(),a=AC.createGain(),f=AC.createBiquadFilter(),far=random();s.buffer=buf['ani-'+k];s.playbackRate.value=.94+random()*.12;f.type='lowpass';f.frequency.value=mix(6500,1500,far);a.gain.value=mix(.20,.07,far);let o=s.connect(f).connect(a);if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=random()*1.5-.75;o=o.connect(p)}o.connect(node());s.start();GS.log.push('ani-'+k);if(GS.log.length>40)GS.log.shift();return true}
  function village(dt){if(S.v!=3||cur!='field'||G.pause)return;aT-=dt;if(aT<=0&&!(G.st=='run'&&D&&D.t>-1.5)){aT=animal()?5+random()*9:2}}
  let heard=null;const tick=(dt=.016)=>{village(dt);if(!asked&&AC)load();if(ix&&AC&&!busy&&!has('hum'))ready();if(G.st=='run'&&D&&D!==heard&&D.b>0&&D.t*240>=D.b){heard=D;pitch()}};
  return{live:()=>!!(cur&&src[cur]&&src[cur].a.context==AC),duck,load,play,has,bat,pitch,stumps,gloves,roar,after,drop,bed,tick,village,ANI,log:[],get cur(){return cur}}})();
//@0.49.0
