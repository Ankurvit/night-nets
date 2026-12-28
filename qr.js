'use strict';
// ---------- a QR code for the match link, made on the phone itself. Bytes, medium error correction, versions 1 to 10
const QRC=(()=>{
  // version: bytes of error correction in a block, then [blocks, data bytes in each]
  const T=[,[10,[1,16]],[16,[1,28]],[26,[1,44]],[18,[2,32]],[24,[2,43]],[16,[4,27]],[18,[4,31]],[22,[2,38],[2,39]],[22,[3,36],[2,37]],[26,[4,43],[1,44]]],AL=[,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  const E=[],L=[];{let x=1;for(let i=0;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x&256)x^=285}for(let i=255;i<512;i++)E[i]=E[i-255]}
  const mul=(a,b)=>a&&b?E[L[a]+L[b]]:0;
  function ecc(d,n){let g=[1];for(let i=0;i<n;i++){const h=Array(g.length+1).fill(0);g.forEach((c,k)=>{h[k]^=c;h[k+1]^=mul(c,E[i])});g=h}const r=[...d,...Array(n).fill(0)];for(let i=0;i<d.length;i++){const c=r[i];if(c)for(let k=0;k<g.length;k++)r[i+k]^=mul(g[k],c)}return r.slice(d.length)}
  const room=v=>T[v].slice(1).reduce((a,[n,k])=>a+n*k,0),bch=(v,g,n)=>{let r=v<<n;const top=x=>31-Math.clz32(x);while(r&&top(r)>=n)r^=g<<(top(r)-n);return v<<n|r};
  const MASK=[(r,c)=>(r+c)%2==0,r=>r%2==0,(r,c)=>c%3==0,(r,c)=>(r+c)%3==0,(r,c)=>((r>>1)+Math.floor(c/3))%2==0,(r,c)=>r*c%2+r*c%3==0,(r,c)=>(r*c%2+r*c%3)%2==0,(r,c)=>((r+c)%2+r*c%3)%2==0];
  function make(text){const b=[...new TextEncoder().encode(text)];let v=1;while(v<11&&room(v)<b.length+(v>9?3:2))v++;if(v>10)return null;
    const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};put(4,4);put(b.length,v>9?16:8);b.forEach(x=>put(x,8));const cap=room(v)*8;put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);const D=[];for(let i=0;i<bits.length;i+=8)D.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;D.length<cap/8;i++)D.push(i%2?17:236);
    const B=[];let at=0;for(const[n,k]of T[v].slice(1))for(let i=0;i<n;i++){B.push(D.slice(at,at+k));at+=k}const C=B.map(d=>ecc(d,T[v][0])),out=[];for(let i=0;i<Math.max(...B.map(d=>d.length));i++)for(const d of B)if(i<d.length)out.push(d[i]);for(let i=0;i<T[v][0];i++)for(const c of C)out.push(c[i]);
    const N=17+4*v,M=Array.from({length:N},()=>Array(N).fill(null)),set=(r,c,x)=>{if(r>=0&&c>=0&&r<N&&c<N)M[r][c]=x?1:0};
    for(const[r,c]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)set(r+i,c+j,i>=0&&i<7&&j>=0&&j<7&&(i%6==0||j%6==0||i>1&&i<5&&j>1&&j<5));
    for(const r of AL[v])for(const c of AL[v])if(M[r][c]==null)for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!=1);
    for(let i=8;i<N-8;i++){if(M[6][i]==null)set(6,i,i%2==0);if(M[i][6]==null)set(i,6,i%2==0)}
    const fmt=(X,m)=>{const f=bch(0<<3|m,1335,10)^21522;for(let i=0;i<15;i++){const x=f>>i&1;X[i<6?i:i<8?i+1:N-15+i][8]=x;X[8][i<8?N-1-i:i<9?7:14-i]=x}X[N-8][8]=1};fmt(M,0);
    if(v>6){const f=bch(v,7973,12);for(let i=0;i<18;i++){const x=f>>i&1,a=Math.floor(i/3),c=i%3+N-11;M[a][c]=x;M[c][a]=x}}
    const F=M.map(r=>r.map(x=>x==null)),S=out.flatMap(x=>[7,6,5,4,3,2,1,0].map(i=>x>>i&1));let k=0,up=true;for(let c=N-1;c>0;c-=2){if(c==6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const q of[c,c-1])if(F[r][q])M[r][q]=S[k++]||0}up=!up}
    let best=null,low=1e9;for(let m=0;m<8;m++){const X=M.map((r,i)=>r.map((x,j)=>F[i][j]&&MASK[m](i,j)?x^1:x));fmt(X,m);let p=0;for(const Y of[X,X[0].map((_,j)=>X.map(r=>r[j]))])for(const r of Y){let n=1;for(let i=1;i<=N;i++)if(r[i]===r[i-1])n++;else{if(n>4)p+=n-2;n=1}const s=r.join('');for(let i=0;i+11<=N;i++){const w=s.slice(i,i+11);if(w=='10111010000'||w=='00001011101')p+=40}}
      for(let i=1;i<N;i++)for(let j=1;j<N;j++)if(X[i][j]==X[i-1][j]&&X[i][j]==X[i][j-1]&&X[i][j]==X[i-1][j-1])p+=3;p+=Math.floor(Math.abs(X.flat().reduce((a,x)=>a+x,0)/N/N-.5)*20)*10;if(p<low){low=p;best=X}}
    return best}
  // black on white with a white edge, whole pixels, so that every camera can read it
  function draw(c,text){const m=make(text);if(!m)return false;const n=m.length+8,k=Math.max(4,Math.ceil(560/n));c.width=c.height=n*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,n*k,n*k);x.fillStyle='#000';m.forEach((r,i)=>r.forEach((q,j)=>{if(q)x.fillRect((j+4)*k,(i+4)*k,k,k)}));return true}
  return{make,draw}})();
//@0.40.2
