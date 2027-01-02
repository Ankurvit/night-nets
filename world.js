'use strict';
// ---------- load baked meshes
const HO=[0,1.505,.085],CZ=8.84;
const SK={};
for(const k in MESH){const m=MESH[k],a=gl.createVertexArray();gl.bindVertexArray(a);
  buf(new Uint16Array(BIN,m.p,m.n*4));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,0,0);
  buf(new Int8Array(BIN,m.nr,m.n*4));gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0);
  {buf(m.j!=null?new Uint8Array(BIN,m.j,m.n*4):new Uint8Array(m.n*4));gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,0,0);
    buf(m.w!=null?new Uint8Array(BIN,m.w,m.n*4):new Uint8Array(m.n*4));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,0,0)}
  buf(new Uint16Array(BIN,m.i,m.t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);SK[k]={a,n:m.t,mn:m.mn,sz:m.sz,t:gl.UNSIGNED_SHORT}}
const P_SK=prog(VS_SKIN,FS_CHAR,AL),P_SKS=prog(VS_SKIN,FS_SHADOW,AL),P_PR=prog(VS_PROP,FS_PROP,AL),P_PRS=prog(VS_PROP,FS_SHADOW,AL),P_HR=prog(VS_HAIR,FS_HAIR,AL),
  P_G=prog(VS_GND,FS_GND,AL),P_GR=HQ?prog(VS_GR,FS_GR):null,P_SKY=prog(VS_FULL,FS_SKY),P_DN=prog(VS_FULL,FS_DOWN),P_CO=prog(VS_FULL,FS_COC),P_UP=prog(VS_FULL,FS_UP),P_PO=prog(VS_FULL,FS_POST),P_CR=prog(VS_CR,FS_CR),P_SP=prog(VS_SPR,FS_SPR,AL);
// ---------- textures
const TN=(()=>{const n=256,d=new Uint8Array(n*n*4);for(let ch=0;ch<4;ch++){const o=new Float32Array(n*n);let A=1;for(let f=[8,8,16,32][ch];f<=128;f*=2){const g=new Float32Array(f*f).map(()=>rnd());
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*f/n,v=y*f/n,i=floor(u),j=floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),q=(i,j)=>g[(j%f)*f+i%f];o[y*n+x]+=A*mix(mix(q(i,j),q(i+1,j),s),mix(q(i,j+1),q(i+1,j+1),s),t)}A*=.55}
    let lo=1e9,hi=-1e9;for(const v of o){lo=min(lo,v);hi=max(hi,v)}for(let i=0;i<n*n;i++)d[i*4+ch]=(o[i]-lo)/(hi-lo)*255}
  return tex(n,n,d,{rep:1,mip:1})})();
const FACEIMG=new Image();let TF=tex(1,1,new Uint8Array([190,140,115,255])),TS=tex(1,1,new Uint8Array(4)),TB=tex(1,1,new Uint8Array([10,10,20,255])),TL;
// the picture on the front page. Riya as she comes with the game has a face of her own there. Whoever has changed her, or put a photo on her, sees that player instead
const FRONT=(()=>{const I=new Image();let P=null;const ready=new Promise(r=>{I.onload=()=>r(1);I.onerror=()=>r(0);setTimeout(()=>r(0),6000);I.src='front.jpg'});
  ready.then(ok=>{if(!ok&&!I.width)return;const go=()=>{if(!window.CODEOK&&typeof TEAM=='undefined')return setTimeout(go,200);const c=document.createElement('canvas');c.width=c.height=1024;c.getContext("2d").drawImage(I,0,0,1024,1024);const p={name:'RIYA MEHTA',num:'26',sex:'she',hand:'r',hair:'long',seed:5,face:'x',img:c,own:false,wear:'none',fx:{},tm:1};TEAM.dress(p);p.skin=p.skin.map((v,i)=>v*[1.25,1.30,1.28][i]);P=p};go()});
  const who=k=>P&&G.st=='menu'&&!document.body.classList.contains('facing')&&k&&/^RIYA MEHTA$/i.test(k.name||'')&&!k.face&&!Object.values(k.fx||{}).some(Boolean)?P:k;return{who,ready,get P(){return P}}})();
const faceReady=new Promise(r=>{FACEIMG.onload=()=>{TF=tex(0,0,FACEIMG,{mip:1});r()};FACEIMG.onerror=r;FACEIMG.src=FACE});
const FACE2IMG=new Image();let TF2=tex(1,1,new Uint8Array([200,150,122,255])),TS2=tex(1,1,new Uint8Array(4)),TCR=null;
const face2Ready=new Promise(r=>{FACE2IMG.onload=()=>{TF2=tex(0,0,FACE2IMG,{mip:1});r()};FACE2IMG.onerror=r;FACE2IMG.src=FACE2});
function shirt(name,num,other){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';
  let f=104;do{x.font=`800 ${f}px "Saira Condensed",Impact,sans-serif`;f-=4}while(x.measureText(name).width>330);x.fillText(name,256,150);x.font='800 270px "Saira Condensed",Impact,sans-serif';x.fillText(num,256,385);
  x.font='800 74px "Saira Condensed",Impact,sans-serif';x.fillText(num,652,215);if(other){TS2=tex(0,0,c,{mip:1});return}gl.deleteTexture(TS);TS=tex(0,0,c,{mip:1})}
