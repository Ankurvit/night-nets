'use strict';
// unpacks the 3D models that pack.py made: inflate, then triangles, then vertices predicted from their neighbours
const{BIN,MESH}=(()=>{
  const txt=MODEL.join(''),D=Uint8Array.from(atob(txt),c=>c.charCodeAt(0));window.MODEL=null;
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
    DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  // one table lookup per symbol: value*16 + length, 15 bits deep
  const table=L=>{const T=new Uint16Array(32768),cnt=new Uint16Array(16),nx=new Uint16Array(16);for(const l of L)cnt[l]++;cnt[0]=0;for(let i=1,c=0;i<16;i++){c=(c+cnt[i-1])<<1;nx[i]=c}
    for(let s=0;s<L.length;s++){const l=L[s];if(!l)continue;let c=nx[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|c&1;c>>=1}for(;r<32768;r+=1<<l)T[r]=s<<4|l}return T};
  const FL=table([...Array(288)].map((_,i)=>i<144?8:i<256?9:i<280?7:8)),FD=table(Array(30).fill(5));
  function inflate(p,size){const o=new Uint8Array(size);let q=0,b=0,k=0;
    const need=n=>{while(k<n){b|=D[p++]<<k;k+=8}},bits=n=>{if(!n)return 0;need(n);const v=b&(1<<n)-1;b>>>=n;k-=n;return v},sym=T=>{need(15);const e=T[b&32767],l=e&15;b>>>=l;k-=l;return e>>4};
    for(let last=0;!last;){last=bits(1);const t=bits(2);if(t==0){const x=k&7;b>>>=x;k-=x;let n=bits(16);bits(16);while(n&&k){o[q++]=b&255;b>>>=8;k-=8;n--}o.set(D.subarray(p,p+n),q);p+=n;q+=n;continue}
      let A=FL,B=FD;if(t==2){const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<hc;i++)cl[OR[i]]=bits(3);const C=table(cl),L=[];while(L.length<hl+hd){const s=sym(C);if(s<16)L.push(s);else{const v=s==16?L[L.length-1]:0;let n=s==16?3+bits(2):s==17?3+bits(3):11+bits(7);while(n--)L.push(v)}}A=table(L.slice(0,hl));B=table(L.slice(hl))}
      for(;;){const s=sym(A);if(s<256)o[q++]=s;else if(s==256)break;else{const n=LB[s-257]+bits(LX[s-257]),e=sym(B),d=DB[e]+bits(DX[e]);for(let i=0;i<n;i++,q++)o[q]=o[q-d]}}}
    if(q!=size)throw Error('model data damaged');return o}
  let total=0;const al=n=>n+3&~3;for(const k in MESHP){const m=MESHP[k];total+=m.n*(12+(m.j?8:0))+al(m.t*2)}
  const buf=new ArrayBuffer(total),M={};let at=0;
  for(const k in MESHP){const m=MESHP[k],n=m.n,S=inflate(m.o,m.raw),R={n,t:m.t,mn:m.mn,sz:m.sz};R.p=at;at+=n*8;R.nr=at;at+=n*4;if(m.j){R.j=at;at+=n*4;R.w=at;at+=n*4}R.i=at;at+=al(m.t*2);M[k]=R;
    const I=new Uint16Array(buf,R.i,m.t),A=new Uint16Array(n),B=new Uint16Array(n),O=new Uint16Array(n),nt=m.t/3;let x=nt,q=0,nv=0;
    // triangles
    const E=[],V=[];const push=v=>{V.push(v);if(V.length>14)V.shift()},num=()=>{let r=0,s=0,c;do{c=S[x++];r|=(c&127)<<s;s+=7}while(c>127);return r};
    const ex=pa=>{const d=num();let v;if(d)v=nv-d;else{v=nv++;A[v]=B[v]=O[v]=max0(pa)}push(v);return v};
    for(let t=0;t<nt;t++){const c=S[t];let a,b,v;if(c==255){a=ex(nv-1);b=ex(a);v=ex(b);E.push([a,b,v],[b,v,a],[v,a,b])}
      else{const e=E[E.length-1-(c>>4)],l=c&15;b=e[0];a=e[1];if(l==0){v=nv++;A[v]=a;B[v]=b;O[v]=e[2];push(v)}else if(l<15)v=V[V.length-l];else v=ex(0);E.push([b,v,a],[v,a,b])}
      while(E.length>15)E.shift();I[q++]=a;I[q++]=b;I[q++]=v}
    if(nv!=n)throw Error('model data damaged');
    // vertices
    x=nt+m.e;let g=0;const un=(C,a,wide)=>{const md=+m.md[g++],hi=x,lo=wide?x+n:x;x=lo+n;for(let v=0;v<n;v++){let z=S[lo+v];if(wide)z|=S[hi+v]<<8;z=z>>>1^-(z&1);const i=v*4+a;C[i]=z+(v?md==0?C[B[v]*4+a]:md==1?C[A[v]*4+a]+C[B[v]*4+a]>>1:C[A[v]*4+a]+C[B[v]*4+a]-C[O[v]*4+a]:0)}};
    const P=new Uint16Array(buf,R.p,n*4),N=new Int8Array(buf,R.nr,n*4);for(let a=0;a<4;a++)un(P,a,1);for(let a=0;a<4;a++)un(N,a);
    if(m.j){const J=new Uint8Array(buf,R.j,n*4),W=new Uint8Array(buf,R.w,n*4);for(let a=0;a<4;a++)un(J,a);for(let a=0;a<4;a++)un(W,a)}
    for(let a=0;a<3;a++){const s=m.sh[a];if(s)for(let v=0;v<n;v++)P[v*4+a]=(P[v*4+a]<<s)+(1<<s-1)}}
  function max0(v){return v<0?0:v}
  return{BIN:buf,MESH:M}})();
//@0.23.0
