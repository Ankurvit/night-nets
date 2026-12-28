# One of two players. The other runs on a different computer; they only meet through the live site.
# play.py host|guest against|team relay|any cut|steady <number for the code>
import sys,os,time,json,urllib.request,threading,functools,http.server
from playwright.sync_api import sync_playwright
role,mode,path,cut,seed=sys.argv[1:6];seed=int(seed);SITE='https://ankurvit.github.io/night-nets/'
VEN=int(sys.argv[7]) if len(sys.argv)>7 else 0;RAINP=int(sys.argv[8]) if len(sys.argv)>8 else 0;OV=int(sys.argv[9]) if len(sys.argv)>9 else 2
if sys.argv[6]=='branch': # play the code in this checkout, before it goes live
    class H(http.server.SimpleHTTPRequestHandler):
        extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
        def log_message(self,*a):pass
    P=8219+(role=='guest');threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',P),H).serve_forever,daemon=True).start();SITE=f'http://127.0.0.1:{P}/'
A='abcdefghjkmnpqrstuvwxyz23456789';ch=seed%len(A);code=A[ch]*5
R={'role':role,'mode':mode,'path':path,'errors':[]};T0=time.time()
def log(*a):print('%5.0fs'%(time.time()-T0),*a,flush=True)
try:
    w=json.load(urllib.request.urlopen('https://ipinfo.io/json',timeout=10));R['place']=f"{w.get('city')}, {w.get('region')}, {w.get('country')}"
