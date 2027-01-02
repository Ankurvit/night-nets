'use strict';
// ---------- where the fielders stand, and the ICC men's playing conditions that say where they may
// The batter is right handed and stands at 0,0. The off side is x<0, the bowler comes from z=20, and everything is in metres.
const RING=27.43; // 30 yards, measured from the middle stump at each end
const FI=i=>S.v==5?i<GLY.N&&i!=GLY.gone:i<10||i==13; // the eleven who field: 0 bowls, 1 keeps wicket, the other nine can be placed
const ringD=(x,z)=>hypot(x,z<-1.22?z+1.22:z>18.9?z-18.9:0);
const FIELD={
  normal:{2:[[-2.3,-10.4],[-24,3],[-22,17],[-10,32],[11,31],[24,14],[50,4],[-30,-34],[15,-16]],
          4:[[-24,2],[-20,20],[-9,32],[54,6],[22,60],[24,14],[-53,22],[-31,-35],[15,-16]],
          5:[[-24,2],[-20,20],[-22,60],[54,6],[22,60],[24,14],[-53,22],[-31,-35],[15,-16]]},
  attack:{2:[[-2.3,-10.4],[-3.9,-10.6],[-9,-6],[-14,16],[11,31],[15,12],[23,-2],[-30,-34],[-20,4]],
          4:[[-2.3,-10.4],[-9,-6],[-20,4],[-14,16],[15,12],[-30,-34],[54,6],[22,60],[-22,60]],
          5:[[-2.3,-10.4],[-9,-6],[-20,4],[-14,16],[15,12],[-30,-34],[54,6],[22,60],[-22,60]]},
  spread:{2:[[-25,1],[-23,16],[-12,39],[12,39],[25,14],[-16,-17],[16,-17],[53,8],[-55,14]],
          4:[[-25,1],[-23,16],[-23,61],[24,61],[25,14],[-16,-17],[16,-17],[55,4],[-55,14]],
          5:[[-25,1],[-23,16],[-23,61],[24,61],[49,36],[-16,-17],[16,-17],[55,4],[-55,14]]}};