function led(){const c=document.createElement('canvas');c.width=2048;c.height=64;const x=c.getContext('2d');const it=[['#a3220f','#fff4dc','POWER PLAY'],['#101c4e','#ffd9a0','NIGHT NETS CRICKET'],['#fff1d6','#a3220f','HIT IT CLEAN'],['#0c5a4a','#e8fff2','LIVE UNDER THE LIGHTS']];let p=0;const w=[390,620,410,628];
  it.forEach((t,i)=>{x.fillStyle=t[0];x.fillRect(p,0,w[i],64);x.fillStyle=t[1];x.font='800 50px "Saira Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t[2],p+w[i]/2,35);p+=w[i]});TL=tex(0,0,c,{rep:1,mip:1})}
// ---------- props
const RUST=[.40,.03,.018],CREAM=[.8,.74,.62],NAVY=[.018,.022,.05],STEEL=[.55,.56,.58],BLK=[.015,.015,.018];
const M0=I4();
const G_ball=new Geo().lathe(Array.from({length:17},(_,i)=>[.036*sin(i/16*PI),-.036*cos(i/16*PI)]),24,RZ(PI/2),[.42,.018,.014],[.28,0,5]).build();
const G_bat=(()=>{const g=new Geo(),W=[.62,.43,.25],m=[.42,0,4];
  const n=28;g.grid(n,40,(u,v)=>{const y=-.105-v*.555,sh=ss(0,.09,v),toe=1-ss(.95,1,v)*.35,hw=mix(.017,.054,sh)*mix(1,.86,ss(.95,1,v)),spine=mix(.014,.040,ss(.05,.62,v))*mix(1,.45,ss(.72,1,v)),ed=mix(.010,.017,sh)*toe;
    const t=u*2*PI,cx=cos(t),sx=sin(t),x=hw*Math.sign(cx)*abs(cx)**.55,q=abs(x)/hw;let z=sx>0?.016*sh*toe*(1-.12*q*q)+.004:-(ed+(spine-ed)*(1-q)**1.15);if(abs(cx)>.985)z*=.6;return[[x,y,z],nrm([cx*(q>.86?1:.18),0,sx>0?1:-.9]),W,m,[sx>0?1:0,v]]});
  g.lathe([[.0,-.662],[.03,-.66],[.05,-.655]],20,mm(T(0,-.0,0),SC(1,1,.4)),W,m);
  const h=[];for(let i=0;i<=44;i++)h.push([.0168+(i%2)*.0012,-.115+i*.006]);h.push([.020,.152],[.020,.158],[0,.16]);g.lathe(h,16,M0,RUST,[.75,0,0]);return g.build()})();
const stump=x=>new Geo().lathe([[.0,-.06],[.019,-.055],[.019,.69],[.016,.708],[.007,.712],[0,.70]],14,M0,[.70,.52,.30],[.35,0,0]).lathe([[.0195,.50],[.0197,.56]],14,M0,RUST,[.4,0,0]).build();
const G_stump=stump(),G_bail=new Geo().lathe([[0,-.055],[.006,-.054],[.006,-.03],[.0095,-.022],[.0095,.022],[.006,.03],[.006,.054],[0,.055]],10,RZ(PI/2),[.72,.54,.32],[.35,0,0]).build();
// head accessories in head-local space
const G_acc=(()=>{const g=new Geo(),fr=[.78,.74,.66];const H=mm(T(0,.110,-.016),RX(-.62));
  for(const s of[-1,1]){const C=[s*.034,0,.0],R=[];for(let i=0;i<=28;i++){const t=i/28*2*PI,cx=cos(t),sy=sin(t);R.push(mp(H,[C[0]+.031*Math.sign(cx)*abs(cx)**.8,.0215*Math.sign(sy)*abs(sy)**.85+cx*s*.004,-.35*(C[0]+.031*cx)**2*4]))}
    g.tube(R,.0021,8,fr,[.22,.55,0],1);const c=mp(H,[C[0],0,.002]);g.grid(28,1,(u,v)=>[v?R[Math.round(u*28)%29]:c,nrm(md(H,[(u-.5)*.1,.1,1])),[.012,.011,.014],[.06,.0,0],[u,v]]);
    g.tube([mp(H,[s*.064,.006,-.016]),mp(H,[s*.077,.004,-.035]),[s*.087,.062,-.085],[s*.086,.032,-.12]],.0019,6,fr,[.25,.5,0]);
    const e=[s*.0715,-.036,-.066];g.lathe([[0,.004],[.0032,.002],[.0032,-.002],[0,-.004]],8,T(...e),[.85,.62,.42],[.2,.9,0]);g.lathe([[0,.0],[.0012,-.004],[.0018,-.012],[.0048,-.026],[.0035,-.031],[0,-.033]],10,T(e[0],e[1]-.003,e[2]),[.86,.80,.74],[.15,.75,0])}
  g.tube([mp(H,[-.007,.006,.0]),mp(H,[0,.009,.003]),mp(H,[.007,.006,0])],.002,6,fr,[.22,.55,0]);return g.build()})();
// the ball leaves the bowler's hand here
const MR=[-.24,2.16,17.05];
// the white screen behind the bowler: slats in a steel frame on wheels
function screen(g,z){const F=[.10,.11,.13],m=[.5,.3,0];for(let i=0;i<13;i++)g.box(6.7,.36,.08,mm(T(0,.62+i*.385,z),RX(.10)),[.70,.69,.66],[.75,0,0]);for(const x of[-3.45,-1.15,1.15,3.45]){g.box(.12,5.3,.16,T(x,2.75,z+.12),F,m);g.box(.10,.10,2.2,T(x,.18,z+1),F,m);g.lathe([[0,-.06],[.2,-.06],[.2,.06],[0,.06]],10,mm(T(x,.2,z+.1),RZ(PI/2)),[.03,.03,.03],m)}g.box(7.1,.12,.18,T(0,5.45,z+.1),F,m);g.box(6.8,5.0,.04,T(0,2.9,z+.07),[.50,.50,.48],[.8,0,0])}
const G_stad=(()=>{const g=new Geo(),C=T(0,0,CZ),S=128;
  const ring=(pr,c,m)=>g.lathe(pr,S,C,c,m,1);
  g.tube(Array.from({length:161},(_,i)=>[cos(i/80*PI)*66,.05,CZ+sin(i/80*PI)*66]),.07,6,[.75,.72,.66],[.7,0,0],1);
  const wall=(r,y0,y1,m,c,k)=>g.grid(S,1,(u,v)=>{const t=u*2*PI;return[[cos(t)*r,mix(y0,y1,v),CZ+sin(t)*r],[-cos(t),0,-sin(t)],c,m,[u*k,1-v]]});
  wall(70.5,.08,1.02,[1,0,2],[1,1,1],14);wall(70.8,0,1.1,[.6,0,0],[.03,.03,.04],1);
  const tier=(r0,y0,r1,y1,b)=>{const L=hypot(r1-r0,y1-y0),K=Math.round(2*PI*(r0+r1)/2/.62/42)*42;g.grid(S,1,(u,v)=>{const t=u*2*PI,r=mix(r0,r1,v);return[[cos(t)*r,mix(y0,y1,v),CZ+sin(t)*r],nrm([-cos(t)*(y1-y0),r1-r0,-sin(t)*(y1-y0)]),[b,b,b],[.8,0,1],[u*K,v*L/.92]]})};
  wall(74.5,0,2.2,[.7,0,8],[.27,.28,.30],150);wall(74.3,2.2,3.05,[.12,.1,9],[.10,.16,.20],150);tier(74.5,2.2,95,11.5,1.0);
  wall(95,11.5,16.6,[.6,0,10],[.11,.115,.13],190);ring([[95.2,16.6],[91.9,16.4]],[.16,.165,.18],[.7,0,0]);wall(91.8,13.0,13.25,[1.6,0,3],[1,.86,.66],1);wall(91.6,14.0,15.1,[1.0,0,2],[1,1,1],10);wall(91.9,13.2,16.4,[.5,0,0],[.07,.075,.10],1);
  wall(91.8,16.4,17.3,[.12,.1,9],[.10,.16,.20],180);tier(92,16.4,116,33,.85);ring([[116,33],[118,37]],[.10,.105,.12],[.6,0,0]);
  ring([[119,37.5],[86,42],[85.6,41.2],[118,36.6]],[.16,.17,.21],[.45,.2,0]);wall(85.7,41.1,41.75,[2.6,0,3],[1,.80,.58],1);
  for(let i=0;i<32;i++){const t=(i+.5)/32*2*PI,p=r=>[cos(t)*r,0,CZ+sin(t)*r],a=p(118),b=p(87),c=p(101);g.tube([[a[0],33,a[2]],[c[0],44.5,c[2]],[b[0],42.2,b[2]]],.35,5,[.42,.43,.47],[.4,.4,0]);const t2=t+PI/64;for(let k=0;k<4;k++){const r1=90+k*7,r2=93.5+k*7,q=(r,y,z)=>[cos(z)*r,y,CZ+sin(z)*r];g.tube([q(r1,41.6-k*.95,t),q(r2,43.6-k*.4,t),q(r2+3,40.8-k*.95,t)],.12,4,[.5,.51,.54],[.4,.4,0])}g.tube([p(88),p(88)].map((q,k)=>[cos(t+k*PI/16)*88,42.1,CZ+sin(t+k*PI/16)*88]),.22,4,[.5,.51,.54],[.4,.4,0]);for(let k=0;k<3;k++){const w=t+(k-1)*PI/52;g.box(2.6,.9,.3,mm(T(cos(w)*86.6,43.2,CZ+sin(w)*86.6),RY(atan2(-cos(w),-sin(w))),RX(.5)),[1,.95,.86],[7,0,3])}}
  screen(g,CZ+68.6);
  return g.build()})();
const TOW=[.62,2.52,3.76,5.66].map(a=>[sin(a)*100,52,CZ+cos(a)*100]);
const G_tow=(()=>{const g=new Geo();for(const t of TOW){const y=atan2(-t[0],CZ-t[2]),M=mm(T(...t),RY(y),RX(.38));g.box(13,8,.6,M,[.05,.05,.06],[.5,.3,0]);for(let i=0;i<8;i++)for(let j=0;j<5;j++)g.lathe([[0,.02],[.62,0]],10,mm(M,T((i-3.5)*1.58,(j-2)*1.5,.36),RX(PI/2)),[1,.95,.86],[17,0,3]);
  g.tube([[t[0]*1.03,30,CZ+(t[2]-CZ)*1.03],[t[0]*1.01,48,CZ+(t[2]-CZ)*1.01]],.7,8,[.3,.31,.34],[.4,.5,0])}return g.build()})();
const SCR={c:[0,24.5,CZ+90],w:33,h:18.6};
const G_scr=(()=>{const g=new Geo(),{c,w,h}=SCR,M=mm(T(...c),RX(.10),RY(PI));g.grid(1,1,(u,v)=>[mp(M,[(u-.5)*w,(v-.5)*h,.3]),[0,0,-1],[1,1,1],[1,0,7],[u,v]]);return g.build()})();
const G_scrF=new Geo().box(SCR.w+1.6,SCR.h+1.6,.5,mm(T(...SCR.c),RX(.10)),[.02,.02,.026],[.4,.3,0]).build();
// ---------- people in the stands: instanced, split into sectors so only the visible ones are drawn
const CROWD=(()=>{const NS=24,sec=Array.from({length:NS},()=>[]);for(const[r0,y0,r1,y1]of[[74.5,2.2,95,11.5],[92,16.4,116,33]]){const L=hypot(r1-r0,y1-y0),rows=floor(L/.92);for(let j=0;j<rows;j++){const v=(j+.5)*.92/L,r=mix(r0,r1,v),y=mix(y0,y1,v)-.22,n=floor(2*PI*r/.74);for(let i=0;i<n;i++){if(rnd()<[.09,.12,.5][TIER])continue;const a=(i+.5+rr(-.12,.12)+(j%2)*.5)/n*2*PI;
   const K=Math.round(2*PI*(r0+r1)/2/.62/42);if(abs(((a/2/PI*K)%1)-.5)<.03)continue;
   if(SCR&&cos(a)*r>-19&&cos(a)*r<19&&sin(a)>0&&y>16)continue;
   sec[floor(((a/2/PI)%1)*NS)].push(cos(a)*r,y,CZ+sin(a)*r,rr(.88,1.08),rnd()<.42?((floor(a*9)*7+(y0>10?5:0))%16+.5)/16:rnd(),rnd(),rnd(),rnd())}}}
  const q=buf(new Float32Array([-.5,0,.5,0,-.5,1,.5,1]));return sec.map((s,i)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);buf(new Float32Array(s));for(const[l,o]of[[1,0],[2,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);const t=(i+.5)/NS*2*PI;return{a,n:s.length/8,c:[cos(t)*95,14,CZ+sin(t)*95]}})})();
const V_gnd=(()=>{const a=gl.createVertexArray();gl.bindVertexArray(a);buf(new Float32Array([-130,0,-120,130,0,-120,130,0,140,-130,0,-120,130,0,140,-130,0,140]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return a})();
const V_full=gl.createVertexArray();
// ---------- curls: ribbons grown from the scalp, in head-local space
const HAIR=(()=>{const N=[1450,1150,760][TIER],K=21,pos=[],nor=[],ex=new Float32Array(N*(K+1)*2*4),idx=[];let e=0,n=0;
  const EC=[0,.036,-.094],ER=[.082,.093,.100];
  while(n<N){const d=nrm([rr(-1,1),rr(-1,1),rr(-1,1)]);let p=[EC[0]+d[0]*ER[0],EC[1]+d[1]*ER[1],EC[2]+d[2]*ER[2]];
    if(p[1]<-.045||(p[2]>-.03&&p[1]<.068+.0*abs(p[0]))||(p[2]>-.062&&p[1]<.012))continue;
    const front=ss(-.07,-.01,p[2]),s=abs(p[0])<.03*(1-front)?(rnd()<.5?-1:1):p[0]<.004?-1:1,L=rr(.16,.262)*mix(1,1.12,front),st=L/K,cr=rr(.003,.0085),cf=rr(110,210),ph=rr(0,6.3),lift=rnd()**1.5*.019,R=rnd(),fly=rnd()<.05&&d[1]<.5?1.7:1;let v=nrm(add([s*.5*front+d[0]*.2,.12*front-.1,-.95*front],d,.22)),c=[];
    for(let k=0;k<=K;k++){const t=k/K;c.push(p);v=nrm(add(add(mul(v,.80),[0,-1,0],.10+.42*t),[s*.10*(1-t)*front,0,-.13*(1-t)*mix(.3,1,front)]));
      let q=add(p,v,st);// stay outside skull, face and neck
      const er=[ER[0]+.004+lift*fly,ER[1]+.003+lift*.8,ER[2]+.004+lift];let w=[(q[0]-EC[0])/er[0],(q[1]-EC[1])/er[1],(q[2]-EC[2])/er[2]],l=len(w);if(l<1){w=mul(w,1/l);q=[EC[0]+w[0]*er[0],EC[1]+w[1]*er[1],EC[2]+w[2]*er[2]]}
      if(q[1]<.045){const mx=.076+lift*.7+ss(.02,-.10,q[1])*.010;if(q[2]>-.075&&abs(q[0])<mx)q[0]=s*mx;if(q[2]>-.022)q[2]=mix(q[2],-.022,.6);if(q[2]<=-.075&&abs(q[0])<.06&&q[2]>-.135)q[2]=-.135-lift*.5}
      if(q[1]<-.135&&abs(q[0])>.05)q=[q[0]+s*.003,mix(q[1],-.137,.75),q[2]+(q[2]>-.08?.003:-.003)];p=q}
    // helix
    const o=[];for(let k=0;k<=K;k++){const t=k/K,a=c[max(0,k-1)],b=c[min(K,k+1)],g=nrm(sub(b,a)),x=nrm(cross(g,[.3,.2,.93])),y=cross(g,x),r=cr*ss(.05,.6,t)*fly,A=ph+t*L*cf;o.push(add(add(c[k],x,r*cos(A)),y,r*sin(A)))}
    const b=pos.length/4;for(let k=0;k<=K;k++){const g=nrm(sub(o[min(K,k+1)],o[max(0,k-1)]));for(const q of[-1,1]){pos.push(...o[k],k/K);nor.push(...g,q);ex[e++]=mix(.0013,.0023,R)*(fly>1?.35:1);ex[e++]=R;ex[e++]=0;ex[e++]=0}if(k<K){const i=b+k*2;idx.push(i,i+1,i+3,i,i+3,i+2)}}n++}
  const a=gl.createVertexArray();gl.bindVertexArray(a);for(const[l,d]of[[0,new Float32Array(pos)],[1,new Float32Array(nor)],[4,ex]]){buf(d);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0)}
  buf(new Uint16Array(idx),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{a,n:idx.length,t:gl.UNSIGNED_SHORT}})();

// ---------- rig
const JB={sp:[0,1.04,0],ch:[0,1.17,-.01],nk:[0,1.365,-.015],hd:[0,1.41,0],pel:[0,.92,0],sh:[.162,1.305,-.015],el:[.339,1.098,-.015],wr:[.490,.918,-.015],hp:[.092,.90,-.005],kn:[.105,.49,0],an:[.112,.085,-.02]};
const mx=(p,s)=>[p[0]*s,p[1],p[2]];
const LU=len(sub(JB.el,JB.sh)),LF=len(sub(JB.wr,JB.el)),LT=len(sub(JB.kn,JB.hp)),LS=len(sub(JB.an,JB.kn));
function limb(a,b,pole){const y=nrm(sub(a,b)),z=perp(pole,y);return basis(cross(y,z),y,z)}
const bindInv=(j,f)=>mm(tr3(f),T(-j[0],-j[1],-j[2]));
const BN=17,BI={};for(const s of[1,-1]){const q=k=>mx(JB[k],s);BI[s]={ua:bindInv(q('sh'),limb(q('sh'),q('el'),[0,0,-1])),fa:bindInv(q('el'),limb(q('el'),q('wr'),[0,0,-1])),th:bindInv(q('hp'),limb(q('hp'),q('kn'),[0,0,1])),sn:bindInv(q('kn'),limb(q('kn'),q('an'),[0,0,1]))}}
function ik(a,t,l1,l2,pole){let d=sub(t,a),D=clamp(len(d),.05,(l1+l2)*.998);d=nrm(d);const x=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-x*x)),p=perp(pole,d);return{m:add(add(a,d,x),p,h),e:add(a,d,D),p}}
const setT=(m,p)=>{m=m.slice();m[12]=p[0];m[13]=p[1];m[14]=p[2];return m};
// A pose is plain numbers so that any two can be blended
const POSE=(o)=>Object.assign({pel:[0,.84,0],yaw:-84,lean:24,roll:0,ch:0,lf:[.02,.21,-78,0],rf:[.0,-.20,-88,0],rh:0,grip:[-.30,.80,-.10],dir:[.0,-.98,-.16],face:[-.25,0,1],lh:[0,0,0],free:0,nod:0},o,o&&o.lf?{lf:[...o.lf,0].slice(0,5)}:{lf:[.02,.21,-78,0,0]},o&&o.rf?{rf:[...o.rf,0].slice(0,5)}:{rf:[.0,-.20,-88,0,0]});
const PS={
 // tall and side on, feet close together, bat held back level with the hips and the eyes on the bowler
 stance:POSE({pel:[0,.885,0],yaw:-88,lean:15,ch:-3,lf:[.02,.13,-84,0],rf:[.0,-.13,-90,0],grip:[-.27,.90,-.06],dir:[.03,.10,-1],face:[-.75,.65,.05],nod:0}),
 lift:POSE({pel:[.0,.855,-.05],yaw:-82,lean:20,ch:-10,grip:[-.25,1.0,-.17],dir:[-.16,.80,-.58],face:[-.75,.35,.5]}),
 down:POSE({pel:[-.04,.83,.12],yaw:-80,lean:24,ch:-2,lf:[-.12,.50,-50,0],grip:[-.33,.98,.05],dir:[.02,-.35,-.93],face:[-.2,-.8,.4]}),
 drive:POSE({pel:[-.10,.78,.30],yaw:-72,lean:30,ch:6,lf:[-.22,.74,-40,0],rf:[.02,-.24,-80,.55],grip:[-.42,.92,.62],dir:[.0,-.985,-.12],face:[0,-.1,1]}),
 driveF:POSE({pel:[-.08,.82,.34],yaw:-50,lean:14,ch:22,lf:[-.22,.74,-40,0],rf:[.02,-.20,-70,.75],grip:[-.28,1.42,.66],dir:[.22,.86,-.10],face:[.1,.2,-1]}),
 loftF:POSE({pel:[-.02,.86,.24],yaw:-34,lean:-2,ch:34,lf:[-.20,.62,-34,0],rf:[.02,-.18,-60,.85],grip:[.20,1.40,.34],dir:[.66,.38,-.62],face:[.1,.8,.5]}),
 pull:POSE({pel:[.02,.82,-.10],yaw:-36,lean:16,ch:12,lf:[.10,.20,-20,0],rf:[-.12,-.34,-70,0],grip:[-.06,1.12,.40],dir:[-.72,-.12,.62],face:[.62,-.15,.76]}),
 pullF:POSE({pel:[.04,.85,-.06],yaw:-8,lean:6,ch:38,lf:[.16,.18,-10,0],rf:[-.10,-.32,-40,.6],grip:[.34,1.40,.12],dir:[.66,.30,-.68],face:[.3,.8,.4]}),
 cut:POSE({pel:[-.06,.80,-.20],yaw:-104,lean:28,ch:-10,lf:[-.02,.16,-88,0],rf:[-.26,-.36,-112,0],grip:[-.46,1.02,.06],dir:[-.93,-.24,.18],face:[-.18,.10,.97]}),
 cutF:POSE({pel:[-.05,.83,-.16],yaw:-84,lean:16,ch:16,lf:[-.02,.16,-80,0],rf:[-.26,-.36,-108,0],grip:[-.34,1.36,.30],dir:[-.05,.62,.78],face:[.1,.75,-.6]}),
 flick:POSE({pel:[-.02,.80,.20],yaw:-58,lean:26,ch:8,lf:[-.06,.56,-34,0],rf:[.02,-.24,-80,.4],grip:[-.24,.93,.56],dir:[-.08,-.97,.05],face:[.55,-.1,.83]}),
 flickF:POSE({pel:[.0,.84,.22],yaw:-34,lean:12,ch:26,lf:[-.06,.56,-30,0],rf:[.02,-.22,-66,.6],grip:[.10,1.26,.62],dir:[.62,.60,.35],face:[-.3,.6,-.6]}),
 block:POSE({pel:[-.08,.78,.26],yaw:-76,lean:32,ch:4,lf:[-.20,.68,-44,0],rf:[.02,-.24,-82,.45],grip:[-.40,.90,.60],dir:[.0,-.95,-.30],face:[0,-.3,1]}),
 // the bat comes down late on the ball, beside the back hip, and turns it past the slips
 late:POSE({pel:[-.04,.77,-.24],yaw:-108,lean:32,ch:-12,lf:[-.02,.16,-90,0],rf:[-.20,-.38,-114,0],grip:[-.42,.92,-.04],dir:[-.70,-.66,-.24],face:[-.72,.05,.40]}),
 lateF:POSE({pel:[-.04,.79,-.22],yaw:-112,lean:26,ch:-14,lf:[-.02,.16,-88,0],rf:[-.20,-.38,-114,0],grip:[-.52,.90,-.22],dir:[-.52,-.52,-.66],face:[-.80,.30,.10]}),
 // soft hands, a straight bat, and the wrists turn it down the leg side
 glance:POSE({pel:[-.03,.80,.10],yaw:-62,lean:26,ch:8,lf:[-.08,.40,-38,0],rf:[.02,-.22,-82,.35],grip:[-.26,.94,.36],dir:[-.03,-.98,-.10],face:[.86,-.10,.42]}),
 glanceF:POSE({pel:[-.01,.82,.10],yaw:-44,lean:18,ch:18,lf:[-.08,.40,-34,0],rf:[.02,-.20,-74,.45],grip:[-.08,1.04,.38],dir:[.30,-.80,.34],face:[.90,.10,-.30]}),
 sweep:POSE({pel:[-.06,.50,.16],yaw:-52,lean:30,ch:4,lf:[-.16,.62,-44,0],rf:[.02,-.40,-84,.8],grip:[-.34,.66,.66],dir:[-.80,-.42,.42],face:[.75,-.05,.65]}),
 sweepF:POSE({pel:[-.02,.52,.18],yaw:-14,lean:18,ch:30,lf:[-.16,.62,-36,0],rf:[.02,-.40,-70,.8],grip:[.32,1.02,.42],dir:[.72,.30,-.62],face:[.3,.8,.4]}),
 rev:POSE({pel:[-.06,.50,.16],yaw:-66,lean:32,ch:-6,lf:[-.16,.62,-52,0],rf:[.02,-.40,-88,.8],grip:[-.04,.66,.68],dir:[.62,-.52,.58],face:[-.75,-.05,.65]}),
 revF:POSE({pel:[-.08,.53,.14],yaw:-98,lean:20,ch:-22,lf:[-.16,.62,-58,0],rf:[.02,-.40,-96,.8],grip:[-.50,1.02,.34],dir:[-.80,.38,-.30],face:[-.3,.8,.4]}),
 scoop:POSE({pel:[-.02,.56,.22],yaw:-26,lean:34,ch:6,lf:[-.10,.54,-14,0],rf:[-.08,-.32,-44,.7],grip:[-.20,.72,.58],dir:[-.12,-.50,.86],face:[0,.86,.50]}),
 scoopF:POSE({pel:[0,.62,.16],yaw:-16,lean:12,ch:12,lf:[-.10,.54,-10,0],rf:[-.08,-.32,-34,.7],grip:[-.02,1.36,.40],dir:[.05,.92,-.36],face:[0,-.3,-.95]}),
 cheer:POSE({pel:[0,.885,.1],yaw:4,lean:2,ch:0,lf:[.14,.12,12,0],rf:[-.13,.08,-14,0],grip:[-.36,1.60,.22],dir:[-.16,.96,.12],face:[.1,0,1],lh:[.42,1.18,.36],free:1}),
 hero:POSE({pel:[0,.885,0],yaw:-24,lean:3,ch:6,lf:[.16,.12,6,0],rf:[-.12,-.04,-34,0],grip:[-.22,1.10,.26],dir:[-.42,.86,-.22],face:[.4,0,1],lh:[.23,.98,.10],free:1}),
 sad:POSE({pel:[0,.87,-.05],yaw:-40,lean:14,ch:0,lf:[.12,.14,-20,0],rf:[-.10,-.06,-50,0],grip:[-.34,.86,.18],dir:[-.12,-.98,.10],face:[0,0,1],lh:[.22,.80,.16],free:1,nod:.35})};
const sl=(a,b,t)=>{let d=dot(nrm(a),nrm(b));if(d<-.97)b=add(b,[.35,0,0]);const w=Math.acos(clamp(dot(nrm(a),nrm(b)),-1,1));if(w<.01)return b.slice();a=nrm(a);b=nrm(b);return add(mul(a,sin((1-t)*w)/sin(w)),b,sin(t*w)/sin(w))};
function blend(a,b,t){const o={};for(const k in a){const x=a[k],y=b[k];o[k]=k=='dir'||k=='face'?sl(x,y,t):Array.isArray(x)?x.map((v,i)=>mix(v,y[i],t)):mix(x,y,t)}return o}
let star;const OUT=()=>({B:new Float32Array(BN*16),bat:I4(),gl:I4(),gr:I4(),head:I4(),eye:[0,1.5,0],sway:[0,0,0],fwd:[0,0,1]});const R=OUT();star=R;const DG=PI/180;
// root places and turns a whole person; without it the pose is already in world space
const MX=SC(-1,1,1);
const PALMN=[.766,-.643,0];
function solve(P,base,look,R=star,root=null){
  // a left hander is the same body seen in a mirror
  R.mir=!!R.pl&&(R.nm?!!S.twin0&&R.pl.bh:R.pl.hand)=='l';if(R.mir){look=[-look[0],look[1],look[2]];root=root?mm(root,MX):MX}
  const W=p=>add(p,base),pel=W(P.pel),yaw=P.yaw*DG,le=P.lean*DG,ro=P.roll*DG,ch=P.ch*DG;
  const mP=setT(mm(RY(yaw),RX(le*.45)),pel),MP=mm(mP,T(...mul(JB.pel,-1)));
  const sp=mp(MP,JB.sp),mS=setT(mm(RY(yaw+ch*.45),RX(le*.8),RZ(ro*.5)),sp),MS=mm(mS,T(...mul(JB.sp,-1)));
  const cp=mp(MS,JB.ch),mC=setT(mm(RY(yaw+ch),RX(le*1.1),RZ(ro)),cp),MC=mm(mC,T(...mul(JB.ch,-1)));
  const nk=mp(MC,JB.nk);
  // head follows the ball, limited by what a neck can do
  const f0=md(mC,[0,0,1]);let lk=nrm(sub(look,add(nk,[0,.14,0])));const yb=atan2(f0[0],f0[2]);let dy=atan2(lk[0],lk[2])-yb;dy=clamp(atan2(sin(dy),cos(dy)),-1.45,1.45);const pt=clamp(Math.asin(clamp(lk[1],-1,1)),-.75,.5)-P.nod;
  const RH=mm(RY(yb+dy),RX(-pt)),RN=mm(RY(yb+dy*.5),RX(mix(le*1.1,-pt,.5)));
  const MN=mm(setT(RN,nk),T(...mul(JB.nk,-1))),hd=mp(MN,JB.hd),sh=R.pl&&R.pl.sh,MH=sh?mm(setT(RH,hd),SC(sh[0],sh[1],mix(1,sh[0],.4)),T(...mul(JB.hd,-1))):mm(setT(RH,hd),T(...mul(JB.hd,-1)));
  const bones=[MP,MS,MC,MN,MH];
  // bat, pulled in until both hands can reach it
  const HT=R.bare?.055:.106,HB=R.bare?-.047:.016,wo=(h,z,ax)=>R.bare?add(h,z,.108):add(add(h,z,.098),ax,.080);let g=W(P.grip),d=nrm(P.dir);const Y=mul(d,-1),shL=mp(MC,JB.sh),shR=mp(MC,mx(JB.sh,-1)),rch=LU+LF+(R.bare?.075:.085);
  const two=1-P.free;for(let i=0;i<6;i++){for(const[s,o,w]of[[shL,HT,two],[shR,HB,1]]){const h=add(g,Y,o),v=sub(h,s),l=len(v);if(l>rch)g=add(g,v,-(l-rch)/l*w)}}
  const Z=perp(P.face,Y),X=cross(Y,Z);R.bat=basis(X,Y,Z,g);R.grip=g;R.sweet=add(g,d,.5);
  for(const s of[1,-1]){const S=s>0?shL:shR;let h=add(g,Y,s>0?HT:HB),ax=Y;
    if(s>0&&P.free>0){h=mix3(h,add(base,P.lh),P.free);{const v=sub(h,S),l=len(v);if(l>rch)h=add(S,v,rch/l)}ax=sl(Y,[.25,.3,.9],P.free)}
    const back=md(mC,[0,0,-1]),side=md(mC,[s,0,0]);let pole=P.free<.5&&!R.bare?add(add(mul(side,s>0?.95:.45),[0,-1,0],s>0?.55:.9),back,s>0?.05:.35):add(add(mul(side,.75),[0,-1,0],.7),back,.25);
    let z=perp(add(sub(S,h),pole,.28),ax);let wr=wo(h,z,ax);let k=ik(S,wr,LU,LF,pole);z=perp(sub(k.m,h),ax);wr=wo(h,z,ax);k=ik(S,wr,LU,LF,pole);
    const m=basis(cross(ax,z),ax,z,h);R[s>0?'gl':'gr']=s>0?mm(m,SC(-1,1,1)):m;
    const q=mul(k.p,1);bones[s>0?5:10]=mm(setT(limb(S,k.m,q),S),BI[s].ua);bones[s>0?6:11]=mm(setT(limb(k.m,wr,q),k.m),BI[s].fa);
    const f=s>0?P.lf:P.rf,fy=f[2]*DG,hp=mp(MP,mx(JB.hp,s)),an=[f[0]+base[0],.085+f[3]*.11+f[4],f[1]+base[2]];
    const kp=nrm(add([sin(fy),0,cos(fy)],md(mP,[s*.15,0,1]),.8)),L=ik(hp,an,LT,LS,kp);
    bones[s>0?7:12]=mm(setT(limb(hp,L.m,L.p),hp),BI[s].th);bones[s>0?8:13]=mm(setT(limb(L.m,L.e,L.p),L.m),BI[s].sn);
    bones[s>0?9:14]=mm(T(...L.e),RY(fy),RX(f[3]*.8),T(...mul(mx(JB.an,s),-1)))}
  // the bowling hand of the new bodies turns on its own: half in the forearm, half at the wrist, until the palm looks where the ball is going
  let hb=bones[11];if(R.bare&&R.tw>0){const el=mp(hb,mx(JB.el,-1)),wr=mp(hb,mx(JB.wr,-1)),ax=nrm(sub(wr,el)),n=perp(md(hb,PALMN),ax),f=perp([.15,-.1,1],ax);let a=atan2(dot(cross(n,f),ax),dot(n,f));if(a>2.7)a-=2*PI;a*=R.tw;const tw=(p,k)=>{const c=cos(k),s=sin(k),[x,y,z]=ax,t=1-c;return mm(T(...p),new Float32Array([t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1]),T(...mul(p,-1)))};bones[11]=mm(tw(el,a*.5),hb);hb=mm(tw(wr,a),hb)}
  R.hb=root?mm(root,hb):hb;
  bones[15]=R.gl;bones[16]=R.gr;if(root){for(let i=0;i<BN;i++)bones[i]=mm(root,bones[i]);R.bat=mm(root,R.bat);R.gl=bones[15];R.gr=bones[16];R.grip=mp(root,R.grip);R.sweet=mp(root,R.sweet)}
  bones.forEach((b,i)=>R.B.set(b,i*16));R.head=mm(bones[4],T(...HO));R.eye=mp(R.head,[0,-.01,.0]);R.fwd=nrm(md(root?mm(root,RH):RH,[0,0,1]))}
// ---------- the other people: kit is shirt, trousers, cap, skin, trim
const TEAL=[.010,.085,.105],GOLD=[.75,.42,.05],SKN=[[.40,.20,.125],[.27,.125,.075],[.17,.075,.045],[.46,.25,.165]];
const MEN=Array.from({length:14},(_,i)=>{const f=i<10||i==13,u=i==10||i==11;return{i,o:Object.assign(OUT(),{bare:!(i==12||i==1)}),on:true,s:u?1.06:i==12?1:1.07+((i*37)%7-3)*.008,x:0,z:0,yw:0,P:null,lk:[0,1,0],cap:u?'hat':i?'cap':null,bat:i==12,pads:i==12||i==1,gl:i==12||i==1,back:i==0,beard:[.9,0,.8,0,.5,1,0,.7,.3,.9,0,.6,.5,.4][i],
  kit:[...(f?TEAL:u?[.62,.63,.66]:RUST),...(f?[.008,.05,.065]:u?[.012,.012,.016]:NAVY),...(f?[.006,.050,.065]:u?[.75,.74,.70]:RUST),...SKN[(i*3+(i>4?1:0))%4],...(f?GOLD:u?[.03,.03,.05]:CREAM)]}});
MEN[0].o.nm=1;
function placeMan(q){solve(q.P,[0,0,0],toLocal(q.lk,q),q.o,mm(T(q.x,q.y||0,q.z),RY(q.yw),SC(q.s,q.s,q.s)))}
const toLocal=(p,q)=>{const d=sub(p,[q.x,0,q.z]);return mul(md(RY(-q.yw),d),1/(q.s||1))};
// ---------- renderer
let RT=null,DW=0,DH=0,scale=1,QG=2;const NB=5;
function fbo(t,w,h){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}}
const CF=HDR?gl.RGBA16F:gl.RGBA8,CT=HDR?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
const shT=tex(SHN,SHN,null,{f:gl.DEPTH_COMPONENT24,fmt:gl.DEPTH_COMPONENT,ty:gl.UNSIGNED_INT});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
const shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);
const SW=512,SHH=288,scF=fbo(tex(SW,SHH,null,{f:CF,ty:CT}),SW,SHH);{const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,SW,SHH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
function resize(){const dpr=min(window.devicePixelRatio||1,HQ?2.4:[2.2,2,1.25][TIER]),w=max(2,Math.round(cv.clientWidth*dpr*scale)),h=max(2,Math.round(cv.clientHeight*dpr*scale));if(w==DW&&h==DH)return;DW=cv.width=w;DH=cv.height=h;
  if(RT){gl.deleteFramebuffer(RT.ms);gl.deleteFramebuffer(RT.rs.f);gl.deleteTexture(RT.rs.t);gl.deleteTexture(RT.dt);RT.rb.forEach(r=>gl.deleteRenderbuffer(r));[...RT.dn,...RT.up].forEach(x=>{gl.deleteFramebuffer(x.f);gl.deleteTexture(x.t)})}
  const S=min(HQ?4:[4,2,0][TIER],gl.getInternalformatParameter(gl.RENDERBUFFER,CF,gl.SAMPLES)[0]||1),ms=gl.createFramebuffer(),rb=[gl.createRenderbuffer(),gl.createRenderbuffer()];
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms);[[CF,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([f,a],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,rb[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,S,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,rb[i])});
  const rs=fbo(tex(w,h,null,{f:CF,ty:CT}),w,h),dt=tex(w,h,null,{f:gl.DEPTH_COMPONENT24,fmt:gl.DEPTH_COMPONENT,ty:gl.UNSIGNED_INT,near:1});gl.bindFramebuffer(gl.FRAMEBUFFER,rs.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);
  const dn=[],up=[];let a=w,b=h;for(let i=0;i<NB;i++){a=max(1,a>>1);b=max(1,b>>1);dn.push(fbo(tex(a,b,null,{f:CF,ty:CT}),a,b));up.push(fbo(tex(a,b,null,{f:CF,ty:CT}),a,b))}
  RT={ms,rb,rs,dt,dn,up}}
const LVP=(()=>{const c=[0,0,8.2],e=add(c,KEY,30),V=lookM(e,c,[0,0,1]);return mm(ortho(5.2,11.5,5,60),V)})();
const S={t:0,cheer:0,ball:{p:[0,-5,0],r:0,on:0},stumps:[],mark:[0,0,0,0],wheel:0,lamp:[.1,1,.2],glow:1,flash:0,spr:[],cam:{e:[0,2,-5],c:[0,1,0],f:40},dof:0,scr:1,base:[.42,0,0],star:true,men:false,v:0,ufo:null,rov:null};
const spB=gl.createBuffer(),spA=gl.createVertexArray();gl.bindVertexArray(spA);gl.bindBuffer(gl.ARRAY_BUFFER,spB);[[0,4,0],[4,4,16],[6,2,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);
const use=(p,VP,eye)=>{gl.useProgram(p.p);const u=p.u;if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,VP);if(u.uEye)gl.uniform3fv(u.uEye,eye);if(u.uLVP)gl.uniformMatrix4fv(u.uLVP,false,LVP);if(u.uShadow)bindT(u.uShadow,0,shT);if(u.uNoise)bindT(u.uNoise,1,TN);if(u.uDark)gl.uniform1f(u.uDark,S.dark||0);if(u.uT)gl.uniform1f(u.uT,S.t);if(u.uV)gl.uniform1i(u.uV,S.v);if(u.uWet)gl.uniform1f(u.uWet,S.wet||0);if(u.uDay)gl.uniform1f(u.uDay,LIFE.day());if(u.uSno)gl.uniform1f(u.uSno,S.snow||0);if(u.uWnd)gl.uniform2f(u.uWnd,S.wind||0,S.t%1000);return u};
// ---------- whoever is batting: face, skin, shirt, hair and build all come from the player
const SKIN0=[.44,.215,.150],shirtTex=new Map();
function playerShirt(P){const k=P.name+'|'+P.num;let t=shirtTex.get(k);if(!t){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';let f=92;do{x.font=`700 ${f}px "Saira Condensed",Impact,sans-serif`;f-=4}while(x.measureText(P.name).width>400);x.fillText(P.name,256,158);x.font='800 318px "Saira Condensed",Impact,sans-serif';x.fillText(P.num,256,432);x.font='800 74px "Saira Condensed",Impact,sans-serif';x.fillText(P.num,652,215);
    t=tex(0,0,c,{mip:1});shirtTex.set(k,t);if(shirtTex.size>5){const o=shirtTex.keys().next().value;gl.deleteTexture(shirtTex.get(o));shirtTex.delete(o)}}return t}
function playerFace(P){if(P.star)return TF;if(P.tex)return P.tex;if(P.cv){P.tex=tex(0,0,P.cv,{mip:1});return P.tex}return TF}
const NAINY={name:'RIYA MEHTA',num:'26',sex:'she',hair:'curls',star:1,wear:'shades',skin:SKIN0};
// your side wears rust, theirs wears teal, whoever is batting
const THEIRS=[TEAL,[.008,.05,.065],[.006,.050,.065],GOLD];
// shirt, trousers, cap, trim of both sides. In a Test match all wear white, and only the cap and the trim keep the colour
let OURS=[RUST,NAVY,RUST,CREAM];function KITS(w){OURS=w?[w[0],w[1],RUST,RUST]:[RUST,NAVY,RUST,CREAM];THEIRS.splice(0,4,...(w?[w[0],w[1],TEAL,TEAL]:[TEAL,[.008,.05,.065],[.006,.050,.065],GOLD]));MEN.forEach(q=>{if(q.i==12){const c=[...OURS[0],...OURS[1],...OURS[2]];for(let i=0;i<9;i++)q.kit[i]=c[i];for(let i=0;i<3;i++)q.kit[12+i]=OURS[3][i]}});if(S.ubowl!=null)sides(S.ubowl)}
function sides(ubowl){S.ubowl=ubowl;S.twin0=ubowl||typeof MP!='undefined'&&MP.on&&G.mp&&!G.co;for(const q of MEN){if(!FI(q.i))continue;const k=q.kit,c=ubowl?[...OURS[0],...OURS[1],...OURS[2]]:[...THEIRS[0],...THEIRS[1],...THEIRS[2]];for(let i=0;i<9;i++)k[i]=c[i];const t=ubowl?OURS[3]:THEIRS[3];for(let i=0;i<3;i++)k[12+i]=t[i]}}
function drawBody(p,VP,eye,sh,R=star){const u=use(p,VP,eye),P=R.pl||NAINY,bare=R.bare,man=P.sex=='he'||bare,H=P.hair||'short',nohair=H=='bald'||H=='buzz';let B=R.B;if(man&&!bare){B=R.B.slice();for(const i of[15,16]){for(let k=0;k<12;k++)B[i*16+k]=0}}
  const nb=BD.of(P,bare);if(nb&&bare){B=B.slice();B.set(R.hb,256)}gl.uniformMatrix4fv(u.uB,false,B);if(!sh){gl.uniform1f(u.uBk,LIFE.blink(R==star?20:31));{const e=LIFE.face(R);/* in her photo the mouth sits a little to one side and smiles already */gl.uniform3f(u.uEx,P.star?e[0]*(e[0]>0?.55:1):e[0],P.star?e[1]*.85:e[1],e[2]);gl.uniform2f(u.uMo,P.star?.0085:0,P.star?.0030:0)}bindT(u.uFace,2,playerFace(P));bindT(u.uShirt,3,playerShirt(P));bindT(u.uFace2,4,playerFace(P));gl.uniform3fv(u.uSkin,P.skin);gl.uniform1f(u.uPhoto,1);gl.uniform1f(u.uPal,P.kit?0:1);gl.uniform1f(u.uMir,R.mir?-1:1);gl.uniform1f(u.uBeard,0);const ump=P.ump?1:0;gl.uniform1f(u.uBack,1-ump);gl.uniform3fv(u.uKit,P.kit?[...P.kit[0],...P.kit[1],...P.kit[2],...P.skin,...P.kit[3]]:[...OURS[0],...OURS[1],...OURS[2],...P.skin,...OURS[3]]);gl.uniform3fv(u.uMain,P.kit?P.kit[0]:OURS[0]);gl.uniform3fv(u.uHC,LOOK.hc(P));gl.uniform1f(u.uHm,H=='bald'?0:H=='buzz'?2:P.tm?.7:1)/* .7: no hair painted on the temples */}gl.uniform1f(u.uUmp,P.ump||0);gl.uniform3fv(u.uFc,fcOf(P));gl.uniform1f(u.uBd,nohair?1:0);
  const d=(k,m,rig)=>{const s=SK[k];if(!sh)gl.uniform1i(u.uMat,m);gl.uniform3fv(u.uMn,s.mn);gl.uniform3fv(u.uSz,s.sz);gl.uniform3fv(u.uOff,['head','hair','hairS','cap'].includes(k)?HO:[0,0,0]);gl.uniform1i(u.uRigid,rig?1:0);if(rig)gl.uniformMatrix4fv(u.uModel,false,rig);drawG(s)};
  if(nb){if(man)d('manH',20);else d('head',0);SK._b=nb;if(!sh)bindT(u.uBody,9,nb.tex);d('_b',30)}else if(man)d('man',20);else{d('head',0);d('jersey',2);d('trou',3);d('arms',1);d('shoes',6)}
  if(H=='curls')d('hair',7);else if(H=='patka')d('hairS',27);else if(!man&&!nohair)d('hairS',7);if(H=='cap')d('cap',27);if(!bare){if(!nb)d('pads',4);d('glove',5,R.gl);d('glove',5,R.gr)}gl.uniform3f(u.uFc,0,0,0);gl.uniform1f(u.uBd,0);if(!sh){gl.uniform1f(u.uPhoto,0);gl.uniform1f(u.uPal,0);gl.uniform1f(u.uHm,1);gl.uniform3f(u.uHC,1,1,1);gl.uniform3fv(u.uMain,RUST)}}
const fcOf=P=>P.fx?[P.fx.ck||0,P.fx.jw||0,P.fx.nw||0]:[0,0,0];
// strands on the head: the style, then any beard or moustache
function drawHair(VP,eye,o){const P=o.pl||NAINY,f=P.fx||{},u=use(P_HR,VP,eye),H=P.hair||'short';gl.uniformMatrix4fv(u.uModel,false,o.head);gl.uniform4f(u.uTip,.22,.095,.026,P.ump==1?1:0);gl.uniform3fv(u.uHC,LOOK.hc(P));gl.uniform3f(u.uFc,0,0,0);const near=TIER<2||o==star;if(!['bald','buzz','cap','patka'].includes(H)&&near){gl.uniform3fv(u.uSway,['curls','long','pony'].includes(H)?S.wind?add(o.sway,[.05*S.wind*sin(S.t*6.1),.012*S.wind*sin(S.t*9),.05*S.wind*cos(S.t*4.7)]):o.sway:[0,0,0]);drawG(LOOK.hairOf(H))}const b=(f.be&&f.be!='stubble'||f.mo)&&near?LOOK.beard(f.be||'',f.mo||''):null;if(b){gl.uniform3f(u.uSway,0,0,0);gl.uniform3fv(u.uFc,fcOf(P));drawG(b);gl.uniform3f(u.uFc,0,0,0)}}
function drawMen(p,VP,eye,sh,far,gh){const u=use(p,VP,eye);gl.uniform3f(u.uFc,0,0,0);if(!sh){gl.uniform1f(u.uMir,1);gl.uniform1f(u.uHm,1);gl.uniform3f(u.uHC,1,1,1);gl.uniform3fv(u.uMain,S.ubowl?RUST:TEAL);bindT(u.uFace,2,TF);bindT(u.uShirt,3,TS2);bindT(u.uFace2,4,TF2)}const zoom=40/S.cam.f;
  for(const q of MEN){if(!SHEET&&!far&&GHO.is(q.i)!=!!gh)continue;if(!q.on||!q.P||q.i==12||q.i==0&&S.twin0||(q.i>8&&q.i<12)&&(q.i>9||TALE.cast)&&dressed(q.i))continue;const c=[q.x,1,q.z];if(sh){if(abs(q.x)>5||q.z<-3||q.z>20.5)continue}else{const w=VP[3]*c[0]+VP[7]*c[1]+VP[11]*c[2]+VP[15];if(w<-1)continue;const sx=(VP[0]*c[0]+VP[4]*c[1]+VP[8]*c[2]+VP[12]);if(abs(sx)>w*1.1+3.5)continue}
    const hi=!sh&&!far&&TIER<2&&len(sub(c,eye))<13*zoom,s=(k,m,rig,off)=>{const g=SK[k];if(!sh)gl.uniform1i(u.uMat,m);gl.uniform3fv(u.uMn,g.mn);gl.uniform3fv(u.uSz,g.sz);gl.uniform3fv(u.uOff,off?HO:[0,0,0]);gl.uniform1i(u.uRigid,rig?1:0);if(rig)gl.uniformMatrix4fv(u.uModel,false,rig);drawG(g)};
    const nb=hi&&!window.NOBODY?BD.live(q.pads?'mbat':'mbowl'):null;let B=q.o.B;if(nb&&!q.pads){B=B.slice();B.set(q.o.hb,256)}gl.uniformMatrix4fv(u.uB,false,B);if(!sh){gl.uniform3fv(u.uKit,gh?GHO.kit(q.kit):q.kit);gl.uniform1f(u.uBk,hi&&typeof LIFE!='undefined'?LIFE.blink(q.i):0);gl.uniform2f(u.uMo,0,0);gl.uniform3fv(u.uEx,hi&&typeof LIFE!='undefined'?LIFE.face(q.o,q.i):[0,0,0]);gl.uniform1f(u.uBack,q.back?1:0);gl.uniform1f(u.uBeard,q.beard);gl.uniform1f(u.uUmp,0)}
    if(nb){s('manH',20);SK._b=nb;if(!sh)bindT(u.uBody,9,nb.tex);s('_b',30)}else s(hi?'man':'manL',20);if(q.cap&&!(S.v==5&&q.i==10))s(q.cap,17+10,null,1);if(hi||q.bat){if(q.pads&&!nb)s('pads',4);if(q.gl){s('glove',5,q.o.gl);s('glove',5,q.o.gr)}}}}
function drawCrowd(VP,eye,b=.92){const u=use(P_CR,VP,eye);const V=S.v?VN.cur:null;b*=1-.4*(S.wet||0);bindT(u.uA,0,V?V.sheet:TCR.t);if(V)b=.98*(1-.4*(S.wet||0));gl.uniform3f(u.uC,0,0,CZ);gl.uniform1f(u.uCheer,S.cheer);if(typeof LIFE!='undefined')LIFE.crowd(u);gl.uniform1f(u.uB,b*(1-.93*(S.dark||0)));
  for(const s of V?V.cr:CROWD){let v=0;for(const o of[-1,0,1]){const t=[s.c[0]-(s.c[2]-CZ)*.14*o,s.c[1],s.c[2]+s.c[0]*.14*o],w=VP[3]*t[0]+VP[7]*t[1]+VP[11]*t[2]+VP[15],x=VP[0]*t[0]+VP[4]*t[1]+VP[8]*t[2]+VP[12];if(w>0&&abs(x)<w*1.25+9)v=1}if(v){gl.bindVertexArray(s.a);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.n)}}}
// the crowd sheet is rendered once from the real body model: 16 people, 4 poses each
let SHEET=0;function crowdSheet(ven=0){SHEET=1;try{return crowdSheet_(ven)}finally{SHEET=0}}
function crowdSheet_(ven=0){const cw=HQ?192:[144,128,96][TIER],hh=cw*1.5,W=16*cw,H=4*hh,t=tex(W,H,null,{f:CF,ty:CT}),f=fbo(t,W,H),d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const keep=MEN.map(q=>[q.on,q.P]);MEN.forEach(q=>q.on=false);const q={...MEN[2],o:Object.assign(OUT(),{bare:true}),on:true,x:0,z:0,yw:0,s:1};MEN.push(q);const cm=S.cam;S.cam={f:4};
  const C=[[.60,.035,.025],[.66,.05,.03],[.72,.69,.64],[.54,.025,.02],[.70,.10,.03],[.64,.04,.05],[.70,.40,.06],[.015,.24,.30],[.02,.32,.38],[.70,.42,.03],[.012,.20,.26],[.66,.66,.62],[.03,.28,.34],[.03,.09,.42],[.72,.24,.02],[.10,.36,.10]];
  const seat=o=>POSE({pel:[0,.50,0],yaw:0,lean:6,lf:[.13,.42,8,0],rf:[-.13,.42,-8,0],grip:[-.15,.62,.32],lh:[.15,.62,.32],dir:[.3,-.3,.8],free:1,...o}),stand=o=>POSE({pel:[0,.885,0],yaw:0,lean:2,lf:[.13,.05,8,0],rf:[-.13,.0,-8,0],dir:[.2,.9,.2],free:1,...o});
  for(let r=0;r<4;r++)for(let c=0;c<16;c++){const h=(c*7%16)/16;q.P=r==0?seat({grip:[-.13-.1*h,.60+.12*(c%3==0),.32],lean:4+10*h}):r==1?seat({grip:[-.045,1.0,.34],lh:[.045,1.0,.34],lean:8}):r==2?stand({grip:[-.34+.12*h,1.80,.05],lh:[.34-.1*h,1.76,.08]}):stand({grip:[-.12,1.62,.26],lh:[.40,1.66-.4*(c%4==1),.1],yaw:12-24*h});
    q.kit=[...C[c],...(c%3?[.02,.025,.05]:[.10,.08,.06]),...(c%2?RUST:CREAM),...SKN[c*5%4],...(c%2?CREAM:NAVY)];q.cap=c%5==1||c%5==3?'cap':null;q.beard=c%3*.45;q.lk=[(h-.5)*2,1.2,6];placeMan(q);
    const e=[0,3.2,14],V=lookM(e,[0,1.06,0]);gl.viewport(c*cw,(3-r)*hh,cw,hh);const P=ortho(.75,1.125,.1,40);const VP=mm(P,V);if(ven){const v0=S.v;S.v=ven;VN.crowd1(ven,c,r,q,VP,e);S.v=v0}else drawMen(P_SK,VP,e,0,0)}
  MEN.pop();MEN.forEach((q,i)=>{q.on=keep[i][0];q.P=keep[i][1]});S.cam=cm;gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(!ven)TCR={t};gl.clearColor(0,0,0,1);return t}
const twins=()=>[...(S.star?[star]:[]),...(S.twin0&&S.men&&MEN[0].on&&MEN[0].P?[MEN[0].o]:[]),...(S.men&&MEN[12]&&MEN[12].on&&MEN[12].P&&!S.lone?[MEN[12].o]:[]),...(S.men?(TALE.cast?[9,10,11]:[10,11]).filter(dressed).map(i=>MEN[i].o):[])];
// umpires who are more than a man in a white coat: the gully, the beach and Mars
const dressed=i=>TALE.cast&&TALE.cast[i]&&MEN[i].on&&MEN[i].P?true:(S.v==5||S.v==1||S.v==6?i==10:S.v==4)&&MEN[i].on&&MEN[i].P&&MEN[i].o.pl&&MEN[i].o.pl.ven==S.v;
let G_cov=null;function props(u,sh,noScr){const g=(G,M=M0)=>{gl.uniformMatrix4fv(u.uModel,false,M);drawG(G)};
  for(const o of twins()){const P=o.pl||NAINY,w=o.nohd?'none':P.wear||'none';gl.frontFace(o.mir?gl.CW:gl.CCW);if(!o.bare)g(G_bat,o.bat);if(sh)continue;if(w=='shades')g(G_acc,o.head);else if(w=='glasses'||w=='dark')g(LOOK.gear(w),o.head);if(P.hair=='patka')g(LOOK.gear('knot'),o.head)}
  gl.frontFace(gl.CCW);for(const b of S.stumps)g(b.G||(b.k?G_bail:G_stump),b.m);
  if(S.ball.on){const k=S.ball.k||1;g(S.v==5?GLY.ball():G_ball,mm(T(...S.ball.p),RX(-S.ball.r),RY(.35),SC(k,k,k)))};
  if(!sh&&S.cover>0){G_cov=G_cov||new Geo().box(5.2,.5,25,T(0,.27,0),[.10,.22,.42],[.35,0,0]).box(5.6,.12,25.4,T(0,.06,0),[.75,.76,.78],[.5,0,0]).build();g(G_cov,T(mix(-34,0,S.cover),0,CZ))}
  if(!sh){if(S.v){VN.draw(g);VN.masks(g,S.cam.e);GHO.props(g)}else{if(TALE.cur)TALE.draw(g);VN.stand(g);g(G_tow);g(G_scrF);if(!noScr)g(G_scr);g(G_stad)}if(!noScr&&!GHO.film()&&typeof BRD!='undefined')BRD.draw(g,u)}}
function scene(VP,eye,noScr){
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  const gh=o=>!noScr&&GHO.on()&&(o==star?GHO.bat():GHO.is(MEN.findIndex(q=>q.o==o)));let u;for(const o of twins())if(!gh(o)){drawBody(P_SK,VP,eye,0,o);drawHair(VP,eye,o)}
  if(S.men)drawMen(P_SK,VP,eye,0,noScr);
  u=use(P_PR,VP,eye);bindT(u.uLed,2,TL);bindT(u.uScreen,3,noScr?TB:scF.t);gl.uniform1f(u.uCheer,S.cheer);gl.uniform1f(u.uGlow,S.glow);props(u,0,noScr);for(const w of[FUN,WB])w.draw((G,M=M0)=>{gl.uniformMatrix4fv(u.uModel,false,M);drawG(G)});
  if(!noScr)MD.draw(VP,eye,S.v==5?GLY.models():VN.models(eye),0);
  u=use(P_G,VP,eye);gl.uniform4fv(u.uMark,S.mark);if(typeof LIFE!='undefined')LIFE.pitch(u);gl.uniform4fv(u.uBlob,[R.eye[0],R.eye[2],2.2,S.star?.28:0]);{const m=new Float32Array(48);if(S.men)MEN.forEach((q,i)=>{if(q.on)m.set([q.x,q.z,1],i*3)});gl.uniform3fv(u.uMen,m)}gl.bindVertexArray(S.v?VN.wide:V_gnd);gl.drawArrays(gl.TRIANGLES,0,6);
  if(HQ&&QG>0&&!noScr&&S.v<4&&eye[1]<7&&!(S.cover>0)){const m=new Float32Array(48);if(S.men)MEN.forEach((q,i)=>{if(q.on)m.set([q.x,q.z,1],i*3)});const f=nrm([S.cam.c[0]-eye[0],0,S.cam.c[2]-eye[2]]),n=QG>1?210:140;u=use(P_GR,VP,eye);gl.uniform3fv(u.uMen,m);gl.uniform4f(u.uC,eye[0]+f[0]*n*.021,eye[2]+f[2]*n*.021,0,n);gl.uniform1f(u.uH,.030);gl.bindVertexArray(V_full);gl.drawArraysInstanced(gl.TRIANGLES,0,12,n*n)}
  u=use(P_SKY,VP,eye);gl.uniformMatrix4fv(u.uInv,false,inv(VP));gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(V_full);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
  if(!noScr&&TIER<2)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(!GHO.on())drawCrowd(VP,eye);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  if(!noScr&&GHO.live())GHO.draw(()=>drawCrowd(VP,eye),.5);/* they have all stayed in their seats since 1962 */
  if(!noScr&&GHO.on())GHO.draw(()=>{for(const o of twins())if(gh(o)){drawBody(P_SK,VP,eye,0,o);if(!o.nohd)drawHair(VP,eye,o)}if(S.men)drawMen(P_SK,VP,eye,0,0,1);for(const o of TALE.extra||[]){drawBody(P_SK,VP,eye,0,o);drawHair(VP,eye,o)}});
}
function inv(m){const a=new DOMMatrix(m).inverse();return Array.from(a.toFloat32Array())}
function sprites(VP,V,list){if(!list.length)return;const d=new Float32Array(list.length*60);let o=0;for(const s of list)for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){d.set([s[0],s[1],s[2],s[3],s[4],s[5],s[6],s[7]||0,x,y],o);o+=10}
  gl.bindVertexArray(spA);gl.bindBuffer(gl.ARRAY_BUFFER,spB);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);const u=use(P_SP,VP);gl.uniform3f(u.uR,V[0],V[4],V[8]);gl.uniform3f(u.uUp,V[1],V[5],V[9]);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,list.length*6);gl.depthMask(true);gl.disable(gl.BLEND)}
