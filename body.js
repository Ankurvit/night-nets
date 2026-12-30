'use strict';
// ---------- sculpted bodies: made in Meshy, bent to our standing pose by tools/bodies/conv.py. The head stays ours, so faces, photos and hair work as before
const BD=(()=>{const M={};gl.useProgram(P_SK.p);gl.uniform1i(P_SK.u.uBody,9);
  function add(k){const m=window.BODY&&BODY[k];if(!m||M[k])return;const D=Uint8Array.from(atob(m.d),c=>c.charCodeAt(0)).buffer,n=m.n,a=gl.createVertexArray();gl.bindVertexArray(a);let o=0;const at=(l,T,size,f)=>{const v=new T(D,o,n*size);o+=v.byteLength;buf(v);gl.enableVertexAttribArray(l);f()};
    at(0,Uint16Array,4,()=>gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,0,0));at(1,Int8Array,4,()=>gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0));at(2,Uint8Array,4,()=>gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,0,0));at(3,Uint8Array,4,()=>gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,0,0));at(7,Uint16Array,2,()=>gl.vertexAttribPointer(7,2,gl.UNSIGNED_SHORT,true,0,0));
    buf(new Uint16Array(D,o,m.t),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);const r=M[k]={palm:m.palm,a,n:m.t,mn:m.mn,sz:m.sz,t:gl.UNSIGNED_SHORT,tex:null};
    const im=new Image();im.onload=()=>{r.tex=tex(0,0,im,{mip:1})};im.src=m.i;delete m.d}
  // the bodies are fetched once the game is up, so nobody waits for them. Until then, and if one never arrives, the old bodies play
  const NAMES=['mbat','mbowl','fbat','fbowl'],ready=new Promise(r=>{window.BODYGO=r}).then(()=>Promise.all(NAMES.map(k=>new Promise(r=>{const e=document.createElement('script');e.src='b_'+k+'.js';e.onload=()=>{try{add(k)}catch(x){console.warn(x)}r()};e.onerror=()=>r();document.head.append(e)}))));
  // only the head and neck of our own man
  {const m=MESH.man,P=new Uint16Array(BIN,m.p,m.n*4),I=new Uint16Array(BIN,m.i,m.t),q=[];const pt=v=>Math.round(P[v*4+3]/4096),y=v=>P[v*4+1]/65535*m.sz[1]+m.mn[1];for(let i=0;i<m.t;i+=3){const v=[I[i],I[i+1],I[i+2]];if(v.every(k=>pt(k)<2&&y(k)>1.33))q.push(...v)}
    const s=SK.man,a=gl.createVertexArray();gl.bindVertexArray(a);buf(new Uint16Array(BIN,m.p,m.n*4));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,0,0);buf(new Int8Array(BIN,m.nr,m.n*4));gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,0,0);buf(new Uint8Array(BIN,m.j,m.n*4));gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,0,0);buf(new Uint8Array(BIN,m.w,m.n*4));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,0,0);buf(new Uint16Array(q),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);SK.manH={a,n:q.length,mn:s.mn,sz:s.sz,t:gl.UNSIGNED_SHORT}}
  const live=k=>M[k]&&M[k].tex?M[k]:null;
  const of=(P,bare)=>window.NOBODY||P.ump||P.ven?null:live((P.sex=='she'&&!P.kitman?'f':'m')+(bare?'bowl':'bat'));
  // where the ball sits in the bowling hand: in the curled fingers of the new bodies, or where it always was
  const ball=(o,own)=>{const h=o.gr,P=own&&o.pl,b=P?of(P,1):S.men&&TIER<2?live('mbowl'):null;return b&&b.palm?mp(o.hb,b.palm):[h[12],h[13]+.03,h[14]]};
  return{M,of,live,ready,ball}})();
//@0.45.7
