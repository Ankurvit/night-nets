// BIP340 signatures, just enough to post to Nostr relays
const SCH=(()=>{const P=2n**256n-2n**32n-977n,N=0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n,G=[0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n,0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n,1n];
const m=(a,p=P)=>{const r=a%p;return r<0n?r+p:r},inv=(a,p=P)=>{let[x,y,u,v]=[m(a,p),p,1n,0n];while(x!=1n){const q=y/x;[x,y,u,v]=[y-q*x,x,v-q*u,u]}return m(u,p)};
const dbl=([X,Y,Z])=>{if(!Z)return[0n,1n,0n];const A=m(X*X),B=m(Y*Y),C=m(B*B),D=m(2n*(m((X+B)*(X+B))-A-C)),E=3n*A,X3=m(E*E-2n*D);return[X3,m(E*(D-X3)-8n*C),m(2n*Y*Z)]};
const add=(p,q)=>{if(!p[2])return q;if(!q[2])return p;const a=m(p[2]*p[2]),b=m(q[2]*q[2]),u=m(p[0]*b),v=m(q[0]*a),s=m(p[1]*b*q[2]),t=m(q[1]*a*p[2]);if(u==v)return s==t?dbl(p):[0n,1n,0n];const h=v-u,r=t-s,hh=m(h*h),k=m(h*hh),w=m(u*hh),X=m(r*r-k-2n*w);return[X,m(r*(w-X)-s*k),m(h*p[2]*q[2])]};
const aff=p=>{const z=inv(p[2]),z2=m(z*z);return[m(p[0]*z2),m(p[1]*z2*z)]};
let T=null;const mulG=k=>{if(!T){T=[];let b=G;for(let i=0;i<64;i++){const r=[[0n,1n,0n]];for(let j=1;j<16;j++)r.push(add(r[j-1],b));T.push(r);for(let j=0;j<4;j++)b=dbl(b)}}let r=[0n,1n,0n];for(let i=0;i<64;i++)r=add(r,T[i][Number(k>>BigInt(4*i)&15n)]);return aff(r)};
const by=n=>Uint8Array.from(n.toString(16).padStart(64,'0').match(/../g),x=>parseInt(x,16)),hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join(''),big=u=>BigInt('0x'+hex(u)),E=new TextEncoder(),cat=(...a)=>Uint8Array.from(a.flatMap(x=>[...x]));
const sha=async u=>new Uint8Array(await crypto.subtle.digest('SHA-256',u)),tag={};const th=async(t,...a)=>{const h=tag[t]||(tag[t]=await sha(E.encode(t)));return sha(cat(h,h,...a))};
const key=(d=big(crypto.getRandomValues(new Uint8Array(32)))%(N-1n)+1n)=>{const q=mulG(d);return{d:q[1]&1n?N-d:d,x:by(q[0]),pub:hex(by(q[0]))}};
async function sign(k,msg,aux=crypto.getRandomValues(new Uint8Array(32))){const t=by(k.d^big(await th('BIP0340/aux',aux))),k0=big(await th('BIP0340/nonce',t,k.x,msg))%N,R=mulG(k0),kk=R[1]&1n?N-k0:k0,rx=by(R[0]),e=big(await th('BIP0340/challenge',rx,k.x,msg))%N;return hex(rx)+hex(by(m(kk+e*k.d,N)))}
return{key,sign,sha,hex}})();