except Exception as e:R['place']='unknown'
log('this computer is in',R['place'])
PRE="""try{localStorage.setItem("nn_ctl","0")}catch{}
(()=>{const r=Math.random;window.FIX=null;Math.random=()=>window.FIX??r();
window.NET={ws:0,dc:0,opens:0,hosts:{}};let until=0;const S=new Set(),W=WebSocket;window.WebSocket=class extends W{constructor(u,p){const t=String(u);super(Date.now()<until||(window.WALL&&/:(8084|8884)/.test(t))||(window.WALL==2&&!/peerjs/.test(t))?'wss://127.0.0.1:9/':u,p);if(/mqtt/.test(p))this.relay=1;this.addEventListener('open',()=>{const h=new URL(t).host;NET.hosts[h]=(NET.hosts[h]||0)+1});S.add(this);this.addEventListener('open',()=>NET.opens++);this.addEventListener('message',()=>NET.ws++)}send(d){if(window.LAG&&this.relay)setTimeout(()=>{try{super.send(d)}catch{}},LAG);else super.send(d)}};
window.CUT=ms=>{until=Date.now()+ms;for(const s of S)try{s.close()}catch{}S.clear()};
if(window.RTCPeerConnection){const f=RTCPeerConnection.prototype.createDataChannel;RTCPeerConnection.prototype.createDataChannel=function(...a){const c=f.apply(this,a);c.addEventListener('message',()=>NET.dc++);return c};const O=RTCPeerConnection;O.prototype.addEventListener&&(window.RTCPeerConnection=class extends O{constructor(...a){super(...a);this.addEventListener('datachannel',e=>e.channel.addEventListener('message',()=>NET.dc++))}})}})()"""
GO="""()=>{let l=performance.now(),c=0;window.STALL={ms:0,max:0,run:0,balls:0};setInterval(()=>{const t=performance.now(),d=t-l;l=t;if(document.body.className!='play'||MP.away)return;const L=MP.L,st=L.on&&!L.lead&&L.n>=L.last&&L.last<1e8;if(st){STALL.ms+=d;STALL.run+=d;STALL.max=Math.max(STALL.max,STALL.run)}else STALL.run=0;drive(Math.max(1,Math.min(7,Math.round(d*.06))))},16)}"""
CARD="JSON.stringify([G.mt.c1,G.card].filter(Boolean).map(c=>[c.runs,c.wk,c.balls,c.ex,Object.values(c.bat).map(b=>b.r+'/'+b.b+b.how).join(';')]))"
STUCK="""()=>{const t=f=>{try{return f()}catch(e){return 'x '+e.message}},L=MP.L,k=CO.picking;return JSON.stringify({st:G.st,t:G.t,q:t(()=>G.q.map(q=>[q.d,q.ask||0,String(q.f).slice(0,80)])),aim:G.aim,hold:G.hold,pause:G.pause,side:G.side,mode:G.mode,on:G.on,wk:G.wk,wmax:G.wmax,balls:G.balls,max:G.max,phase:t(()=>MATCH.phase),pick:k&&{w:k.w,md:k.md,turn:k.turn,opts:k.opts,left:k.left},got:t(()=>CO.got),fetch:t(()=>FT.now&&FT.now.stage),rain:t(()=>RAIN.live&&{k:RAIN.live.k}),L:{on:L.on,lead:L.lead,i:L.i,n:L.n,last:L.last,res:L.res,pend:L.pend,pz:L.pz},ready:t(()=>MP.peerReady()),board:!$('sb').hidden,lost:!$('lost').hidden,wait:$('wt').textContent,msg:t(()=>$('msg').textContent),body:document.body.className,errs:window.ERRS||0})}"""
def DRIVE(g):g.evaluate("window.bootOK&&bootOK();frozen=1;CM.st.on=false");g.evaluate(open(__file__.replace('play.py','drive.js')).read())
same=0
ok=False;OLD=[[],[]];shut=0
with sync_playwright() as p:
    SAF=os.environ.get('BROWSER')=='webkit';R['browser']='iPhone' if SAF else 'Android';log('browser:',R['browser']);b=p.webkit.launch() if SAF else p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns'])
    g=b.new_context(**{k:v for k,v in p.devices['iPhone 14 Pro Max'].items() if k!='default_browser_type'}).new_page() if SAF else b.new_context(**{k:v for k,v in p.devices['Pixel 7'].items() if k!='default_browser_type'}).new_page();g.add_init_script(('window.WALL=2;' if path=='direct' else '')+('window.WALL=1;' if path=='hotel' or path=='wall' and role=='guest' else '')+('window.LAG=300;' if path=='far' else '')+PRE)
    if path not in('any','direct'):g.route('**/unpkg.com/**',lambda r:r.abort())
    g.set_default_timeout(150000) # two games drawn without a graphics chip can hold a page up for half a minute
    g.on('pageerror',lambda e:R['errors'].append(str(e)[:400]))
    try:
        g.goto(SITE,wait_until='domcontentloaded',timeout=150000);g.wait_for_function("!document.getElementById('load')&&typeof G!='undefined'",timeout=180000)
        R['version']=g.evaluate("window.VER");log('game loaded, version',R['version'])
        g.evaluate("window.bootOK&&bootOK();frozen=1;CM.st.on=false");g.evaluate(open(__file__.replace('play.py','drive.js')).read())
        g.evaluate("([v,r,o,host,n])=>{TEAM.on=host;TEAM.sync();TEAM.roster().forEach((p,i)=>p.hand=i%3?'r':'l');G.ov=host?o:(o==2?5:2);G.diff=host?6:2;VN.use(host?v:(v+2)%5);RAIN.pct=host?r:35;RAIN.sky=host?['windy','snow','random','cloudy','sunny','rain','windy','random','windy','rain','snow','windy','sunny'][n%13]:'sunny';menuUI()}",[VEN,RAINP,OV,role=='host',seed%13])
        g.click('#mpo',timeout=120000);g.evaluate("n=>{document.getElementById('mpn').value=n}",'Ankur' if role=='host' else 'Rohan')
        if role=='host':
            g.evaluate(f"window.FIX={(ch+.5)/len(A)}");g.click('#mpv');g.wait_for_selector('#mpb:not([hidden])',timeout=60000);g.evaluate("window.FIX=null");assert g.text_content('#mpc')==code,g.text_content('#mpc');log('invite ready',code)
            g.wait_for_timeout(4000);g.reload(wait_until='domcontentloaded',timeout=150000);g.wait_for_function("!document.getElementById('load')&&typeof G!='undefined'",timeout=180000);DRIVE(g);log('the page was loaded again, code',g.text_content('#mpc'));assert g.text_content('#mpc')==code
            g.wait_for_selector('#mpd:not([hidden])',timeout=600000 if path=='direct' else 2100000)
        else:
            # tapped once and left alone, however late the other one comes
            g.click('#mpt1');g.fill('#mpi',code);g.wait_for_function("!$('mpd').hidden||!$('ts').hidden||document.body.className=='play'",timeout=600000 if path=='direct' else 2100000)
        log('met:',g.text_content('#mpw2'))
        if role=='host':
            g.wait_for_timeout(1500)
            g.click('#mpv2' if mode=='team' else '#mpv1')
        g.wait_for_function("!$('ts').hidden||document.body.className=='play'",timeout=90000);R['settings']=g.evaluate('[G.ov,G.diff,S.v,RAIN.pct,RAIN.sky].join()');t=time.time()
        while g.evaluate("document.body.className")!='play' and time.time()-t<60:
            g.evaluate("()=>{const c=$('tsc');if(!$('ts').hidden&&c.firstChild)c.firstChild.click()}");g.wait_for_timeout(500)
        log('match on:',g.evaluate("[G.side,G.ov,G.co].join()"));g.evaluate(GO);t=time.time();done=False;last=-1
        while time.time()-t<1000:
            g.wait_for_timeout(1000);s=g.evaluate("[document.body.className,G.balls,G.card&&G.card.runs+'/'+G.card.wk,G.mt&&G.mt.inn,$('lost').hidden]")
            if (s[1],s[3])!=last:last=(s[1],s[3]);log('innings',s[3],'ball',s[1],'score',s[2])
            if (s[1],s[3])==last and s[0]=='play':
                same=globals().get('same',0)+1
                if same==150:
                    R['stuck']=g.evaluate(STUCK);log('STUCK',R['stuck'])
            else:same=0
            if cut=='cut' and role=='guest' and not done and s[1]>=3:done=True;g.evaluate("CUT(20000)");log('internet cut for 20 seconds')
            if not shut and s[0]=='play' and (s[3]-1)*OV*6+s[1]>=(5 if role=='host' else 8):
                shut=1;K=[g.evaluate('LOG'),g.evaluate('TR'),g.evaluate('STALL')];OLD=[K[0],K[1]];at=g.url;g.goto('about:blank');g.wait_for_timeout(12000);g.goto(at,wait_until='domcontentloaded',timeout=150000);g.wait_for_function("!document.getElementById('load')&&typeof G!='undefined'",timeout=180000);DRIVE(g);log('page closed for 12 seconds and opened again:',g.text_content('#rjt'),g.text_content('#rjm'));g.click('#rjg');g.wait_for_function("document.getElementById('rj').hidden",timeout=120000);g.evaluate(GO);R['came_back']=1;log('back in the match');continue
            if not s[4]:log('LOST:',g.text_content('#lsm'));break
            if s[0]=='menu end':ok=True;break
        g.wait_for_timeout(100000 if ok else 8000) # the other one may have closed the page just before the end, and has to find somebody here
        R.update(weather=g.evaluate("G.mt&&G.mt.rn?G.mt.rn.log.map(o=>o.k).join():''"),finished=ok,cut=done,minutes=round((time.time()-t)/60,1),title=g.evaluate("$('ttl').textContent+' | '+$('sub').textContent"),card=g.evaluate(CARD),stall=g.evaluate("STALL"),net=g.evaluate("NET"))
        R["trace"]=OLD[1]+g.evaluate("TR");L=OLD[0]+g.evaluate("LOG");R['copied']=len(L);R['different']=[x for x in L if x.startswith('DIFF')]
    except Exception as e:R['errors'].append(repr(e)[:600]);R['screen']=g.evaluate("document.body.innerText").strip()[:400]
    b.close()
print(json.dumps(R,indent=1,ensure_ascii=False));json.dump(R,open(os.environ.get('RESULT','result.json'),'w'))
sys.exit(0 if ok and not R['errors'] else 1)