const full=()=>{gl.bindVertexArray(V_full);gl.drawArrays(gl.TRIANGLES,0,3)};
let fr=0;
function render(){const k=star.pl,f=FRONT.who(k);if(f===k)return draw_();star.pl=f;try{draw_()}finally{star.pl=k}}
function draw_(){resize();fr++;if(TIER>1)S.dof=0;gl.disable(gl.CULL_FACE);
  // a phone that is still slow at the lowest sharpness draws the shadows on every third picture only
  if(!S.slow||fr%3==1){gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SHN,SHN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  for(const o of twins())if(!(GHO.on()&&(o==star?GHO.bat():GHO.is(MEN.findIndex(q=>q.o==o)))))drawBody(P_SKS,LVP,0,1,o);if(S.men)drawMen(P_SKS,LVP,[0,1,0],1,0);/* a ghost has no shadow */const u=use(P_PRS,LVP);props(u,1);gl.disable(gl.POLYGON_OFFSET_FILL);}
  if(S.scr&&!S.v&&fr%[2,3,8][TIER]==1&&S.star){const f=R.fwd,h=nrm([f[0]*.75+.10,0,f[2]*.75+.32]),e=add(add(R.eye,h,2.5),[0,.02,0]),V=lookM(e,add(R.eye,[0,-.07,0])),VP=mm(persp(.27,SW/SHH,.1,400),V);
    gl.bindFramebuffer(gl.FRAMEBUFFER,scF.f);gl.viewport(0,0,SW,SHH);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);scene(VP,e,1)}
  const c=S.cam,V=lookM(c.e,c.c,c.up),VP=mm(persp(c.f*DG,DW/DH,.1,400),V);
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms);gl.viewport(0,0,DW,DH);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);scene(VP,c.e);
  const L=TOW.map(t=>{const q=nrm(sub([0,2,CZ],t));const k=1-(S.dark||0);return[...add(t,q,2),17,.30*k,.27*k,.22*k]});const TL_=S.v?[]:L;if(S.dark)FUN.torches(TL_);GHO.lights(TL_);sprites(VP,V,[...TL_,...S.spr]);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.rs.f);gl.blitFramebuffer(0,0,DW,DH,0,0,DW,DH,gl.COLOR_BUFFER_BIT|(S.dof||TIER<2?gl.DEPTH_BUFFER_BIT:0),gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);
  const pass=(p,s,d,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);const u=use(p);bindT(u.uA,0,s.t);gl.uniform2f(u.uPx,.5/s.w*(p==P_UP?1:2),.5/s.h*(p==P_UP?1:2));f&&f(u);full()};
  const FAR=HQ&&S.v!=4?.10:0,HZ=TIER>1?[0,0,0,0]:[[.060,.066,.095,.0035],[.50,.66,.82,.0005],[.52,.64,.82,.0006],[.95,.66,.42,.0004],[.55,.24,.12,.0014],[.70,.80,.90,.0012],[.86,.66,.46,.0075]][S.v];let blur=RT.rs;if(S.dof||FAR){pass(P_CO,RT.rs,RT.up[0],u=>{bindT(u.uDepth,1,RT.dt);gl.uniform2f(u.uDof,len(sub(S.focus||R.eye,c.e)),S.dof?1:0);gl.uniform1f(u.uFar,FAR)});pass(P_DN,RT.up[0],RT.up[1],u=>gl.uniform1f(u.uTh,0));pass(P_DN,RT.up[1],RT.up[2],u=>gl.uniform1f(u.uTh,0));pass(P_UP,RT.up[2],RT.dn[1],u=>gl.uniform1f(u.uK,1));pass(P_UP,RT.dn[1],RT.dn[0],u=>gl.uniform1f(u.uK,1));
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.dn[0].f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.up[0].f);const a=RT.up[0];gl.blitFramebuffer(0,0,a.w,a.h,0,0,a.w,a.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);blur=RT.up[0]}
  for(let i=0;i<NB;i++)pass(P_DN,i?RT.dn[i-1]:RT.rs,RT.dn[i],u=>gl.uniform1f(u.uTh,i?0:1.0));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=NB-1;i>0;i--)pass(P_UP,RT.dn[i],RT.dn[i-1],u=>gl.uniform1f(u.uK,1));gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,DW,DH);{const u=use(P_PO);bindT(u.uA,0,RT.rs.t);bindT(u.uBloom,1,RT.dn[0].t);bindT(u.uBlur,2,blur.t);bindT(u.uDepth,3,RT.dt);gl.uniform2f(u.uDof,len(sub(S.focus||R.eye,c.e)),S.dof);gl.uniform1f(u.uFar,FAR);gl.uniform4fv(u.uHz,HZ);gl.uniform1f(u.uTime,S.t%10);gl.uniform1f(u.uFlash,S.flash);gl.uniform1f(u.uPour,CLIP.on?0:S.pour||0);gl.uniform1f(u.uStorm,S.v==4?1:0);gl.uniform3f(u.uAir,CLIP.on?0:S.snow||0,CLIP.on?0:S.wind||0,S.t%600);gl.uniform1f(u.uAsp,DW/DH);gl.uniform1f(u.uAo,TIER<2?1:0);gl.uniform1f(u.uDay,S.v?1:0);{const n=GHO.night(),m=GHO.mist();gl.uniform3f(u.uNt,n,m,GHO.pool());if(n||m){gl.uniformMatrix4fv(u.uIv,false,inv(VP));gl.uniform3fv(u.uEy,c.e)}}gl.uniform2f(u.uTx,1/DW,1/DH);gl.uniform1f(u.uTf,Math.tan(c.f*DG/2));full()}
}
//@0.50.0
