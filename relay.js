'use strict';
// Carries a live match when two phones cannot reach each other directly, which is common on mobile data.
// Messages pass through free public MQTT relays. Anyone can listen there, so everything is encrypted: the room comes from the code, and each match makes its own keys
const RELAY=(()=>{
  const HOSTS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://public.cloud.shiftr.io/ public public'],E=new TextEncoder(),X=new TextDecoder(),S=globalThis.crypto&&crypto.subtle;
  const b64=u=>{let s='';for(const b of new Uint8Array(u))s+=String.fromCharCode(b);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  // ---------- just enough MQTT 3.1.1: connect, subscribe to one topic, publish, ping
  function link(host,topic,onmsg,onup){const[url,user,pass]=host.split(' '); // a relay with a shared login gets fewer, bigger messages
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
  // ---------- the room
  async function open(code,onmsg,hosts=globalThis.NN_RELAYS||HOSTS){if(!S)throw new Error('nocrypto');
    const bits=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode('night-nets-live-1'),iterations:200000},await S.importKey('raw',E.encode(code),'PBKDF2',false,['deriveBits']),512));
    const topic='nightnets/'+[...bits.slice(0,14)].map(b=>b.toString(16).padStart(2,'0')).join(''),K0=await S.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt']),pair=await S.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']),pub=b64(await S.exportKey('raw',pair.publicKey)),id=b64(crypto.getRandomValues(new Uint8Array(9)));
    const seal=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=await S.encrypt({name:'AES-GCM',iv},k,E.encode(JSON.stringify(o)));return b64(iv)+b64(c)},unseal=async(k,s)=>JSON.parse(X.decode(await S.decrypt({name:'AES-GCM',iv:un(s.slice(0,16))},k,un(s.slice(16)))));
    const peers=new Map();let box=[],wait=0,shut=false,chain=Promise.resolve();
    const all=s=>{for(const l of links)if(l.up)l.send(s)},greet=async()=>{if(!shut)all(id+'.*.'+await seal(K0,{p:pub}))};
    async function got(s,l){const a=s.split('.');if(a.length!=3||a[0]==id||shut)return;try{
        if(a[1]=='*'){const o=await unseal(K0,a[2]);const old=peers.get(a[0]);if(!old||old.p!=o.p){if(peers.size>8)return;const z=await S.deriveBits({name:'ECDH',public:await S.importKey('raw',un(o.p),{name:'ECDH',namedCurve:'P-256'},false,[])},pair.privateKey,256),m=await S.importKey('raw',z,'HKDF',false,['deriveKey']);
            peers.set(a[0],{p:o.p,k:await S.deriveKey({name:'HKDF',hash:'SHA-256',salt:bits.slice(14,32),info:E.encode('match')},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),l:null,t:0});greet()}return}
        if(a[1]!=id)return;const q=peers.get(a[0]);if(!q){greet();return}const o=await unseal(q.k,a[2]);q.l=l;q.t=Date.now();for(const m of Array.isArray(o)?o:[o])onmsg(m)}catch(e){if(e&&e.name!='OperationError')console.warn(e)}}
    const links=hosts.map(u=>{const l=link(u,topic,s=>{chain=chain.then(()=>got(s,l))},()=>greet());return l});
    // keep saying hello until somebody answers, slowly after that
    let n=0;const hi=setInterval(()=>{n++;if(!peers.size||n%8==0)greet()},1500);
    return{get up(){return links.some(l=>l.up)},get main(){return links.some(l=>l.up&&!l.slow)}, // main: one of the dependable relays, not only the spare
      get peers(){return peers.size},
      // the relay that last worked carries it; if it has gone quiet, try them all
      send(o){if(o.a)box=box.filter(m=>!m.a);box.push(o);if(!wait)wait=setTimeout(ship,gapT())},
      wake(force){for(const l of links)l.wake(force);greet()},close(){shut=true;clearInterval(hi);clearTimeout(wait);for(const l of links)l.end()}};
    // small messages travel together, a few times a second
    function gapT(){const u=links.filter(l=>l.up);for(const q of peers.values())if(q.l&&q.l.up&&Date.now()-q.t<2200)return q.l.slow?190:70;return u.length&&u.every(l=>l.slow)?190:70}
    function ship(){wait=0;const o=box.splice(0,24);if(box.length)wait=setTimeout(ship,gapT());for(const[to,q]of peers){if(q.t&&Date.now()-q.t>120000)continue;chain=chain.then(async()=>{const s=id+'.'+to+'.'+await seal(q.k,o);if(q.l&&q.l.up&&Date.now()-q.t<2200)q.l.send(s);else all(s)}).catch(()=>{})}}}
  return{open}})();
