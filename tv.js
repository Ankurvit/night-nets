'use strict'; // ---------- the television director: while the bowler waits for the commentators, the picture cuts to him, to the batter and to the whole ground
const TVC=(()=>{let last='',now='',t0=0;const fwd=q=>[Math.sin(q.yw),Math.cos(q.yw)],po=()=>innerHeight>innerWidth;
  const SH={
    bowler:t=>{const q=MEN[0],f=fwd(q);S.dof=1;return{e:[q.x+f[0]*3.3-f[1]*(.75-t*.10),1.42,q.z+f[1]*3.3+f[0]*(.75-t*.10)],c:[q.x,1.38,q.z],f:po()?31:27,o:[q.x,1.5,q.z]}},
    batter:t=>{const x=star.x,z=star.z,h=G.H;S.dof=1;look=lookT=[x-h*1.3,1.5,z+5];/* she looks down the pitch, not round at the ball in the keeper's gloves */return{e:[x-h*(1.75-t*.12),1.05,z+3.5],c:[x+h*.05,1.12,z],f:po()?37:27,o:[x,1.3,z]}},
    end:t=>{S.dof=0;return{e:[.9-t*.08,4.6,CZ*2+17],c:[-.1,1.0,0],f:(po()?24:15)-t*.5}},
    wide:t=>{const a=2.55+t*.035;S.dof=0;return{e:[Math.sin(a)*43,15.5-t*.3,CZ+Math.cos(a)*43],c:[0,1.5,CZ],f:po()?62:46}}};
  // never the same picture twice in a row, and in the lane only the ones that fit between the houses
  function pick(){const L=(S.v==5?['bowler','batter']:['bowler','batter','bowler','batter','end','end','wide']).filter(k=>k!=last&&!(k=='bowler'&&(!MEN[0]||!MEN[0].P))&&!(k=='batter'&&G.last==='W'));return last=L[Math.floor(Math.random()*L.length)]||'none'}
  return{get on(){return now},SH,start(){now='';t0=0},end(){now=''},
    // the opening of a match: a look round the ground while the pair says where we are
    tour(t){S.star=true;S.dof=0;const u=Math.min(1,t/13);if(S.v==5){if(t%9>4.5){const a=t%4.5;return{e:[-.4+a*.05,1.5+a*.12,22.5-a*.5],c:[.1,1.5,4],f:po()?52:38}}const a=t%4.5;return{e:[.5-a*.06,3.9-a*.25,-6.6+a*.35],c:[0,1.2,12],f:po()?56:42}}
      if(t<8.5){const a=2.2+t*.085,r=47-u*6;return{e:[Math.sin(a)*r,17-t*.55,CZ+Math.cos(a)*r],c:[0,3.4-t*.2,CZ],f:po()?64:48}}const b=t-8.5;return{e:[3.2-b*.35,2.6-b*.1,CZ*2+12-b*.8],c:[0,1.5,2],f:po()?40:27}},
    // t: seconds into the wait. A short wait keeps the usual picture, so nothing flickers
    cam(t){if(G.mp||G.mode=='nets'||calm)return null;if(t<.7)return null;if(!now||t-t0>3.1){now=pick();t0=t}return SH[now]?SH[now](t-t0):null}}})();
// ---------- the big moments: a broadcast title that sweeps across, a kick of the camera, and fireworks over the stand for a six
const BOOM=(()=>{let tm=0;const el=()=>document.getElementById('mm'),SET=t=>{const e=el();e.className='';void e.offsetWidth;e.className=t};
  const spark=(p,n,c,v,life,size)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,u=Math.random()*2-1,q=Math.sqrt(1-u*u),k=v*(.55+.45*Math.random());dust.push([p[0],p[1],p[2],Math.cos(a)*q*k,u*k+v*.25,Math.sin(a)*q*k,life*(.7+.3*Math.random()),size,...c])}};
  const COL=[[3.2,1.7,.35],[.6,1.7,3.2],[3.2,.5,.35],[1.1,3.0,.9]];
  return{get on(){return performance.now()<tm},spark,
    show(kind,big,sub,ms=1500){const e=el();if(!e)return false;e.children[2].textContent=big;e.children[3].textContent=sub||'';e.style.setProperty('--n',Math.max(3,big.length));SET((calm?'on still ':'on ')+kind);tm=performance.now()+ms;clearTimeout(this.t);this.t=setTimeout(()=>{e.className=''},ms);return true},
    // r: runs or 'W'
    ball(r,txt,sub){if(G.mode=='nets')return'';const w=r==='W';if(!w&&r<4)return'';this.show(w?'out':r>=6?'six':'four',w?txt:r>=6?'SIX':'FOUR',sub,w?1700:1500);
      if(calm)return' bm';S.kick=w?(txt=='BOWLED'?.75:.35):r>=6?.6:.35;
      if(r>=6&&S.v!=5&&B){const n=TIER>1?10:26,d=nrm([B.p[0],0,B.p[2]-CZ]);for(let i=0;i<(TIER>1?2:4);i++)setTimeout(()=>{if(G.st=='menu'||G.pause||document.hidden)return;const a=Math.atan2(d[0],d[2])+(i-1.5)*.16;spark([Math.sin(a)*92,27+Math.random()*9,CZ+Math.cos(a)*92],n,COL[i%4],9,1.5,.42);tone(140,.10,.35,60,'triangle')},180+i*260)}
      return' bm'},
    kick(dt){const k=S.kick||0;if(k<=.004){S.kick=0;return null}S.kick=k*Math.exp(-dt*7);const t=S.t*60;return[Math.sin(t*1.7)*.05*k,Math.sin(t*2.3+1)*.06*k,0]}}})();
//@0.39.0
