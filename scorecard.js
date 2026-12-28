'use strict';
// ---------- the scoreboard at the edge of the ground: the full scorecard, always up to date, and now and then the camera looks at it
const BRD=(()=>{const W=1024,H=1180,AS=H/W;
  // where it stands: x, height of the middle, z, width, and how it is painted. led: an electronic board, paint: a painted one, chalk: a black board
  const AT=[{p:[-27,8.6,CZ+64],w:10,k:'led'},{p:[-27,8.2,CZ+66],w:9.6,k:'paint',c:'#0d3f63'},{p:[-27,8.2,CZ+66],w:9.6,k:'paint',c:'#4a1f1c'},{p:[-27,8.2,CZ+66],w:9.6,k:'chalk'},{p:[-27,8.6,CZ+66],w:10,k:'led'},{p:[-4.86,2.75,11.6],w:2.5,k:'chalk',d:4.6,y:PI/2}];
  const G_=[],site=()=>AT[S.v],yaw=a=>a.y??atan2(-a.p[0],CZ-a.p[2]);let end_=0,cv=null,x=null,T_=null,sig='',last=-9,seen=0,n=0;
  function geo(v){const a=AT[v];if(!a)return null;if(G_[v])return G_[v];const h=a.w*AS,M=mm(T(...a.p),RY(yaw(a))),f=new Geo(),wood=a.k!='led',c=wood?[.20,.11,.05]:[.03,.03,.04],m=wood?[.85,.1,0]:[.4,.3,0],e=a.w*.035;
    f.box(a.w+e*2,h+e*2,a.w*.03,mm(M,T(0,0,-a.w*.02)),c,m);for(const s of[-1,1]){f.box(e,h+e*2,a.w*.05,mm(M,T(s*(a.w+e)/2,0,0)),c,m);f.box(a.w+e*2,e,a.w*.05,mm(M,T(0,s*(h+e)/2,0)),c,m);if(!a.y){const y=a.p[1]-h/2;f.box(.45,y,.45,mm(M,T(s*a.w*.36,-h/2-y/2,-.2)),c,m)}}
    if(wood&&!a.y)f.box(a.w*1.12,.18,1.5,mm(M,T(0,h/2+.55,.1),RX(.22)),[.42,.12,.07],[.8,.1,0]);
    const q=new Geo();q.grid(1,1,(u,t)=>[mp(M,[(u-.5)*a.w,(t-.5)*h,.02*a.w]),[sin(yaw(a)),0,cos(yaw(a))],[1,1,1],[1,0,7],[u,1-t]]);return G_[v]=[f.build(),q.build()]}
  // ---------- painting it
  const ov=b=>floor(b/6)+'.'+b%6,cut=(t,w)=>{t=String(t);if(x.measureText(t).width<=w)return t;while(t.length>2&&x.measureText(t+'.').width>w)t=t.slice(0,-1);return t.trim()+'.'};
  const sign=()=>{const c=G.card;return S.v+'|'+(c?[c.who,c.runs,c.wk,c.balls,c.ex,JSON.stringify(c.bat),JSON.stringify(c.bowl),G.on,G.mode=='chase'?G.target:'',G.max].join():'-')};
  function paint(){const a=site(),c=G.card;if(!cv){cv=document.createElement('canvas');cv.width=W;cv.height=H;x=cv.getContext('2d')}
    const L=a.k=='led',ck=a.k=='chalk',C=L?{bg:'#04060a',row:'#0c1420',t:'#e8eef2',s:'#8fa4b0',y:'#ffb52e',on:'#1d3a2a'}:ck?{bg:'#141a17',row:'#1b231f',t:'#e9e6da',s:'#a9ab9f',y:'#f2cf63',on:'#2c3a33'}:{bg:a.c,row:'#ffffff12',t:'#fbf4e2',s:'#cfc8b8',y:'#ffd35c',on:'#ffffff30'},f=(px,w=700)=>{x.font=w+' '+px+'px "Saira Condensed","Arial Narrow",Impact,sans-serif'},t=(s,X,Y,al='left',col=C.t)=>{x.textAlign=al;x.fillStyle=col;x.fillText(s,X,Y)};
    x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.textBaseline='middle';
    if(!c){const n='Night Nets Cricket'.split(' ');f(120,800);t(n[0]+' '+n[1],W/2,H/2-70,'center',C.y);t(n[2],W/2,H/2+60,'center');return}
    f(64,800);t(cut(c.who,560),36,62);f(104,800);t(c.runs+'/'+c.wk,W-36,66,'right',C.y);f(36,600);
    const need=G.mode=='chase'?G.target-c.runs:0,left=G.max-c.balls;t(ov(c.balls)+' overs'+(need>0&&left>0?'.  Need '+need+' off '+left:''),36,124,'left',C.s);
    // everybody who has batted, then whoever is still to come
    const B=Object.entries(c.bat),BL=Object.entries(c.bowl),nB=max(1,B.length),nL=BL.length,room=H-168-(B.length<G.ro.length?46:0)-44-(nL?48:0)-20,rh=min(90,room/(nB+nL+.01)),px=min(46,rh*.70);let y=168;
    const cols=[W-36,W-116,W-196,W-284],head=(h,w)=>{f(30,600);x.fillStyle=C.y;x.fillRect(24,y+38,W-48,3);t(w,36,y+20,'left',C.y);h.forEach((q,i)=>t(q,cols[i],y+20,'right',C.y));y+=44};
    const row=(name,sub,v,on)=>{x.fillStyle=on?C.on:C.row;x.fillRect(24,y+2,W-48,rh-4);const m=y+rh/2;f(px,on?800:700);const nm=cut(name,sub==null?600:360);t(nm+(on==2?' *':''),36,m,'left',on?C.y:C.t);if(sub){f(px*.68,600);t(cut(sub,240),410,m,'left',C.s)}v.forEach((q,i)=>{f(px,i==v.length-1?800:600);t(String(q),cols[i],m,'right',i==v.length-1?C.t:C.s)});y+=rh};
    head(['6s','4s','Balls','Runs'],'Batting');for(const[i,p]of B){const at=!p.how&&(+i==G.on[0]||+i==G.on[1]);row(p.n,p.how||(at?'batting':'not out'),[p.s,p.f,p.b,p.r],at?(+i==G.on[0]?2:1):0)}
    if(B.length<G.ro.length){const o=G.ro.filter((q,i)=>!c.bat[i]&&q&&q.name).map(q=>nice(q.name.split(' ')[0]));f(28,600);if(o.length)t(cut('To come: '+o.join(', '),W-72),36,y+23,'left',C.s);y+=46}
    if(nL){y+=4;head(['Wkts','Runs','Overs'],'Bowling');for(const[k,b]of BL)row(k,null,[b.w,b.r,ov(b.b)],0)}
    end_=y; // chalk is never quite even
    if(ck){x.globalCompositeOperation='destination-out';x.globalAlpha=.16;for(let i=0;i<900;i++)x.fillRect((i*397)%W,(i*811)%H,2+i%5,1);x.globalAlpha=1;x.globalCompositeOperation='destination-over';x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}}
  function fresh(){const s=sign();if(s==sig&&T_)return;sig=s;paint();n++;if(T_)gl.deleteTexture(T_);T_=tex(0,0,cv,{f:gl.SRGB8_ALPHA8,mip:1})}
  // the outside of the ground is drawn: the board with it
  function draw(g,u){if(G.mode=='nets'&&G.st!='menu'||S.v>5)return;const b=geo(S.v);if(!b)return;if(!T_||++seen%12==0)fresh();g(b[0]);bindT(u.uScreen,3,T_);g(b[1])}
  // ---------- the camera on it. The board fills the width of a tall phone, or the height of a wide one
  function shot(t){const a=site(),k=innerWidth/innerHeight,h=a.w*AS,need=max(a.w*1.10/k,h*1.42),y=yaw(a),d=a.d||need/(2*Math.tan(15*DG)),f=2*atan2(need/2,d)/DG,z=(1.03-.03*min(1,t/4.5)),c=[a.p[0],a.p[1]-need*(k<1?.05:0),a.p[2]];S.star=true;S.dof=0;return{e:[a.p[0]+sin(y)*d,c[1],a.p[2]+cos(y)*d],c,f:f*z}}
  // when: after a wicket, and otherwise about once an over. Never at the end of an over, where the card comes up by itself
  function due(r,q,R=Math.random){if(calm||G.mp||G.mode=='nets'||!G.card||!site()||G.ov<2||G.balls%6==0||G.balls>=G.max||G.wk>=G.wmax||G.mode=='chase'&&G.runs>=G.target)return false;const b=G.balls+(G.mt&&G.mt.inn==2?1e3:0);if(b<last)last=-9;if(r!=='W'&&(q.length>1||r>=4||b-last<5||R()<.55))return false;if(r==='W'&&b-last<2)return false;last=b;return true}
  function after(r,q){if(due(r,q))q.push({d:4.6,brd:1,on:()=>{G.sk=0;$('msg').className='';fresh()},f:t=>{if(G.sk&&t>.4)G.t=99;return shot(t)}})}
  return{get end(){return end_},draw,shot,after,due,fresh,paint,AT,get cv(){return cv},get n(){return n},set last(v){last=v}}})();
//@0.40.2
