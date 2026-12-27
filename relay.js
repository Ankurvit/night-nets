'use strict';
// Carries a live match when two phones cannot reach each other directly, which is common on mobile data.
// Messages pass through free public relays. Anyone can listen there, so everything is encrypted: the room comes from the code, and each match makes its own keys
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
const RELAY=(()=>{
  const HOSTS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt',
    // these use the ordinary web port, which hotel and office Wi-Fi lets through. Several separate ones, so that one of them failing does not stop a match
    'nostr:relay.primal.net','nostr:bitcoiner.social','nostr:purplerelay.com','nostr:offchain.pub','nostr:nos.lol','nostr:relay.snort.social','nostr:nostr.mom'],E=new TextEncoder(),X=new TextDecoder(),S=globalThis.crypto&&crypto.subtle;
  const b64=u=>{let s='';for(const b of new Uint8Array(u))s+=String.fromCharCode(b);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  // ---------- just enough MQTT 3.1.1: connect, subscribe to one topic, publish, ping
  function link(host,topic,onmsg,onup){const[url,user,pass]=host.split(' ');
    const slow_=!!user;let ws=null,up=false,dead=false,buf=new Uint8Array(0),back=500,ping=0,T=0,rx=0;
    const str=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b]},pkt=(h,b)=>{const l=[];let n=b.length;do{let d=n&127;n>>=7;if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o};
    function open(){if(dead)return;clearTimeout(T);try{ws=new WebSocket(url,'mqtt')}catch{retry();return}const me=ws;ws.binaryType='arraybuffer';buf=new Uint8Array(0);
      const slow=setTimeout(()=>{if(!up&&me==ws)try{me.close()}catch{}},9000);
      ws.onopen=()=>{if(me==ws)me.send(pkt(0x10,[...str('MQTT'),4,user?0xC2:2,0,40,...str('nn'+Math.random().toString(36).slice(2,14)),...user?[...str(user),...str(pass)]:[]]))};
      ws.onmessage=e=>{if(me!=ws)return;rx=Date.now();const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length);n.set(buf);n.set(a,buf.length);buf=n;for(;;){if(buf.length<2)return;let l=0,i=1,m=0,b;do{if(i>=buf.length)return;b=buf[i++];l|=(b&127)<<m;m+=7}while(b&128);if(buf.length<i+l)return;const h=buf[0]>>4,p=buf.slice(i,i+l);buf=buf.slice(i+l);
        if(h==2){if(p[1]){me.close();return}me.send(pkt(0x82,[0,1,...str(topic),0]))}
        else if(h==9){clearTimeout(slow);up=true;back=500;clearInterval(ping);// a socket can look open and be dead. The relay answers every ping, so silence means it has gone: drop it and connect again
        ping=setInterval(()=>{if(me!=ws)return;if(Date.now()-rx>13000){clearInterval(ping);up=false;ws=null;try{me.close()}catch{}retry();return}try{me.send(new Uint8Array([0xC0,0]))}catch{}},5000);onup()}
        else if(h==3){const t=p[0]<<8|p[1];onmsg(X.decode(p.subarray(2+t)))}}};
      ws.onclose=ws.onerror=()=>{if(me!=ws)return;clearTimeout(slow);clearInterval(ping);up=false;ws=null;retry()}}
    const retry=()=>{if(dead)return;clearTimeout(T);T=setTimeout(open,back);back=Math.min(15000,back*2)};open();
    return{slow:slow_,get up(){return up&&ws&&ws.readyState==1},send(s){try{ws.send(pkt(0x30,[...str(topic),...E.encode(s)]))}catch{}},wake(force){if(!force&&up&&ws&&ws.readyState==1)return;back=500;const w=ws;ws=null;up=false;try{w&&w.close()}catch{}open()},end(){dead=true;clearTimeout(T);clearInterval(ping);const w=ws;ws=null;try{w&&w.close()}catch{}}}}
  // ---------- a Nostr relay on the web port: messages that nobody stores, signed with a key made for this match
  function nlink(host,topic,onmsg,onup){const K=SCH.key();let ws=null,up=false,dead=false,back=500,T=0,ping=0,rx=0,bad=0;
    const retry=()=>{if(dead)return;clearTimeout(T);T=setTimeout(open,back);back=Math.min(20000,back*2)},drop=me=>{if(me!=ws)return;clearInterval(ping);up=false;ws=null;try{me.close()}catch{}retry()};
    function open(){if(dead)return;clearTimeout(T);try{ws=new WebSocket('wss://'+host)}catch{retry();return}const me=ws,slow=setTimeout(()=>{if(!up)drop(me)},9000),say=o=>{try{me.send(JSON.stringify(o))}catch{}};
      const ready=()=>{if(me!=ws||up)return;clearTimeout(slow);up=true;back=500;rx=Date.now();ping=setInterval(()=>{if(me!=ws)return;if(Date.now()-rx>26000)drop(me);else say(['REQ','p',{kinds:[25117],'#x':['ping'],limit:1}])},10000);onup()};
      ws.onopen=()=>{say(['REQ','m',{kinds:[25117],'#x':[topic],limit:1}]);setTimeout(ready,1500)};
      ws.onmessage=e=>{if(me!=ws)return;rx=Date.now();let d;try{d=JSON.parse(e.data)}catch{return}if(d[0]=='EVENT'&&d[1]=='m'&&d[2]&&typeof d[2].content=='string'){if(d[2].pubkey!=K.pub)onmsg(d[2].content)}else if(d[0]=='EOSE'&&d[1]=='m')ready();else if(d[0]=='OK'&&d[2]===false||d[0]=='CLOSED'&&d[1]=='m')bad=Date.now()};
      ws.onclose=ws.onerror=()=>{clearTimeout(slow);drop(me)}}
    open();const live=()=>up&&ws&&ws.readyState==1&&Date.now()-bad>12000;
    return{slow:true,get up(){return live()},async send(c){const w=ws,e={pubkey:K.pub,created_at:Math.floor(Date.now()/1000),kind:25117,tags:[['x',topic]],content:c},id=await SCH.sha(E.encode(JSON.stringify([0,e.pubkey,e.created_at,e.kind,e.tags,e.content])));e.id=SCH.hex(id);e.sig=await SCH.sign(K,id);try{w.send(JSON.stringify(['EVENT',e]))}catch{}},
      wake(force){if(!force&&up&&ws&&ws.readyState==1)return;back=500;const w=ws;ws=null;up=false;clearInterval(ping);try{w&&w.close()}catch{}open()},end(){dead=true;clearTimeout(T);clearInterval(ping);const w=ws;ws=null;try{w&&w.close()}catch{}}}}
  // ---------- the room
  async function open(code,onmsg,hosts=globalThis.NN_RELAYS||HOSTS){if(!S)throw new Error('nocrypto');
    const bits=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode('night-nets-live-1'),iterations:200000},await S.importKey('raw',E.encode(code),'PBKDF2',false,['deriveBits']),512));
    const topic='nightnets/'+[...bits.slice(0,14)].map(b=>b.toString(16).padStart(2,'0')).join(''),K0=await S.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt']),pair=await S.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']),pub=b64(await S.exportKey('raw',pair.publicKey)),id=b64(crypto.getRandomValues(new Uint8Array(9)));
    const seal=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=await S.encrypt({name:'AES-GCM',iv},k,E.encode(JSON.stringify(o)));return b64(iv)+b64(c)},unseal=async(k,s)=>JSON.parse(X.decode(await S.decrypt({name:'AES-GCM',iv:un(s.slice(0,16))},k,un(s.slice(16)))));
    const peers=new Map();let box=[],wait=0,shut=false,chain=Promise.resolve();
    const all=s=>{for(const l of links)if(l.up)l.send(s)},greet=async()=>{if(!shut)all(id+'.*.'+await seal(K0,{p:pub}))};
    async function got(s,l){const a=s.split('.');if(a.length!=3||a[0]==id||shut)return;try{
        if(a[1]=='*'){const o=await unseal(K0,a[2]);const old=peers.get(a[0]);if(!old||old.p!=o.p){if(peers.size>7)peers.delete([...peers].sort((p,q)=>p[1].t-q[1].t)[0][0]);const z=await S.deriveBits({name:'ECDH',public:await S.importKey('raw',un(o.p),{name:'ECDH',namedCurve:'P-256'},false,[])},pair.privateKey,256),m=await S.importKey('raw',z,'HKDF',false,['deriveKey']);
            peers.set(a[0],{p:o.p,k:await S.deriveKey({name:'HKDF',hash:'SHA-256',salt:bits.slice(14,32),info:E.encode('match')},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),l:null,t:0});greet()}return}
        if(a[1]!=id)return;const q=peers.get(a[0]);if(!q){greet();return}const o=await unseal(q.k,a[2]);const now=Date.now();if(!q.l||!q.l.up||q.l==l||q.l.slow&&!l.slow||now-q.tl>1800){q.l=l;q.tl=now}q.t=now;for(const m of Array.isArray(o)?o:[o])if(m&&m.rl!=null){q.far=+m.rl||0;q.on=m.on|0}else onmsg(m)}catch(e){if(e&&e.name!='OperationError')console.warn(e)}}
    const links=hosts.map(u=>{const l=(u.startsWith('nostr:')?nlink:link)(u.replace('nostr:',''),topic,s=>{chain=chain.then(()=>got(s,l))},()=>greet());return l});
    // keep saying hello until somebody answers, slowly after that
    let n=0;const hi=setInterval(()=>{n++;if(!peers.size||n%8==0)greet()},1500);
    return{get up(){return links.some(l=>l.up)},get main(){return links.some(l=>l.up)},
      get peers(){return peers.size},
      // the relay that last worked carries it; if it has gone quiet, try them all
      send(o){if(o.a)box=box.filter(m=>!m.a);box.push(o);if(!wait)wait=setTimeout(ship,gapT())},
      wake(force){for(const l of links)l.wake(force);greet()},close(){shut=true;clearInterval(hi);clearTimeout(wait);for(const l of links)l.end()}};
    // small messages travel together, a few times a second
    function way(q){const l=q.t&&Date.now()-q.t<2600&&q.far<2600&&q.on>=0?links[q.on]:null;return l&&l.up?l:null}
    function gapT(){const u=links.filter(l=>l.up);for(const q of peers.values()){const l=way(q);if(l)return l.slow?300:70}return u.length&&u.every(l=>l.slow)?300:70}
    function ship(){wait=0;const o=box.splice(0,24);if(box.length)wait=setTimeout(ship,gapT());const hot=[...peers.values()].some(q=>Date.now()-q.t<6000);for(const[to,q]of peers){if(q.t&&Date.now()-q.t>(hot?20000:600000))continue;chain=chain.then(async()=>{// every parcel says when we last heard the other phone, and on which relay, so that they answer where it gets through. A relay can drop one side and say nothing, so while they are not hearing us, use every relay there is
      const s=id+'.'+to+'.'+await seal(q.k,[{rl:q.t?Math.min(99999,Date.now()-q.t):99999,on:links.indexOf(q.l)},...o]),w=way(q);if(w)w.send(s);else all(s)}).catch(()=>{})}}}
  return{open}})();
//@0.32.0