const FS=(()=>{const el=i=>document.getElementById(i);
  // how many may stand outside the circle right now. Up to 20 overs follows the T20I table, which counts balls; 50 overs follows the ODI blocks
  const T20={5:9,6:11,7:13,8:14,9:16,10:18,11:20,12:22,13:23,14:25,15:27,16:29,17:31,18:32,19:34,20:36};
  // first and last block of a one day innings of 20 to 50 overs, straight from the ICC table
  const P1=[4,4,5,5,5,5,5,6,6,6,6,6,7,7,7,7,7,8,8,8,8,8,9,9,9,9,9,10,10,10,10],P3=[4,4,4,4,5,5,5,5,5,6,6,6,6,6,7,7,7,7,7,8,8,8,8,8,9,9,9,9,9,10,10],blocks=o=>[P1[o-20],o-P3[o-20]];
  function phase(balls=G.balls,max=G.max,ov=G.ov){if(S.v==5)return{lim:9,name:'No circle in the gully. Four fielders to place',left:0,tag:''};if(G.mode=='nets')return{lim:5,name:'Free nets',left:0,tag:''};if(TT.on())return{lim:9,name:'No limits in a Test',left:0,tag:''};const o=Math.ceil(max/6);
    if(ov>20&&o>=20){const[a,b]=blocks(o),k=balls<a*6?0:balls<b*6?1:2;return{lim:[2,4,5][k],name:'Powerplay '+(k+1),left:[a*6,b*6,max][k]-balls,tag:'powerplay '+(k+1)}}
    const p=T20[o]||Math.round(o*1.8);return balls<p?{lim:2,name:'Powerplay',left:p-balls,tag:'powerplay'}:{lim:5,name:'After the powerplay',left:0,tag:''}}
  const isOut=p=>ringD(p[0],p[1])>RING,isLeg=p=>p[0]>0,isBack=p=>p[0]>0&&p[1]<.5;
  function check(F,lim){const out=F.filter(isOut).length,leg=F.filter(isLeg).length,back=F.filter(isBack).length;return{out,leg,back,ok:out<=lim&&leg<=5&&back<=2}}
  const preset=(k,lim)=>{const f=FIELD[k]||FIELD.normal;return f[lim]||f[4]&&lim>2&&f[4]||f[2]};
  // ground nobody may stand on: the pitch, the bowler's run, the keeper, the square leg umpire, another fielder, and beyond the rope
  const free=(F,i,x,z)=>hypot(x,z-CZ)<=63.5&&!(abs(x)<2.1&&z>-3.4&&z<21.4)&&!(abs(x+.62)<1.5&&z>=21&&z<34)&&!(abs(x+.25)<1.3&&z<=-3.4&&z>-13)&&hypot(x-21,z+.5)>1.6&&F.every((q,k)=>k==i||hypot(q[0]-x,q[1]-z)>=1.55);
  // the closest place that is free, keeping to the same side of the circle and of the wicket when asked
  function put(F,i,x,z,keep){const r=hypot(x,z-CZ);if(r>63.4){x*=63.4/r;z=CZ+(z-CZ)*63.4/r}const o=isOut([x,z]),l=isLeg([x,z]),b=isBack([x,z]);for(let d=0;d<14;d+=.5)for(let a=0;a<(d?16:1);a++){const p=[Math.round((x+cos(a*PI/8)*d)*10)/10,Math.round((z+sin(a*PI/8)*d)*10)/10];if(free(F,i,...p)&&(!keep||isOut(p)==o&&isLeg(p)==l&&isBack(p)==b)){F[i]=p;return true}}return false}
  // moves as few fielders as it can until the field is legal. Whoever was placed by hand is moved last, and the one placed first goes before the one placed just now
  function fit(F0,lim,own=[]){const F=F0.map(p=>[...p]),W=i=>1e4*(own.indexOf(i)+1);for(let n=0;n<30;n++){const c=check(F,lim);if(c.ok)break;let k=-1,v=1e9;
      if(c.back>2){F.forEach((p,i)=>{if(isBack(p)&&.5-p[1]+W(i)<v){v=.5-p[1]+W(i);k=i}});put(F,k,F[k][0],1.4,1);continue}
      if(c.leg>5){F.forEach((p,i)=>{if(isLeg(p)&&p[0]+W(i)<v){v=p[0]+W(i);k=i}});put(F,k,-max(2.4,F[k][0]),F[k][1],1);continue}
      F.forEach((p,i)=>{const d=ringD(...p);if(d>RING&&d+W(i)<v){v=d+W(i);k=i}});const p=F[k];v=ringD(...p);const z=clamp(p[1],-1.22,18.9),s=25.6/v;put(F,k,p[0]*s,z+(p[1]-z)*s,1)}return F}
  // a field that came from another phone, or from storage
  function clean(a){if(!Array.isArray(a)||a.length!=9)return null;const F=[];for(const p of a){if(!Array.isArray(p)||!Number.isFinite(+p[0])||!Number.isFinite(+p[1]))return null;F.push([99,99])}for(let i=0;i<9;i++)if(!put(F,i,clamp(+a[i][0],-64,64),clamp(+a[i][1],-55,73)))return null;return F}
  const saved=()=>clean(store('nn_fld'));let ball=null;
  // the nine who can be placed, for the ball about to be bowled
  function now(){if(S.v==5)return GLY.field();const lim=phase().lim;if(G.side=='bat'&&(!G.mp||G.co)&&G.mode!='nets'&&G.seed==null&&!SIR.on&&G.st!='menu')return SM.field(lim,preset,fit);const k=G.side=='bat'&&(!G.mp||G.co)?'normal':G.fld;if(k=='custom'&&(ball||G.fp))return fit(ball||G.fp,lim,ball?[]:G.fk||[]);return preset(k,lim)}
  // ---------- names of the positions
  function name(x,z,F=[]){const r=hypot(x,z),a=atan2(-x,z)/DG,q=abs(a),off=a>=0,o=isOut([x,z]);
    if(o)return q<34?(off?'Long off':'Long on'):q<74?(off?'Deep extra cover':'Deep midwicket'):q<98?(off?'Deep point':'Deep square leg'):q<122?(off?'Deep backward point':'Deep backward square'):q<166?(off?'Third':'Fine leg'):'Long stop';
    if(r<16&&q>148){if(!off)return'Leg slip';const s=F.filter(p=>hypot(...p)<16&&p[0]<0&&atan2(-p[0],p[1])/DG>148).sort((m,n)=>n[0]-m[0]).findIndex(p=>p[0]==x&&p[1]==z);return(['First','Second','Third','Fourth'][s]||'Another')+' slip'}
    if(r<16&&off&&q>112)return'Gully';if(r<8)return q<55?(off?'Silly mid off':'Silly mid on'):q<118?(off?'Silly point':'Short leg'):off?'Gully':'Backward short leg';
    return q<30?(off?'Mid off':'Mid on'):off?(q<50?'Extra cover':q<74?'Cover':q<98?'Point':q<124?'Backward point':q<168?'Short third':'Straight behind'):q<76?'Midwicket':q<98?'Square leg':q<122?'Backward square leg':q<168?'Short fine leg':'Straight behind'}
  // ---------- setting your own
  let mine=[],moved='';const touch=i=>{mine=[...mine.filter(k=>k!=i),i];moved=''},keys=a=>Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<9):[];let F=null,sel=-1,zoom=false,pt=null;const K=()=>{const c=el('fec'),w=c.width;return zoom?{k:w/46,cx:0,cz:2,w,h:G.H}:{k:w/138,cx:0,cz:CZ,w,h:G.H}},X=(q,x)=>q.w/2-(x*q.h-q.cx)*q.k,Y=(q,z)=>q.w/2-(z-q.cz)*q.k;
  function ground(x,X,Y,k,fs){x.strokeStyle='#fff1d8aa';x.lineWidth=fs?3:2;x.beginPath();x.arc(X(0),Y(CZ),66*k,0,7);x.stroke();x.strokeStyle=fs?'#fff':'#ffffffb0';x.lineWidth=fs?2.5:1.4;if(fs)x.setLineDash([10,7]);x.beginPath();x.arc(X(0),Y(18.9),RING*k,PI,0);x.arc(X(0),Y(-1.22),RING*k,0,PI);x.closePath();x.stroke();x.setLineDash([]);x.fillStyle='#d8b98a';x.fillRect(X(1.53),Y(20.4),3.06*k,23.1*k)}
  function draw(){const c=el('fec');if(!F)return;const n=Math.round(c.clientWidth*min(2,devicePixelRatio||1))||600;if(c.width!=n)c.width=c.height=n;const q=K(),x=c.getContext('2d'),s=n/360,ph=phase(),ck=check(F,ph.lim);x.clearRect(0,0,n,n);x.save();x.beginPath();x.arc(X(q,0),Y(q,CZ),66*q.k,0,7);x.fillStyle='#2a6b35';x.fill();x.clip();x.fillStyle='#317a3d';x.beginPath();x.arc(X(q,0),Y(q,18.9),RING*q.k,PI,0);x.arc(X(q,0),Y(q,-1.22),RING*q.k,0,PI);x.fill();x.restore();ground(x,a=>X(q,a),a=>Y(q,a),q.k,1);
    const t=(m,a,b,al='center',col='#fff1d8',px=13)=>{x.font='700 '+px*s+'px "Saira Condensed","Arial Narrow",sans-serif';x.textAlign=al;x.lineWidth=3.5*s;x.strokeStyle='#0d2a14';x.strokeText(m,a,b);x.fillStyle=col;x.fillText(m,a,b)},dot=(a,b,r,f,st)=>{x.beginPath();x.arc(a,b,r*s,0,7);x.fillStyle=f;x.fill();x.lineWidth=2*s;x.strokeStyle=st||'#0d2a14';x.stroke()};
    t(q.h>0?'Leg side':'Off side',6*s,n-8*s,'left');t(q.h>0?'Off side':'Leg side',n-6*s,n-8*s,'right');dot(X(q,-.35),Y(q,-.3),6,'#ff6a45');dot(X(q,-.25),Y(q,D&&(D.spin||D.kmh<92)?-6.6:-9.5),6,'#ffc24d');dot(X(q,-.62),Y(q,19.4),6,'#ffc24d');t('Batter',X(q,.35)-10*s,Y(q,-.3)+5*s,'right');t('Bowler',X(q,.62)-10*s,Y(q,19.4)+5*s,'right');if(zoom)t('Keeper',X(q,.25)-10*s,Y(q,-9.5)+5*s,'right');
    const bad=p=>ck.out>ph.lim&&isOut(p)||ck.back>2&&isBack(p)||ck.leg>5&&isLeg(p);F.forEach((p,i)=>{dot(X(q,p[0]),Y(q,p[1]),i==sel?12:9,bad(p)?'#ff4a2a':'#fff1d8',i==sel?'#ffc24d':null)});if(sel>=0){const p=F[sel],a=X(q,p[0]),m=name(...p,F);x.font='700 '+16*s+'px "Saira Condensed","Arial Narrow",sans-serif';const h=x.measureText(m).width/2+6*s;t(m,clamp(a,h,n-h),Y(q,p[1])-18*s<16*s?Y(q,p[1])+30*s:Y(q,p[1])-18*s,'center','#ffc24d',16)}}
  function ui(){if(!F)return;const ph=phase(),c=check(F,ph.lim),L=el('fer');L.textContent='';el('fep').textContent=moved||ph.name+(ph.left&&ph.lim<5?', '+ph.left+(ph.left==1?' ball left':' balls left'):'');for(const[n,m,a]of[['Outside the circle',ph.lim,c.out],['On the leg side',5,c.leg],['Leg side, behind square',2,c.back]]){const d=document.createElement('li'),b=document.createElement('b');d.textContent=n;b.textContent=a+' of '+m;if(a>m)d.className='x';d.append(b);L.append(d)}
    el('feu').textContent=c.ok?'Use this field':'Too many in one place. Fix it for me';el('fez').textContent=zoom?'Zoom out':'Zoom in';draw()}
  const hit=(x,y)=>{const q=K();let k=-1,v=1e9;F.forEach((p,i)=>{const d=hypot(X(q,p[0])-x,Y(q,p[1])-y);if(d<v){v=d;k=i}});return v<q.w*.085?k:-1};
  function open(){if(G.side!='bowl'||!G.aim)return;mine=keys(G.fp?G.fk:store('nn_fldk'));moved='';F=fit(G.fp||saved()||now(),phase().lim,mine);sel=-1;zoom=false;el('fe').hidden=false;ui();el('fec').focus({preventScroll:true})}
  function close(){F=null;pt=null;if(el('fe'))el('fe').hidden=true}
  const tell=()=>{if(G.mp)MP.send('fld',{fld:G.fld,fp:G.fld=='custom'?G.fp:undefined})};
  function pick(k){G.fld=k;home();MATCH.ui();tell()}
  function use(){const ph=phase();if(!check(F,ph.lim).ok){const was=F;F=fit(F,ph.lim,mine);const o=F.flatMap((p,i)=>p[0]!=was[i][0]||p[1]!=was[i][1]?[name(...was[i],was)+' moved to '+name(...p,F).toLowerCase()]:[]);moved=o.join('. ')+(o.length?'.':'');sel=-1;ui();return}G.fp=F.map(p=>[...p]);G.fk=mine.slice();store('nn_fld',G.fp);store('nn_fldk',mine);close();pick('custom')}
  function init(){const c=el('fec'),at=e=>{const r=c.getBoundingClientRect(),s=c.width/r.width;return[(e.clientX-r.left)*s,(e.clientY-r.top)*s]};
    c.onpointerdown=e=>{e.preventDefault();c.focus({preventScroll:true});const[x,y]=at(e),k=hit(x,y);sel=k;if(k>=0){const q=K();pt={x:X(q,F[k][0])-x,y:Y(q,F[k][1])-y,p:F[k]};try{c.setPointerCapture(e.pointerId)}catch{}}ui()};
    c.onpointermove=e=>{if(!pt||sel<0)return;const[x,y]=at(e),q=K();F[sel]=[((q.w/2-x-pt.x)/q.k+q.cx)*q.h,(q.w/2-y-pt.y)/q.k+q.cz];const p=F[sel],r=hypot(p[0],p[1]-CZ);if(r>63.4)F[sel]=[p[0]*63.4/r,CZ+(p[1]-CZ)*63.4/r];ui()};
    c.onpointerup=c.onpointercancel=()=>{if(pt&&sel>=0){const p=F[sel];if(!put(F,sel,...p))F[sel]=pt.p;else if(F[sel][0]!=pt.p[0]||F[sel][1]!=pt.p[1])touch(sel)}pt=null;ui()};
    c.onkeydown=e=>{const m={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[e.key];if(e.key==' '||e.key=='Enter'){e.preventDefault();sel=(sel+1)%9;ui()}else if(m&&sel>=0){e.preventDefault();const s=e.shiftKey?4:1,p=F[sel];put(F,sel,p[0]+m[0]*s*G.H,p[1]+m[1]*s);touch(sel);ui()}};
    el('fex').onclick=close;el('feu').onclick=use;el('fez').onclick=()=>{zoom=!zoom;ui()};document.querySelectorAll('#fes button').forEach(b=>b.onclick=()=>{F=preset(b.dataset.k,phase().lim).map(p=>[...p]);sel=-1;mine=[];moved='';ui()});addEventListener('resize',()=>F&&draw());
    addEventListener('keydown',e=>{if(e.key=='Escape'&&F){e.preventDefault();close()}})}
  return{phase,check,fit,clean,preset,now,name,saved,open,close,pick,init,ground,isOut,get busy(){return!!F},get F(){return F},set ball(v){ball=v}}})();
//@0.47.1
