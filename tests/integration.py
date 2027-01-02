# Night Nets integration tests. They open the real game in a real browser and play it.
#   python tests/integration.py [folder with index.html] [only tests whose name contains this]
# A new feature gets a new @test here. A release needs every one of them to pass.
import math,struct,sys,os,re,time,json,threading,functools,http.server,traceback
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..'));ONLY=sys.argv[2] if len(sys.argv)>2 else ''
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def __init__(s,*a,**k):super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a):pass
    # two different browsers cannot talk to each other inside one machine, so the pretend relays can also pass messages through here
    def do_POST(s):
        d=s.rfile.read(int(s.headers['Content-Length'])).decode()
        with MAIL:MAILBOX.append(d);MAIL.notify_all()
        s.send_response(204);s.end_headers()
    def do_GET(s):
        if not s.path.startswith('/relay?'):return super().do_GET()
        n=int(s.path.split('n=')[1])
        with MAIL:
            if n<0:n=len(MAILBOX)
            if n>=len(MAILBOX):MAIL.wait(15)
            o=('['+','.join([str(len(MAILBOX))]+MAILBOX[n:])+']').encode()
        s.send_response(200);s.send_header('Content-Type','application/json');s.send_header('Cache-Control','no-store');s.send_header('Content-Length',str(len(o)));s.end_headers()
        try:s.wfile.write(o)
        except OSError:pass
MAIL=threading.Condition();MAILBOX=[]
SRV=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=SRV.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{SRV.server_port}/index.html'
READ=lambda f:open(os.path.join(HERE,f)).read()+'\n;0'
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
WAIT="()=>typeof G!='undefined'&&!document.getElementById('load')"
TESTS=[]
def test(f):TESTS.append(f);return f
def check(ok,why):
    if not ok:raise AssertionError(why)
# COVER=1 also measures how much of the game's code the tests run, with the browser's own counter
COVER=os.environ.get('COVER');COV={}
def collect(t):
    for cdp in t.cdp:
        try:r=cdp.send('Profiler.takePreciseCoverage')['result']
        except Exception:continue
        for e in r:
            f=e['url'].split('/')[-1].split('?')[0]
            if not re.fullmatch(r'[a-z]+\.js',f) or not os.path.exists(os.path.join(ROOT,f)):continue
            n=max(x['endOffset'] for q in e['functions'] for x in q['ranges']);c=COV.setdefault(f,[bytearray(n),{}]);m=bytearray(n)
            for x in sorted((x for q in e['functions'] for x in q['ranges']),key=lambda x:(x['startOffset'],-x['endOffset'])):
                a,b=x['startOffset'],x['endOffset'];m[a:b]=(b'\1' if x['count'] else b'\0')*(b-a)
            if len(m)!=len(c[0]):continue
            c[0]=bytearray((int.from_bytes(c[0],'big')|int.from_bytes(m,'big')).to_bytes(n,'big'))
            for q in e['functions']:
                k=(q['ranges'][0]['startOffset'],q['ranges'][0]['endOffset']);c[1][k]=c[1].get(k,0) or q['ranges'][0]['count']
def cover_report():
    DATA={'lines.js','hindi.js','sirlines.js','releases.js','assets.js'};T=[0,0,0,0];out=[]
    for f in sorted(COV):
        src=open(os.path.join(ROOT,f),encoding='utf-8').read();m,fn=COV[f];src=src.encode('utf-16-le');src=[src[i:i+2].decode('utf-16-le','replace') for i in range(0,len(src),2)];h=n=0;i=0
        for line in ''.join(src).split('\n') if len(''.join(src))==len(src) else []:
            if not line.strip().startswith('//'):
                for k in range(i,min(i+len(line),len(m))):
                    if src[k]>' ':n+=1;h+=m[k]
            i+=len(line)+1
        F=sum(1 for v in fn.values() if v);out.append((f,h,n,F,len(fn)))
        if f not in DATA:T=[a+b for a,b in zip(T,(h,n,F,len(fn)))]
    print('\ncoverage            code   functions')
    for f,h,n,F,N in out:print(f'{f:16}{h/max(1,n)*100:7.1f}% {F/max(1,N)*100:8.1f}%  ({F} of {N}'+(')' if f not in DATA else ', data only, not in the total)'))
    print(f'{"TOTAL":16}{T[0]/max(1,T[1])*100:7.1f}% {T[2]/max(1,T[3])*100:8.1f}%  ({T[2]} of {T[3]})')
    miss={}
    for f in COV:
        src=open(os.path.join(ROOT,f),encoding='utf-8').read();miss[f]=[src[a:a+70].replace('\n',' ') for(a,b),v in COV[f][1].items() if not v and b-a>60]
    json.dump(miss,open('/tmp/uncovered.json','w'),indent=0,ensure_ascii=False)
class Game:
    def __init__(s,b):s.b=b;s.more=[];s.open=[];s.errors=[];s.cdp=[]
    def page(s,tier=None,w=390,h=740,ctx=None,store=None,hash='',me='',team=False):
        c=ctx or s.b.new_context(viewport={'width':w,'height':h});c.add_init_script('try{if(localStorage.nn_teamon==null&&!%s)localStorage.setItem("nn_teamon","false")}catch{}'%('true' if team else 'false'));
        if not ctx:s.open.append(c)
        c.add_init_script('try{if(localStorage.nn_ctl==null&&%s)localStorage.setItem("nn_ctl","0")}catch{}'%('false' if store and 'nn_ctl' in store else 'true'));
        if tier is not None or store:c.add_init_script('try{if(!sessionStorage.t0){sessionStorage.t0=1;localStorage.setItem("nn_dl","1");'+(f'localStorage.setItem("nn_gfx","1");localStorage.setItem("nn_tier","{tier}");' if tier is not None else '')+''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(json.dumps(v))});' for k,v in(store or{}).items())+'}}catch{}')
        g=c.new_page();me and g.add_init_script('window.NN_ME=%s'%json.dumps(me));g.on('pageerror',lambda e:s.errors.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and not re.search('net::|Failed to load',m.text) and s.errors.append(m.text[:300]))
        if COVER:q=c.new_cdp_session(g);q.send('Profiler.enable');q.send('Profiler.startPreciseCoverage',{'callCount':False,'detailed':True});s.cdp.append(q)
        g.goto(URL+hash,wait_until='domcontentloaded');g.wait_for_function(WAIT,timeout=120000);g.evaluate("()=>{frozen=1;CM.st.on=false;window.$=i=>document.getElementById(i);window.run=s=>{for(let i=0;i<s*60;i++)step(1/60)}}");g.evaluate(READ('solo.js'));return g
    def close(s):
        if COVER:collect(s);s.cdp=[]
        for c in s.open:c.close()
        for b in s.more:b.close()
        s.open=[];s.more=[]
# ---------- the game opens
@test
def opens_with_full_phone_and_light_graphics(t):
    for tier in(0,1,2):
        g=t.page(tier);check(g.evaluate('TIER')==tier,f'graphics level {tier} was not used');g.evaluate("()=>{fr=0;render()}");check(g.evaluate('gl.getError()')==0,'WebGL error on level '+str(tier));t.close()
@test
def home_screen_has_the_right_buttons(t):
    g=t.page();txt=g.evaluate("[...document.querySelectorAll('#ic4 button')].map(b=>b.textContent.trim())");check(txt==['Play','Net practice','Friends','Team'],txt)
    check(g.evaluate("[...document.querySelectorAll('#ic4 button')].every(b=>{const r=document.createRange();r.selectNodeContents(b);return r.getBoundingClientRect().width<=b.clientWidth+1})"),'a label does not fit its button');check(g.is_visible('#hp') and not g.is_visible('#go'),'no Play button');check(g.evaluate("document.body.innerText.includes(VER)"),'version is not on the home screen')
    g.evaluate("MATCH.begin('bat',true);run(1)");check(not g.evaluate("document.body.innerText.includes('v'+VER)"),'version shows during a match')
@test
def commentary_has_one_language_at_a_time(t): # Ankur, 27 December
    for zone,old,want in(('Asia/Kolkata',None,'hi'),('Asia/Kolkata','both','hi'),('Europe/London','both','en'),('Asia/Kolkata','pan','pan'),('Europe/London','hi','hi')):
        c=t.b.new_context(viewport={'width':390,'height':740},timezone_id=zone);t.open.append(c)
        if old:c.add_init_script("if(!sessionStorage.k1){sessionStorage.k1=1;localStorage.setItem('nn_com',JSON.stringify({style:'funny',lang:%s}))}"%json.dumps(old))
        g=t.page(2,ctx=c);check(g.evaluate('CM.st.lang')==want,f'{zone}, {old}: it is {g.evaluate("CM.st.lang")}');g.evaluate("()=>{$('tmo').click();$('cmi').click()}");r=g.evaluate("[...document.querySelectorAll('#cla button')].map(b=>[b.dataset.k,b.getAttribute('aria-pressed')=='true'])");check(sorted(k for k,_ in r)==['bho','en','har','hi','pan'],f'languages {r}');check([k for k,p in r if p]==[want],f'the chosen one is not marked {r}');t.close()
@test
def chintoo_puggi_and_dolo_turn_up(t): # Ankur, 27 December
    g=t.page(2);r=g.evaluate("()=>{const n={};for(let k=0;k<400;k++)for(const p of TEAM.fresh11(k*7919+3)){const f=p.name.split(' ')[0];(n[f]=n[f]||new Set()).add(p.sex)}return Object.fromEntries(['CHINTOO','PUGGI','DOLO'].map(k=>[k,[...(n[k]||[])]]))}");check(all(len(v)==1 for v in r.values()),r)
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'nm-main-0.bin')):print('    no recordings in this folder');return
    seen={}
    for f in os.listdir(d):
        if f.startswith('nm-'):
            b=open(os.path.join(d,f),'rb').read();j=json.loads(b[4:4+int.from_bytes(b[:4],'little')])
            for k in j:seen.setdefault(f.split('-')[1]+k[0],set()).add(k[1:])
    K=g.evaluate("['Chintoo','Puggi','Dolo'].map(REC.snd)");check(len(seen)==6,seen.keys());check(all(k in v for v in seen.values() for k in K),f'a voice cannot say one of {K}');n=min(len(v) for v in seen.values());print('   ',n,'names in each voice');check(n>=4700,f'only {n} names')
# ---------- between the wickets
@test
def run_strip_shows_where_the_batters_are(t): # Ankur, 27 December
    for z in range(9):
      g=t.page(2,team=True);r=g.evaluate("""()=>{const o=[],pos=()=>[...document.querySelectorAll('#rst b')].map(b=>100-parseFloat(b.style.top));VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);run(1);
      const hit=(th,h)=>{G.q=[];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th,fit:1,e:0,hit:h,t0:T-.1,tc:T,from:pose,loft:false,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};W.fit=.42;W.hit=1;const rr=Math.random;Math.random=()=>.9;launch();Math.random=rr};
      step(1/60);o.push(['before',$('rst').hidden]);hit(40,2);const b0=G.balls;run(.3);const a=pos(),nm=document.querySelector('#rst small').textContent,who=G.name;runCall();let seen=[],ball=0,cross=0,n=0,err=0;while(G.balls==b0&&n++<900){step(1/60);if($('rst').hidden)continue;const[p,m]=pos();err=Math.max(err,Math.abs((m-6)/88-Math.min(1.02,Math.max(-.02,RN.s))),Math.abs((p-6)/88-Math.min(1.02,Math.max(-.02,1-RN.s))));if(Math.abs(p-m)<8)cross=1;if(!document.querySelector('#rst u').hidden)ball++;seen.push(m)}
      const q=$('rst').getBoundingClientRect(),z=$('legs').getBoundingClientRect();run(3);return{o,a,first:seen[0],last:seen[seen.length-1],cross,ball,err,nm,who,done:STRIP.homes,above:q.bottom<=z.top+1&&q.height>2*q.width&&Math.abs((q.left+q.right)/2-(o2=>o2.left+o2.right)($('rn').getBoundingClientRect())/2)<4&&q.top>150,gone:0}}""")
      if r['cross'] and r['last']>80 and r['done'] or z==8:break
      g.close()
    print('   ',r)
    check(r['o'][0][1],'the strip shows before the ball is hit');check(r['a'][1]<8 and r['a'][0]>92,f'they do not start at their own ends {r["a"]}');check(r['cross'] and r['last']>80 and r['err']<.02,f'the dots are not where the batters are {r}');check(r['ball']>5,'the throw is not shown');check(r['nm'].lower()==r['who'].split(' ')[0].lower(),f'wrong name {r["nm"]} {r["who"]}');check(r['done']>=1,'no tick when they were home');check(r['above'],'the strip does not stand above the Run button')
    # who is in danger, and the colours up to medium only
    r=g.evaluate("""()=>{const f=(s,dir,e,u)=>{G.st='field';B={p:[0,.7,e?17:0],v:[0,0,0],t:2,th:0,first:1,held:0,fly:{a:[20,1,9],b:[0,.72,e?18.9:-1.22],t:u,T:1,h:1,e},tc:1};W=W||{k:'drive'};Object.assign(RN,{on:true,used:true,s,dir,back:false,dive:null});STRIP.frame();return[document.querySelector('#rst .m').className,document.querySelector('#rst .p').className,$('rst').className]};
      G.diff=5;const o={striker:f(.4,1,1,.6),partner:f(.4,1,0,.6),home:f(.99,1,1,.2),far:f(.1,1,1,.9),easy:f(.9,1,1,0)};G.diff=8;o.hard=f(.1,1,1,.9);B=null;G.st='run';RN.on=RN.used=false;STRIP.frame();o.hid=$('rst').hidden;return o}""");print('   ',r)
    check('x' in r['striker'][0].split() and 'x' not in r['striker'][1].split(),f'wrong end {r["striker"]}');check('x' in r['partner'][1].split() and 'x' not in r['partner'][0].split(),f'wrong batter {r["partner"]}');check('x' not in ''.join(r['home'][:2]),'somebody who is home is shown in danger');check('bad' in r['far'][2] and 'ok' in r['easy'][2] and 'x' not in r['easy'][0],f'colours {r}');check(r['hard'][2].strip()=='hud','colours on a hard level');check(r['hid'],'it stays on the screen')
SHOUT="""window.HEARD=[];REC.own=p=>true;REC.take=(p,k)=>k!=='';REC.shout=(p,k)=>{HEARD.push([p,k]);return true};CM.st.on=true;REC.has=()=>true;REC.say=async()=>'ok';REC.warm=()=>{};0"""
@test
def partner_shouts_in_the_language_of_the_commentary(t):
    g=t.page(2,team=True);g.evaluate(SHOUT);r=g.evaluate("""async()=>{const o={};let clock=1e6;G.ov=5;VN.use(0);MATCH.begin('bat',true);performance.now=()=>clock;for(const l of['en','hi','bho','pan','har'])for(const s of['he','she']){CM.st.lang=l;G.ro[G.on[1]].sex=s;HEARD.length=0;for(const k in STRIP.N)for(let i=0;i<40;i++){clock+=1e3;STRIP.shout(k)}o[l+s]=[[...new Set(HEARD.map(x=>x[0]))],Object.fromEntries(Object.keys(STRIP.N).map(k=>[k,new Set(HEARD.filter(x=>x[1].startsWith(k)).map(x=>x[1])).size])),HEARD.some((x,i)=>i&&x[1]==HEARD[i-1][1])]}delete performance.now;return o}""")
    for k,(packs,n,same) in r.items():l,s=k[:-3] if k.endswith('she') else k[:-2],'f' if k.endswith('she') else 'm';check(packs==[f'run-{l}-{s}'],f'{k}: {packs}');check(all(v>=5 for v in n.values()),f'{k}: always the same shouts {n}');check(not same,f'{k}: the same shout twice in a row')
@test
def friends_on_the_same_team_see_and_hear_each_other_run(t):
    # the strip and the calls while two friends bat together. The friend's voice comes when the friend really runs, not when the game would
    for lead in(True,False):
        g=t.page(2,team=True);g.evaluate(SHOUT);r=g.evaluate("""lead=>{let clock=1e6;performance.now=()=>clock;VN.use(0);G.ov=5;G.diff=5;MATCH.begin('bat',true);CO.on=()=>true;CO.me=()=>lead?0:1;const o=[];for(const[w,a]of[[0,'r'],[1,'r'],[0,'r'],[1,'b']]){clock+=2000;const n=HEARD.length;STRIP.friend(a=='b'?'back':'go');o.push(HEARD.length-n)}
            CO.A.s=.3;CO.A.on=true;CO.P.s=.1;CO.P.on=true;const L=STRIP.where(),s0=(B=B||{t:1,p:[0,0,5],fly:null},STRIP.spare());HEARD.length=0;STRIP.pressed('r');delete performance.now;return[o,L.map(x=>x.x),Number.isFinite(s0),HEARD.length]}""",lead);print('   ',lead,r)
        check(r[0]==[1,1,1,1],f'the friend is not heard {r}');check(abs(r[1][0]-.3)<.01 and abs(r[1][1]-.9)<.01,f'wrong places {r}');check(r[2],'no time left is known');check(r[3]==0,'your own button makes the friend shout');t.close()
@test
def a_four_does_not_change_the_strike(t): # 0.45.7, reported by the owner: a single had been run when the ball reached the rope, and then the other batter was on strike. Both go back, and only the end of the over changes ends
    g=t.page(2,team=True)
    r=g.evaluate("""()=>{const o=[];VN.use(0);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);for(const[x,done]of[[4,0],[4,1],[4,2],[4,3],[6,0],[6,1],[1,1],[2,2],[3,3],[5,5],[0,0]])for(const last of[0,1]){MATCH.noBoard();G.hold=G.pause=false;G.wk=1;G.balls=24+(last?5:2);G.q=[];G.on=[2,3];G.st='run';newBall();G.st='field';G.aim=false;B={p:[0,.1,60],v:[0,0,0],t:0};RN.done=done;result(x,'t','','');G.q=[];next();o.push([x,done,last,G.on[0]==3])}return o}""")
    for x,done,last,other in r:check(other==(bool(last)!=(x not in(4,6) and x%2==1)),f"{x} runs, {done} run, {'last ball' if last else 'middle'} of the over: {'the other' if other else 'the same'} batter on strike")
    # and for real: balls that roll to the rope while the batters run, in every ground with a rope
    n=0
    for v in(0,1,3,4):
        r=g.evaluate("""v=>{const o=[];VN.use(v);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);for(let i=0;i<60;i++){const last=i%2;MATCH.noBoard();G.hold=G.pause=false;G.wk=1;G.balls=24+(last?5:i%5);G.q=[];G.on=[2,3];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th:-170+(i*47)%340,fit:.6+.01*(i*7%30),e:0,hit:1+i%3,t0:T-.1,tc:T,from:pose,loft:false,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};const b0=G.balls;launch();let k=0,shot=0;while(G.balls==b0&&G.st=='field'&&k++<1400){if(k==6||RN.done<3&&!RN.on&&k%9==0)runCall();if(i%3!=2&&RN.done==1&&!shot&&B&&!B.held&&!B.dead&&!B.fly){shot=1;const m=hypot(B.p[0],B.p[2]-CZ)||1;B.v=[B.p[0]/m*45,0,(B.p[2]-CZ)/m*45];B.p[1]=.05}step(1/60)}const d=RN.done,x=G.last;if(G.balls==b0||x=='W'||G.st=='menu')continue;G.q=[];next();o.push([x,d,last,G.on[0]==3])}return o}""",v)
        f=[x for x in r if x[0]==4 and x[1]%2];n+=len(f);print('    ground',v,len(r),'balls,',len(f),'fours after an odd run',sorted(set((str(x[0]),x[1]) for x in r)))
        for x,done,last,other in r:check(other==(bool(last)!=(x!=4 and x!=6 and done%2==1 and x>0)),f'ground {v}: {x} runs, {done} run, last ball {last}, other batter {other}')
    check(n>=3,f'too few fours after a single: {n}')
@test
def fielders_pick_the_ball_up_at_once(t): # Ankur, 27 December: a fielder stood next to the ball while the batters ran four
    # balls to every part of every ground, on fast and slow phones. Once a ball has nearly stopped and somebody is beside it, it is in his hands straight away, and no ball is left lying
    g=t.page(2,team=True);bad=[];n=long_=0
    for v in(0,1,2,3,4,5):
        r=g.evaluate("""v=>{const o={n:0,bad:[],long:0,wait:[]};VN.use(v);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);run(1);G.diff=5;
          for(let i=0;i<110;i++){const dt=[1/60,1/30,1/45][i%3];G.wk=1;G.balls=20+i%30;G.q=[];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th:-170+(i*47)%340,fit:.40+.012*((i*13)%50),e:0,hit:1+i%3,t0:T-.1,tc:T,from:pose,loft:i%4==0,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};const b0=G.balls;launch();let n=0,w=0,ws=0,mx=0;
            while(G.balls==b0&&G.st=='field'&&n++<1400){step(dt);if(G.st!='field'||!B||B.held||B.fly||B.dead){w=0;continue}const sp=hypot(B.v[0],B.v[2]);if(sp<.3&&B.first&&!B.air)ws+=dt;if(sp<2.5&&B.p[1]<.3&&B.first){const near_=MEN.some((q,k)=>FI(k)&&hypot(q.x-B.p[0],q.z-B.p[2])<1.7);w=near_?w+dt:0;mx=max(mx,w)}}
            o.n++;o.wait.push(+ws.toFixed(1));if(mx>.75||ws>3)o.bad.push([W.th,+W.fit.toFixed(2),W.hit,+mx.toFixed(1),+ws.toFixed(1),+hypot(B.p[0],B.p[2]-CZ).toFixed(1),+B.t.toFixed(1)]);if(B&&B.t>15.5)o.long++}return o}""",v);n+=r['n'];long_+=r['long'];bad+=[[v]+b for b in r['bad']];print('    ground',v,r['n'],'balls,',len(r['bad']),'left lying,',r['long'],'for 16 seconds, longest wait for a ball that has stopped',max(r['wait']),r['bad'][:3])
    check(long_==0,f'{long_} of {n} balls were never picked up')
    check(not bad,f'{len(bad)} of {n} balls lay beside a fielder {bad[:5]}')
@test
def partner_is_never_wrong(t):
    # hundreds of balls in the field, run by the partner's calls alone: go when he says go, on when he says two, stay when he says no. Hardly anybody may be run out
    g=t.page(2,team=True);g.evaluate(SHOUT);r=g.evaluate("""()=>{const o={n:0,run:0,out:0,go:0,two:0,no:0,noSafe:0,outs:[]};VN.use(0);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);G.open=false;run(1);let clock=1e6;performance.now=()=>clock;G.diff=5;
      for(let i=0;i<150;i++){G.wk=1;G.balls=20+i%30;G.q=[];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th:[-120,-80,-50,-20,15,40,65,90,120][i%9],fit:.45+.07*(i%8),e:0,hit:1+i%3,t0:T-.1,tc:T,from:pose,loft:false,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};HEARD.length=0;const b0=G.balls;launch();let h=0,n=0;
        while(G.balls==b0&&n++<1200){step(1/60);clock+=1000/60;while(h<HEARD.length){const k=HEARD[h++][1];if(k.startsWith('go')&&!RN.on&&!RN.used){o.go++;runCall();h=HEARD.length}else if(k.startsWith('two')&&RN.on&&!RN.more){o.two++;runCall();h=HEARD.length}else if(k.startsWith('no'))o.no++}}
        o.n++;if(RN.used)o.run++;if(G.last==='W'&&RN.used&&!B.catch){o.out++;o.outs.push([W.th,W.hit,B.t.toFixed(1)])}}delete performance.now;return o}""");print('   ',r)
    check(r['go']>=12 and r['no']>=5,f'he hardly ever says anything {r}');check(r['out']<=max(1,r['run']*.03),f'run out by his partner {r["out"]} of {r["run"]}')
# ---------- commentary that fits the ball
def spot_page(t,real=False,ready=True,calm=False,**k):
    # the new recordings: empty ones with the right names, or the real ones when they are in this folder
    d=os.path.join(ROOT,'voices');sets=['take-'+l for l in('en','hi')]+[f'take-{l}-{x}' for l in('en','hi') for x in('love','fun','names','romance','funny','cuss','argue','serious','boring')]+[f'{p}-{l}-{c}' for p in('ball','hello') for l in('en','hi','bho','pan','har') for c in('main','fun','love')]+[f'more-{l}-{x}' for l in('en','hi','bho','pan','har') for x in('romance','funny','cuss','argue','serious','boring')]
    pos=['point','cover','xcover','midoff','longoff','midon','longon','midwicket','deepmid','square','deepsq','fine','third','bpoint','sweeper','slip'];sit=['last_over','need_six','one_run','easy','hard','collapse','tail','near50','newbie','stuck','hot','level','sweep','reverse','scoop','step','pull','drive','cut','edge','yorker','bouncer','slower','turn','spread','attack','pp']
    ix={};put=lambda w,k:ix.__setitem__(f'{w}{k}',[0,4])
    for e in('four','six','run','dot','catch','move'):
        for p in pos:
            for i in range(3):put(i%2,f'ball-{e}-{p}-{i}')
    for n in sit:
        for i in range(3):put(i%2,f'sit-{n}-{i}')
    for i in range(12):put(i%2,f'sit-react-{i}')
    for i in range(40):put(0,f'num-need-{i}')
    for i in range(24):put(0,f'num-off-{i}')
    for w in(0,1):put(w,f'hello-{w}')
    for x in('romance','funny','cuss','argue','serious','boring'):
        for sk in('four','six','dot','runs','out','over','chase','set','quick','spin','field','slow'):
            for e in range(3):
                for w in(0,1):put(w,f'talk-{x}-{sk}-{e}-{w}')
    for x in('romance','funny','cuss','argue','serious','boring'):
        for n in range(12):
            for i in range(14):put(i%2,f'st-{x}-{n}-{i}')
    j=json.dumps(ix).encode();body=len(j).to_bytes(4,'little')+j+b'aaaa'
    def give(r):
        n=r.request.url.split('/')[-1].split('.')[0]
        if not ready:return
        r.fulfill(body=body,content_type='application/octet-stream')
    c=t.b.new_context(viewport={'width':390,'height':740},reduced_motion='reduce' if calm else 'no-preference');t.open.append(c);c.route('**/voices/index.json*',lambda r:r.fulfill(json={'v':'t','take':1,'packs':[],'at':{},'sets':sets}));c.route('**/voices/take-*',lambda r:r.fulfill(body=b'\2\0\0\0{}',content_type='application/octet-stream'))
    for p in('ball','hello','more'):c.route(f'**/voices/{p}-*',give)
    g=t.page(2,ctx=c,**k);g.evaluate("async()=>{await REC.init();window.wait_=ms=>new Promise(r=>setTimeout(r,ms))}");return g
SPOTTED="""window.takeR=REC.take;window.ownR=REC.own;0"""
HEAR="""REC.take=takeR;REC.say=async t=>{await new Promise(r=>setTimeout(r,DUR));SAID.push({who:t.who,k:t.k,chat:!!t.chat,tp:t.tp||null,nm:t.nm||null,tale:t.tale||null,tk:t.tk,len:t.len});return'ok'};0"""
@test
def lines_name_the_place_the_ball_went(t):
    # real balls, both hands: the place in the line is where the ball crossed the rope or was picked up, worked out here a second time from the angle alone
    g=spot_page(t,calm=True);r=g.evaluate("""()=>{const o=[];TEAM.on=true;TEAM.sync();VN.use(0);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);run(1);for(let i=0;i<64;i++){const h=i%2?-1:1;G.wk=1;G.balls=20+i%30;G.q=[];G.last=null;G.st='run';newBall();G.H=h;home();G.st='run';G.aim=false;
      const th=[-150,-100,-75,-55,-20,8,30,45,62,85,112,150][i%12]*h,T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th,fit:1,e:0,hit:1+i%3,t0:T-.1,tc:T,from:pose,loft:i%5<2,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};const b0=G.balls;launch();let p=null,n=0;while(G.balls==b0&&n++<1100){step(1/60);if(B&&G.balls==b0)p=[B.p[0],B.p[2]]}
      if(G.balls==b0)continue;const e=G.last==='W'?(B&&B.catch?'out':'x'):G.last>=6?'six':G.last==4?'four':G.last>0?'runs':'dot';o.push({e,h:G.H,k:e=='x'?[]:SPOT.keys(e),at:B&&B.at,p:e=='four'||e=='six'?[B.p[0],B.p[2]]:p,last:G.last,ran:RN.done,pad:!!(B&&B.pad)});if(e=='dot'){G.last=1;o.push({e:'runs',h:G.H,k:SPOT.keys('runs'),at:B&&B.at,p,last:1,ran:1,pad:!!(B&&B.pad)})}}return o}""");
    A=lambda x,z:math.degrees(math.atan2(-x,z));bad=[];seen={}
    # what each place may be, in degrees from straight, off side positive
    OK={'midoff':(0,36),'longoff':(0,36),'xcover':(32,52),'cover':(29.5,76),'sweeper':(32,100),'point':(72,100),'bpoint':(96,150),'third':(96,172),'midon':(-36,0),'longon':(-36,0),'midwicket':(-78,-29.5),'deepmid':(-78,-32),'square':(-124,-70),'deepsq':(-124,-70),'fine':(-172,-96),'slip':(140,180)}
    for x in r:
        for k in x['k']:
            pl=k.split('-')[2];q=x['p'] if x['e'] in('four','six') else x['at'];a=A(q[0]*x['h'],q[1]);lo,hi=OK[pl];seen.setdefault(x['e'],set()).add(pl)
            if not lo-.5<=a<=hi+.5:bad.append((x['e'],pl,round(a),x['h']))
    print('   ',len(r),'balls',{k:len(v) for k,v in seen.items()});check(len(r)>40,f'only {len(r)} balls');check(not bad,f'wrong place {bad[:6]}');check(len(seen.get('four',[]))+len(seen.get('six',[]))>=6 and seen.get('runs'),f'hardly any places were named {seen}')
    check({x['h'] for x in r}=={1,-1},'only one hand was tried');check(not [x for x in r if x['pad'] and x['k']],'a place was named for a ball that hit the pad')
@test
def no_cricket_places_in_the_gully(t):
    g=spot_page(t);r=g.evaluate("""()=>{VN.use(5);RAIN.sky='sunny';G.ov=2;MATCH.begin('bat',true);run(1);B={p:[-40,0,20],at:[-20,10,3],catch:1};return['four','six','runs','dot','out'].map(e=>SPOT.keys(e).length)}""");check(r==[0]*5,f'places named in the gully {r}')
@test
def close_finishes_grip(t): # 0.41, asked for by the owner: no stories in a tight finish, what is needed before every ball of the last over, and more in the voices and the crowd
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async()=>{const o={};window.CHATFREE=0;const put=(target,runs,balls)=>{G.mode='chase';G.target=target;G.runs=runs;G.balls=balls;G.max=30;G.wk=1;G.st='run';G.aim=true;G.log=[1,0,4]};MATCH.begin('bat',true);run(1);
      put(60,48,25);o.close=[tight(),+tension().toFixed(2)];put(60,10,25);o.gone=tight();put(60,58,10);o.easy=tight();put(60,20,3);o.early=tight();
      REC.own=()=>true;REC.take=()=>true;const seen=[];SPOT.M={};for(let b=24;b<30;b++){put(60,60-(30-b)*2,b);const x=SPOT.sit('hi','funny');seen.push(x?(x.nm?'need':[].concat(x)[0].sp):null)}o.last=seen;
      const n=(tg,ru)=>{let c=0;for(let i=0;i<400;i++){HUMAN.reset();put(tg,ru,25);if(SPOT.react('en','funny','six',0))c++}return c};o.react=[n(60,52),n(90,20)];
      put(60,52,25);const a={who:0,chat:true,k:'live'},z={who:1};let m=0,q=0;for(let i=0;i<400;i++)m+=HUMAN.over('serious',a,z)>0;put(90,20,25);for(let i=0;i<400;i++)q+=HUMAN.over('serious',a,z)>0;o.over=[m,q];
      G.st='run';D.t=-.5;S.t=1e6;crowdG={gain:{v:0,setTargetAtTime(v){this.v=v},cancelScheduledValues(){}}};crowdF={frequency:{setTargetAtTime(){},cancelScheduledValues(){}}};AC={currentTime:0};document.body.className='play';roarEnd=0;put(60,52,25);bed();const hush=crowdG.gain.v;D.t=9;G.st='field';S.t+=9;bed();o.crowd=[hush,crowdG.gain.v];return o}""");print('   ',r)
    check(r['close'][0] and not r['gone'] and not r['easy'] and not r['early'],f'it does not know a close match {r}');check(len([x for x in r['last'] if x])>=5 and 'need' in r['last'],f'they do not say what is needed before the balls of the last over {r["last"]}');check(r['react'][0]>1.5*r['react'][1],r['react']);check(r['over'][0]==400 and r['over'][1]<200,r['over']);check(r['crowd'][0]*4<r['crowd'][1],r['crowd'])
CF="""TEAM.on=true;TEAM.sync();G.ov=5;VN.use(0);RAIN.sky='sunny';MATCH.begin('bat',true);run(.5);const b0=()=>({b:{},o:{},d:0,m:0,ub:0,uo:0,f:null,fo:-1,lb:null}),fresh=()=>{G.cf=b0();G.mile=0;G.mode='set';D.kmh=120;D.pz=3},hit=(h,x)=>Object.assign({k:'drive',hit:h},x||{});"""
@test
def confidence_goes_up_and_down_for_the_right_reasons(t): # 0.43
    g=t.page(2);r=g.evaluate("()=>{"+CF+"""const o={},one=(n,f)=>{fresh();f();o[n]=[CONF.bat(),CONF.bowl()]};for(const p of G.ro)p.rb=3;
      one('start',()=>{});one('single',()=>{W=hit(3);CONF.after(1,'1 RUN',0)});one('six',()=>{W=hit(3);CONF.after(6,'SIX',0)});one('dot',()=>{W=hit(3);CONF.after(0,'No run',0)});one('dots',()=>{for(let i=0;i<3;i++){W=hit(3);CONF.after(0,'No run',0)}});
      one('beaten',()=>{W=hit(0);CONF.after(0,'BEATEN',0)});one('left',()=>{W=null;CONF.after(0,'LEFT ALONE',0)});one('edge',()=>{W=hit(1,{edge:1});CONF.after(0,'No run',0)});one('mistimed',()=>{W=hit(1);CONF.after(1,'1 RUN',0);CONF.after(1,'1 RUN',0)});one('mistimed3',()=>{W=hit(1);for(let i=0;i<3;i++)CONF.after(1,'1 RUN',0)});
      one('close',()=>{W=null;CONF.after(0,'NOT OUT',0)});one('drop',()=>{W=hit(2);CONF.dropped();CONF.after(0,'No run',0)});one('fast',()=>{D.kmh=145;W=hit(3);CONF.after(0,'No run',0)});one('bouncer',()=>{D.pz=8.6;W=hit(3);CONF.after(0,'No run',0)});one('wide',()=>CONF.wide());
      one('out',()=>{W=hit(0);CONF.after('W','BOWLED',0)});one('runout',()=>{W=hit(3);CONF.after('W','RUN OUT',1)});
      const p=G.ro[G.on[0]];fresh();p.rb=5;W=hit(1,{edge:1});CONF.after(0,'x',0);o.star=CONF.bat();fresh();p.rb=1;CONF.after(0,'x',0);o.tail=CONF.bat();fresh();for(let i=0;i<60;i++){W=hit(3);CONF.after(6,'SIX',0)}o.top=[CONF.bat(),CONF.bowl()];return o}""");print('   ',r)
    b=lambda k:r[k][0];o=lambda k:r[k][1];check(r['start']==[0,0],r['start']);check(b('single')>0 and b('six')>b('single') and o('six')<o('single')<=0,'runs do not help the batter');check(b('dot')==0 and o('dot')>0 and b('dots')<0,'dot balls');check(b('beaten')<0 and b('left')==0,'playing and missing');check(b('edge')<b('beaten') and o('edge')>0,'an edge');check(b('mistimed3')<b('mistimed'),'mistimed shots');check(all(b(k)<0 for k in('close','drop','fast','bouncer')),r);check(o('wide')<0 and o('drop')<o('dot'),'the bowler');check(o('out')>.2 and o('runout')<.1,'a wicket');check(r['tail']<r['star']<0,'stars do not keep calm');check(r['top']==[1,-1],r['top'])
@test
def confidence_changes_the_game_by_fifteen_percent_at_most(t): # 0.43: power, clean hits, edges, pace, accuracy and movement, and nothing else
    g=t.page(2);r=g.evaluate("()=>{"+CF+"""const o={};for(const c of[-1,0,1]){fresh();CONF.set(c,c);const d=DF();o[c]={win:d.win,run:d.run,fld:d.fld,ts:d.ts,power:CONF.power(),edge:CONF.edge(),pace:CONF.pace(),bend:CONF.bend(),wild:CONF.wild(),meter:CONF.meter(),cocky:CONF.cocky()};
      let k=0,b=0,l=0;for(let i=0;i<3000;i++){const z=CONF.ball({lk:'good',mk:'none',kmh:130,pz:6,ln:0,bend:1},random);k+=z.kmh/3000;b+=z.bend/3000;l+=z.lk=='good'?0:1/3000}o[c].ball=[k,b,l]}G.mode='nets';CONF.set(1,1);o.nets=[DF().win,CONF.win()];return o}""");lo,mid,hi=r['-1'],r['0'],r['1'];print('   ',lo,hi)
    near=lambda a,b:abs(a-b)<.006;check(near(hi['win']/mid['win'],1.15) and near(lo['win']/mid['win'],.85),'clean hits');check(all(lo[k]==mid[k]==hi[k] for k in('run','fld','ts')),'it changes the running, the fielders or the time');check(all(near(mid[k],1) and abs(hi[k]-1)<=.151 and abs(lo[k]-1)<=.151 for k in('power','edge','pace','bend','wild','meter')),'more than fifteen percent');check(hi['power']>1>hi['edge'] and hi['wild']<1<hi['bend'],'the wrong way round');check(hi['ball'][0]>mid['ball'][0]>lo['ball'][0] and lo['ball'][2]>.12 and hi['ball'][2]<.02,'the bowler of the computer');check(hi['cocky'] and not mid['cocky'],'too sure of himself');check(r['nets'][1]==1,'it counts in the nets')
@test
def a_talk_helps_once_an_innings(t): # 0.43: a button when it is needed, a short scene, and only once. The computer's pair does it by the same rule
    g=t.page(2);r=g.evaluate("()=>{CM.st.on=false;"+CF+"""const o={},see=()=>{for(let i=0;i<8;i++)step(1/60);return!$('ctk').hidden},wait=()=>{let n=0;while(!(G.st=='run'&&D.t<-.95)&&n++<900)step(1/60)};
      for(const side of['bat','bowl']){MATCH.begin(side,true);G.open=false;run(.5);G.hold=false;const me=x=>side=='bat'?CONF.set(x,0):CONF.set(0,x),v=()=>side=='bat'?CONF.bat():CONF.bowl();me(.1);const q=[see()];me(-.6);q.push(see());$('ctk').click();q.push(G.st,+v().toFixed(2));let n=0;while(G.st=='scene'&&n++<600)step(1/60);q.push(G.st,document.body.dataset.talk||'');me(-.8);q.push(see(),CONF.talk());o[side]=q}
      MATCH.begin('bat',true);run(.3);G.balls=8;newBall();CONF.set(0,-.7);newBall();o.theirs=[CONF.bowl()>0,G.cf.uo];CONF.set(0,-.7);newBall();o.again=CONF.bowl();return o}""");print('   ',r)
    for s in('bat','bowl'):check(r[s]==[False,True,'scene',.05,'run','',False,False],f'{s}: {r[s]}')
    check(r['theirs']==[True,1] and r['again']<-.5,'the computer talks as often as it likes')
@test
def confidence_is_saved_and_lasts_for_the_match(t): # 0.43: a closed page, the second innings, a new match and a tournament
    g=t.page(2);r=g.evaluate("()=>{CM.st.on=false;"+CF+"""const o={};G.balls=7;setBowler(bowlerAt());CONF.set(-.44,.33);save();const s=JSON.parse(JSON.stringify(store('nn_inn')));G.cf=null;start(s.mode,s);o.back=[CONF.bat(),CONF.bowl()];const me=G.ro[G.on[0]].name;
      G.cf.b={[me]:.5};G.cf.ub=1;G.mt.inn=2;CONF.start(null,true);o.second=[G.cf.b[me],G.cf.ub];CONF.start(null,false);o.fresh=Object.keys(G.cf.b).length;delete s.cf;start(s.mode,s);o.old=[CONF.bat(),CONF.bowl()];
      G.cf={...b0(),b:{[me]:.8,'VIVAAN SOOD':.9}};const c=CONF.carry();o.carry=c.b;return o}""");print('   ',r)
    check(r['back']==[-.44,.33],r['back']);check(r['second']==[.5,0],'the second innings');check(r['fresh']==0 and r['old']==[0,0],r);check(list(r['carry'].values())==[.48],f'into the next match of a tournament {r["carry"]}')
@test
def two_phones_share_one_confidence(t): # 0.43: the numbers travel with the ball, and so does a wish for a talk
    g=t.page(2);r=g.evaluate("()=>{CM.st.on=false;"+CF+"""const o={};G.mp=true;G.co=null;G.side='bowl';fresh();const k=CONF.key();CONF.set(-.6,.2);CONF.ask();const a=CONF.give();o.sent=a;o.twice=(CONF.ask(),CONF.set(-.6,.2),CONF.give()[0]);G.cf=b0();CONF.obey(a);o.got=[CONF.bat(),CONF.bowl(),G.cf.ub];for(const x of[null,[1,2],['a',0,0,0,0,0],[9,-9,0,0,0,0],{length:6}])CONF.obey(x);o.bad=[CONF.bat(),CONF.bowl()];G.mp=false;return o}""");print('   ',r)
    check(r['sent'][0]==.05 and r['sent'][2]==1 and r['twice']==-.6,'a wish for a talk');check(r['got']==[.05,.2,1],r['got']);check(r['bad']==[1,-1],'numbers out of range')
@test
def the_two_bars_fit_on_every_screen(t): # 0.43
    for w,h in((390,740),(320,568),(844,390),(667,375)):
        g=t.page(2,w=w,h=h) if 'w' in t.page.__code__.co_varnames else t.page(2);g.set_viewport_size({'width':w,'height':h})
        for side in('bat','bowl'):
            r=g.evaluate("""side=>{CM.st.on=false;MATCH.begin(side,true);G.open=false;run(.6);G.hold=false;$('gd').hidden=true;CONF.set(-.6,-.6);for(let i=0;i<8;i++)step(1/60);const R=i=>{const e=$(i);if(!e||e.hidden)return null;const q=e.getBoundingClientRect();return q.width?[q.left,q.top,q.right,q.bottom]:null};return{b:R('cfm'),t:R('ctk'),o:['top','com2','pau','side','rad','shot','bwl'].map(i=>[i,R(i)]),a:[$('cfb').getAttribute('aria-label'),$('cfo').getAttribute('aria-label')]}}""",side)
            hits=[(n,i) for n in('b','t') for i,q in r['o'] if q and r[n] and min(q[2],r[n][2])-max(q[0],r[n][0])>1 and min(q[3],r[n][3])-max(q[1],r[n][1])>1];check(r['b'] and r['b'][0]>=0 and r['b'][2]<=w and not hits,f'{w}x{h} {side}: on top of {hits} {r["b"]} {r["t"]}');check('low' in r['a'][0],r['a'])
        t.close()
@test
def faces_react_to_the_game(t): # 0.44
    g=t.page(0);r=g.evaluate("""()=>{CM.st.on=false;VN.use(0);MATCH.begin('bat',true);run(.5);const o={},see=(R,i)=>{let v;for(let k=0;k<30;k++){S.t+=.1;v=LIFE.face(R,i)}return v.map(x=>+x.toFixed(2))},b=()=>see(star),w=()=>see(MEN[0].o,0),f=()=>see(MEN[4].o,4);
      G.st='hold';G.t=1;W={k:'drive',hit:3};G.last=6;o.six=[b(),w()];G.last='W';W={k:'drive',hit:0};G.t=2;o.out=[b(),w(),f()];G.last=0;G.t=.4;o.miss=[b(),w()];G.st='run';D.t=-.9;o.run=[b(),w()];G.last=null;G.st='hold';o.calm=b();
      G.last='W';LIFE.face(star);const v0=LIFE.face(star).slice();S.t+=.016;const v1=LIFE.face(star);o.step=Math.max(...v1.map((x,i)=>Math.abs(x-v0[i])));o.ump=see(MEN[10].o,10);
      fr=0;render();o.gl=gl.getError();const T=TALE.cues('mpl-2').find(x=>x[0].startsWith('pinku'));TALE.cur='mpl-2';let top=0;for(let k=0;k<40;k++){G.t=T[1]+.1+k*.05;S.t+=.05;top=Math.max(top,LIFE.face(MEN[10].o,10)[1])}G.t=T[1]-1.5;for(let k=0;k<20;k++){S.t+=.05;LIFE.face(MEN[10].o,10)}o.film=[top,LIFE.face(MEN[10].o,10)[1]];TALE.cur=null;return o}""");print('   ',r)
    check(r['six'][0][0]>.6 and r['six'][1][0]<-.3,'a six');check(r['out'][0][0]<-.5 and r['out'][1][0]>.5 and r['out'][2][0]>.5,'a wicket');check(r['miss'][0][1]>.2 and r['miss'][1][1]>.3,'a ball that just misses');check(r['run'][1][2]<-.5,'the bowler on his way in');check(max(map(abs,r['calm']))<.3,'nothing has happened');check(r['step']<.4,'the face jumps');check(r['ump']==[0,0,0],'the umpire');check(r['film'][0]>.35 and r['film'][1]<.05,f'the mouth in the film {r["film"]}');check(r['gl']==0,'WebGL error')
@test
def the_sound_comes_back_after_the_phone_took_it(t): # 0.44, reported by the owner: no commentary and no crowd in the middle of a match. A call or another app stops the sound of a page. A tap has to bring it back, also when the old sound is dead for good, and on an iPhone also when it only pretends to run
    real=os.path.exists(os.path.join(ROOT,'voices','nm-main-0.bin'))
    for how in('asleep','dead','iphone'):
        g=t.page(2);g.mouse.click(5,300);g.evaluate("()=>{CM.st.on=true;CM.st.style='romance';CM.st.lang='har';RAIN.sky='rain';G.ov=5;VN.use(0);MATCH.begin('bowl',true);window.SAID=0;const o=REC.say;REC.say=async(...a)=>{const r=await o(...a);if(r=='ok')SAID++;return r}}")
        for i in range(60):
            g.wait_for_timeout(500);g.evaluate('()=>{for(let i=0;i<20;i++)step(1/60)}')
            if g.evaluate("()=>GS.has('hum')&&!!GS.cur") and (not real or g.evaluate("()=>SAID>0")):break
        check(g.evaluate("()=>AC.state=='running'&&(GS.cur=='hum')") and (not real or g.evaluate('()=>SAID>0')),f'{how}: no sound to begin with {g.evaluate("()=>[AC.state,GS.cur,SAID,CM.state,REC.has()]")}')
        n=g.evaluate("how=>{window.OLD=AC;const n=WAKE.n;if(how=='iphone'){WAKE.apple=true;WAKE.away=1;return n}if(how=='dead')AC.resume=()=>Promise.resolve();AC.suspend();return n}",how);g.wait_for_timeout(700)
        if how!='iphone':check(g.evaluate("()=>AC.state")=='suspended','the sound was not taken')
        g.mouse.click(200,300);g.wait_for_timeout(900)
        if how=='dead':g.mouse.click(200,300);g.wait_for_timeout(900)
        said=g.evaluate('()=>{const s=SAID;SAID=0;return s}');r=g.evaluate("()=>[AC.state,AC!==OLD,WAKE.n]");check(r==['running',how!='asleep',n+(how!='asleep')],f'{how}: {r}')
        g.evaluate("()=>{CM.say('six');GS.log.length=0;crack(1)}");ok=False
        for i in range(40):
            g.wait_for_timeout(500);g.evaluate('()=>{for(let i=0;i<20;i++)step(1/60)}');ok=g.evaluate("()=>GS.log.length>0&&!!GS.cur&&GS.live()")and(not real or g.evaluate("()=>SAID>0"))
            if ok:break
        print('   ',how,r,'spoke again' if real else 'no recordings here');check(ok,f'{how}: the tap did not bring it back {g.evaluate("()=>[GS.log,GS.cur,GS.live(),SAID,CM.state]")}');t.close()
@test
def rain_and_confidence_do_not_cover_each_other(t): # 0.44, seen on a picture from the owner: the rain meter lay on top of the confidence of the batter
    for w,h in((390,740),(320,568),(430,932),(844,390),(667,375)):
        for side in('bat','bowl'):
            g=t.page(2,w=w,h=h);g.evaluate("s=>{RAIN.sky='rain';G.ov=5;VN.use(0);MATCH.begin(s,true);for(let i=0;i<40;i++)step(1/60)}",side)
            for talk in(False,True):
                g.evaluate("k=>{$('ctk').hidden=!k}",talk);r=g.evaluate("()=>{const v=['rnm','cfm','ctk','top','pau','com2','bwl'].map(i=>$(i)).filter(e=>e&&!e.hidden&&getComputedStyle(e).display!='none'&&getComputedStyle(e).visibility!='hidden'&&+getComputedStyle(e).opacity>.05).map(e=>{const r=e.getBoundingClientRect();return[e.id,r.left,r.top,r.right,r.bottom]}).filter(r=>r[3]>r[1]),a=v.find(r=>r[0]=='rnm');return a?v.filter(b=>b!==a&&b[1]<a[3]-1&&b[3]>a[1]+1&&b[2]<a[4]-1&&b[4]>a[2]+1).map(b=>b[0]):['no meter']}");check(not r or talk and r==['no meter'],f'{w}x{h} {side} talk={talk}: the rain meter covers {r}')
            t.close()
@test
def the_ground_has_real_sounds(t): # 0.44: they arrive, the right one is played, and without them the old ones are heard
    g=t.page(2);g.mouse.click(200,300);g.evaluate("()=>{audio();GS.load()}");g.wait_for_function("()=>['sweet','edge','dull','pitch','stumps','gloves','roar','clap','gasp','groan','hum','lane','field'].every(GS.has)",timeout=30000)
    r=g.evaluate("""()=>{CM.st.on=false;VN.use(0);MATCH.begin('bat',true);run(.5);const o={},L=f=>{GS.log.length=0;f();return GS.log.slice()};o.sweet=L(()=>crack(1));o.dull=L(()=>crack(.45));o.edge=L(()=>crack(.45,1));o.block=L(()=>crack(.35));o.six=L(()=>roar(1));broke=0;o.stumps=L(()=>smash(0));broke=0;
      const A=(r,w,side='bat')=>{G.side=side;W=w;D.kmh=130;return L(()=>GS.after(r,''))};o.out=A('W',null);o.wicket=A('W',null,'bowl');o.near=A(0,{k:'drive',hit:0});o.left=A(0,null);G.side='bat';
      o.pitch=L(()=>{G.st='run';newBall();G.st='run';G.aim=false;D.t=-.2;let n=0;while(G.st=='run'&&n++<200)step(1/60)}).filter(x=>x=='pitch').length;const bed=v=>{S.v=v;S.t+=9;roarEnd=0;GS.bed(.03);return GS.cur};o.bed=[0,1,3,5,4,6].map(bed);S.v=4;o.mars=L(()=>roar(1));S.v=0;return o}""");print('   ',r)
    check(r['sweet']==['sweet'] and r['dull']==['dull'] and r['edge']==['edge'] and r['block']==['dull'],'the bat');check(r['six']==['roar'] and r['stumps']==['stumps'],r);check(r['out']==['groan'] and r['wicket']==['roar'] and r['near']==['gasp'] and r['left']==[],'the crowd');check(r['pitch']==1,'the ball on the pitch');check(r['bed']==['hum','hum','field','lane','',''] and r['mars']==[],r['bed']);t.close()
    g=t.page(2);g.route('**/ground.bin*',lambda q:q.abort());g.mouse.click(200,300);r=g.evaluate("async()=>{audio();await GS.load();const n=GS.log.length;crack(1);roar(1);GS.after('W','');const k=GS.bed(.03);return[GS.log.length-n,GS.has('hum'),k]}");check(r==[0,False,1],f'without the file {r}')
@test
def the_sun_goes_down_during_a_day_match(t): # 0.44
    g=t.page(2);r=g.evaluate("""()=>{CM.st.on=false;RAIN.sky='sunny';G.ov=5;const o={},d=()=>{S.t+=1;return+LIFE.day().toFixed(3)};for(const v of[0,1,2,3,4,5]){VN.use(v);MATCH.begin('bat',true);run(.3);const a=[];for(const[inn,b]of[[1,0],[1,15],[1,29],[2,15],[2,30]]){G.mt.inn=inn;G.balls=b;a.push(d())}o[v]=a;fr=0;render();o.gl=(o.gl||0)+gl.getError()}G.mode='nets';o.nets=d();return o}""");print('   ',r)
    check(r['0']==r['4']==[0]*5,'the city plays at night and Mars has its own light');check(all(r[v][0]==0 and r[v]==sorted(r[v]) and r[v][-1]>r[v][2]>0 for v in('1','2','3','5')),r);check(r['nets']==0 and r['gl']==0,r)
FINS=('pre','four','six','out','dot','run','drop','last','win','hold','tie','home')
@test
def the_close_finish_recordings_are_all_there(t): # 0.42: twelve moments, two exchanges, both voices, six styles, five languages = 1,440 lines
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'more-hi-serious.bin')):print('    the voices are not in this folder');return
    n=0;bad=[]
    for l in('en','hi','bho','pan','har'):
        for s in('romance','argue','funny','cuss','serious','boring'):
            b=open(os.path.join(d,f'more-{l}-{s}.bin'),'rb').read();h=struct.unpack('<I',b[:4])[0];j=json.loads(b[4:4+h])
            for m in FINS:
                for e in(0,1):
                    for w in(0,1):
                        k=f'{w}fin-{s}-{m}-{e}-{w}';n+=1
                        if k not in j or not 2000<j[k][1]<90000:bad.append((l,k,j.get(k)))
    print('    close finish lines:',n);check(n==1440 and not bad,f'{len(bad)} missing or of a strange size {bad[:4]}')
@test
def every_moment_of_a_close_finish_has_its_own_words(t): # 0.42: the right moment, both voices of the style's own pack, each exchange once in a match, and nothing when the match is not close
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""()=>{const o={bad:[],n:0,far:0,twice:0};REC.own=()=>true;REC.take=()=>true;window.CHATFREE=0;MATCH.begin('bat',true);run(1);
      const put=(target,runs,balls,x)=>{Object.assign(G,{mode:'chase',target,runs,balls,max:30,wk:1,wmax:10,team:true,st:'hold',pout:false,log:[1,0,1]},x||{})};VN.use(0);S.lone=false;let T=100;
      const E=[['four','four'],['six','six'],['out','out'],['bowled','out'],['dot','dot'],['runs','run'],['drop','drop'],['home','home']];
      for(const l of['en','hi','bho','pan','har'])for(const s of['romance','argue','funny','cuss','serious','boring']){
        for(const[k,m]of E){T++;put(T,T-6,26);const seen=[];for(let i=0;i<3;i++){const x=SPOT.fin(l,s,k,true);if(x)seen.push(x)}for(const x of seen){o.n++;if(x.length!=2||x[0].who==x[1].who||x.some(q=>q.tp[0]!=`more-${l}-${s}`||!q.tp[1].startsWith(`${q.who}fin-${s}-${m}-`)||!q.tp[1].endsWith('-'+q.who)))o.bad.push([l,s,k,x.map(q=>q.tp)]);if(+x[0].tp[1].split('-')[3]!=x[0].who)o.bad.push(['starter',l,s,x.map(q=>q.tp)])}if(seen.length!=2)o.bad.push(['count',l,s,k,seen.length]);if(new Set(seen.map(x=>x[0].tp[1])).size!=seen.length)o.twice++;
          put(T+200,20,26);if(SPOT.fin(l,s,k,true))o.far++}}
      return o}""");print('   ',{k:v if k!='bad' else v[:3] for k,v in r.items()});check(r['n']==480 and not r['bad'] and not r['far'] and not r['twice'],r['bad'][:4])
@test
def a_close_finish_is_told_truthfully(t): # 0.42: who won, nobody new when the last one is out, no shot at a run out, no rope in the gully, and the winning hit is still shouted about
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""()=>{const o={};REC.own=()=>true;REC.take=()=>true;MATCH.begin('bat',true);run(1);VN.use(0);let T=300;const put=x=>{T++;Object.assign(G,{mode:'chase',target:T,runs:T-3,balls:28,max:30,wk:1,wmax:10,team:true,st:'hold',pout:false,log:[1,0,1]},x||{});return SPOT.hot()},all=(s,k)=>{const a=[];for(let i=0;i<4;i++){const x=SPOT.fin('en',s,k,true);if(x)a.push(x[0].tp[1].slice(1,-2))}return a.sort().join()},end=(k,runs)=>{put();G.balls=29;G.runs=T+runs;G.st='hold';return all('funny',k)};
      o.six=end('six',3);o.win=end('mwin',3);o.lost=end('mlose',3);o.hold=end('mlose',-2);o.held=end('mwin',-2);o.tie=end('mtie',-1);
      put();o.out=all('serious','out');put({wk:10});o.last=all('serious','out');put();G.pout=true;o.runout=all('argue','out');put();o.four=all('serious','four');put();VN.use(5);o.gully=all('serious','four');VN.use(0);
      put({runs:T-1,log:[4,0,1]});o.again=all('argue','four');put();G.balls=29;G.st='run';G.aim=true;SPOT.M={};const L=SPOT.sit('en','serious');o.lastball=[].concat(L).map(x=>x.tp[1]);G.balls=30;G.runs=T-40;o.next=SPOT.hot();Object.assign(G,{balls:3,target:T+90,runs:0});o.fresh=SPOT.hot();return o}""");print('   ',r)
    f=lambda s,m,*e:','.join(f'fin-{s}-{m}-{i}' for i in e);check(r['six']==f('funny','six',0,1) and r['win']==r['lost']==f('funny','win',0,1) and r['hold']==r['held']==f('funny','hold',0,1) and r['tie']==f('funny','tie',0,1),f'the wrong ending {r}')
    check(r['out']==f('serious','out',0,1) and r['last']==f('serious','out',0) and r['runout']==f('argue','out',1) and r['four']==f('serious','four',0,1) and r['gully']==f('serious','four',0) and r['again']==f('argue','four',0),f'something is claimed that is not so {r}')
    check(len(r['lastball'])==2 and all('fin-serious-last-' in x for x in r['lastball']),f'the last ball is not announced {r["lastball"]}');check(not r['fresh'],'a new match counts as close')
@test
def a_ball_inside_a_house_in_a_close_finish_is_called(t): # 0.42: a dot ball every time, and when it matters somebody says so. In an ordinary moment they stay quiet, as before
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async()=>{const o=[];await box('funny','en');window.CHATFREE=0;REC.own=()=>true;for(const[tg,ru]of[[60,56],[160,20]]){VN.use(5);Object.assign(G,{mode:'chase',max:30,balls:28,target:tg,runs:ru,log:[1,0,4],st:'hold',aim:false});HUMAN.quiet=performance.now()+6000;SPOT.hot();/* a slow machine may still be busy with the line before */let n=0;while((CM.busy||SAID.length!=n)&&n<99){n=SAID.length;await zz(1200)}const a=SAID.length;CM.say('home');await zz(ru==56?400:900);for(let i=0;i<16&&ru==56&&!SAID.slice(a).some(x=>x.tp&&/fin-/.test(x.tp[1]));i++)await zz(400);o.push(SAID.slice(a).map(x=>x.tp&&x.tp[1]))}return o}""");print('   ',r);check(any('fin-funny-home-' in(x or'') for x in r[0]),f'nothing about the house {r}');check(not any('fin-' in(x or'') for x in r[1]),r)
@test
def no_stories_in_a_close_finish(t): # 0.41
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async()=>{const o=[];await box('funny','en');window.CHATFREE=0;REC.say=async t=>{await new Promise(r=>setTimeout(r,DUR));SAID.push({tale:t.tale||null,k:t.k});return'ok'};for(const[tg,ru]of[[60,52],[120,20]]){const a=SAID.length;G.mode='chase';G.max=30;G.balls=24;G.target=tg;G.runs=ru;G.log=[1,0,4];G.last=1;G.st='hold';G.aim=false;HUMAN.quiet=0;CM.say('over');await zz(3000);o.push([SAID.slice(a).filter(x=>x.tale).length,SAID.length-a])}return o}""");print('    lines of stories after an over, close and not close:',r);check(r[0][0]==0 and r[0][1]>0,f'a story in a close finish {r}');check(r[1][0]>0,f'no story even when nothing is at stake {r}')
@test
def the_match_kit_is_drawn_on_everybody(t): # 0.41: the gold line, dark sleeves and a clean picture at every ground and level of graphics
    for tier in(0,2):
        g=t.page(tier);g.wait_for_timeout(2500)
        for v in range(6):check(g.evaluate("v=>{VN.use(v);MATCH.begin('bat',true);run(1.5);fr=0;render();return gl.getError()}",v)==0,f'WebGL error at ground {v}, level {tier}')
        t.close()
@test
def the_small_map_fades_when_the_ball_is_bowled(t): # 0.41: there to read the field in the run-up, gone once the ball is on its way
    g=t.page(2);g.evaluate("()=>{MATCH.begin('bat',true);run(1);$('gd').hidden=true}");o=lambda i:g.evaluate("i=>+getComputedStyle($(i)).opacity",i);to=lambda T:g.evaluate("T=>{let n=0;while(!(G.st=='run'&&D&&D.t>T)&&n++<4000)step(1/60);return[G.st,D.t]}",T)
    a=to(-.8);g.wait_for_timeout(500);x=o('rad');b=to(.02);g.evaluate('()=>{frozen=1}')
    for _ in range(12): # a slow machine needs its time for the next picture and the fade
        g.evaluate('()=>{fr=0;render()}');g.wait_for_timeout(500);y=o('rad')
        if y<.1:break
    print('   ',a,x,b,y);check(a[0]==b[0]=='run' and x>.9 and y<.1,f'the small map: {x} in the run-up, {y} when the ball is bowled');check(.4<o('com2')<.7,'the commentary button cannot be seen any more')
@test
def commentary_knows_how_the_chase_stands(t):
    g=spot_page(t);r=g.evaluate("""()=>{TEAM.on=true;TEAM.sync();VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);run(.3);G.mode='chase';G.max=30;G.wmax=10;const f=(o)=>{SPOT.M={};Object.assign(G,{balls:12,runs:20,target:60,wk:2,br:12,bb:9,log:[1,0,1]},o);G.log=o.log||[1,0,1];SPOT.sit('en','serious');SPOT.M={n:SPOT.M.n,b:0,said:{},at:-9,num:99,fld:null,ph:null};return SPOT.now()};
      return{last:f({balls:24}),six:f({balls:29,runs:54}),six5:f({balls:29,runs:52}),one:f({runs:59}),easy:f({runs:50}),hard:f({runs:2,balls:20}),coll:f({log:[1,'W',0,'W']}),one_w:f({log:[1,0,0,'W']}),fifty:f({br:49}),fresh:f({bb:0}),stuck:f({log:[0,0,0]}),hot:f({log:[4,6]}),tail:f({wk:7}),none:f({runs:35,balls:14})}}""");print('   ',r)
    want={'last':'last_over','six':'need_six','one':'one_run','easy':'easy','hard':'hard','coll':'collapse','fifty':'near50','fresh':'newbie','stuck':'stuck','hot':'hot','tail':'tail'}
    for k,v in want.items():check(v in r[k],f'{k}: {r[k]}')
    check('need_six' not in r['six5'],'a six is not enough and it still asks for one');check('collapse' not in r['one_w'],'one wicket is not a collapse');check(r['none']==[],f'says something about nothing {r["none"]}')
    g.evaluate("async()=>{SPOT.warm('hi','funny');await wait_(500)}")
    # 23 needed off 11: the two numbers are right, whatever they are
    r=g.evaluate("""()=>{const o=[];const p_=SPOT.id('hi','funny');window.DBG=[G.st,G.aim,G.mode,G.chal&&1,REC.own(p_),REC.take(p_,'0num-need-5'),REC.take(p_,'0num-off-5')];G.team=false;for(let i=0;i<400;i++){const left=1+i%24,need=2+(i*7)%39;Object.assign(G,{balls:G.max-left,target:100,runs:100-need,br:3,bb:4,wk:1,log:[1,2,1]});SPOT.M={};const t=SPOT.sit('hi','funny');if(t&&t.nm)o.push([need,left,t.nm[1],t.tp[1],t.nm[0]==t.tp[0]])}return o}""")
    check(len(r)>60,f'the numbers are hardly ever said {len(r)} {g.evaluate(chr(68)+chr(66)+chr(71))}');check(all(a==f'0num-need-{n-1}' and b==f'0num-off-{l-1}' and s for n,l,a,b,s in r),'a wrong number')
@test
def match_talk_claims_only_what_happened(t): # Ankur, 27 December: the talk about the match has to fit the match
    # real balls: missed, left alone, hit, bowled. For every style, the exchanges on offer may only claim what this ball really did, worked out here from the ball itself
    g=spot_page(t,calm=True);r=g.evaluate("""()=>{const o=[],ST=['romance','argue','funny','cuss','serious','boring'];TEAM.on=true;TEAM.sync();VN.use(0);RAIN.sky='sunny';G.ov=20;MATCH.begin('bat',true);run(1);for(let i=0;i<72;i++){G.wk=1;G.balls=20+i%30;G.q=[];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const b0=G.balls;
      if(i%3){const T=tz(D,.3),h=i%3==1?0:1+i%2;D.t=T;W={k:'drive',F:'driveF',th:[-150,-60,20,70,120][i%5],fit:h?1:0,e:0,hit:h,t0:T-.1,tc:T,from:pose,loft:false,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};if(h)launch()}else W=null;
      let n=0;while(G.balls==b0&&n++<1500)step(1/60);if(G.balls==b0)continue;const F=MEN.filter((q,i)=>i>1&&FI(i)).map(q=>SPOT.place((q.hx??q.x)*G.H,q.hz??q.z));o.push({last:G.last,how:G.how,swung:!!W,hit:!!(W&&W.hit),spin:!!D.spin,kmh:D.kmh,balls:G.balls,F,log:G.log.slice(-3),t:Object.fromEntries(ST.map(s=>[s,[...new Set(SPOT.talks(s))]]))})}return o}""")
    ev=lambda b:'out' if b['last']=='W' else 'six' if b['last']>=6 else 'four' if b['last']==4 else 'runs' if b['last']==1 else 'dot' if b['last']==0 else None
    seen={};bad=[]
    for b in r:
        e=ev(b);seen[e]=seen.get(e,0)+1
        for s,L in b['t'].items():
            H={x for x in L};E={x.split('-')[0] for x in L}
            if E&{'four','six','dot','runs','out'}-{e}:bad.append((e,s,L))
            miss=b['swung'] and not b['hit']
            for k,ok in {('romance','dot-0'):miss,('romance','dot-1'):not b['swung'],('funny','dot-0'):miss,('funny','dot-1'):b['hit'],('funny','dot-2'):miss,('cuss','dot-1'):miss,('serious','dot-1'):miss and not b['spin'],('serious','dot-2'):b['log']==[0,0,0],('boring','dot-1'):b['hit'],('romance','out-1'):b['how']=='BOWLED',('funny','out-1'):b['how']=='BOWLED',('cuss','out-0'):b['how']=='BOWLED',('romance','field-0'):'cover' not in b['F'],('serious','field-1'):'cover' not in b['F'],('boring','field-1'):'third' not in b['F'],('funny','field-2'):'third' not in b['F'],('cuss','field-2'):'longon' in b['F']}.items():
                if k[0]==s and k[1] in H and not ok:bad.append((e,b['how'],s,k[1]))
            if 'spin' in E and not b['spin'] or 'quick' in E and b['spin'] or 'over' in E and b['balls']%6:bad.append((e,s,L))
    print('    balls',seen,'wickets',sorted({b['how'] for b in r if b['how']}));check(len(r)>50 and seen.get('dot',0)>8,f'too few balls {seen}');check(not bad,f'{len(bad)} untrue lines {bad[:4]}');t.close()
@test
def the_pair_talks_about_the_ball_in_its_own_style(t): # Ankur, 27 December: flirt about the match, argue about the match
    for l,s in(('en','romance'),('hi','argue'),('pan','funny'),('bho','cuss'),('har','serious'),('en','boring')):
        g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR)
        r=g.evaluate("""async([l,s])=>{window.CHATFREE=0;const K=s=='boring'?2:5,N=s=='boring'?6:10;SPOT.warm(l,s);await wait_(400);const mark=[];HUMAN.over=()=>-.1;let ball=0;const real=CM.say;REC.say=async t=>{const m={ball,duo:!!t.duo,who:t.who,key:t.tp&&t.tp[1],pack:t.tp&&t.tp[0],end:false};mark.push(m);await new Promise(r=>setTimeout(r,2100/K));m.end=true;return'ok'};CM.st.on=true;REC.has=()=>true;CM.st.style=s;CM.st.lang=l;VN.use(0);RAIN.sky='sunny';G.ov=2;G.diff=3;MATCH.begin('bat',true);CM.say=(k,b)=>{if(/^(dot|runs|four|six|out|bowled)$/.test(k))ball++;real(k,b)};
          let last=performance.now();const t0=last;const brk=()=>!$('sb').hidden&&!!G.q[0]&&G.q[0].d==999;while(!brk()&&ball<N&&G.st!='end'&&performance.now()-t0<120000){const n=performance.now(),d=Math.min(1.2,(n-last)/1e3*K);last=n;for(let k=0;k<Math.ceil(d*60);k++)step(1/60);if(G.st=='run'&&D&&!W&&D.t>.12&&!G.aim&&ball%3!=2)swing(ball%2?60:-70);await new Promise(r=>setTimeout(r,6))}$('quit').click();return{mark,ball}}""",[l,s])
        D=[x for x in r['mark'] if x['duo']];A=[x for x in D if x['who']==0];pairs=0;keys=[]
        for a,b in zip(D,D[1:]):
            if a['who']==0 and b['who']==1 and a['key'][1:-1]==b['key'][1:-1]:pairs+=1;keys.append(a['key'])
        print('   ',l,s,r['ball'],'balls,',pairs,'exchanges about them:',[k[6:] for k in keys][:5])
        D=[x for x in D if '0ground-' not in x['key'] and '1ground-' not in x['key']];check(all(re.match(rf"[01]talk-{s}-",x['key']) and x['pack']==f'more-{l}-{s}' for x in D),f'{l} {s}: a line from another pair {D[:3]}');check(pairs>=(.15 if s=='boring' else .4)*(r['ball']-1),f"{l} {s}: only {pairs} exchanges in {r['ball']} balls");check(len(A)-pairs<=2,f'{l} {s}: {len(A)-pairs} answers were never heard');check(len(set(keys))==len(keys),f'{l} {s}: said twice {keys}');t.close()
@test
def a_tap_brings_the_bowler_in_at_once(t): # the commentators may talk for some seconds after a ball. Nobody has to wait for them
    g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR)
    r=g.evaluate("""()=>{const o={};window.CHATFREE=0;VN.use(0);RAIN.sky='sunny';G.ov=5;G.diff=3;REC.say=()=>new Promise(()=>{});CM.st.on=true;REC.has=()=>true;CM.st.style='romance';CM.st.lang='en';MATCH.begin('bat',true);
      const one=tap=>{let n=0;while(G.st!='run'&&n++<2400)step(1/60);const b=G.balls;n=0;while(G.balls==b&&n++<2400)step(1/60);let w=0;while(!(G.q[0]&&G.q[0].d==18)&&G.st!='run'&&w++<2400)step(1/60);w=0;while(G.st!='run'&&w++<1200){step(1/60);if(tap&&w==30)$('gl')?0:0,dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}return+(w/60).toFixed(1)};
      o.wait=one(false);o.tap=one(true);return o}""");print('   ',r);check(r['wait']>2,f'the bowler does not wait {r}');check(r['tap']<1.2,f'a tap does not bring the bowler in {r}')
@test
def the_screen_only_shows_what_you_can_use(t): # 0.35: a clear picture
    g=t.page(2,team=True);see="i=>{const e=document.getElementById(i);const r=e.getBoundingClientRect(),c=getComputedStyle(e);let o=1;for(let q=e;q;q=q.parentElement)o*=+getComputedStyle(q).opacity;return c.display!='none'&&c.visibility!='hidden'&&r.width>0&&o>.5}"
    g.evaluate("()=>{VN.use(0);RAIN.sky='sunny';G.ov=5;G.diff=3;MATCH.begin('bat',true);let n=0;while((G.st!='run'||!D||D.t<-.4)&&n++<3000)step(1/60)}");g.wait_for_timeout(400)
    a={k:g.evaluate(see,k) for k in('legs','shot','rad','pau','top','com2','ext')};print('    ball on its way',a);check(a['shot'] and a['rad'] and a['pau'] and a['top'],f'missing {a}');check(a['com2'],'no Commentary button');check(not a['legs'] and not a['ext'],f'in the way {a}')
    check(g.evaluate("()=>{for(let k=0;k<30;k++){let n=0;while((G.st!='run'||!D||D.t<-.4||CO.picking)&&n++<4000){if(CO.picking)$('pkl').children[0].click();step(1/60)}const T=tz(D,.3);while(D.t<T-.1)step(1/60);swing(60);n=0;while(G.st=='run'&&n++<120)step(1/60);step(1/60);if(G.st=='field')return true}return false}"),'no ball was hit into the field');g.wait_for_function("document.body.dataset.ph=='field'",timeout=60000);g.wait_for_timeout(700)
    for _ in range(40):
        b={k:g.evaluate(see,k) for k in('legs','shot')}
        if b['legs'] and not b['shot']:break
        g.wait_for_timeout(500)
    print('    after the hit',b,g.evaluate('G.st'));check(b['legs'] and not b['shot'],f'after the hit {b}')
    # nothing lies on top of anything else, and the score never runs under the two buttons
    for w,h in((360,640),(390,844),(320,568),(844,390)):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(150);q=g.evaluate("()=>{const R=i=>document.getElementById(i).getBoundingClientRect(),a=R('top'),p=R('pau'),m=R('mute');return[a.right,Math.min(p.left,m.width?m.left:9999),p.width,p.height,innerWidth-p.right]}");check(q[0]<=q[1]+1,f'{w}x{h}: the score lies under the buttons {q}');check(q[2]>=44 and q[3]>=44 and q[4]>=0,f'{w}x{h}: pause is hard to hit {q}')
    # commentary is in the pause screen
    g.set_viewport_size({'width':390,'height':844});g.evaluate('hold(true)');check(g.evaluate(see,'pzcm'),'no Commentary button in Pause');g.click('#pzcm');g.wait_for_timeout(300);check(g.evaluate("()=>!$('com').hidden"),'Commentary did not open from Pause')
@test
def tv_cameras_cut_back_before_the_ball(t): # 0.35: the pictures between the balls never cost the batter a ball
    g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR)
    r=g.evaluate("""()=>{const o={bad:[],shots:{},balls:0};window.CHATFREE=0;VN.use(0);RAIN.sky='sunny';G.ov=20;G.diff=3;REC.say=()=>new Promise(()=>{});CM.st.on=true;REC.has=()=>true;CM.st.style='romance';CM.st.lang='en';
      for(const v of[0,1,2,3,4,5]){VN.use(v);MATCH.begin('bat',true);let b=0,n=0,was='',live=0;while(b<5&&n++<60*150){const q=G.balls;step(1/60);if(TVC.on&&TVC.on!=was)o.shots[v+TVC.on]=1;was=TVC.on;if(G.balls!=q){b++;o.balls++}const c=S.cam;if([...c.e,...c.c,c.f].some(x=>!isFinite(x)))o.bad.push([v,'not a number']);if(G.st=='run'){live+=1/60;if(TVC.on)o.bad.push([v,'a TV picture while the ball is on']);if(D&&D.t>-1.2&&D.t<0&&G.side=='bat'&&hypot(c.e[0],c.e[2])>9)o.bad.push([v,'camera far away as the bowler comes in',c.e])}}if(v==5&&Object.keys(o.shots).some(k=>/5(end|wide)/.test(k)))o.bad.push('a wide shot through the houses')}o.shots=Object.keys(o.shots);o.bad=o.bad.slice(0,5);return o}""")
    print('   ',r);check(not r['bad'],f"{r['bad']}");check(len(r['shots'])>=8,f"hardly any TV pictures {r['shots']}")
@test
def big_moments_sweep_across_and_go(t): # 0.35
    g=t.page(2);r=g.evaluate("""async()=>{const o={},w=ms=>new Promise(r=>setTimeout(r,ms));VN.use(0);RAIN.sky='sunny';for(const[k,r,t]of[['four',4,'FOUR'],['six',6,'SIX'],['out','W','CAUGHT'],['none',1,'ONE']]){MATCH.begin('bat',true);for(let i=0;i<60;i++)step(1/60);B={p:[0,5,60],v:[0,0,0],t:0};G.st='field';result(r,t,'sub','big');const e=$('mm');o[k]=[e.className,e.children[2].textContent,$('msg').firstChild.textContent,S.kick>0];await w(2000);o[k].push(e.className);S.kick=S.kick||0}
      for(let i=0;i<90;i++)step(1/60);o.kick=S.kick;return o}""");print('   ',r)
    for k,x in(('four','FOUR'),('six','SIX'),('out','CAUGHT')):check(r[k][0]=='on '+k and r[k][1]==x and r[k][2]==x and r[k][3] and r[k][4]=='',f'{k} {r[k]}')
    check('on ' not in r['none'][0] or r['none'][1]!='ONE',f"a single is no big moment {r['none']}");check(r['kick']<.02,f"the camera keeps shaking {r['kick']}")
@test
def the_walk_back_to_the_pavilion(t): # 0.45.1, asked for by the owner: how the batter got out, who took the wicket and the catch, balls, runs, fours, sixes and the score, while the batter walks off
    for v,side,w,h in((0,'bat',390,760),(5,'bat',360,640),(2,'bowl',390,844),(3,'bat',844,390),(4,'bat',390,760)):
        g=t.page(2,w=w,h=h,team=True);r=g.evaluate("""([v,side])=>{const o=[];VN.use(v);RAIN.sky='sunny';RAIN.pct=0;G.ov=5;for(const txt of['CAUGHT','BOWLED','RUN OUT','LBW']){MATCH.begin(side,true);let n=0;const pk=()=>{G.hold=false;if(CO.picking){const c=$('pkl').children[0];if(c)c.click()}};while(!(G.st=='run'&&D&&D.t>-1&&!G.aim)&&n++<6000){pk();if(side=='bowl'&&G.aim)MATCH.go();step(1/60)}
          B={p:[8,1,20],held:5,v:null,at:[8,20,4]};const i=G.on[0],who=G.name;G.card.bat[i]={n:who,r:48,b:25,f:4,s:3,how:''};G.card.runs=G.runs=71;G.card.balls=G.balls=27;G.br=G.pr[i]=48;G.bb=G.pb[i]=25;/* in the lane the first ball is a trial ball */if(txt=='RUN OUT'){RN.used=true;RN.s=.6;RN.sp=5}/* the walk starts from wherever they were running */result('W',txt,'','bad');const pl=star.pl;n=0;while(!(G.q[0]&&G.q[0].walk&&G.t>.1)&&G.st!='run'&&n++<2400)step(1/30);
          $('wo').getAnimations().forEach(a=>a.finish());const at=[star.x,star.z],seen=!$('wo').hidden,b=$('wo').getBoundingClientRect(),card=$('wo').innerText.split(/[^!-~]+/).join(' '),was=star.pl===G.ro[MATCH.gone.i];const t0=S.t;n=0;let far=0;while(G.q[0]&&G.q[0].walk&&n++<600){step(1/30);if(G.q[0]&&G.q[0].walk)far=Math.hypot(star.x-at[0],star.z-at[1])}
          o.push({txt,seen,card,far,secs:+(S.t-t0).toFixed(1),shut:$('wo').hidden,home:star.x==0&&star.z==0,was,box:[b.left>=0,b.right<=innerWidth,b.top>=60,b.bottom<=innerHeight],who});$('quit').click()}return o}""",[v,side])
        for x in r:
            print('   ',v,side,x['txt'],'|',x['card'],'|',round(x['far'],1),'m in',x['secs'],'s');check(x['seen'] and x['shut'] and x['home'] and x['was'],f'the card or the batter {x}');check(x['far']>5,f'nobody walks {x}');check(all(x['box']),f'the card does not fit {w}x{h} {x["box"]}')
            c=x['card'].lower();check(x['who'].lower() in c and '48' in c and '26 balls' in c and 'fours 4' in c and 'sixes 3' in c and '71/1' in c and '4.4 overs' in c,f'something is missing {x["card"]}');check({'CAUGHT':'caught','BOWLED':'bowled by ','RUN OUT':'run out','LBW':'lbw, bowled by '}[x['txt']] in c,f'how it happened {x["card"]}')
        t.close()
@test
def a_good_innings_gets_a_standing_ovation(t): # 0.45.2, asked for by the owner: all the way to the pavilion, the crowd stands, the bat goes up, the next one comes out, and the pair has something to say about it
    g=t.page(2,team=True);r=g.evaluate("""()=>{const o={};const said=[];CM.walk=k=>said.push(k);const go=(v,side,ov,runs,ro)=>{VN.use(v);RAIN.sky='sunny';RAIN.pct=0;G.ov=ov;MATCH.begin(side,true);let n=0;while(!(G.st=='run'&&D&&D.t>-1&&!G.aim)&&n++<6000){G.hold=false;if(side=='bowl'&&G.aim)MATCH.go();step(1/60)}
          B={p:[8,1,20],held:5,v:null,at:[8,20,4]};const i=G.on[0];G.card.bat[i]={n:'X',r:runs,b:25,f:4,s:3,how:''};G.card.balls=G.balls=20;G.card.runs=G.runs=70;G.br=G.pr[i]=runs;G.bb=G.pb[i]=25;cheer=0;if(ro){RN.used=true;RN.s=.6;RN.sp=5}result('W',ro?'RUN OUT':'CAUGHT','','bad');n=0;while(!(G.q[0]&&G.q[0].walk)&&n++<3000)step(1/30);const S_=G.q[0],pt=MEN[PT].o.pl;let up=0,ch=0,gone=0,cross=0,near=9,frames=0,bad=0;
          while(G.q[0]===S_&&n++<9000){step(1/30);if(G.q[0]!==S_)break;frames++;up=Math.max(up,pose.grip[1]);ch=Math.max(ch,S.cheer);const bx=S.base[0]*(star.pl.hand=='l'?-1:1),X=star.x+bx*Math.cos(star.yw),Z=star.z-bx*Math.sin(star.yw);gone=Math.max(gone,v==5?Z:Math.hypot(X,Z-CZ));if(MEN[PT].o.pl!==pt){cross++;near=Math.min(near,Math.hypot(X-MEN[PT].x,Z-MEN[PT].z))}const c=S.cam;if([...c.e,...c.c,c.f].some(x=>!isFinite(x))||c.e[1]<.2)bad++}
          const res={kind:S_.kind,secs:+(frames/30).toFixed(1),up:+up.toFixed(2),ch:+ch.toFixed(2),gone:+gone.toFixed(1),cross,near:+near.toFixed(2),bad,back:[star.x,star.z,MEN[PT].o.pl===pt,!!$('wo').hidden,WB.on],said:said.splice(0)};n=0;let enter=0;while(G.st!='run'&&n++<4000){if(CO.picking)$('pkl').children[0].click();if(G.q[0]&&G.q[0].enter)enter++;if(!$('sb').hidden)$('sbg').click();step(1/30)}res.enter=enter;res.on=G.st;$('quit').click();return res};
        o.good=go(0,'bat',5,48);o.ran=go(3,'bat',5,30,1);o.theirs=go(1,'bowl',5,52);o.fair=go(4,'bowl',5,12);o.duck=go(2,'bat',5,0);o.lane=go(5,'bat',5,48);o.short=go(0,'bat',1,13);o.long=go(0,'bat',20,30);
        const S0=calm;return o}""");[print('   ',k,v) for k,v in r.items()]
    for k,x in r.items():
        check(x['bad']==0 and x['back'][:2]==[0,0] and x['back'][2] and x['back'][3] and x['back'][4]==0 and x['on']=='run',f'{k}: the match does not go on as before {x}');check(x['said']==[x['kind']],f'{k}: the pair says nothing about it {x["said"]}');check(8<x['secs']<17,f'{k}: {x["secs"]} seconds')
        check(x['gone']>(33 if k=='lane' else 66),f'{k}: does not get to the pavilion {x["gone"]}');good=x['kind']=='good';check((x['up']>1.6)==good,f'{k}: the bat {x["up"]}');check(x['ch']>.9 if good else x['ch']<.95,f'{k}: the crowd {x["ch"]}')
    check([r[k]['kind'] for k in('good','ran','theirs','fair','duck','lane','short','long')]==['good','good','good','mid','low','good','good','mid'],'what counts as a good innings');check(r['theirs']['cross']>60 and r['theirs']['near']<1.6 and r['fair']['cross']>60,'nobody comes out while they walk');check(r['good']['enter']>60 and r['theirs']['enter']==0,'the one who was picked does not walk out')
@test
def both_phones_use_the_same_numbers(t): # 0.45.1: the full check found two phones that saw different balls, because only the one who bats had the easier level
    g=t.page(2);r=g.evaluate("""()=>{const o=[];const keep=[G.mp,G.co,G.side,G.diff];for(const d of[2,5,9])for(const v of[0,5]){VN.use(v);const row=side=>{G.mp=true;G.co=false;G.side=side;G.diff=side=='bat'?d:5;const x=DF1();return[x.win,x.ts,x.fld,x.hands,x.run,x.tgt,LAZY()]};o.push([row('bat'),row('bowl')])}[G.mp,G.co,G.side,G.diff]=keep;return o}""");print('   ',r[0]);check(all(a==b for a,b in r),f'the phones do not agree {[x for x in r if x[0]!=x[1]][:2]}')
@test
def the_walk_is_talked_about_in_every_language(t): # 0.45.2: real recordings for a good, a fair and a short innings, in five languages and six styles, her first and then him, and the lines about the batter once more with she
    import json,struct,os
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'more-hi-funny.bin')):print('    no recordings here');return
    for l in('en','hi','bho','pan','har'):
        for s in(*STYLES,'serious'):
            b=open(os.path.join(d,f'more-{l}-{s}.bin'),'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);miss=[k for k,n in(('good',3),('mid',2),('low',3)) for e in range(n) for w in(0,1) if ix.get(f'{w}walk-{s}-{k}-{e}-{w}',[0,0])[1]<2000];check(not miss,f'{l} {s}: nothing to say after {miss}')
    g=spot_page(t);g.evaluate(SPOTTED);r=g.evaluate("""()=>{REC.own=()=>true;REC.take=()=>true;VN.use(5);G.ov=5;MATCH.begin('bat',true);const o=[];for(const k of['good','mid','low'])for(const s of['argue','romance','funny']){HUMAN.forget();const seen=new Set();for(let i=0;i<40;i++){const x=SPOT.walk('hi',s,k);seen.add(x[0].sp.split('-')[3]);if(x[0].who!=0||x[1].who!=1||!x[0].duo)o.push('order '+x[0].sp)}o.push(s+k+[...seen].sort().join(''))}return o}""");print('   ',r);check('argue good'.replace(' ','')+'0' in ' '.join(r) and not [x for x in r if x.startswith('order')],r);check(not [x for x in r if x.startswith('arguegood') and '2' in x or x.startswith('romancegood') and '1' in x],'forty thousand people in the lane')
@test
def the_front_page_shows_the_new_riya(t): # 0.45.2: only there and only as long as nobody has changed her. The match, the team and a player with a photo stay as they are
    g=t.page(0);g.wait_for_function('FRONT.P',timeout=30000);r=g.evaluate("""()=>{G.st='menu';document.body.classList.remove('facing');const o={},R={name:'RIYA MEHTA',fx:{}};o.menu=FRONT.who(R)===FRONT.P;o.photo=FRONT.who({...R,face:'x'})===FRONT.P;o.other=FRONT.who({...R,name:'ASHA'})===FRONT.P;o.look=FRONT.who({...R,fx:{be:'full'}})===FRONT.P;document.body.classList.add('facing');o.edit=FRONT.who(R)===FRONT.P;document.body.classList.remove('facing');G.st='run';o.match=FRONT.who(R)===FRONT.P;G.st='menu';const k=star.pl;render();o.same=star.pl===k;return o}""");print('   ',r);check(r=={'menu':True,'photo':False,'other':False,'look':False,'edit':False,'match':False,'same':True},r)
@test
def every_level_is_easier_than_before(t): # 0.45.1, asked for by the owner: even medium was hard
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);G.ro=G.ro.map(p=>({...p,rb:0}));CONF.set(0,0);const o={};for(const d of[1,2,3,4,5,6,7,8,9,10]){G.diff=d;const x=DF1();o[d]=[x.win,x.ts,x.hands,x.tgt]}return o}""");print('   ',{k:[round(q,2) for q in v] for k,v in r.items()})
    old={'1':(1.5,.84,.70,.80),'5':(1,1,1,.94),'8':(.78,1.12,1.08,1.07),'10':(.50,1.30,1.12,1.32)}
    for k,(a,b,c,d) in old.items():x=r[k];check(x[0]>a*1.05 and x[1]<b and abs(x[2]-c)<.001 and x[3]<d,f'level {k} is not easier {x}')
    L=[r[str(i)] for i in range(1,11)];check(all(a[0]>b[0] and a[1]<b[1] and a[3]<b[3] for a,b in zip(L,L[1:])),'a higher level is not harder')
@test
def a_woman_is_not_called_he(t): # 0.45.1, reported by the owner: in English the commentators said he about a woman who bats
    g=spot_page(t);g.evaluate(SPOTTED);r=g.evaluate("""()=>{VN.use(0);G.ov=5;MATCH.begin('bat',true);REC.own=()=>true;REC.take=()=>true;const o={};for(const sex of['she','he']){const bad=[],all=new Set();for(const s of['argue','serious','boring','funny','cuss','romance']){const L=(SPOT.HE.BAT[s]||'').split(' ');for(const[last,hit]of[['W',0],[6,3],[4,3],[1,2],[0,0],[0,3]])for(let i=0;i<60;i++){HUMAN.forget();G.sex=sex;G.balls=7;G.br=30;G.last=last;G.log=[1,0,last];W=hit||i%2?{hit}:null;D.spin=i%3==0?1:0;D.kmh=i%3?140:80;const x=SPOT.talk('en',s);if(x){const k=x[0].sp.replace(/^talkf?-[a-z]+-/,'').replace(/-0$/,'');all.add(k);if(L.includes(k)&&x.some(t=>t.sp.startsWith('talk-')&&SPOT.ALT.has(t.sp.slice(5))))bad.push(s+' '+k)}}}o[sex]=[[...new Set(bad)],all.size]}
        G.sex='she';const ev=[];for(const s of['funny','boring']){CM.st.style=s;CM.st.lang='en';for(let i=0;i<80;i++){HUMAN.forget();for(const x of CM.natural('out'))ev.push(x.text)}}o.out=[...new Set(ev)];return o}""");print('   ',r['she'],r['he'],r['out']);check(not r['she'][0],f'she is called he {r["she"][0]}');check(len(r['he'][0])>8,f'the lines are gone for men too {r["he"]}');check(r['she'][1]>=r['he'][1]-3,'hardly anything is left to say about a woman');check(not [x for x in r['out'] if x.startswith(('He has gone','He is going'))],r['out'])
@test
def the_timing_meter_can_be_seen(t): # 0.45.1, reported by the owner: the meter was gone. It was thin, behind the pitch strip and the field map, and it went away with the first step of a run
    for w,h in((440,860),(360,640),(320,568),(844,390)):
        g=t.page(2,w=w,h=h,team=True);r=g.evaluate("""async()=>{VN.use(0);RAIN.sky='sunny';RAIN.pct=0;G.ov=5;G.diff=5;MATCH.begin('bat',true);let n=0;while(n++<9000&&!W){G.hold=false;if(G.st=='run'&&D&&!G.aim&&D.t>=tz(D,.56)-LEAD)swing(20);step(1/60)}n=0;while(G.st=='run'&&n++<200)step(1/60);RN.on=true;runUI();document.body.dataset.ph='field';for(let i=0;i<16;i++){/* a slow computer needs more than half a second to fade it in */await new Promise(r=>setTimeout(r,i?100:500));if(+getComputedStyle($('tm')).opacity>.9)break}
          const q=$('tm').getBoundingClientRect(),o=getComputedStyle($('tm')).opacity,bad=[];for(const e of document.querySelectorAll('.hud,button,canvas,#stp,#rad')){if(e.id=='tm'||e.id=='cv'||$('tm').contains(e)||e.contains($('tm')))continue;const c=getComputedStyle(e),b=e.getBoundingClientRect();if(c.display=='none'||c.visibility=='hidden'||+c.opacity<.2||!b.width||b.width>innerWidth*.9&&b.height>innerHeight*.5||e.id=='msg')continue;if(e.closest('[hidden]'))continue;if(b.left<q.right-1&&b.right>q.left+1&&b.top<q.bottom-1&&b.bottom>q.top+1)bad.push(e.id||e.className||e.tagName)}
          const bar=$('bar').getBoundingClientRect(),text=$('tl').textContent;RN.on=false;await new Promise(r=>setTimeout(r,2300));return{o,bad,bar:[bar.width,bar.height],text,box:[q.left>=0,q.right<=innerWidth,q.top>60,q.bottom<=innerHeight],after:$('tm').className}}""");print('   ',w,h,r);check(float(r['o'])>.9,'it is not there while they run');check(not r['bad'],f'{w}x{h}: it lies on top of {r["bad"]}');check(r['bar'][0]>150 and r['bar'][1]>=12 and r['text'] and all(r['box']),f'{w}x{h} {r}');check(r['after']=='','it never goes away');t.close()
@test
def nobody_speaks_of_a_chase_that_is_not_there(t): # 0.45.1, reported by the owner: ten overs, batting first, and "in a two over chase, that is a small victory for the bowler"
    g=spot_page(t);g.evaluate(SPOTTED);r=g.evaluate("""()=>{VN.use(0);REC.own=()=>true;REC.take=()=>true;const o={};for(const[n,ov,mode]of[['first10',10,'set'],['chase10',10,'chase'],['chase2',2,'chase']]){const all=new Set();for(const l of['en','hi'])for(const s of['serious','boring','funny','argue']){G.ov=ov;MATCH.begin('bat',true);G.mode=mode;G.max=ov*6;G.target=mode=='chase'?90:0;G.balls=3;CM.st.style=s;CM.st.lang=l;for(const k of['dot','runs','four','six','out'])for(let i=0;i<25;i++){HUMAN.forget();for(const x of CM.natural(k))all.add(x.text)}$('quit').click()}o[n]=[...all].filter(x=>/two over|\\bchase\\b|the target|चेज़|लक्ष्य/i.test(x))}return o}""");print('   ',r);check(not r['first10'],f'batting first {r["first10"]}');check(not [x for x in r['chase10'] if 'two over' in x or 'this short' in x or 'छोटे' in x],f'a long chase {r["chase10"]}');check([x for x in r['chase2'] if 'two over' in x],'the line is never said any more, not even when it is true')
@test
def lines_from_the_last_matches_wait_their_turn(t): # 0.45.1, asked for by the owner: the same lines again and again. The phone remembers, also after the game was closed
    g=t.page(2);pick="n=>{HUMAN.reset();const o=[];for(let i=0;i<n;i++)o.push(HUMAN.choose(Array.from({length:12},(_,i)=>'line'+i),x=>x,true));HUMAN.keep();return o}";a=g.evaluate(pick,4)
    g.reload();g.wait_for_function("typeof HUMAN!='undefined'&&!document.getElementById('load')",timeout=60000);b=g.evaluate(pick,4);c=g.evaluate(pick,4);d=g.evaluate(pick,4);print('   ',a,b,c,d);check(len(set(a+b+c))==12,'a line came back before all of them were heard');check(not set(d)&set(c),f'what was said in the last match is said again {c} {d}');check(g.evaluate("JSON.stringify(localStorage.getItem('nn_said')).length")<200000,'too much is kept')
@test
def the_match_comes_first(t): # Ankur, 27 December: too much chatting, talk about the game in progress
    # two overs in real time, in different styles. Nearly every ball is talked about, stories, jokes and facts come after an over and between some quiet balls (asked for on 29 December: they had gone missing), and the bowler waits for the commentators
    for l,s in(('hi','funny'),('en','serious'),('en','romance'),('hi','cuss')):
        g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR)
        r=g.evaluate("""async([l,s])=>{window.CHATFREE=0;const K=6;SPOT.warm(l,s);await wait_(400);const real=CM.say;let ball=0;const mark=[];HUMAN.over=()=>-.1;DUR=1900/K;REC.say=async t=>{const a=ball;await new Promise(r=>setTimeout(r,DUR));mark.push({ball:a,tale:!!t.tale,k:t.k,who:t.who,bk:G.balls%6,sb:!$('sb').hidden});return'ok'};CM.st.on=true;REC.has=()=>true;CM.st.style=s;CM.st.lang=l;VN.use(0);RAIN.sky='sunny';G.ov=2;G.diff=3;MATCH.begin('bat',true);CM.say=(k,b)=>{if(/^(dot|runs|four|six|out|bowled)$/.test(k))ball++;real(k,b)};
          const brk=()=>!$('sb').hidden&&!!G.q[0]&&G.q[0].d==999;const at=[],t0=performance.now();let last=t0,b0=0,ended=false;while(!(ended=brk())&&G.st!='end'&&$('sb').hidden|(ball<11)&&performance.now()-t0<120000){const n=performance.now(),d=Math.min(1.2,(n-last)/1e3*K);last=n;for(let k=0;k<Math.ceil(d*60);k++)step(1/60);if(G.st=='run'&&D&&!W&&D.t>.12&&!G.aim&&ball%3!=2)swing(ball%2?60:-70);if(ball!=b0){b0=ball;at.push(n)}if(ball>=11)break;await new Promise(r=>setTimeout(r,6))}
          const gap=at.slice(1).map((x,i)=>(x-at[i])/1e3*K);$('quit').click();return{mark,ball,gap,ended}}""",[l,s])
        m=[x for x in r['mark'] if x['k']!='start'];n=r['ball'];tale=sum(x['tale'] for x in m);game=len(m)-tale;said={x['ball'] for x in m if not x['tale']}
        print('   ',l,s,n,'balls,',game,'lines about the match,',tale,'lines of stories, seconds between balls',[round(x) for x in r['gap']])
        check(n>=9 or r['ended'] and n>1,f'{l} {s}: only {n} balls');check(n<5 or tale<=max(9,.62*len(m)),f'{l} {s}: {tale} of {len(m)} lines are not about the match');check(n<9 or tale>=4,f'{l} {s}: only {tale} lines of stories, jokes and facts in {n} balls');check(len([b for b in range(1,n) if b in said])>=.75*(n-1),f'{l} {s}: balls nobody talked about {sorted(set(range(1,n))-said)}');t.close()
@test
def twelve_stories_before_one_comes_back(t):
    # the old stories and the new ones together. Every line in order, both voices in turn, and a new game goes on with those not told yet
    for l,s in(('en','cuss'),('pan','funny')):
        g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR);n=g.evaluate("([l,s])=>takeStories(l,s).length+SPOT.more(l,s).length",[l,s]);check(n>=12,f'{l} {s}: only {n} stories')
        n=g.evaluate("([l,s])=>{const m=SPOT.more(l,s).slice(0,4).map(()=>2);SPOT.more=()=>m;HUMAN.over=()=>.6;HUMAN.rest=()=>{};return takeStories(l,s).length+m.length}",[l,s]);r=g.evaluate("""async([l,s,n])=>{SPOT.warm(l,s);await wait_(400);SAID.length=0;DUR=2;await box(s,l);for(let i=0;i<12000&&new Set(SAID.filter(x=>x.tale&&!x.tale.f).map(x=>x.tale.i)).size<n;i++){HUMAN.quiet=0;await zz(4)}const o={},w=[];let seq=[],last=null;for(const x of SAID.filter(x=>x.tale&&!x.tale.f)){if(x.tale!=last){last=x.tale;seq.push([x.tale.i,[]])}seq[seq.length-1][1].push([x.tk,x.who,x.tp[0],x.len])}$('quit').click();return seq}""",[l,s,n])
        ids=[a for a,_ in r];print('   ',l,s,n,'stories, told',ids[:n]);check(len(set(ids[:n]))==n,f'{l} {s}: a story came back too early {ids[:n]}')
        for a,L in r[:n-1]:check([x[0] for x in L]==list(range(L[0][3])),f'{l} {s}: story {a} is not told in order {[x[0] for x in L]} of {L[0][3]}');check(all(x[1]==x[0]%2 for x in L),f'{l} {s}: the voices do not take turns')
        check(any(L[0][2]=='more-'+l+'-'+s for _,L in r),'no new story was told');t.close()
@test
def facts_only_between_balls_and_not_repeated(t): # Ankur, 27 December: true facts, each style in its own way
    # ten in every language and style, both voices in turn, never two in a row, and all ten before one comes back
    for l,s in (('en','argue'),('hi','cuss'),('har','romance')):
        g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR);n=g.evaluate("([l,s])=>SPOT.facts(l,s).length",[l,s]);check(n==10,f'{l} {s}: {n} facts')
        r=g.evaluate("""async([l,s])=>{const m=SPOT.more(l,s).slice(0,1).map(()=>2);SPOT.more=()=>m;const T0=takeStories(l,s);HUMAN.over=()=>.6;HUMAN.rest=()=>{};SPOT.warm(l,s);await wait_(400);SAID.length=0;DUR=2;await box(s,l);for(let i=0;i<16000&&SAID.filter(x=>x.tale&&x.tale.f&&!x.tk).length<11;i++){HUMAN.quiet=0;await zz(4)}
            const q=[];let last=null;for(const x of SAID.filter(x=>x.tale)){if(x.tale!=last){last=x.tale;q.push([x.tale.f?1:0,x.tale.i,[]])}q[q.length-1][2].push([x.tk,x.who,x.len,x.k,x.tp&&x.tp[0],x.tp&&x.tp[1]])}$('quit').click();return[q,SPOT.facts(l,s)]}""",[l,s]);q,F=r
        f=[x for x in q if x[0]];print('   ',l,s,'facts told',[x[1] for x in f]);check(len(f)>=11,f'{l} {s}: only {len(f)} facts');check(sorted(x[1] for x in f[:10])==list(range(10)),f'{l} {s}: a fact came back too early {[x[1] for x in f]}');check(f[10][1]!=f[9][1],'the same fact twice in a row')
        check(not any(a[0] and b[0] for a,b in zip(q,q[1:])),f'{l} {s}: two facts one after the other')
        for _,i,L in f[:10]:check([x[0] for x in L]==list(range(F[i])),f'{l} {s}: fact {i} is told as {L}');check(all(x[1]==x[0]%2 and x[3]=='chat' and x[4]==f'more-{l}-{s}' and x[5]==f'{x[1]}fact-{s}-{i}-{x[0]}' for x in L),f'{l} {s}: wrong lines {L}')
        t.close()
@test
def old_stories_while_the_new_ones_are_still_loading(t):
    g=spot_page(t,ready=False);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR);r=g.evaluate("""async()=>{SAID.length=0;DUR=2;await box('funny','en');HUMAN.over=()=>.6;for(let i=0;i<1500;i++){HUMAN.quiet=0;await zz(4)}const a=[...new Set(SAID.map(x=>x.tp&&x.tp[0]))];$('quit').click();return[SAID.length,a]}""");check(r[0]>20,f'nobody talks while the new voices load {r}');check(not [x for x in r[1] if x and re.match('more|ball',x)],f'a line was asked for that is not on the phone yet {r[1]}')
@test
def welcome_to_night_nets_cricket(t):
    g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR)
    for l,s,c in(('en','serious','main'),('hi','funny','fun'),('har','romance','love')):
        r=g.evaluate("""async([l,s])=>{SPOT.warm(l,s);await wait_(300);SAID.length=0;DUR=10;await box(s,l);await zz(200);const a=SAID.slice(0,2).map(x=>[x.who,...(x.tp||[])]);$('quit').click();return a}""",[l,s]);check(r==[[0,f'hello-{l}-{c}','0hello-0'],[1,f'hello-{l}-{c}','1hello-1']],f'{l} {s}: the welcome is {r}')
@test
def every_new_line_has_a_recording(t):
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'ball-en-main.bin')):print('    no recordings in this folder');return
    def ix(p):
        b=open(os.path.join(d,p+'.bin'),'rb').read();h=int.from_bytes(b[:4],'little');j=json.loads(b[4:4+h]);check(all(4+h+a+z<=len(b) and z>1500 for a,z in j.values()),f'{p}: a broken recording');return j
    g=t.page(2);M=g.evaluate("()=>{const o={};for(const l of['en','hi','bho','pan','har'])for(const s of['romance','funny','cuss','argue','serious','boring'])o[l+'-'+s]=SPOT.more(l,s);return o}");miss=[]
    for k,L in M.items():
        s=k.split('-')[1];j=ix('more-'+k);miss+=[k+x for x in(f'{i%2}st-{s}-{n}-{i}' for n,z in enumerate(L) for i in range(z)) if x not in j]
    FT=g.evaluate("()=>{const o={};for(const l of['en','hi','bho','pan','har'])for(const s of['romance','funny','cuss','argue','serious','boring'])o[l+'-'+s]=SPOT.facts(l,s);return o}");lost=[]
    for k,L in FT.items():
        s=k.split('-')[1];j=ix('more-'+k);lost+=[k+x for x in(f'{i%2}fact-{s}-{n}-{i}' for n,z in enumerate(L) for i in range(z)) if x not in j]
    print('   ',sum(sum(L) for L in FT.values()),'lines with facts');check(not lost,f'{len(lost)} facts have no recording {lost[:6]}')
    quiet=[];n1=0
    for k in M:
        j=ix('more-'+k);need=[f"{w}talk-{k.split('-')[1]}-{q}-{e}-{w}" for q in('four','six','dot','runs','out','over','chase','set','quick','spin','field','slow') for e in range(3) for w in(0,1)];n1+=len(need);quiet+=[k+x for x in need if x not in j]
    print('   ',n1,'lines of match talk');check(not quiet,f'{len(quiet)} lines of match talk have no recording {quiet[:6]}')
    n0=len(miss)
    for l in('en','hi','bho','pan','har'):
        for c in('main','fun','love'):
            j=ix(f'ball-{l}-{c}');miss+=[f'{l}-{c}-{x}' for x in[f'0num-need-{i}' for i in range(40)]+[f'0num-off-{i}' for i in range(24)] if x not in j];check(sum('ball-' in x for x in j)>=150,f'{l} {c}: only {sum("ball-" in x for x in j)} lines about the ball');h=ix(f'hello-{l}-{c}');check(set(h)=={'0hello-0','1hello-1'},f'{l} {c}: the welcome is missing')
    print('   ',sum(sum(L) for L in M.values()),'story lines,',n0,'without a recording');check(n0<=6 and len(miss)-n0==0,f'{len(miss)} lines have no recording {miss[:6]}')
# ---------- sixteen in the squad
@test
def squad_of_sixteen_and_eleven_play(t):
    g=t.page(2,team=True);r=g.evaluate("""()=>{const A=TEAM.all;return{n:A.length,xi:TEAM.list.length,w:STARS.total(TEAM.list),names:new Set(A.map(p=>p.name)).size,nums:new Set(A.map(p=>p.num)).size,ids:new Set(A.map(p=>p.id)).size,on:TEAM.on,first:TEAM.list[0].name}}""");check(r=={'n':16,'xi':11,'w':40,'names':16,'nums':16,'ids':16,'on':True,'first':'RIYA MEHTA'},r)
    bad=g.evaluate("""()=>{let bad=0;for(let k=0;k<300;k++){const L=TEAM.fresh11(k*7919+3),B=TEAM.more5(k*31+7,L),A=[...L,...B];if(B.length!=5||new Set(A.map(p=>p.name)).size<16||new Set(A.map(p=>p.num)).size<16||B.some(p=>p.rb<1||p.rb>5||p.rw<1||p.rw>5))bad++}return bad}""");check(bad==0,f'{bad} of 300 benches are wrong')
    g.click('#hp');g.click('#vnb [data-p=xi]');check(g.evaluate("document.querySelectorAll('#sql button').length")==16,'not all sixteen are shown');check('11 of 16' not in g.text_content('#sqs') and '11 of 11 picked, 40 of 40 stars' in g.text_content('#sqs'),g.text_content('#sqs'))
    # one out and nobody in: it does not close, and it says why. Putting it back brings the old side
    row=lambda i:g.locator('#sql button').nth(i);row(5).click();check('Pick 1 more' in g.text_content('#sqs'),'it does not say that one is missing');g.click('#vnx');check(g.is_visible('#sqb'),'it closed with ten players');g.click('#sqr');check('11 of 11' in g.text_content('#sqs'),'the side did not come back')
    # a cheap player from the bench comes in for somebody
    g.evaluate("()=>{const b=TEAM.bench[2];b.rb=4.5;b.rw=1;TEAM.list[1].rb=1;TEAM.list[1].rw=1;TEAM.list[4].rb=4;TEAM.list[4].rw=1;window.IN=b.name;window.OT_=TEAM.list[4].name;SQ.open()}");i=g.evaluate("TEAM.all.findIndex(p=>p.name==IN)");j=g.evaluate("TEAM.all.findIndex(p=>p.name==OT_)")
    row(j).click();row(i).click();r=g.evaluate("({xi:TEAM.list.map(p=>p.name),bench:TEAM.bench.map(p=>p.name),IN,OUT:OT_,w:STARS.total(TEAM.list),kp:TEAM.list.filter(p=>p.kp).length})");check(r['IN'] in r['xi'] and r['OUT'] in r['bench'] and len(r['xi'])==11 and r['w']<=40 and r['kp']==1,r);check(r['xi'][0]=='RIYA MEHTA','the opener changed')
    g.click('#vnx');check(not g.is_visible('#sqb'),'it did not close');L=g.evaluate("TEAM.all.map(p=>p.name)");g.reload();g.wait_for_function(WAIT,timeout=120000);check(g.evaluate("TEAM.all.map(p=>p.name)")==L,'the choice was forgotten')
@test
def one_batter_or_a_team_of_eleven_in_the_play_menu(t): # Ankur, 27 December
    for w,h in((390,740),(360,640),(844,390)):
        g=t.page(2,w=w,h=h,team=True);g.evaluate("VN.use(0);RAIN.sky='sunny'");g.click('#hp');P=lambda:g.evaluate("[...document.querySelectorAll('#sqw button')].map(b=>[b.textContent,b.getAttribute('aria-pressed'),b.getBoundingClientRect().height>=44])");box=lambda:g.evaluate("[...document.querySelector('#vnb [data-p=xi]').children].map(x=>x.textContent)")
        check(P()==[['Team of 11','true',True],['One batter','false',True]],P());check(box()[0]=='Your eleven' and '11 of 16' in box()[1],box())
        g.click('#sqw [data-k=s]');check(P()[1][1]=='true' and box()==['Your batter','Riya Mehta bats all the way'],box());g.click('#vnb [data-p=xi]');check(g.is_visible('#bp'),'the list of batters did not open');g.locator('#bpl button').nth(2).click();n=box()[1];check(n!='Riya Mehta bats all the way' and n.endswith('bats all the way'),f'the batter did not change {n}')
        r=g.evaluate("()=>{G.ov=2;MATCH.begin('bat',true);run(1);const a=[G.team,G.ro.length,new Set(G.ro.map(p=>p.name)).size,G.ro[0].name];$('quit').click();return a}");check(r[0]==False and r[2]==1 and r[3].lower() in n.lower(),f'one batter plays with {r}')
        g.click('#hp');g.click('#sqw [data-k=t]');r=g.evaluate("()=>{MATCH.begin('bat',true);run(1);const a=[G.team,new Set(G.ro.map(p=>p.name)).size];$('quit').click();return a}");check(r==[True,11],f'a team plays with {r}');g.reload();g.wait_for_function(WAIT,timeout=120000);check(g.evaluate("TEAM.on")==True,'the choice was forgotten')
        g.evaluate("VN.use(5);HOME.open()");check(P()[0][0]=='Team of 5' and box()[0]=='Your five',f'{P()} {box()}');t.close()
@test
def eleven_over_forty_stars_cannot_play(t):
    g=t.page(2,team=True);g.evaluate("()=>{TEAM.bench.forEach(p=>{p.rb=5;p.rw=5});HOME.open();VN.open(true,'xi')}");row=lambda i:g.locator('#sql button').nth(i);was=g.evaluate("TEAM.list.map(p=>p.name)");row(10).click();row(11).click()
    check('The limit is 40' in g.text_content('#sqs'),g.text_content('#sqs'));check(g.evaluate("TEAM.list.map(p=>p.name)")==was,'a side that is too strong was kept');g.click('#vnx');check(g.is_visible('#sqb'),'it closed with a side that is too strong')
    g.click('#sqa');r=g.evaluate("({w:STARS.total(TEAM.list),n:TEAM.list.length,kp:TEAM.list.filter(p=>p.kp).length,b:TEAM.list.filter(p=>p.rw>=2&&!p.kp).length})");check(r['w']<=40 and r['n']==11 and r['kp']==1 and r['b']>=5,f'Pick for me gave {r}');g.click('#vnx');check(not g.is_visible('#sqb'),'a good side did not close')
    for k in range(6):
        r=g.evaluate("()=>{TEAM.bench.forEach(p=>{p.rb=1+floor(random()*9)/2;p.rw=1+floor(random()*9)/2});SQ.open();SQ.best();return[STARS.total(TEAM.list),TEAM.list.length,TEAM.list.filter(p=>p.kp).length,TEAM.list.filter(p=>p.rw>=2&&!p.kp).length]}");check(r[0]<=40 and r[1]==11 and r[2]==1 and r[3]>=5,f'Pick for me gave {r}')
@test
def gully_picks_five_from_the_sixteen(t):
    g=t.page(2,team=True);g.evaluate("()=>{VN.use(5);RAIN.sky='sunny';TEAM.bench.forEach((p,i)=>{p.rb=5;p.rw=3+i/2;p.kp=false});HOME.open();VN.open(true,'xi')}");check('5 of 5 picked' in g.text_content('#sqs'),g.text_content('#sqs'))
    on=g.evaluate("[...document.querySelectorAll('#sql button')].flatMap((b,i)=>b.getAttribute('aria-pressed')=='true'?[i]:[])");
    for i in on[1:]:g.locator('#sql button').nth(i).click()
    for i in(12,13,14,15):g.locator('#sql button').nth(i).click()
    g.click('#vnx');check(not g.is_visible('#sqb'),'five of the bench were not allowed');W=g.evaluate("[TEAM.all[0].name,...TEAM.bench.slice(1).map(p=>p.name)]")
    for side in('bat','bowl'):
        r=g.evaluate("""s=>{G.ov=5;MATCH.begin(s,true);run(1);return{ro:G.ro.map(p=>p.name),can:s=='bowl'?MATCH.canBowl().map(i=>MATCH.squad()[i].name):[]}}""",side)
        if side=='bat':check(sorted(r['ro'])==sorted(W),f'{r["ro"]} bat, picked {W}')
        else:check(r['can'] and all(n in W for n in r['can']),f'{r["can"]} may bowl, picked {W}')
        g.evaluate("$('quit').click()")
    r=g.evaluate("o=>playMatch(o)",{'ven':5,'ov':5,'first':'bowl'});check(r['ended'] and not r['bad'],r);check(g.evaluate("(VN.use(0),TEAM.list.length+STARS.total(TEAM.list)/100)")==11.4,'the eleven changed with the five')
@test
def computer_picks_for_the_pitch(t):
    g=t.page(2,team=True);r=g.evaluate("""()=>{const o={};const go=(v,k)=>{VN.use(v);RAIN.sky=k;G.ov=5;MATCH.begin('bat',true);run(.3);const L=MATCH.theirs(),a=L.map(p=>p.name).join();$('quit').click();return{spin:L.filter(p=>p.rw>=2&&(p.bt=='off'||p.bt=='leg')&&!p.kp).length,fast:L.filter(p=>p.bt=='fast').length,n:new Set(L.map(p=>p.name)).size,kp:L.filter(p=>p.kp).length,w:STARS.total(L),pool:MATCH.pool.length}};for(const[n,v,k]of[['dry',3,'sunny'],['grey',0,'cloudy'],['cold',2,'snow'],['plain',1,'sunny'],['gully',5,'sunny']])o[n]=go(v,k);return o}""");print('   ',r)
    check(all(x['n']==11 and x['kp']==1 and x['pool']==16 and x['w']<=44 for x in r.values()),r);check(r['dry']['spin']>r['plain']['spin'],'no extra spinner on a dry pitch');check(r['grey']['fast']>r['plain']['fast'] and r['cold']['fast']>r['plain']['fast'],'no extra fast bowler under cloud or in the cold')
@test
def match_keeps_the_players_it_began_with(t):
    g=t.page(2,team=True);r=g.evaluate("""()=>{VN.use(3);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);run(1);const a=G.ro.map(p=>p.name).join(),b=MATCH.theirs().map(p=>p.name).join();G.runs=9;G.balls=4;save();$('quit').click();TEAM.bench.forEach(p=>{p.rb=1;p.rw=1});const L=TEAM.all;TEAM.pick11([...L.slice(0,6),...L.slice(11,16)]);return{a,b,now:TEAM.list.map(p=>p.name).join()}}""");check(r['a']!=r['now'],'the side was not changed')
    g.reload();g.wait_for_function(WAIT,timeout=120000);g.evaluate("()=>{frozen=1;CM.st.on=false;window.run=s=>{for(let i=0;i<s*60;i++)step(1/60)};HOME.open();document.getElementById('rs').click();run(.5)}");z=g.evaluate("({a:G.ro.map(p=>p.name).join(),b:MATCH.theirs().map(p=>p.name).join(),r:G.runs})");check(z['a']==r['a'] and z['b']==r['b'] and z['r']==9,f'{z} but it began with {r}')
@test
def home_page_is_one_button_and_four_tabs(t): # option B, chosen by Ankur on 27 December: the old page was too crowded
    for w,h in((390,740),(360,640),(430,932),(844,390)):
        g=t.page(2,w=w,h=h);V=lambda:g.evaluate("[...document.querySelectorAll('#menu button')].filter(b=>b.offsetParent).map(b=>b.id||b.dataset.p||b.dataset.k)")
        check(V()==['hl','hp','qk','tnb','hpt','nets','mpo','tmo'],f'{w}: the home page shows {V()}');check('10 overs' in g.text_content('#hl') or 'overs each' in g.text_content('#hl'),'the line does not say what will be played')
        fit=g.evaluate("[...document.querySelectorAll('#ttl,#hp,#qk,#tnb,#ic4 button')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth+1)");check(fit,f'{w}: something is cut off '+str(g.evaluate("[...document.querySelectorAll('#ttl,#hp,#qk,#tnb,#ic4 button')].map(b=>[b.id,b.scrollWidth,b.clientWidth,b.getBoundingClientRect().right])")))
        for b in('#hp','#hpt','#hl'):
            g.click(b);check(V()==['pmx','gnd','len','lvl','wx','xi','t','s','go','day'],f'{w}: the play menu shows {V()}');g.click('#pmx');check('hp' in V(),'did not go back to the home page')
        g.evaluate("G.ov=5;MATCH.begin('bat',true);run(2);G.runs=7;G.balls=3;save();$('quit').click()");check('hp' in V() and 'finish' in g.text_content('#hl'),'the home page does not say there is a match to finish');g.click('#hp');check(V()[:2]==['pmx','rs'],f'no way to go on with the match {V()}');t.close()
@test
def loading_page_has_the_picture_and_the_name(t):
    for w,h in((390,844),(360,640),(844,390),(1280,720)):
        c=t.b.new_context(viewport={'width':w,'height':h});t.open.append(c);g=c.new_page();g.route('**/game.js*',lambda r:None);g.goto(URL,wait_until='domcontentloaded');g.wait_for_function("document.querySelector('#load img').naturalWidth>300",timeout=30000)
        z=g.evaluate("()=>{const r=s=>{const q=document.querySelector(s).getBoundingClientRect();return[q.left,q.top,q.right,q.bottom]};return{img:r('#load img'),h:r('#load h1'),b:r('#lb'),t:document.querySelector('#load h1').textContent,name:document.title}}")
        check(z['t']=='Night Nets Cricket' and z['name']=='Night Nets Cricket',z);check(z['img'][0]<=0 and z['img'][1]<=0 and z['img'][2]>=w and z['img'][3]>=h,f'the picture does not fill the page {z}');check(abs((z['b'][0]+z['b'][2])/2-w/2)<2 and z['b'][1]>h*.72 and z['b'][3]<h,f'the loading bar is not at the bottom in the middle {z}');check(z['h'][3]<z['b'][1] and z['h'][1]<h*.2,'the name is not at the top')
@test
def the_name_is_night_nets_cricket_everywhere(t):
    bad=[]
    for f in sorted(os.listdir(ROOT)):
        if not re.search(r'\.(js|html|webmanifest)$',f) or f in('releases.js','progress.html','lines.js','connection-test.html'):continue
        x=open(os.path.join(ROOT,f),encoding='utf-8').read();bad+=[f+': '+x[m.start()-20:m.end()+20] for m in re.finditer(r'night nets(?! (<b>)?cricket)',x,re.I)]
    check(not bad,bad)
@test
def panels_open_and_close(t):
    g=t.page();g.evaluate('HOME.open()')
    for b,p,x in(('#vnb [data-p=gnd]','#vn','#vnx'),('#tmo','#tm1','#tmx'),('#mpo','#mp','#mpx')):
        if b=='#tmo':g.click('#pmx')
        g.click(b);check(g.is_visible(p),p+' did not open');g.click(x);check(not g.is_visible(p),p+' did not close')
    g.click('#tmo');g.click('#cmi');check(g.is_visible('#com'),'commentary did not open')
@test
def version_and_release_notes_agree(t):
    g=t.page();check(g.evaluate('RELEASES[0].v==VER'),'newest release note is not for this version');v=g.evaluate('RELEASES.map(r=>r.v)');check(len(set(v))==len(v),'a version appears twice');n=[tuple(map(int,x.split('.'))) for x in v];check(n==sorted(n,reverse=True),'release notes are out of order')
@test
def round_shapes_are_lit_from_the_right_side(t):
    g=t.page(2);r=g.evaluate("""()=>{let bad=0,n=0;for(const pr of[[[.001,-1],[.7,-.7],[1,0],[.7,.7],[.001,1]],[[1,0],[1,2]]]){const G_=new Geo().lathe(pr,12,I4(),[1,1,1],[1,0,0]),V=G_.v,P=i=>[V[i*14],V[i*14+1],V[i*14+2]],N=i=>[V[i*14+3],V[i*14+4],V[i*14+5]];for(let i=0;i<G_.i.length;i+=3){const[a,b,c]=G_.i.slice(i,i+3),f=cross(sub(P(b),P(a)),sub(P(c),P(a)));if(len(f)<1e-6)continue;n++;if(dot(f,N(a))<0)bad++}}return[bad,n]}""");check(r[0]==0 and r[1]>40,r)
# ---------- whole matches on every ground
def whole(t,ven,rain=0):
    g=t.page(2)
    for first in('bat','bowl'):
        r=g.evaluate('o=>playMatch(o)',{'ven':ven,'ov':2,'first':first,'rain':rain});check(r['ended'],f'match did not finish {r}');check(not r['bad'],r['bad']);check(r['title'] in('You won','You lost','It is a tie','No result','You won the super over','You lost the super over'),r['title'])
        g.evaluate("()=>{fr=0;render()}");check(g.evaluate('gl.getError()')==0,'WebGL error')
    return g,r
for _v,_n in enumerate(['arena','beach','himalaya','village','mars','gully']):
    def _f(t,v=_v):whole(t,v)
    _f.__name__='whole_match_'+_n;TESTS.append(_f)
@test
def match_with_certain_rain(t):whole(t,1,100)
@test
def bigger_match_with_a_team_of_eleven(t):
    g=t.page(2);g.evaluate("()=>{TEAM.on=true;TEAM.sync()}");r=g.evaluate("playMatch({ven:0,ov:5,first:'bat'})");check(r['ended'] and not r['bad'],r)
# ---------- rules
@test
def fields_follow_the_icc_rules(t):
    g=t.page();r=g.evaluate("""()=>{let bad=0;for(const k in FIELD)for(const l of[2,4,5])if(!FS.check(FS.preset(k,l),l).ok)bad++;for(let n=0;n<3000;n++){const F=FS.clean(Array.from({length:9},()=>[(random()-.5)*128,(random()-.5)*128+9]));if(!F){bad++;continue}const l=[2,4,5][n%3];if(!FS.check(FS.fit(F,l),l).ok)bad++}
      const pp=[[2,3,4],[5,8,9],[10,17,18],[20,35,36],[50,59,60]].map(([o,a,b])=>[FS.phase(a,o*6,o).lim,FS.phase(b,o*6,o).lim]);return{bad,pp,men:MEN.filter(q=>FI(q.i)).length}}""");check(r['bad']==0,f"{r['bad']} fields break the rules");check(r['pp']==[[2,5],[2,5],[2,5],[2,5],[2,4]],r['pp']);check(r['men']==11,r['men'])
@test
def custom_field_can_be_set_only_by_the_bowling_side(t):
    g=t.page();g.evaluate("G.ov=5;MATCH.begin('bowl',true);run(.5)");g.click('#bf1 [data-k=custom]');check(g.is_visible('#fe'),'field editor did not open');g.click('#feu');check(g.evaluate("G.fld=='custom'&&$('fe').hidden"),'field was not used');g.evaluate("$('quit').click();MATCH.begin('bat',true);run(.5)");check(not g.is_visible('#bwl'),'the batting side can choose the bowling')
@test
def duckworth_lewis_matches_the_icc_example(t):
    g=t.page();check(g.evaluate('DLS.target(180,87.5,89.3)')==185,'target is not 185');check(g.evaluate('[DLS.left(300,0),DLS.left(120,0),DLS.left(60,5)]')==[100,56.6,26.1],'table is wrong')
@test
def catches_are_mostly_held(t):
    g=t.page();r=g.evaluate("""()=>{G.diff=5;MATCH.begin('bat',true);run(2);const f=(dd,v)=>{let n=0;for(let i=0;i<600;i++){home();const q=MEN[4];q.x=20;q.z=20;B={p:[20,1.2,20],v:[v,0,0],t:1,first:0,air:true,th:0,tip:0};G.st='field';W={k:'drive',hit:2,th:0};RND=random;G.wk=0;G.balls=0;take(q,dd);if(B.catch)n++;G.q=[]}return n/600};return[f(.3,8),f(1,8)]}""");check(r[0]>.93,f'easy catches held {r[0]:.2f}');check(.70<r[1]<.93,f'hard catches held {r[1]:.2f}')
@test
def mars_has_low_gravity_and_others_do_not(t):
    g=t.page();check(g.evaluate("[0,1,2,3,4].map(v=>{VN.use(v);return VN.fall()<7})")==[False]*4+[True],'gravity')
@test
def left_handers_turn_everything_round(t):
    g=t.page();r=g.evaluate("""()=>['l','r'].map(h=>{TEAM.roster().forEach(p=>p.hand=h);MATCH.begin('bat',true);run(1);const x=MEN[4].x,H=G.H;$('quit').click();return[H,x]})""");check(r[0][0]==-1 and r[1][0]==1 and abs(r[0][1]+r[1][1])<1.5,r)
# ---------- coming and going
@test
def leaving_a_match_and_resuming_it(t):
    g=t.page();g.evaluate("G.ov=5;MATCH.begin('bat',true);run(2);G.runs=7;G.balls=3;save();$('quit').click()");check(g.evaluate("document.body.className=='menu'"),'did not reach the menu');g.click('#hp');check(g.is_visible('#rs') and '7 runs, 0 out' in g.text_content('#rs'),g.text_content('#rs'));g.click('#rs');check(g.evaluate("[G.runs,G.balls,G.ov]")==[7,3,5],'score was lost')
@test
def every_ground_can_be_picked_and_is_remembered(t):
    g=t.page(2);n=g.evaluate('VN.LIST.length');check(n==6,n);g.evaluate('VN.open(true)')
    for i in range(n):g.click(f'#vnl button:nth-child({i+1})');g.wait_for_function(f'S.v=={i}',timeout=30000)
    g.reload(wait_until='domcontentloaded');g.wait_for_function(WAIT,timeout=120000);check(g.evaluate('S.v')==n-1,'the ground was forgotten')
# ---------- gully cricket
GUL="VN.use(5);G.ov=2;MATCH.begin('bat',true);run(1);"
@test
def gully_house_rules(t):
    g=t.page(2);g.evaluate("RAIN.sky='sunny'");g.evaluate(GUL);r=g.evaluate("""()=>{const o={};o.wk=G.wmax;o.ro=G.ro.length;o.men=MEN.filter(q=>FI(q.i)).length;o.rain=G.mt.rn.p+'/'+G.mt.rn.plan.length;o.ring=FS.phase().lim;o.stones=S.stumps.length;
      const shot=(p,v,x={})=>{newBall();W={k:'drive',hit:3,th:0,tc:0,t0:0,e:0,from:PS.stance,D:PS.stance,C:PS.stance,Fp:PS.stance};B={p,v,t:.5,air:true,th:0,first:0,tip:0,who:1,live:false,tc:9,o:p.slice(),max:0,...x};G.st='field';RN={on:false,s:0,dir:1,done:0,more:0,used:false,sp:0};const n0=G.balls,r0=G.runs,w0=G.wk;let i=0;while(G.st=='field'&&i++<900){B.live=false;B.t=.5;step(1/60)}const m=$('msg').firstChild.textContent,a=[m,G.runs-r0,G.wk-w0];GLY.fresh();G.q=[];G.fin=null;return a};
      o.trial=shot([4.0,6.0,20],[9,6,0]);G.balls=1;o.house=shot([4.0,6.0,20],[9,6,0]);const w=GLY.WIN.find(w=>w.s==1&&w.y<2&&w.z>8);G.balls=1;o.glass=shot([3.5,w.y,w.z],[16,1,0]);o.again=[1,2,3].map(()=>{G.balls=1;return shot([4.0,6.0,20],[9,6,0])});{const w=GLY.WIN.find(w=>w.car);w.broke=0;G.balls=1;for(const y of[1.15,1.05,1.25]){w.broke=0;G.balls=1;o.car=shot([GLY.CAR.x,y,GLY.CAR.z-GLY.CAR.l/2-1],[0,1,16]);if(o.car[0]=='BROKEN GLASS')break}}G.balls=1;o.naali=shot([-4,.036,20],[-2.2,0,0],{air:false,first:1});G.balls=1;o.six=shot([0,4,42],[0,4,16]);G.balls=1;o.four=shot([0,.036,40],[0,0,14],{air:false,first:1,tip:1});G.balls=1;o.behind=shot([0,.036,40],[0,0,14],{air:false,first:1,tip:1,back:true});return o}""")
    check(r['wk']==5 and r['ro']==5 and r['men']==5,f'not five a side {r}');check(r['rain']=='0/0','Duckworth-Lewis is on in the gully');check(r['ring']==9,'there is a circle');check(r['stones']==14,'the wicket is not two stacks of seven')
    check(r['trial']==['IN THE HOUSE',0,0],r['trial']);check(r['house']==['IN THE HOUSE',0,0],r['house']);check(r['glass']==['BROKEN GLASS',0,0],r['glass']);check(r['again']==[['IN THE HOUSE',0,0]]*3,r['again']);check(r['car']==['BROKEN GLASS',0,1],r['car']);check(r['naali'][0]=='IN THE NAALI' and r['naali'][2]==0,r['naali']);check(r['six']==['SIX',6,0],r['six']);check(r['four']==['FOUR',4,0],r['four']);check(r['behind']==['NO RUN',0,0],r['behind'])
@test
def gully_one_tip_one_hand_is_a_setting(t):
    g=t.page(2);g.evaluate(GUL);r=g.evaluate("""()=>[true,false].map(on=>{GLY.tip=on;let n=0;for(let i=0;i<300;i++){home();const q=MEN[3];q.x=0;q.z=20;B={p:[0,.8,20],v:[2,1,0],t:1,first:9,air:true,th:0,tip:1};G.st='field';W={k:'drive',hit:2,th:0};RND=random;G.wk=0;G.balls=3;take(q,.3);if(B.catch)n++;G.q=[]}return n/300})""");check(.25<r[0]<.75 and r[1]==0,r)
    g.evaluate("$('quit').click()");g.evaluate('VN.open(true)');check(g.is_visible('#gyt'),'no switch for one tip one hand');check(g.is_visible('#wxr'),'the weather cannot be chosen in the gully');a=g.text_content('#gyt');g.click('#gyt');check(a!=g.text_content('#gyt'),'the switch does nothing')
FETCH="""window.toFetch=(k,o={})=>{home();B={p:[k=='naali'?-4.8:4.8,.03,12],v:[0,0,0],t:0,side:1};G.st='hold';G.t=0;window.FIN=0;G.q=[FT.trip(k)];G.fin=()=>{FIN=1;next()};let n=0;while(!FT.now&&n++<60)step(1/60)};
window.fetchPlay=(how,upto,max=70)=>{let n=0,seen=[],taps=0;while(FT.now&&n++<max*60){const m=FT.now;if(seen[seen.length-1]!=m.stage)seen.push(m.stage);if(m.stage==upto)break;if(m.stage=='ask')m.tap();else if(how=='well'){if(m.stage=='search'){m.good&&m.pick()}else if(m.stage=='reach'&&m.dn){m.rel&&m.up()}else if(m.good){m.tap();taps++}}else if(how=='badly'&&n%50==0&&m.stage!='search'&&!m.good){m.tap();m.up();taps++}step(1/60)}return{s:+(n/60).toFixed(1),seen:seen.join(' '),taps,on:!!FT.now,fin:window.FIN}};
window.clean=()=>[!FT.now,$('gmg').hidden,$('fsk').hidden,!document.body.dataset.mini,document.body.className=='play',G.st=='run',!star.bare,!(star.y>0),!$('fsp')||$('fsp').hidden];0"""
@test
def gully_choose_to_fetch_or_continue(t):
    g=t.page(2);g.evaluate(GUL);g.evaluate(FETCH)
    for k in('house','naali'):
        g.evaluate("k=>toFetch(k)",k);check(g.is_visible('#gmg button >> text=Fetch the ball') and g.is_visible('#fco'),'the two choices are not there');s=g.evaluate("[G.runs,G.wk,G.balls].join()");g.evaluate("run(.6)");g.click('#fco');g.evaluate("run(.2)");check(all(g.evaluate("clean()")),f'{k}: continue did not go back to the match {g.evaluate("clean()")}');check(g.evaluate("[G.runs,G.wk,G.balls].join()")==s,'continuing changed the score')
@test
def gully_fetch_the_ball_from_start_to_finish(t):
    g=t.page(2);g.evaluate(GUL);g.evaluate(FETCH)
    for k,want in(('house','ask fence search throw'),('naali','ask reach dry throw')):
        s=g.evaluate("[G.runs,G.wk,G.balls].join()");r=g.evaluate("k=>{toFetch(k);const r=fetchPlay('well');step(1/60);return r}",k);print('   ',k,r);check(r['seen']==want and r['fin']==1 and r['s']<45,f'{k} {r}');check(all(g.evaluate("clean()")),f'{k}: not back in the match {g.evaluate("clean()")}');check(g.evaluate("[G.runs,G.wk,G.balls].join()")==s,'fetching changed the score')
        r=g.evaluate("k=>{toFetch(k);const r=fetchPlay('idle');step(1/60);return r}",k);check(r['fin']==1 and 55<r['s']<66,f'{k}: doing nothing should end by itself after a minute {r}')
        r=g.evaluate("k=>{toFetch(k);return fetchPlay('badly',null,20)}",k);check(r['on'] and 'throw' not in r['seen'],f'{k}: bad taps should not win {r}');g.evaluate("FT.now.skip();run(.1)")
@test
def gully_skip_works_at_every_moment(t):
    g=t.page(2);g.evaluate(GUL);g.evaluate(FETCH)
    for k,st in(('house',['fence','search','throw']),('naali',['reach','dry','throw'])):
        for s in st:
            r=g.evaluate("([k,s])=>{toFetch(k);return fetchPlay('well',s)}",[k,s]);check(r['on'],f'never got to {s} {r}');g.evaluate("run(.3);fr=0;render()");check(g.is_visible('#fsk'),f'no Skip button in {s}');b=g.locator('#fsk').bounding_box();check(g.evaluate("([x,y])=>document.elementFromPoint(x,y).id",[b['x']+b['width']/2,b['y']+b['height']/2])=='fsk',f'something lies over Skip in {s}')
            g.click('#fsk');g.evaluate("run(.2)");c=g.evaluate("clean()");check(all(c),f'{k}, skipped in {s}: {c}');check(g.evaluate("gl.getError()")==0,'drawing error')
@test
def gully_kid_tells_the_truth(t):
    g=t.page(2);g.evaluate(GUL);g.evaluate(FETCH);r=g.evaluate("""()=>{const bad=[];for(let k=0;k<6;k++){toFetch('house');fetchPlay('well','search');step(1/60);const m=FT.now,b=FT.SPOT[m.ball];for(let i=0;i<FT.SPOT.length&&FT.now&&FT.now.stage=='search';i++){m.go(i);let n=0;while(FT.now&&m.busy&&n++<400&&!m.told)step(1/60);const d=hypot(FT.SPOT[i][1]-b[1],FT.SPOT[i][2]-b[2]),h=m.hint;if(i==m.ball?h!='Found it!':(d<2.7)!=/Hot/.test(h)||(d>=4.6)!=/Cold/.test(h))bad.push([i,m.ball,d.toFixed(1),h]);step(1/60);const e=$('fht'),sg=e.hidden?'':e.innerText.trim(),q=i==m.ball?'FOUND IT!':d<2.7?'HOT!':d<4.6?'WARM':'COLD',bt=$('fsp').children[i];const R=e.getBoundingClientRect(),over=[...$('fsp').children].some(b=>{const r=b.getBoundingClientRect();return r.left<R.right&&r.right>R.left&&r.top<R.bottom&&r.bottom>R.top});if(sg!=q||R.width<50||over||i!=m.ball&&bt.textContent.toUpperCase()!=q.replace('!',''))bad.push(['sign',i,sg,q,bt.textContent]);n=0;while(FT.now&&m.busy&&!m.found&&n++<200)step(1/60);if(m.found)break}FT.now.skip();run(.1)}return bad}""");check(not r,f'wrong hints {r}')
@test
def gully_fetch_by_touch_after_a_real_shot(t):
    c=t.b.new_context(viewport={'width':390,'height':740},has_touch=True,is_mobile=True);t.open.append(c);c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')")
    for trial in(True,False):
        for k in('naali','house'):
            g=t.page(ctx=c);g.evaluate(GUL);r=g.evaluate("""([k,trial])=>{if(!trial)G.balls=1;while(D.t<tz(D,.56)-LEAD)step(1/60);swing(0);let n=0;while(G.st!='field'&&n++<300)step(1/60);if(G.st!='field')return'missed';if(k=='naali'){B.p=[-3.2,.05,14];B.v=[-6,0,0];B.air=false;B.first=1}else{B.p=[GLY.X-.3,GLY.roof(1,16)+1,16];B.v=[9,3,1]}n=0;while(!FT.now&&n++<900)step(1/60);step(1/60);return FT.now?'on':'no choice, '+$('msg').innerText}""",[k,trial])
            if r=='missed':g.close();continue
            check(r=='on',f"{k}, {'first ball' if trial else 'later ball'}: {r}");g.evaluate("run(.6)");w=g.evaluate("G.wk");g.touchscreen.tap(195,560) if False else g.locator('#gmg button').first.tap();check(g.evaluate("FT.now.stage") in('fence','reach'),'tapping Fetch did nothing')
            if k=='house':
                for i in range(200):
                    s=g.evaluate("FT.now&&[FT.now.stage,FT.now.good]")
                    if s[0]!='fence':break
                    if s[1]:g.touchscreen.tap(*((195,690) if i%2 else (195,300)))
                    g.evaluate("run(.06)")
                g.evaluate("run(.2)");check(g.evaluate("FT.now.stage")=='search','could not jump the fence by touch');b=g.locator('#fsp button').nth(2);b.tap();g.evaluate("run(2)");check(g.evaluate("FT.now.seen.includes(2)||FT.now.stage=='throw'"),'tapping a place did nothing')
            else:
                g.evaluate("run(.2)");x=g.locator('#gmg button').first.bounding_box();g.mouse.move(x['x']+50,x['y']+30);g.mouse.down();g.evaluate("run(.6)");check(g.evaluate("!!FT.now.dn"),'holding the button does not reach in');g.evaluate("()=>{let n=0;while(!FT.now.rel&&n++<400&&FT.now.dn)step(1/240)}");g.mouse.up();check(g.evaluate("!!FT.now.got||!FT.now.dn"),'letting go did nothing')
            g.locator('#fsk').tap();g.evaluate("()=>{let n=0;run(.2);while(G.st!='run'&&n++<360)step(1/60)}");check(g.evaluate("G.st")=='run' and g.evaluate("G.wk")==w,'the match did not go on');g.close()
@test
def gully_visitors_come_and_go(t):
    g=t.page(2);g.evaluate(GUL)
    for e in('scooter','dog','aunty','mum'):check(g.evaluate("e=>{let f=0;home();G.st='hold';G.t=0;G.q=[GLY.EV[e](3)];G.fin=()=>{f=1};let n=0;while(!f&&n++<600){step(1/60);if(n%60==0){fr=0;render()}}return f&&gl.getError()==0}",e),e+' did not finish')
@test
def gully_plays_on_in_any_weather(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(5);const o={};for(const k of['sunny','cloudy','rain','windy','snow']){RAIN.sky=k;RAIN.pct=80;const s=new Set();for(let i=0;i<8;i++){G.ov=5;MATCH.begin('bat',true);run(4);s.add(S.pour>.1?'wet':'dry');G.balls=10;if(RAIN.hit(()=>{}))s.add('stopped');$('quit').click()}o[k]=[...s]}return o}""");print('   ',r)
    check(all('stopped' not in v for v in r.values()),f'rain stopped play in the gully {r}');check(all('wet' not in r[k] for k in('sunny','windy','snow')),f'rain in dry weather {r}');check('wet' in r['rain'],f'no rain when rain was picked {r}')
# ---------- weather
@test
def weather_can_be_picked_everywhere(t):
    g=t.page(2);g.evaluate('VN.open(true)');bad=[]
    for v in range(6):
        g.evaluate("v=>VN.use(v)",v);names=g.evaluate("[...document.querySelectorAll('#wxr button')].filter(b=>b.offsetParent).map(b=>b.dataset.k)");want=[k for k in('sunny','cloudy','rain','windy','snow','random') if not(v==4 and k=='snow')];check(names==want,f'ground {v}: {names}')
        for k in want:
            g.evaluate("k=>document.querySelector(`#wxr [data-k=${k}]`).click()",k);m=g.evaluate("[!!$('rnr').offsetParent,+$('rnr').min,+$('rnr').value]");check(m[0]==(k in('cloudy','random') or k=='rain' and v==5),f'ground {v}, {k}: the rain meter is {"on" if m[0] else "off"}');check(k!='rain' or v!=5 or m[1]==65 and m[2]>=65,f'rain can go under 65: {m}')
    g.evaluate("()=>{VN.use(2);RAIN.sky='snow'}");g.evaluate("VN.use(4)");check(g.evaluate("RAIN.label()")=='sunny','snow was kept on Mars');g.evaluate("RAIN.sky='windy'")
    g.evaluate("document.querySelector('#wxr [data-k=cloudy]').click()");g.reload();g.wait_for_function(WAIT,timeout=120000);check(g.evaluate("RAIN.sky")=='cloudy','the weather was forgotten')
@test
def each_weather_does_what_it_says(t):
    g=t.page(2);r=g.evaluate("""()=>{const o={};for(const v of[0,3,4,5])for(const k of['sunny','cloudy','rain','windy','snow']){if(v==4&&k=='snow')continue;VN.use(v);RAIN.pct=20;RAIN.sky=k;G.ov=5;let seen=0,lo=100,hi=0,st=0;for(let i=0;i<5;i++){MATCH.begin('bat',true);run(3);const m=G.mt.rn;if(!$('rnm').hidden){seen++;const c=RAIN.chance();lo=min(lo,c);hi=max(hi,c)}if(m.plan.length)st++;fr=0;if(i==0)render();o[v+k]={wet:S.wet,pour:S.pour,snow:S.snow,wind:S.wind,w:!!m.w};$('quit').click()}Object.assign(o[v+k],{seen,lo,st})}return{o,gl:gl.getError(),after:[S.wet,S.pour]}}""");o=r['o'];check(r['gl']==0,'drawing error')
    for k,x in o.items():
        n=k[1:];check((x['snow']>.9)==(n=='snow') and (x['wind']>.9)==(n=='windy')==x['w'],f'{k} {x}');check((x['seen']==5)==(n in('rain','cloudy')) and (n in('rain','cloudy') or x['seen']==0),f'{k}: meter shown {x}')
        if n=='rain':check(x['lo']>=65,f'{k}: the meter went to {x["lo"]}')
        if n not in('rain','cloudy'):check(x['st']==0 and x['pour']==0,f'{k}: rain planned in {n} {x}')
    check(o['0rain']['wet']>.4 and o['0cloudy']['wet']>.3 and o['0sunny']['wet']<.05,'the skies look the same')
@test
def rain_that_was_picked_always_stops_play(t): # Ankur, 27 December: it rained all match, nobody went off and the target never changed
    g=t.page(2);r=g.evaluate("""()=>{const o={};for(const v of[0,1,2,3,4])for(const N of[2,5,10,20,50]){VN.use(v);RAIN.sky='rain';RAIN.pct=0;G.ov=N;let none=0,late=0,back=0;for(let i=0;i<200;i++){const p=RAIN.make().plan,a=p[0];if(!a||a.i!=1||a.L>N)none++;else if(a.b>N*6*.5+1)late++;if(p[1])back++}o[v+'/'+N]={none,late,back}}return o}""")
    for k,x in r.items():check(x['none']==0 and x['late']==0,f'ground/overs {k}: some matches would not stop early in the first innings {x}');check(k.endswith('/2') or 60<x['back']<140,f'{k}: rain comes back in {x["back"]} of 200 chases')
@test
def out_for_nought_and_a_duck_walks_by(t): # 0.45.4, wished for by the owner: twenty animals with their sounds, the duck among them, only after a nought, never on top of the card
    import struct
    g=t.page(2);r=g.evaluate("""()=>{const L=ZOO.LIST,o={n:L.length,u:new Set(L).size,duck:L.includes('duck'),pic:L.filter(k=>(ZOO.svg(k).match(/<(path|ellipse|circle)/g)||[]).length<7)};const S=[];for(let i=0;i<400;i++)S.push(ZOO.pick());o.every=S.every((k,i)=>(k=='duck')==(i%4==0));o.first=S[0];o.share=S.filter(k=>k=='duck').length/400;o.kinds=new Set(S).size;o.twice=S.some((k,i)=>i&&k==S[i-1]);return o}""");print('   ',r);check(r['n']==r['u']==20 and r['duck'] and not r['pic'] and r['first']=='duck' and r['every'] and r['kinds']==20 and not r['twice'],r)
    p=os.path.join(ROOT,'voices','take-zoo.bin')
    if os.path.exists(p):
        b=open(p,'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);L=g.evaluate('ZOO.LIST');check(all(ix.get('0zoo-'+k,[0,0])[1]>6000 for k in L),f'no sound for {[k for k in L if "0zoo-"+k not in ix]}')
    r=g.evaluate("""()=>{const out=[];CM.st.on=false;const fx=REC.fx;for(const[side,runs,ven]of[['bat',0,0],['bat',4,0],['bowl',0,1],['bat',0,4]]){VN.use(ven);TEAM.on=true;TEAM.sync();RAIN.sky='sunny';G.ov=5;MATCH.begin(side,true);const o={side,runs,seen:0,on:0,snd:[],x:[]};let n=0;while(!(G.st=='run'&&D&&D.t>-1&&!G.aim)&&n++<4000){G.hold=false;if(side=='bowl'&&G.aim)MATCH.go();step(1/60)}
        REC.fx=(k,w,at,p)=>{if(p=='take-zoo')o.snd.push(k);return true};const i=G.on[0];G.br=G.pr[i]=runs;G.bb=G.pb[i]=3;G.card.bat[i]={n:nice(G.name),r:runs,b:3,f:runs?1:0,s:0,how:''};W=null;result('W','BOWLED','','out');n=0;while(!(G.q[0]&&G.q[0].walk)&&n++<2000)step(1/30);n=0;while(G.q[0]&&G.q[0].walk&&n++<900){step(1/30);const z=document.getElementById('zoo');if(z&&!z.hidden){o.seen++;const a=z.getBoundingClientRect(),c=$('wo').getBoundingClientRect();o.x.push(Math.round(a.left));if(a.bottom>c.top+6)o.on++}}
        const z=document.getElementById('zoo');o.gone=!z||z.hidden;o.from=o.x[0];o.to=o.x[o.x.length-1];delete o.x;out.push(o);$('quit').click();step(1/30)}REC.fx=fx;return out}""");print('   ',r)
    for x in r:
        if x['runs']:check(not x['seen'] and not x['snd'],f'an animal after {x["runs"]} runs {x}')
        else:check(x['seen']>90 and len(x['snd'])==1 and x['gone'] and not x['on'] and x['from']<0 and x['to']>330,x)
@test
def every_line_of_0455_has_a_recording(t): # 0.45.5: 83 short exchanges in every language and style, both voices, and loud enough bytes to be a line
    import struct
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'more-hi-funny.bin')):print('    no recordings here');return
    A=[f'talk-S-{k}-{e}' for k,n in dict(four=9,six=9,dot=9,runs=9,out=9,over=9,chase=6,set=5,quick=5,spin=5,field=5,slow=5).items() for e in range(3,n)]+[f'joke-S-{i}' for i in range(10)]+[f'lg-S-{c}-{x}' for c in('mpl','shd') for x in('open-0','open-1','semi-0','final-0','art-0','art-1','art-2','art-3','ahead-0','behind-0','out-0','big-0')]
    check(len(A)>=83,len(A));n=0
    for l in('en','hi','bho','pan','har'):
        for s in(*STYLES,'serious'):
            b=open(os.path.join(d,f'more-{l}-{s}.bin'),'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);miss=[k for k in A for w in(0,1) if ix.get(f"{w}{k.replace('S',s)}-{w}",[0,0])[1]<1500];n+=len(A)*2-len(miss);check(not miss,f'{l} {s}: not recorded {miss}');check(all(a+z<=len(b)-4-h for a,z in ix.values()),f'{l} {s}: a line ends outside the file')
    print('   ',n,'lines')
# the names of all lines as they are in the recordings, without the sound
LINES="""window.KEYS=(l,s)=>{const o=new Set(),N={four:9,six:9,dot:9,runs:9,out:9,over:9,chase:6,set:5,quick:5,spin:5,field:5,slow:5};for(const w of[0,1]){for(const k in N)for(let e=0;e<N[k];e++)o.add(w+'talk-'+s+'-'+k+'-'+e+'-'+w);for(let i=0;i<10;i++)o.add(w+'joke-'+s+'-'+i+'-'+w);for(const c of['mpl','shd'])for(const x of['open-0','open-1','semi-0','final-0','art-0','art-1','art-2','art-3','ahead-0','behind-0','out-0','big-0'])o.add(w+'lg-'+s+'-'+c+'-'+x+'-'+w)}return o};REC.own=()=>true;REC.take=(p,k)=>{const m=/^more-(\\w+)-(\\w+)$/.exec(p);return!!m&&KEYS(m[1],m[2]).has(k)};0"""
@test
def what_they_say_about_the_pressure_is_true(t): # 0.45.8, reported by the owner: English, serious: new batter on the way, no pressure at all, in the middle of a lot of pressure. The short lines are shared by all styles, so every language and every style is asked, through the same way they are spoken
    g=spot_page(t);g.evaluate(SPOTTED);bad=[];n={}
    r=g.evaluate("""()=>{const o=[];VN.use(0);G.ov=20;TEAM.on=true;TEAM.sync();MATCH.begin('bat',true);
      const S_={collapse:['set',0,4,30,0,[1,'W',0,2,'W',0]],chase:['chase',90,3,60,150,[1,0,0,'W']],asking:['chase',70,3,72,150,[1,4,0,2,1,1,0,1,4,1,0,1,'W']],lastover:['chase',140,7,116,150,[1,'W']],few:['set',60,8,60,0,[0,0,1,'W']],end:['set',150,3,114,0,[1,4,'W']],superover:['chase',4,1,3,12,['W']],calm:['set',60,1,42,0,[1,4,0,2,1,1,0,1,4,1,0,1,'W']],easy:['chase',100,2,60,130,[1,4,0,2,1,1,0,1,4,1,0,1,'W']]};
      const set=(k)=>{const[m,runs,wk,balls,target,log]=S_[k];G.mode=m;G.runs=G.card.runs=runs;G.wk=wk;G.wmax=k=='superover'?2:10;G.balls=balls;G.max=k=='superover'?6:120;G.target=target||0;G.log=log;G.last='W';G.mt.so=k=='superover'?1:0;G.st='run'};
      for(const l of['en','hi','bho','pan','har'])for(const s of['serious','boring','argue','funny','cuss','romance']){for(const k in S_){set(k);const a=new Set();for(let i=0;i<14;i++){HUMAN.forget();for(const w of[0,1])for(const x of CM.short(l,'newbat',w,s))a.add(TAKE[l].quick.newbat.indexOf(x.raw?x.raw[0]:x.text))}o.push([l,s,k,[...a].sort()])}}return o}""")
    for l,s,k,a in r:
        ok=k in('calm','easy') and s not in('serious','boring');n[1 in a]=n.get(1 in a,0)+1
        check((1 in a)==ok,f"{l} {s}: 'no pressure' {'said' if 1 in a else 'never said'} in {k}");check(a and -1 not in a,f'{l} {s} {k}: nothing left to say {a}')
    print('    no pressure: said in',n.get(True),'of',len(r),'situations')
    r=g.evaluate("""()=>{const o=[],ask=(l,e,s)=>{const a=new Set();for(let i=0;i<14;i++){HUMAN.forget();for(const w of[0,1])for(const x of CM.short(l,e,w,s))a.add(TAKE[l].quick[e].indexOf(x.raw?x.raw[0]:x.text))}return[...a].sort()};for(const l of['en','hi','bho','pan','har'])for(const[e,runs,target,balls,wk]of[['lose',60,150,120,9],['lose',146,150,120,6],['win',151,150,70,2],['win',151,150,119,8]]){G.mode='chase';G.max=120;G.wmax=10;G.runs=runs;G.target=target;G.balls=balls;G.wk=wk;o.push([l,e,ask(l,e,'argue')])}return o}""")
    for i,(l,e,a) in enumerate(r):check((0 in a)==(i%2==1) and 1 in a,f"{l} {e}: {'a close match' if i%2 else 'a hiding'} and they say {a}")
@test
def the_spaceship_brings_the_ball_back_after_every_six(t): # 0.45.8, reported by the owner: it had gone. Every tap sent away the scene on the screen, and the spaceship came last. Left alone, with somebody who taps all the time, and on a phone with few animations
    for calm,tap in((0,0),(0,1),(1,0),(1,1)):
        c=t.b.new_context(viewport={'width':390,'height':760},reduced_motion='reduce' if calm else 'no-preference');t.open.append(c);c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')");g=t.page(ctx=c)
        r=g.evaluate("""tap=>{const o=[];for(const v of[4,4,4,4,4,0]){VN.use(v);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);MATCH.noBoard();G.hold=G.pause=false;G.wk=0;G.balls=6*(o.length%4)+o.length%5;G.q=[];G.st='run';newBall();const T=tz(D,.5);D.t=T;W={k:'drive',F:'loftF',th:(o.length*29)%90-45,fit:1,e:0,hit:3,t0:T-.1,tc:T,from:pose,loft:true,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};launch();let n=0,u=0,down=0,at_=-1;while(G.st=='field'&&n++<2500)step(1/60);const x=G.last;n=0;while(G.st!='run'&&n++<3000){if(G.q[0]&&G.q[0].ask)break;if(tap&&n%12==0){const e={clientX:200,clientY:400,pointerId:1,bubbles:true,cancelable:true,isPrimary:true};$('c').dispatchEvent(new PointerEvent('pointerdown',e));$('c').dispatchEvent(new PointerEvent('pointerup',e))}step(1/60);if(S.ufo){u++;if(S.ball.on&&S.ball.p[1]<.1)down=1;if(u==100){fr=0;render()}}}o.push([v,x,u,down,S.ufo==null,gl.getError()]);$('quit').click()}return o}""",tap)
        print('    few animations' if calm else '    usual','tapping' if tap else 'left alone',[x[:4] for x in r])
        for v,x,u,down,gone,err in r:check((x==6 or v!=4) and err==0 and gone and (u>150 and down if v==4 else u==0),f'few animations {calm}, tapping {tap}: ground {v}, result {x}, spaceship {u} frames, ball down {down}')
def android(t,w=412,h=915,extra=''):
    c=t.b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2,user_agent='Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36');t.open.append(c);c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')"+extra);g=t.page(ctx=c);return g,c.new_cdp_session(g)
@test
def android_gestures_stay_in_the_game(t): # 0.45.8, reported by the owner: on Android two fingers zoomed the page and a swipe up left the match. Chrome's own gestures: pinch, double tap, long press, swipes from every edge, back
    if 'chromium' not in t.b.browser_type.name:print('    only in Chrome');return
    for force in(0,1): # 1: the phone allows zooming everywhere, and only the game itself can refuse it
        g,cd=android(t);scale=lambda:round(g.evaluate('visualViewport.scale'),2)
        if force:g.evaluate("()=>{const s=document.createElement('style');s.textContent='*{touch-action:auto!important}';document.head.append(s);document.querySelector('meta[name=viewport]').content='width=device-width,initial-scale=1,minimum-scale=.5,maximum-scale=5,user-scalable=yes'}");g.wait_for_timeout(300)
        def pinch(x,y,f):
            a,b=(40,40*f) if f>1 else (160,160*f);P=lambda d:[{'x':x-d/2,'y':y-d,'id':1},{'x':x+d/2,'y':y+d,'id':2}]
            cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(a)})
            for i in range(1,13):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(a+(b-a)*i/12)});g.wait_for_timeout(16)
            cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(250)
        def swipe(x,y,dx,dy):
            cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
            for i in range(1,9):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/8,'y':y+dy*i/8,'id':1}]});g.wait_for_timeout(12)
            cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});g.wait_for_timeout(200)
        g.evaluate('window.here=1')
        if force: # the gesture itself must be a real one: on a bare page it does zoom
            q=t.b.new_context(viewport={'width':412,'height':915},has_touch=True,is_mobile=True);t.open.append(q);g0,cd0=g,cd;g=q.new_page();g.set_content('<meta name=viewport content="width=device-width,initial-scale=1,maximum-scale=5"><p style="height:3000px">x');cd=q.new_cdp_session(g);pinch(200,300,2.5);z=g.evaluate('visualViewport.scale');g,cd=g0,cd0;check(z>1.3,f'the test does not really pinch: {z}')
        pinch(200,300,2.5);check(scale()==1,f'force {force}: the home page zooms to {scale()}')
        g.evaluate("()=>{VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);MATCH.noBoard();G.hold=false}");g.wait_for_timeout(500)
        for x,y,f in((200,300,2.5),(200,700,3),(100,500,.5)):
            pinch(x,y,f);check(scale()==1,f'force {force}: the match zooms to {scale()}')
        for _ in range(4):g.touchscreen.tap(200,420);g.wait_for_timeout(60)
        check(scale()==1,'a double tap zooms');cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':200,'y':420,'id':1}]});g.wait_for_timeout(900);cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});check(g.evaluate("getSelection().toString()")=='','a long press selects text')
        for a in((200,905,0,-700),(200,8,0,700),(200,500,0,-400),(200,500,0,400),(6,450,300,0),(406,450,-300,0)):
            swipe(*a);check(g.evaluate("window.here==1&&document.body.className.startsWith('play')&&scrollY==0&&document.documentElement.scrollTop==0&&document.body.scrollTop==0"),f'force {force}: the swipe {a} moved or reloaded the page')
        check(g.evaluate('SHELL.asked')>0 or g.evaluate('SHELL.full()'),'the match never asked for full screen')
        g.evaluate("()=>{MATCH.noBoard();G.hold=false;if(G.pause)hold(false);G.pause=false}");g.go_back();g.wait_for_timeout(300);check(g.evaluate("window.here==1&&document.body.className.startsWith('play')&&(G.pause||G.hold)"),'the back swipe leaves the match or does not pause it')
        g.evaluate("$('res').click()");g.wait_for_timeout(200);g.go_back();g.wait_for_timeout(300);check(g.evaluate("window.here==1"),'the second back swipe leaves the match');t.close()
# one ball along the ground or in the air, straight past a man, with the dice told what to do
DIVE="""window.ball=(o)=>{VN.use(o.v||0);RAIN.sky='sunny';G.ov=20;MATCH.begin(o.side||'bat',true);MATCH.noBoard();G.hold=G.pause=false;G.wk=0;G.balls=8;G.q=[];G.on=[2,3];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th:o.th,fit:o.fit||.9,e:0,hit:o.hit||3,t0:T-.1,tc:T,from:pose,loft:!!o.loft,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};launch();if(o.v3){B.v=o.v3.slice();B.p=[0,.3,2];B.air=o.v3[1]>1;B.first=0;plan()}};0"""
@test
def fielders_dive_to_stop_and_to_catch(t): # 0.46, wished for by the owner: full length, some succeed and some do not, nobody dives in the gully or on Mars, and nobody is left lying there
    g=t.page(2);g.evaluate(DIVE);r=g.evaluate("""()=>{const o={};for(const v of[0,3,4,5]){const c={balls:0,dives:0,stop:0,caught:0,miss:0,far:0,stuck:0,lying:0,bad:0};for(let i=0;i<260;i++){ball({v,th:-175+(i*47)%350,loft:i%3==0});let k=0,dv=null,gt=0;const b0=G.balls;while(G.balls==b0&&G.st=='field'&&k++<1500){step(1/60);for(const m of MEN){if(m.st=='dive'&&!dv)dv={i:m.i,x:m.x,z:m.z};if(!isFinite(m.x+m.z+(m.y||0)))c.bad++}if(DIV.d&&DIV.d.s=='got')gt=1}if(G.balls==b0&&G.st=='field')c.stuck++;c.balls++;if(dv){c.dives++;const m=MEN[dv.i];c.far=max(c.far,hypot(m.x-dv.x,m.z-dv.z));if(gt)G.last=='W'&&MEN[dv.i].st!='pick'?c.caught++:c.stop++;else c.miss++}}newBall();c.lying=MEN.filter(m=>m.st=='down'||m.st=='dive').length;o[v]=c}return o}""");print('   ',r)
    a=[r['0'],r['3']];check(all(x['bad']==0 and x['stuck']==0 and x['lying']==0 for x in r.values()),f'something is stuck {r}');check(r['4']['dives']==0 and r['5']['dives']==0,'a dive in the gully or on Mars')
    for x in a:check(.05*x['balls']<x['dives']<.30*x['balls'] and x['miss']>0 and x['stop']+x['caught']>0,f'too many or too few dives {x}')
@test
def on_the_rope_one_saves_and_the_other_throws(t): # 0.46, wished for by the owner: like Australia. The ball is flicked to a second man inside the rope, he throws it in, and it is not a four
    g=t.page(2);g.evaluate(DIVE);r=g.evaluate("""()=>{const o={n:0,dv:0,rp:0,mate:0,got:0,relay:0,four:0,inside:0,thrown:0,same:0,out:0,t:0};for(let i=0;i<1500&&o.relay<8;i++){ball({th:-175+(i*47)%350,hit:1+(i*7)%3,fit:.55+.45*((i*13)%10)/10});o.n++;if(DIV.d)o.dv++;if(DIV.d&&DIV.d.rope){o.rp++;if(DIV.d.mate!=null)o.mate++;if(DIV.d.ok)o.got++;DIV.d.ok=true}let k=0,f=0,m=-1,thr=0,who=-1;const b0=G.balls;while(G.balls==b0&&G.st=='field'&&k++<1500){step(1/60);if(B&&B.fly&&B.fly.to!=null&&!f){f=1;m=B.fly.to;who=DIV.d.i;if(hypot(MEN[m].x,MEN[m].z-CZ)<65.5)o.inside++;if(m==who)o.same++}if(f&&B&&B.fly&&B.fly.to==null)thr=1}if(f){o.relay++;if(G.last==4)o.four++;if(thr||G.last!=4)o.thrown++;o.t=max(o.t,k/60);if(k>=1500)o.out++}}return o}""");print('   ',r)
    check(r['relay']>=5,'nobody passes the ball on the rope');check(r['four']==0 and r['inside']==r['relay'] and r['thrown']==r['relay'] and r['same']==0 and r['out']==0,r)
TESTM="()=>{window.tm=(ov,first='bat',v=0)=>{MATCH.noBoard();VN.use(v);if(TT.sel!=ov)TT.pickTest(ov);MATCH.begin(first,true)};window.acts=()=>[...document.querySelectorAll('#sbx [data-act]')].map(b=>b.dataset.act)}"
@test
def the_laws_of_a_test_match(t): # 0.47: 4,000 matches with nothing but the laws. His numbers: follow-on 45, 90, 135, 200 and the new ball at 80 percent
    import subprocess as sp;r=sp.run(['node','days_check.js',os.path.join(ROOT,'days.js')],capture_output=True,text=True,cwd=os.path.dirname(os.path.abspath(__file__)));print('   ',r.stdout[-260:].strip());check(r.returncode==0 and 'ALL RIGHT' in r.stdout,(r.stdout+r.stderr)[-500:])
@test
def a_test_match_goes_to_its_end(t): # 0.47: all four lengths, both sides first. Every innings ends with a board, every match with a result that fits the scores
    g=t.page(2,team=True);g.evaluate(TESTM);r=g.evaluate("""()=>{const o=[],bad=[];for(const ov of[20,40,60,90])for(let i=0;i<8;i++){tm(ov,i%2?'bat':'bowl');const n=[];let k=0;while(G.st!='end'&&k++<12){MATCH.simulate();if(G.st=='end')break;if($('sb').hidden){bad.push('no board '+ov);break}n.push($('sbt').textContent);MATCH.shut()}const q=TT.t&&TT.t.res;if(!q)bad.push('no result '+ov+' '+G.st);else{const a=DAYS.total(TT.t,'bat'),b=DAYS.total(TT.t,'bowl'),T=$('ttl').textContent;if(q.win=='bat'&&!(a>b&&/won/.test(T))||q.win=='bowl'&&!(b>a&&/lost/.test(T))||q.draw&&!/drawn/.test(T)||q.tie&&!/tied/.test(T))bad.push(T+' '+a+' '+b);TT.t.cards.concat(G.card).forEach((c,j)=>{const I=TT.t.I[j];if(I&&(I.runs!=c.runs||I.wk!=c.wk||I.balls!=c.balls))bad.push('card '+j+' '+[I.runs,c.runs,I.wk,c.wk,I.balls,c.balls])});if(/NaN|undefined|null/.test($('sub').textContent))bad.push($('sub').textContent)}o.push(ov+' '+(q?q.draw?'draw':q.what||'tie':'-'))}return{bad,o}}""");print('   ',r['o']);check(not r['bad'],r['bad'][:5]);check(g.evaluate('G.ov')==2,'the usual match length is not back')
@test
def a_test_match_is_saved_after_each_ball(t): # 0.47: every ball is played, so nobody finishes it at one go. Real balls, then the page is closed and opened again
    g=t.page(2,team=True);g.evaluate(TESTM);g.evaluate("()=>{window.tsee=()=>JSON.stringify([G.runs,G.wk,G.balls,G.side,G.target,G.max,TT.t.day,TT.t.d,TT.t.inn,TT.t.age,TT.t.I,TT.t.cards.map(c=>c.runs),G.card.bat,G.card.bowl,G.on])}")
    for where in('play','next'):
        g.evaluate("w=>{tm(20,'bat');if(w=='next'){MATCH.simulate();MATCH.shut();MATCH.simulate();}}",where);print('   ',where,g.evaluate("[G.st,$('sbt').textContent,(localStorage.nn_inn||'none').length]"))
        if where=='next':was=None # closed on the board between two innings
        else:g.evaluate("()=>{let n=0;const d0=document.body.className;while((G.balls<8||G.st!='run')&&n++<60000){if(!$('sb').hidden)MATCH.shut();if(!$('pk').hidden)$('pkl').firstChild.click();if(G.st=='run'&&!G.aim&&D!=window.dd&&D.t>-.05){window.dd=D;swing(-40)}if((G.st=='hold'||G.st=='scene')&&G.q[0]&&G.t>.2)G.t=99;step(1/60)}}");was=g.evaluate('tsee()')
        g.reload(wait_until='domcontentloaded');g.wait_for_function(WAIT,timeout=120000);g.evaluate("()=>{frozen=1;CM.st.on=false;window.$=i=>document.getElementById(i)}");tx=g.text_content('#rs');check('Test match, day' in tx and not g.evaluate("$('rs').hidden"),f'no match to go on with: {tx}');g.evaluate(TESTM);g.evaluate("()=>{window.tsee=()=>JSON.stringify([G.runs,G.wk,G.balls,G.side,G.target,G.max,TT.t.day,TT.t.d,TT.t.inn,TT.t.age,TT.t.I,TT.t.cards.map(c=>c.runs),G.card.bat,G.card.bowl,G.on])}");g.evaluate("$('rs').click()");g.wait_for_function("document.body.className=='play'");now=g.evaluate('tsee()')
        if was:print('   ',now[:60]);check(was==now,f'{was[:300]} became {now[:300]}')
        else:z=g.evaluate("[TT.t.inn,G.runs,G.balls,TT.t.cards.length,G.side==(DAYS.cur(TT.t).side=='bat'?'bat':'bowl')]");print('   ',z);check(z==[3,0,0,2,True],f'the third innings does not begin {z}')
        g.evaluate("()=>{let k=0;while(G.st!='end'&&k++<12){MATCH.simulate();if(G.st!='end')MATCH.shut()}}");check(g.evaluate('!!TT.t.res'),'it cannot be finished')
@test
def what_a_test_captain_may_do(t): # 0.47: declare, make them follow on, take the new ball, and a day that ends early in bad light
    g=t.page(2,team=True);g.evaluate(TESTM)
    r=g.evaluate("""()=>{const o={};tm(20,'bat');let n=0;while($('sb').hidden&&n++<30)MATCH.simulate((floor(G.balls/6)+1)*6);o.lunch=[$('sbt').textContent,acts()];document.querySelector('[data-act=declare]').click();o.dec=[$('sbt').textContent,$('sbx').textContent,TT.t.I[0].end];MATCH.shut();o.bowl=[G.side,TT.t.inn,G.runs];
      // they are all out far behind: follow on
      tm(20,'bat');const T=TT.t;Object.assign(T.I[0],{runs:300,wk:9,balls:60});Object.assign(G.card,{runs:300,wk:9,balls:60});G.runs=300;G.wk=9;G.on=[9,10];G.nx=11;let k=0;while($('sb').hidden&&k++<40)MATCH.simulate();MATCH.shut();Object.assign(TT.t.I[1],{runs:20,wk:9});Object.assign(G.card,{runs:20,wk:9});G.runs=20;G.wk=9;G.on=[9,10];G.nx=11;k=0;while($('sb').hidden&&k++<40)MATCH.simulate();o.fo=acts();document.querySelector('[data-act=make]').click();o.fo2=[G.side,TT.t.inn,TT.t.fo,TT.title().join()];
      // the old ball is due
      tm(20,'bowl');TT.t.age=96;TT.t.d=30;G.balls=30;TT.t.at=0;MATCH.board('over');o.nb=acts();const a0=TT.swing();document.querySelector('[data-act=take]').click();o.age=[TT.t.age,a0<TT.swing()];MATCH.shut();
      // bad light
      tm(40,'bowl');TT.t.wx=null;TT.t.sky='rain';TT.t.d=39*6;G.balls=39*6;o.dark=(()=>{for(let i=0;i<60;i++){TT.t.d=39*6;TT.t.day=1;TT.t.ev=[];if(TT.over()&&/Bad light/.test($('sbt').textContent))return[$('sbt').textContent,TT.t.day,TT.t.d];MATCH.noBoard();G.hold=false}return 0})();return o}""");print('   ',r)
    check(r['lunch'][0]=='Lunch, day 1' and r['lunch'][1]==['declare'],r['lunch']);check(r['dec'][2]=='declared' and 'declared at' in r['dec'][1] and r['bowl']==['bowl',2,0],r);check(r['fo']==['make'] and r['fo2'][:3]==['bowl',3,1] and 'follow on' in r['fo2'][3],r['fo2']);check(r['nb']==['take'] and r['age']==[0,True],r['age']);check(r['dark'] and r['dark'][0]=='Bad light, day 1' and r['dark'][1:]==[2,0],r['dark'])
@test
def white_clothes_and_a_worn_pitch_only_in_a_test(t): # 0.47: and none of it in the gully or in a short match
    g=t.page(2,team=True);g.evaluate(TESTM);r=g.evaluate("""()=>{const q=()=>[MEN[5].kit[0]>.5&&MEN[5].kit[3]>.5,OURS[0][0]>.5,+TT.look().toFixed(1)],o={};tm(40,'bat');o.bat=q();tm(40,'bowl');o.bowl=q();TT.t.day=5;o.five=TT.look();TT.pickTest(40);G.ov=5;MATCH.begin('bat',true);o.short=[...q(),TT.on()];TT.pickTest(40);VN.use(5);MATCH.begin('bat',true);o.gully=[...q(),TT.on()];return o}""");print('   ',r);check(r['bat']==[True,True,1] and r['bowl']==[True,True,1] and r['five']==5,r);check(r['short']==[False,False,0,False] and r['gully']==[False,False,0,False],r)
@test
def the_talk_is_true_in_a_test_match(t): # 0.47: no welcome on the third day, nobody is too slow, and the runs an over are no reason to worry or to be calm
    g=t.page(2,team=True);g.evaluate(TESTM);r=g.evaluate("""()=>{const o={};const ask=()=>{SPOT.M={n:0,b:0,said:{},at:-9,num:99,fld:null,ph:null};return SPOT.now()};const A=()=>{G.log=[0,0,0,0,0,0];G.br=12;G.bb=30;return ask()};
      tm(40,'bat');G.balls=30;o.quiet=A();o.slow=SPOT.talks('serious').filter(k=>/^slow/.test(k));MATCH.simulate();MATCH.shut();MATCH.simulate();MATCH.shut();MATCH.simulate();if(G.st!='end'){MATCH.shut();o.inn=TT.t.inn;o.mode=G.mode;G.balls=12;G.target=90;G.runs=20;o.chase=A().filter(k=>/easy|hard|stuck/.test(k))}
      const old=CM.st.on;let said=0;CM.st.on=true;TT.pickTest(40);G.ov=5;VN.use(0);MATCH.begin('bat',true);G.balls=18;o.short=A();return o}""");print('   ',r);check('stuck' not in r['quiet'] and not r['slow'] and not r.get('chase'),r);check('stuck' in r['short'],'the short match has lost its own talk')
@test
def rain_in_a_test_only_costs_overs(t): # 0.47, asked for by the owner: rain, but no Duckworth-Lewis. The day gets shorter, and no target, follow-on or total ever changes
    g=t.page(2,team=True);g.evaluate(TESTM);r=g.evaluate("""()=>{const o={bad:[]};RAIN.sky='rain';tm(20,'bat');o.kinds=TT.t.wx.map(d=>!!d.L);for(const k of['sunny','cloudy','random','rain']){RAIN.sky=k;let w=0;for(let i=0;i<60;i++){tm(20,'bat');w+=TT.t.wx.filter(d=>d.L).length;if(G.mt.rn)o.bad.push('Duckworth-Lewis is there')}o[k]=w/60}
      RAIN.sky='rain';tm(20,'bat');TT.t.wx[0]={k:'rain',at:.01,L:.3};const T=TT.t;let k=0;MATCH.simulate(6);o.over=[true,$('rnh').textContent,$('rnp').hidden,TT.t.d,G.max==DAYS.ballsLeft(TT.t)+DAYS.cur(TT.t).balls];RAIN.news();o.say=$('rnb').textContent;RAIN.back();o.after=[$('rnp').hidden,G.st];o.then=$('sbt').textContent;MATCH.shut();
      // a whole match in the rain: the target is what the runs say
      for(let i=0;i<12;i++){tm(20,i%2?'bat':'bowl');let n=0;while(G.st!='end'&&n++<12){MATCH.simulate();if(G.st=='end')break;if(!$('rnp').hidden)o.bad.push('rain panel');MATCH.shut();const t=TT.t;if(t.inn==4&&G.target!=DAYS.target(t))o.bad.push('target '+G.target+' '+DAYS.target(t))}if(!TT.t.res)o.bad.push('no result');if(/Duckworth/.test(document.querySelector('#rnb').textContent))o.bad.push('DLS text')}return o}""");print('   ',r)
    check(not r['bad'],r['bad'][:4]);check(r['sunny']==0 and .3<r['random']<2 and 1.5<r['rain']<4.2,r);check(r['over'][0] and r['over'][1]=='Rain stops play' and not r['over'][2] and r['over'][3]==42 and r['over'][4],r['over']);check('6 overs are lost' in r['say'] and 'target stays' in r['say'] and r['after']==[True,'run'] and r['then']=='Lunch, day 1',r)
@test
def everybody_can_read_the_rules_of_a_test(t): # 0.47, asked for by the owner: in the settings, at the toss and behind the pause button, with the numbers of this length, and on the board: the runs that avoid the follow-on
    g=t.page(2,team=True);g.evaluate(TESTM);r=g.evaluate("""()=>{const o={};for(const[ov,f,n]of[[20,45,16],[40,90,32],[60,135,48],[90,200,72]]){if(TT.sel!=ov)TT.pickTest(ov);menuUI();const a=$('tmr').textContent;MATCH.toss();const b=$('tsr').textContent;o[ov]=[a==b,a.includes(f+' runs or more'),a.includes('after '+n+' overs'),!$('tsr').hidden&&$('tsr').open,!$('tmr').hidden];$('ts').hidden=true}
      tm(40,'bat');TT.pause();o.pause=[!$('pz5').hidden,$('pz5').textContent.includes('90 runs or more')];MATCH.simulate();o.board=$('sbx').textContent;o.need=DAYS.cur(TT.t).runs-89;MATCH.shut();TT.pickTest(40);menuUI();MATCH.toss();o.short=[$('tmr').hidden,$('tsr').hidden];return o}""");print('   ',{k:v if k!='board' else v[:120] for k,v in r.items()})
    for k in('20','40','60','90'):check(all(r[k]),(k,r[k]))
    check(all(r['pause']) and all(r['short']),r);check(f"need {r['need']} run" in r['board'] if r['need']>0 else 'follow-on' not in r['board'],r['board'][:300])
@test
def every_line_for_the_test_match_is_recorded(t): # 0.47: 8 moments, two halves, five languages, six styles
    import struct as st_,os as o_;miss=[];n=0;root=o_.path.join(ROOT,'voices')
    for l in('en','hi','bho','pan','har'):
        for s in('serious','boring','argue','funny','cuss','romance'):
            b=open(o_.path.join(root,f'more-{l}-{s}.bin'),'rb').read();h=st_.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h])
            for e in('pause','stumps','newball','worn','declare','follow','dark','draw'):
                for w in(0,1):
                    k=f'{w}tst-{e}-{w}';n+=1
                    if ix.get(k,[0,0])[1]<2000:miss.append((l,s,k))
    print('   ',n,'clips');check(not miss,miss[:5])
@test
def five_animals_live_in_the_village(t): # 0.47, asked for by the owner: not only a cow. They take turns, and only there
    g=t.page(2,team=True);r=g.evaluate("""async()=>{const b=new Uint8Array(await(await fetch('tales/ground.bin')).arrayBuffer()),n=new DataView(b.buffer).getUint32(0,true),ix=JSON.parse(new TextDecoder().decode(b.slice(4,4+n)));return[GS.ANI.length,GS.ANI.every(a=>ix['ani-'+a]&&ix['ani-'+a][1]>5000),!!ix.field]}""");check(r==[5,True,True],r)
    r=g.evaluate("""async()=>{audio();await GS.load();for(let i=0;i<80&&!GS.has('ani-hen');i++)await new Promise(r=>setTimeout(r,100));if(!GS.has('ani-hen'))return null;const go=async v=>{VN.use(v);MATCH.begin('bat',true);G.st='hold';G.q=[{d:1e9,f:()=>null}];for(let i=0;i<4;i++){GS.bed(.03)}GS.log.length=0;for(let i=0;i<900;i++)GS.village(.2);return GS.log.filter(x=>x.startsWith('ani'))};const a=await go(3),c=await go(0);return{a,c}}""")
    if r is None:print('    no sound on this computer, only the recordings were looked at');return
    print('   ',r['a'][:12]);check(len(set(r['a']))==5 and all(x!=y for x,y in zip(r['a'],r['a'][1:])) and 8<len(r['a']),r['a']);check(not r['c'],'animals in the city')
@test
def the_talk_does_not_repeat_itself(t): # 0.45.5, reported by the owner: the same lines again and again. Seven to nine exchanges for every kind of ball, and all of them come round before one comes back
    g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(LINES);r=g.evaluate("""()=>{VN.use(0);G.ov=20;TEAM.on=true;TEAM.sync();MATCH.begin('bat',true);const o={};for(const[n,last]of[['four',4],['six',6],['dot',0],['runs',1],['out','W']])for(const s of['argue','romance']){HUMAN.forget();HUMAN.reset();G.mode='set';G.balls=8;G.runs=5;G.br=5;G.last=last;G.log=[1,4,0,2,last];W=null;const a=[];for(let i=0;i<60&&a.length<9;i++){const x=SPOT.talk('hi',s);if(x){const k=x[0].sp;if(k.includes('-'+n+'-'))a.push(k)}}o[s+n]=[a.length,new Set(a).size]}return o}""");print('   ',r);check(all(a>=7 and a==b for a,b in r.values()),f'a line came back too early {r}')
@test
def the_tournament_is_announced_and_its_talk_is_true(t): # 0.45.5, wished for by the owner: which tournament, which stage, and what is happening in this match
    g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(LINES);r=g.evaluate("""()=>{VN.use(0);G.ov=5;TEAM.on=true;TEAM.sync();MATCH.begin('bat',true);const o={},ask=(w,n=40)=>{const a=new Set();for(let i=0;i<n;i++){HUMAN.forget();HUMAN.reset();const x=SPOT.league('en','funny',w);if(x){if(x[0].who!=0||x[1].who!=1||!x[0].duo)a.add('order');a.add(x[0].sp.replace(/^0?lg-funny-/,'').replace(/-0$/,''))}}return[...a].sort()};
      G.mt.cup=null;o.none=ask('open').concat(ask());HUMAN.forget();o.plain=0;G.last=4;G.log=[4];for(let i=0;i<200;i++){HUMAN.forget();const x=SPOT.talk('en','funny');if(x&&/lg-/.test(x[0].sp))o.plain++}
      for(const k of['mpl','shd']){o[k]=[0,1,2,3,4].map(n=>{G.mt.cup={k,n};return ask('open').join()})}
      G.mt.cup={k:'mpl',n:1};const sit=(side,mode,last,runs,balls,target)=>{G.side=side;G.mode=mode;G.last=last;G.runs=runs;G.balls=balls;G.max=30;G.target=target;return ask().join()};
      o.out=sit('bat','set','W',10,9,0);o.big=sit('bat','set',6,10,9,0);o.theirs=sit('bowl','set','W',10,9,0);o.theirsix=sit('bowl','set',6,10,9,0);o.open=sit('bat','set',1,10,9,0);o.ahead=sit('bat','chase',1,30,15,36);o.behind=sit('bat','chase',1,5,15,60);o.bowlahead=sit('bowl','chase',1,5,15,60);o.bowlbehind=sit('bowl','chase',1,30,15,36);o.even=sit('bat','chase',1,20,15,45);
      let n=0;G.side='bat';G.last=4;for(let i=0;i<400;i++){HUMAN.forget();const x=SPOT.talk('en','funny');if(x&&/lg-/.test(x[0].sp))n++}o.share=n/400;G.mp=1;o.friend=ask('open').concat(ask());G.mp=0;return o}""");print('   ',r)
    check(r['none']==[] and r['plain']==0 and r['friend']==[],'tournament talk outside a tournament')
    for k in('mpl','shd'):check(r[k]==[f'{k}-open-0',f'{k}-open-1',f'{k}-open-1',f'{k}-semi-0',f'{k}-final-0'],r[k])
    check(r['out']=='mpl-out-0' and r['big']=='mpl-big-0' and r['ahead']=='mpl-ahead-0' and r['behind']=='mpl-behind-0' and r['bowlahead']=='mpl-ahead-0' and r['bowlbehind']=='mpl-behind-0',r);check(r['theirs']==r['theirsix']==r['open']==r['even']=='',f'said when it is not true {r}');check(.15<r['share']<.55,r['share'])
@test
def jokes_and_the_tournament_in_the_breaks(t): # 0.45.5: jokes have gone missing before. They are told, all ten before one comes back, and a tournament brings its own people
    for l,s,c in(('en','argue',None),('hi','funny','mpl'),('bho','cuss','shd')):
        g=spot_page(t);g.evaluate(SPOTTED);g.evaluate(NAT);g.evaluate(HEAR);g.evaluate(LINES)
        r=g.evaluate("""async([l,s,c])=>{const f=SPOT.facts;HUMAN.over=()=>.6;HUMAN.rest=()=>{};SAID.length=0;DUR=2;await box(s,l);if(c)G.mt.cup={k:c,n:1};await zz(60);const t0=performance.now();while(performance.now()-t0<60000&&new Set(SAID.filter(x=>x.tp&&/joke-/.test(x.tp[1])).map(x=>x.tp[1].split('-')[2])).size<10){HUMAN.quiet=0;await zz(4)}const o=SAID.filter(x=>x.tp).map(x=>[x.who,x.tp[0],x.tp[1]]);$('quit').click();return o}""",[l,s,c])
        J=[x for x in r if 'joke-' in x[2]];A=[x for x in r if '-art-' in x[2]];ids=[x[2].split('-')[2] for x in J if x[0]==0];print('   ',l,s,c,len(r),'lines, jokes',ids,'tournament',len(A))
        check(len(set(ids[:10]))==10,f'{l} {s}: jokes missing or told twice {ids}');check(all(a[0]==0 and b[0]==1 and a[2][1:-1]==b[2][1:-1] for a,b in zip(J[::2],J[1::2])),f'{l} {s}: a joke without its answer');check(all(x[1]==f'more-{l}-{s}' for x in J+A),f'{l} {s}: wrong pair')
        check(bool(A)==bool(c) and all(f'-{c}-' in x[2] for x in A),f'{l} {s}: tournament stories {A[:3]}');t.close()
@test
def nobody_plays_on_in_the_rain(t): # 0.45.3, from a picture of the owner: 95 per cent, drops falling, and the next ball was bowled all the same. Also when a wicket falls on the ball before
    g=t.page(2);r=g.evaluate("""()=>{const out=[];CM.st.on=false;for(const[ven,side,wk]of[[0,'bat',0],[1,'bat',1],[1,'bowl',0],[2,'bat',1],[3,'bowl',1]]){VN.use(ven);TEAM.on=true;TEAM.sync();RAIN.sky='rain';G.ov=10;MATCH.begin(side,true);const m=G.mt.rn;m.plan.length=1;Object.assign(m.plan[0],{i:1,b:8,L:2,done:0});G.balls=5;G.card.balls=5;const o={ven,side,wk,wet:0,at:null,high:0};let n=0;
        while(!RAIN.live&&n++<40000&&G.st!='end'){if(G.balls<8){if(G.st=='run'&&D){W=null;const last=G.balls==7&&wk;result(last?'W':0,last?'BOWLED':'NO RUN','',last?'out':'')}}G.sk=1;WKT_();step(1/30);if(!RAIN.live){o.wet=Math.max(o.wet,S.pour||0);o.high=Math.max(o.high,RAIN.chance());if(G.balls>8)break}}
        o.at=G.balls;o.live=!!RAIN.live;o.walk=wk;for(let i=0;i<90;i++)step(1/30);o.pour=S.pour;o.panel=!$('rnp').hidden;const b=G.balls;for(let i=0;i<300;i++)step(1/30);o.still=G.balls==b;out.push(o);$('quit').click()}return out}""".replace('WKT_()',"(CO.picking&&!$('pk').hidden&&document.querySelector('#pkl button')&&document.querySelector('#pkl button').click())"));print('   ',r)
    for x in r:check(x['live'] and x['at']==8 and x['wet']<.01 and x['pour']>.5 and x['panel'] and x['still'] and x['high']>=85,x)
@test
def rain_stops_play_and_duckworth_lewis_sets_the_target(t): # real balls are bowled until the rain comes, in the first innings and in the chase
    for ven,first in((0,'bat'),(1,'bowl'),(4,'bat')):
        g=t.page(2);r=g.evaluate("""o=>{const out={dry:0,stops:[],inn2:null};VN.use(o.ven);RAIN.sky='rain';G.ov=5;MATCH.begin(o.first,true);const m=G.mt.rn;m.plan.length=1;m.plan.push({i:2,b:6,L:1});let n=0,seen=0,gone=0,was=0;
          const table=()=>[DLS.left(30,10-min(10,WK())),DLS.left(G.mt.rn.n2,10-min(10,WK()))];
          while(G.st!='end'&&n++<200000){
            if(RAIN.live){const L=RAIN.live;if(!seen){seen=1;out.stops.push({inn:G.mt.inn,ball:G.balls,due:m.plan.find(e=>e.done&&!e.told)?.b,panel:!$('rnp').hidden,k:L.o.k,was:L.o.was,now:G.max,t0:L.o.tgt0,t1:G.target,runs:G.mt.c1?G.mt.c1.runs:null,R1:L.o.R1,R2:L.o.R2});m.plan.filter(e=>e.done).forEach(e=>e.told=1);const b=G.balls,w=G.st;for(let i=0;i<120;i++)step(1/60);out.stops[out.stops.length-1].still=G.balls==b;out.stops[out.stops.length-1].pour=S.pour;if(RAIN.live&&!RAIN.live.k)RAIN.news();out.stops[out.stops.length-1].words=$('rnp').textContent}
              $('rng').click();continue}
            seen=0;if(!m.plan.some(e=>!e.done&&e.i==G.mt.inn&&e.b-G.balls<=2)&&S.pour>.02&&(gone+=1/60)>4)out.dry++;if(S.pour<=.02)gone=0;
            if(CO.picking){$('pkl').lastChild.click();continue}if(G.hold){$('sbt').textContent=='Innings break'?$('sbg').click():MATCH.shut();continue}
            if(G.side=='bowl'&&G.aim&&MATCH.phase=='aim'){MATCH.pickBall('none',1);MATCH.aim={x:0,z:5};MATCH.go()}if(MATCH.phase=='meter'&&random()<.06)MATCH.release();
            if(FT.now){FT.now.skip();continue}if((G.st=='hold'||G.st=='scene')&&G.q[0]&&!G.q[0].mini&&G.t>.25)G.t=99;step(1/60)}
          out.end=G.st;out.line=$('sub').textContent;out.title=$('ttl').textContent;out.n2=m.n2;return out}""",{'ven':ven,'first':first});print('   ',ven,first,json.dumps({**r,'stops':[{k:v for k,v in s.items() if k!='words'} for s in r['stops']]}))
        check(r['end']=='end','the match did not finish');check(r['stops'] and r['stops'][0]['inn']==1,'rain did not stop the first innings');a=r['stops'][0]
        check(all(s['panel'] and s['still'] for s in r['stops']),'play went on while it rained');check(a['now']<a['was'],'no overs were lost');check(r['dry']==0,'it rained on while they played')
        chase=[s for s in r['stops'] if s['inn']==2]
        for s in chase:
            if s['k']!='target':continue
            S,A,B=s['runs'],s['R1'],s['R2'];want=int((S if abs(A-B)<1e-6 else S*B/A if B<A else S+(B-A)*245/100)+1+1e-9);check(s['t1']==want,f'the target is {s["t1"]}, Duckworth-Lewis says {want}');check('Duckworth-Lewis' in s['words'],'the screen does not say who set the target')
        check(ven==4 or a['pour']>.3,'the rain cannot be seen');check('DLS' in r['line'] or r['title'] in('No result',),f'the result does not mention DLS: {r["line"]}');g.close()
@test
def wind_and_snow_change_the_ball(t):
    g=t.page(2);r=g.evaluate("""()=>{const fly=k=>{RAIN.sky=k;MATCH.begin('bat',true);const p=[0,1,0],v=[0,18,16],s={air:true};let n=0;while(n++<900){advance(p,v,s,1/60);if(n>20&&p[1]<.1)break}const a=p.slice();const q=[0,0,0],u=[0,0,20],z={air:false};for(let i=0;i<600;i++)advance(q,u,z,1/60);$('quit').click();return[a,q[2],G.mt]};VN.use(1);const S0=fly('sunny'),W=fly('windy'),N=fly('snow');VN.use(4);const M=fly('windy'),M0_=fly('sunny');return{blown:hypot(W[0][0]-S0[0][0],W[0][2]-S0[0][2]),mars:hypot(M[0][0]-M0_[0][0],M[0][2]-M0_[0][2]),roll:S0[1],snow:N[1],rollw:W[1]}}""");print('   ',r)
    check(3<r['blown']<14 and 3<r['mars']<34,f'the wind is wrong {r}');check(r['snow']<r['roll']*.65 and abs(r['rollw']-r['roll'])<.01,f'snow should slow the ball, wind should not {r}')
@test
def random_weather_picks_them_all(t):
    g=t.page(2);r=g.evaluate("""()=>{const o={};for(const v of[1,4]){VN.use(v);for(const p of[0,50,100]){RAIN.sky='random';RAIN.pct=p;const c={};for(let i=0;i<120;i++){const k=RAIN.make().k;c[k]=(c[k]||0)+1}o[v+' '+p]=c}}RAIN.shared={p:50,k:'random',s:12345};const a=RAIN.make();RAIN.shared={p:50,k:'random',s:12345};const b=RAIN.make();return{o,same:JSON.stringify(a)==JSON.stringify(b)}}""");o=r['o'];print('   ',o)
    check(set(o['1 50'])=={'sunny','cloudy','rain','windy','snow'},str(o));check(set(o['1 100'])=={'rain'} and 'rain' not in o['1 0'],str(o));check(all('snow' not in o[k] for k in o if k[0]=='4'),'snow on Mars');check(r['same'],'two phones would see different weather')
@test
def class_stays_dry(t):
    g=klass(t);r=g.evaluate("()=>{RAIN.sky='rain';RAIN.pct=100;run(4);return[S.wet,S.pour,S.snow,S.wind,RAIN.kind]}");check(not any(r),f'weather in the class {r}')
@test
def funny_scenes_run_and_finish(t):
    g=t.page(2)
    for v,L in((1,('crab','wave')),(3,('cow','uncle','chai'))):
        g.evaluate("v=>{if(document.body.className!='menu')$('quit').click();VN.use(v);G.ov=2;MATCH.begin('bat',true);run(2.6)}",v)
        for e in L:check(g.evaluate("e=>{let f=0;home();G.st='hold';G.t=0;S.ball.p=[40,0,50];G.q=[FUN.EV[e]()];G.fin=()=>{f=1};let n=0;while(!f&&n++<600){step(1/60);if(n%60==0){fr=0;render()}}return f&&gl.getError()==0&&S.ball.on==0}",e),e+' did not finish')
@test
def funny_scenes_come_at_the_right_time(t):
    g=t.page(2);r=g.evaluate("""()=>{const o={},go=(v,r,b)=>{VN.use(v);G.ov=5;MATCH.begin('bat',true);run(.5);G.balls=b;G.wk=0;const q=[];FUN.after(r,q);const n=q.length;$('quit').click();return n};o.crab=go(1,4,2);o.beachDot=go(1,0,2);o.uncle=go(3,6,2);o.chai=go(3,0,3);o.himalaya=go(2,4,3)+go(2,6,3);o.mars=go(4,4,3);VN.use(3);MATCH.begin('bat',true);o.cow=!!FUN.interval();$('quit').click();VN.use(2);MATCH.begin('bat',true);o.cowElse=!!FUN.interval();return o}""")
    check(r=={'crab':1,'beachDot':0,'uncle':1,'chai':1,'himalaya':0,'mars':0,'cow':True,'cowElse':False},r)
@test
def arena_lights_go_out_and_come_back(t):
    g=t.page(2);r=g.evaluate("()=>{VN.use(0);G.ov=2;MATCH.begin('bat',true);run(1);const a=S.dark||0;G.balls=3;run(1);const b=S.dark;fr=0;render();G.balls=5;run(1.5);return[a,b,S.dark,gl.getError()]}");check(r[0]==0 and r[1]>.95 and r[2]<.05 and r[3]==0,r)
@test
def arena_drone_stops_some_big_hits(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);G.ov=20;MATCH.begin('bat',true);let seen=0,hit=0,n=0;for(let i=0;i<120;i++){G.balls=0;G.wk=0;G.q=[];newBall();let k=0;while(D.t<tz(D,.56)-LEAD)step(1/60);G.loft=true;swing((random()-.5)*30);while(G.st!='field'&&k++<40)step(1/60);if(G.st!='field')continue;n++;if(!FUN.dr)continue;seen++;const d=FUN.dr;k=0;while(G.st=='field'&&!d.hit&&k++<200)step(1/60);if(d.hit){hit++;if(!B.first)return'a ball off the drone can still be caught'}}return[n,seen,hit]}""");check(isinstance(r,list) and .03*r[0]<=r[1]<=.4*r[0] and r[2]>=.6*r[1],r)
@test
def umpires_dress_for_the_ground(t):
    g=t.page(2);r=g.evaluate("()=>[0,1,2,3,4,5,0].map(v=>{VN.use(v);MATCH.begin('bat',true);run(1);fr=0;render();fr=0;render();const o=twins().filter(x=>x.pl&&x.pl.ump).map(x=>x.pl.ump);$('quit').click();return o.join()})");check(r==['','2','','','3,3','1',''],f'who is umpiring where: {r}');check(g.evaluate('gl.getError()')==0,'WebGL error')
@test
def everybody_bounces_the_same_on_mars(t):
    g=t.page(2);r=g.evaluate("""()=>{const go=v=>{VN.use(v);G.ov=5;MATCH.begin('bat',true);const o={bat:0,mate:0,field:0,drop:0,bowl:0};for(let k=0;k<10;k++){G.wk=0;G.balls=0;G.q=[];newBall();while(D.t<tz(D,.56)-LEAD){step(1/60);if(D.t>-RUNUP+.4)o.bowl=max(o.bowl,MEN[0].y||0)}G.loft=false;swing([20,-30,45,-50][k%4]);let n=0;while(G.st!='field'&&n++<90)step(1/60);if(G.st!='field')continue;runCall();let p=0;for(let i=0;i<150&&G.st=='field';i++){step(1/60);if(RN.used){o.drop=max(o.drop,p-star.y);p=star.y}o.bat=max(o.bat,star.y||0);o.mate=max(o.mate,MEN[PT].y||0);for(const q of MEN)if(FI(q.i)&&q.st=='go'&&!q.air)o.field=max(o.field,q.y||0)}}$('quit').click();return o};return[go(4),go(0)]}""")
    m,e=r;check(all(.6<m[k]<.9 for k in('bat','mate','field','bowl')),f'bounces differ on Mars {m}');check(m['drop']<.06,f"the batter drops {m['drop']:.2f} m in one frame");check(all(e[k]==0 for k in('bat','mate','field','bowl')),f'somebody bounces on Earth {e}')
@test
def mars_floats_in_a_challenge_too(t):
    g=t.page(2);r=g.evaluate("""()=>{const J=()=>{let a=0,f=0,up=0,run=0,best=0;for(let k=0;k<4;k++){newBall();while(D.t<tz(D,.56)-LEAD)step(1/60);G.loft=false;swing([35,-35,20,-20][k]);let n=0;while(G.st!='field'&&n++<90)step(1/60);if(G.st!='field')continue;runCall();for(let i=0;i<130&&G.st=='field';i++){step(1/60);a=Math.max(a,star.y||0);for(const q of MEN)if(q.st=='go')f=Math.max(f,q.y||0);if(star.y>.08){run++;best=Math.max(best,run)}else run=0}}return[a,f,best/60]};
      VN.use(4);G.ov=2;MATCH.begin('bat',true);const m=J();$('quit').click();VN.use(4);DUEL.set(2);const c=J(),fall=VN.fall();$('quit').click();VN.use(0);MATCH.begin('bat',true);return[m,c,J(),fall]}""");print('   ',r)
    for q in r[:2]:check(q[0]>.6 and q[1]>.6 and .5<q[2]<1.6,f'no low gravity in the way they run on Mars: {q}')
    check(r[2][0]==r[2][1]==0,'somebody floats on Earth');check(abs(r[3]-9.81)<.01,'a challenge must keep the same ball for everybody')
# ---------- the commentary
BOX="""window.CHATFREE=1;window.SAID=[];CM.st.on=true;REC.has=()=>true;REC.init=async()=>true;REC.warm=()=>{};REC.stop=()=>{};window.MISS=null;window.DUR=25;REC.say=async t=>{await new Promise(r=>setTimeout(r,DUR));if(MISS&&MISS(t))return'skip';SAID.push({who:t.who,sk:t.sk||'',k:t.k,chat:!!t.chat,raw:t.raw.join(' '),at:performance.now(),run:G.st});return'ok'};
window.zz=ms=>new Promise(r=>setTimeout(r,ms));window.box=async(style,lang)=>{CM.st.style=style;CM.st.lang=lang;SAID.length=0;VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);await zz(80);G.st='hold';G.q=[{d:1e9,ask:1}];D=null};window.ends=k=>{CM.say(k,/six|four|out|drop/.test(k))};0"""
STYLES=('romance','argue','funny','cuss','boring')
@test
def commentary_stories_run_in_order_and_survive_every_ball(t):
    for lang in('en','hi'):
        for s in STYLES if lang=='en' else('romance','cuss'):
            g=t.page(2);g.evaluate(BOX);r=g.evaluate("""async([s,l])=>{await box(s,l);for(const k of['dot','four','runs','six','dot','out','drop','runs']){await zz(s=='boring'?3300:1100);ends(k)}await zz(s=='boring'?2500:1000);$('quit').click();return SAID}""",[s,lang]);S=[x for x in r if x['chat'] and x['sk']];check(len(S)>=(4 if s=='boring' else 12),f'{lang} {s}: only {len(S)} story lines {r}')
            last=None
            for x in S:
                i,k=x['sk'][1:].split('-');i,k=int(i),int(k);check(x['who']==k%2,f'the wrong person says {x}')
                if last:check((i==last[0] and k==last[1]+1) or (last[1]==15 and k==0),f'{lang} {s}: the story jumped from {last} to {(i,k)}')
                else:check(k==0,f'the story starts in the middle {x}')
                last=(i,k)
            ev=[(n,x) for n,x in enumerate(r) if x['k'] in('six','four','out','drop') and not x['chat']];check(len(ev)>=6,f'{s}: calls are missing {[x["k"] for x in r]}')
            for n,x in ev:
                if x['sk']:check(x['who']==1 and x['sk'][:-1]==x['k'] and r[n-1]['k']==x['k'] and r[n-1]['who']==0,f'{lang} {s}: Raja answers {x["sk"]} after {r[n-1]}')
            t.close()
@test
def commentary_never_answers_a_line_nobody_heard(t):
    g=t.page(2);g.evaluate(BOX);r=g.evaluate("""async()=>{await box('argue','en');MISS=t=>t.k=='four'&&t.who==0;await zz(300);ends('four');await zz(700);$('quit').click();return SAID}""");check(not any(x['k']=='four' for x in r),f'an answer to nothing {r}');check(sum(1 for x in r if x['chat'])>2,'the story did not go on')
    b=g.evaluate("""()=>{const L=REC.parts('That is gone! Somebody check if the ball has a passport!',false,{n:'Riya',f:'Riya Mehta',sex:'she'});return L.length}""");check(b>=1,'no parts')
@test
def commentary_is_quicker_and_boring_is_slow(t):
    r={}
    for s in('argue','funny','romance','boring'):
        g=t.page(2);g.evaluate(BOX);x=g.evaluate("""async s=>{DUR=20;await box(s,'en');const z0=performance.now();await zz(s=='boring'?18000:3200);while(SAID.filter(x=>x.chat).length<8&&performance.now()-z0<30000)await zz(200);$('quit').click();return SAID.filter(x=>x.chat).map(x=>x.at)}""",s);check(len(x)>2,f'{s}: nobody talked {x}');d=sorted(b-a for a,b in zip(x,x[1:]));r[s]=d[len(d)//2]-20;t.close()
    print('    gaps',{k:round(v) for k,v in r.items()});check(r['argue']<260 and r['funny']<330 and r['romance']<430,f'too much silence between them {r}');check(r['boring']>r['funny']*2.2,f'boring is not slow {r}')
@test
def commentators_are_maya_and_raja(t):
    g=t.page(2);r=g.evaluate("""()=>{const s=JSON.stringify([CM.lines(),STORY,HC]);return{old:/Kiran|Robin|किरण|रॉबिन/.test(s),now:/Maya/.test(s)&&/Raja/.test(s)&&/माया/.test(s)&&/राजा/.test(s)}}""");check(not r['old'] and r['now'],f'old names left {r}')
    b=g.evaluate("""()=>{const bad=[];for(const l of['en','hi'])for(const s of['romance','argue','funny','cuss','boring']){const q=STORY[l][s];if(q.st.length<3||q.st.some(x=>x.length%2||x.length<12))bad.push(l+s);for(const e of['six','four','out','drop','runs','dot'])if((q.ev[e]||[]).length<2)bad.push(l+s+e);for(const x of[...q.st.flat(),...Object.values(q.ev).flat()])if(l=='hi'!=/[\u0900-\u097f]/.test(x)||x.includes('{'))bad.push(x)}return bad}""");check(not b,f'stories with problems {b}')
    for l in('en','hi'):
        for s in STYLES:
            f=os.path.join(ROOT,'voices',f'story-{l}-{s}.bin')
            if os.path.exists(f):
                q=open(f,'rb').read();n=int.from_bytes(q[:4],'little');ix=json.loads(q[4:4+n]);k=g.evaluate("([l,s])=>[...STORY[l][s].st.flatMap((x,i)=>x.map((_,k)=>'s'+i+'-'+k)),...Object.entries(STORY[l][s].ev).flatMap(([e,a])=>a.map((_,i)=>e+i))]",[l,s]);miss=[x for x in k if x not in ix and not(s=='cuss' and re.match('s[3-9]',x))];check(not miss,f'{l} {s}: not recorded {miss}')
# ---------- natural commentary: whole takes only
NAT=BOX+""";Object.defineProperty(REC,'nat',{get:()=>true,configurable:true});REC.take=(p,k)=>!window.NOTAKE;REC.say=async t=>{await new Promise(r=>setTimeout(r,DUR));SAID.push({who:t.who,k:t.k,chat:!!t.chat,raw:t.raw.join(' '),n:t.raw.length,tp:t.tp||null,nm:t.nm||null,at:performance.now()});return'ok'};0"""
@test
def natural_commentary_is_whole_lines_with_names_only_at_big_moments(t):
    for lang in('en','hi'):
        for s in(*STYLES,'serious'):
            g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async([s,l])=>{const N=['Riya'],J=new Set(takeJobs(N).map(j=>j.p+j.k));await box(s,l);G.name='RIYA MEHTA';for(const k of['dot','four','runs','six','over','dot','out','newbat','drop','wide','four','six','appeal','notout','fifty','bowled','runs','win']){await zz(s=='boring'?1300:420);ends(k)}await zz(900);$('quit').click();return SAID.map(x=>({...x,job:!!x.tp&&J.has(x.tp.join(''))}))}""",[s,lang])
            check(len(r)>12,f'{lang} {s}: hardly anybody talks {len(r)}');bad=[x for x in r if not x['tp'] or x['n']!=1 or not x['job'] or '{' in x['raw'] or not x['chat'] and re.search(r'\d',x['raw'])];check(not bad,f'{lang} {s}: not one whole recording {bad[:3]}')
            nm=[x for x in r if re.search(r'\bRiya\b|(?<![\u0900-\u097f])रिया(?![\u0900-\u097f])',x['raw'])];check(all(x['k'] in('six','four','out','bowled','newbat','fifty','ton','start') for x in nm),f'{lang} {s}: a name at an ordinary moment {nm}')
            t.close()
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async()=>{await box('funny','en');G.name='RIYA MEHTA';for(let i=0;i<14;i++){await zz(450);ends(i%2?'six':'four')}const a=SAID.filter(x=>/Riya/.test(x.raw)).length;NOTAKE=1;await zz(1200);SAID.length=0;for(let i=0;i<8;i++){await zz(450);ends('six')}const b=SAID.filter(x=>/Riya/.test(x.raw)).length,c=SAID.filter(x=>x.k=='six').length;$('quit').click();return[a,b,c]}""");print('    names',r);check(r[0]>2,'the name is never called at a boundary');check(r[1]==0 and r[2]>5,f'a name without a recording must give way to a line without one {r}')
@test
def natural_stories_go_on_from_the_next_line_after_a_ball(t):
    for s in('romance','serious','cuss'):
        g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async s=>{await box(s,'en');for(const k of['dot','four','runs','six','out','dot']){await zz(700);ends(k)}await zz(900);const q0=performance.now();await zz(7000);$('quit').click();const A=takeStories('en',s),F=[];for(const x of SAID)if(x.chat)F.push(A.map((a,i)=>[i,a.indexOf(x.raw),a.length]).find(q=>q[1]>=0)||null);/* over the whole time: after a finished story they rest on purpose, and that rest can fill the last seconds */const C=SAID.filter(x=>x.chat).map(x=>x.at),L_=C.filter(x=>x>q0),T=L_.length>3?L_:C,g=T.slice(1).map((x,i)=>x-T[i]).sort((a,b)=>a-b);return{F,gap:(g[g.length>>1]||9999)-25}}""",s);F=r['F'];check(len(F)>(3 if s=='serious' else 6) and all(F),f'{s}: too few story lines {F}')
        for a,b in zip(F,F[1:]):check(a[0]==b[0] and b[1]==a[1]+1 or a[1]==a[2]-1 and b[1]==0,f'{s}: the story jumped {a} {b}')
        print('   ',s,'gap',round(r['gap']));check(r['gap']<{'romance':1150,'serious':700,'cuss':420}[s],f'{s}: long silence between lines {r["gap"]}');t.close()
@test
def stories_do_not_come_back_before_all_are_told(t):
    # the phone remembers what was told, also after the game is closed, and a story that was cut short goes on
    HEAR="""async s=>{await box(s,'hi');newBall();G.st='hold';G.q=[{d:1e9,ask:1}];await zz(400);const A=takeStories('hi',s);let n=0;while(n++<400&&SAID.filter(x=>x.chat).length<3)await zz(50);CM.end();const a=SAID.filter(x=>x.chat).map(x=>A.map((q,i)=>[i,q.indexOf(x.raw)]).find(q=>q[1]>=0));return{a,n:A.length}}"""
    for s in('cuss','funny'):
        g=t.page(2);g.evaluate(NAT);r=g.evaluate(HEAR,s);a=r['a'];check(a and all(a) and len({x[0] for x in a})==1,f'{s}: {a}');K=g.evaluate("localStorage.getItem('nn_tales')")
        g.reload();g.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11&&!document.getElementById('load')",timeout=60000);check(g.evaluate("localStorage.getItem('nn_tales')")==K,'the stories were forgotten')
        g.evaluate(NAT);b=g.evaluate(HEAR,s)['a'];check(b[0][0]==a[0][0] and 0<b[0][1]-a[-1][1]<=2,f'{s}: the next match did not go on with the story {a} {b}')
        seen=[a[0][0]]
        for i in range(r['n']*2-1):
            g.evaluate("s=>{const o=JSON.parse(localStorage.getItem('nn_tales'));o['hi'+s].k=99;localStorage.setItem('nn_tales',JSON.stringify(o))}",s)
            g.evaluate("()=>{if(CM.tale)CM.tale.done=true}");c=g.evaluate("s=>{CM.st.style=s;CM.st.lang='hi';CM.natTalk();return CM.tale.i}",s);seen.append(c)
        n=r['n'];check(len(set(seen[:n]))==n and len(set(seen[n:]))==n,f'{s}: a story came back too early {seen}');check(all(x!=y for x,y in zip(seen,seen[1:])),f'{s}: the same story twice in a row {seen}');t.close()
    g=t.page(2,store={'nn_tales':[1,2]});g.evaluate(NAT);check(g.evaluate(HEAR,'cuss')['a'],'broken notes stopped the stories')
@test
def natural_recordings_are_all_there(t):
    f=os.path.join(ROOT,'voices','take-en.bin')
    if not os.path.exists(f):print('    no recordings in this folder');return
    check(json.load(open(os.path.join(ROOT,'voices','index.json'))).get('take'),'the site is not told about the new recordings')
    g=t.page(2);J=g.evaluate("takeJobs(['Aarav','Riya'])");P={};miss={}
    sets=json.load(open(os.path.join(ROOT,'voices','index.json'))).get('sets');J=[j for j in J if (j['p'] in sets if sets else not re.search('-(love|fun)$',j['p']))]
    if sets:check({f'take-{l}{x}' for l in('en','hi') for x in('','-love','-fun','-romance','-funny','-cuss','-argue','-serious','-boring')}<=set(sets),f'voice packs are missing {sets}')
    for j in J:
        if j['p'] not in P:
            b=open(os.path.join(ROOT,'voices',j['p']+'.bin'),'rb').read();P[j['p']]=json.loads(b[4:4+int.from_bytes(b[:4],'little')])
        if j['k'] not in P[j['p']]:miss.setdefault(j['p'],[]).append(j['t'])
    n=sum(map(len,miss.values()));print('    missing',n,'of',len(J));check(n<=len(J)*.03,f'{n} lines were not recorded {str(miss)[:300]}')
@test
def every_style_has_its_own_couple(t):
    # three couples: romance, funny with cussing, and the rest. The shouts every style shares must come from the couple of that style, and nothing may come from a pack that does not exist
    S=['take-en','take-hi']+[f'take-{l}-{x}' for l in('en','hi') for x in('love','fun','romance','funny','cuss','argue','serious','boring')];ask=[]
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);c.route('**/voices/index.json*',lambda r:r.fulfill(json={'v':'t','take':1,'packs':[],'at':{},'sets':S}));c.route('**/voices/take-*',lambda r:(ask.append(r.request.url.split('/')[-1].split('.')[0]),r.fulfill(body=b'\2\0\0\0{}',content_type='application/octet-stream')))
    WANT={'romance':'-love','funny':'-fun','cuss':'-fun','argue':'','serious':'','boring':''}
    g=t.page(2,ctx=c);g.evaluate("REC.init()");g.evaluate("window.realTake=REC.take;window.realWarm=REC.warm;0");g.evaluate(NAT)
    for l,s in(('en','romance'),('hi','funny'),('en','cuss'),('hi','argue'),('en','boring'),('hi','serious')):
        d=WANT[s];r=g.evaluate("""async([s,l])=>{SAID.length=0;await box(s,l);G.name='RIYA MEHTA';for(const k of['four','six','over','out','wide','six','bowled','win']){await zz(s=='boring'?900:330);ends(k)}await zz(600);$('quit').click();realWarm(s,[l],[],[]);await zz(100);return{P:[...new Set(SAID.filter(x=>x.tp).map(x=>x.tp[0]))],none:[realTake('take-'+l+'-names','x'),realTake('take-zz','x')]}}""",[s,l]);ok={'take-'+l+d,'take-'+l+'-'+s,'take-'+l+'-names'};print('   ',l,s,r['P'])
        check('take-'+l+d in r['P'] or s=='boring',f'{l} {s}: the shouts are not by its own couple {r["P"]}');check(set(r['P'])<=ok,f'{l} {s}: a voice from another couple {r["P"]}');check(r['none']==[False,False],f'{l} {s}: a pack that does not exist was not refused {r["none"]}')
    check(ask and not [a for a in ask if a not in S],f'asked for packs that do not exist {sorted(set(ask)-set(S))}')
@test
def players_are_called_by_name(t):
    # the commentator shouts the name of the player and then the line, in one breath, by the same voice, in every style and language. Lines about somebody without a recording stay as they are
    S=['take-en','take-hi']+[f'take-{l}-{x}' for l in('en','hi') for x in('love','fun','romance','funny','cuss','argue','serious','boring')];ask=[]
    d=os.path.join(ROOT,'voices');real=os.path.exists(os.path.join(d,'nm-main-0.bin'))
    def names(r):
        n=r.request.url.split('/')[-1].split('.')[0];ask.append(n)
        if real:r.fulfill(body=open(os.path.join(d,n+'.bin'),'rb').read(),content_type='application/octet-stream');return
        j=json.dumps({w+k:[0,4] for w in'01' for k in('rohit','ria','nini','snil')}).encode();r.fulfill(body=len(j).to_bytes(4,'little')+j+b'aaaa',content_type='application/octet-stream')
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);c.route('**/voices/index.json*',lambda r:r.fulfill(json={'v':'t','take':1,'packs':[],'at':{},'sets':S,'nm':400}));c.route('**/voices/take-*',lambda r:r.fulfill(body=b'\2\0\0\0{}',content_type='application/octet-stream'));c.route('**/voices/nm-*',names)
    g=t.page(2,ctx=c);g.evaluate("REC.init()");g.evaluate("window.realName=REC.nameOf;0");g.evaluate(NAT)
    check(g.evaluate("REC.snd('Pooja')==REC.snd('Puja')&&REC.snd('Vivek')!=REC.snd('Bibek')&&REC.snd('Laxmi')==REC.snd('Lakshmi')"),'names that sound alike are not one recording')
    for l,s,p in(('en','serious','main'),('hi','funny','fun'),('en','romance','love'),('hi','argue','main')):
        r=g.evaluate("""async([l,s])=>{SAID.length=0;await box(s,l);G.name='ROHIT KUMAR';realName('Rohit',0,s);await zz(500);for(let i=0;i<9;i++)for(const k of['six','four','out','fifty']){G.oname='ROHIT KUMAR';G.pout=true;await zz(300);ends(k)}await zz(500);const A=SAID.filter(x=>x.nm).map(x=>[x.who,x.nm[0],x.nm[1],x.chat||0]);SAID.length=0;G.name='XQZTV';G.oname='XQZTV';for(let i=0;i<6;i++){ends(['six','four'][i%2]);await zz(200)}const B=SAID.filter(x=>x.nm).length;$('quit').click();return{A,B}}""",[l,s])
        check(len(r['A'])>=4,f'{l} {s}: the name was hardly ever called {r["A"]}');check(all(a[1].startswith('nm-'+p+'-') and a[2]==f'{a[0]}rohit' for a in r['A']),f'{l} {s}: the name is by another voice {r["A"][:4]}');check(r['B']==0,f'{l} {s}: a name that was never recorded')
    check(len(set(ask))<=16,f'too many name packs were fetched {len(set(ask))}')
@test
def bowl_over_or_around_the_wicket(t):
    # the choice changes the side the bowler runs in on, where the ball leaves the hand and the angle, never the spot it lands on. Umpire and the other batter step across
    g=t.page(2);r=g.evaluate("""()=>{TEAM.on=true;TEAM.sync();const o=[];for(const hand of['r','l'])for(const w of[0,1]){VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bowl',true);run(.2);const p=MATCH.bowler();p.bh=hand;newBall();document.querySelector('#bw1 [data-k="'+w+'"]').click();const vis=$('bw1').getBoundingClientRect().height>=44&&document.querySelector('#bw1 [data-k="'+w+'"]').getAttribute('aria-pressed')=='true';
      MATCH.aim={x:.1,z:5.6};MATCH.go();MATCH.release();const q=D.pts[0],l=D.pts[Math.max(0,D.b)];o.push({vis,rel:q[0],b:MEN[0].x,u:MEN[U1].x,ns:MEN[PT].x,land:[l[0],l[2]],drift:Math.sign(at(D,tz(D,6))[0]-q[0]),up:$('bgo').getBoundingClientRect().bottom<=innerHeight})}return o}""");print('   ',[(round(x['rel'],2),round(x['b'],2)) for x in r])
    check(all(x['vis'] and x['up'] for x in r),r);ro,rr,lo,lr=r
    check(ro['b']<0<rr['b'] and lr['b']<0<lo['b'],'the bowler is on the wrong side');check(abs(ro['rel'])<.5 and rr['rel']>.8 and abs(lo['rel'])<.5 and lr['rel']<-.8,'the ball leaves the hand in the wrong place')
    for x in r:check(x['u']*x['b']<0 and x['ns']*x['b']<0,f'umpire or batter in the way of the bowler {x}');check(abs(x['land'][0]-.1)<.5 and abs(x['land'][1]-5.6)<2.8,f'it landed somewhere else {x}')
    check(rr['drift']==-1 and lr['drift']==1,'no new angle')
    r=g.evaluate("""()=>{const o=[];MATCH.begin('bat',true);G.mode='set';for(let b=0;b<300;b+=1){G.balls=b;G.H=b%2?1:-1;const a=wayRound(0),c=wayRound(2);if(a!=wayRound(0))o.push('changes');o.push(a,c)}return[o.filter(x=>x===1).length/o.length,o.includes('changes')]}""");check(.04<r[0]<.5 and not r[1],f'the computer: {r}')
@test
def cussing_has_seven_stories(t):
    # all of them different, sixteen lines each, and with a recording for every line. Sharma Sir has all his lines too
    g=t.page(2);r=g.evaluate("()=>['en','hi'].map(l=>{const a=takeStories(l,'cuss');return[a.length,new Set(a.map(x=>x[0])).size,a.every(x=>x.length==16)]})");check(r==[[7,7,True],[7,7,True]],r)
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'nm-main-0.bin')):print('    no recordings in this folder');return
    K=g.evaluate("()=>{const J=takeJobs(['Riya']);return['en','hi'].map(l=>{const a=new Set(takeStories(l,'cuss').flat());return J.filter(j=>j.p=='take-'+l+'-cuss'&&a.has(j.t)).map(j=>j.k)})}")
    for l,k in zip(('en','hi'),K):
        b=open(os.path.join(d,f'take-{l}-cuss.bin'),'rb').read();h=int.from_bytes(b[:4],'little');j=json.loads(b[4:4+h]);miss=[x for x in k if x not in j];check(len(k)>=100 and len(miss)<=3,f'{l}: {len(miss)} of {len(k)} story lines have no recording')
        b=open(os.path.join(d,f'sir-{l}.bin'),'rb').read();h=int.from_bytes(b[:4],'little');j=json.loads(b[4:4+h]);w=g.evaluate("l=>Object.entries(SIRL[l]).flatMap(([k,a])=>a.map((_,i)=>k+i))",l);miss=[x for x in w if x not in j];check(not miss,f'{l}: Sir has no recording for {miss[:5]}');check(all(4+h+a+z<=len(b) and z>3000 for a,z in j.values()),f'{l}: a broken recording of Sir')
@test
def regional_voices_are_human(t):
    # Bhojpuri, Punjabi and Haryanvi are spoken by the same three couples as Hindi and English, and every story line has a recording
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'nm-main-0.bin')):print('    no recordings in this folder');return
    sets=set(json.load(open(os.path.join(d,'index.json')))['sets']);g=t.page(2)
    for l in('bho','pan','har'):
        want={f'take-{l}{x}' for x in('','-love','-fun','-romance','-funny','-cuss','-argue','-serious','-boring')};check(want<=sets,f'{l}: packs missing {want-sets}');check(f'take-{l}-names' not in sets,f'{l}: the old robotic names are still there')
        for x,s in(('love','romance'),('fun','funny'),('fun','cuss'),('','argue'),('','serious'),('','boring')):
            r=g.evaluate("async([l,s])=>{if(!REC.man)await REC.init();return[REC.duo(l,'',s),takeStories(l,s).length]}",[l,s]);check(r==[f"take-{l}{'-'+x if x else ''}",2],f'{l} {s}: {r}')
        for p in want:
            b=open(os.path.join(d,p+'.bin'),'rb').read();h=int.from_bytes(b[:4],'little');j=json.loads(b[4:4+h]);check(len(j)==(131 if re.fullmatch(r'take-...(-love|-fun)?',p) else 48 if p.endswith('cuss') else 32),f'{p}: {len(j)} lines');check(all(4+h+a+z<=len(b) and z>1500 for a,z in j.values()),f'{p}: a broken recording')
@test
def all_name_recordings_are_there(t):
    d=os.path.join(ROOT,'voices')
    if not os.path.exists(os.path.join(d,'nm-main-0.bin')):print('    no name recordings in this folder');return
    check(json.load(open(os.path.join(d,'index.json'))).get('nm')==400,'the site is not told about the names')
    N=[];g=t.page(2)
    for c in('main','love','fun'):
        n=0
        for i in range(400):
            b=open(os.path.join(d,f'nm-{c}-{i}.bin'),'rb').read();h=int.from_bytes(b[:4],'little');j=json.loads(b[4:4+h]);n+=len(j);check(all(4+h+a+z<=len(b) and z>1500 for a,z in j.values()),f'{c} {i}: a broken recording')
            if c=='main':N+=list(j)
        check(n>=9400,f'{c}: {n} recordings, there should be about 10,000')
    miss=g.evaluate("K=>TEAM.list.map(p=>p.name).filter(n=>!K.includes('0'+REC.snd(n)))",N);check(not miss,f'players of the own team without a recording {miss}')
@test
def romance_is_for_the_quiet_moments(t):
    # while the ball is in play both of them talk about the cricket, in every place and language, and with every kind of voice. They still flirt between balls
    for lang,v in(('hi',5),('en',0),('bho',4),('pan',5),('har',1)):
        g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async([l,v])=>{VN.use(v);await box('romance',l);G.name='RIYA MEHTA';for(const k of['dot','four','runs','six','over','out','drop','four','appeal','notout','bowled','newbat','over','close','six','win']){await zz(k=='out'||k=='bowled'?1800:420);ends(k)}await zz(1500);$('quit').click();const A=takeStories(l,'romance'),h=l=='hi';return SAID.map(x=>[x.who,x.k,x.chat,x.tp&&x.tp[0],x.raw,x.chat?A.map((a,i)=>[i,a.findIndex(y=>CM.him(y,h,G.sex)==x.raw),a.length]).find(q=>q[1]>=0)||null:null])}""",[lang,v])
        b=[x for x in r if not x[2]];check(not [x for x in b if 'romance' in (x[3] or '')],f'{lang}: flirting about a ball {[x for x in b if "romance" in (x[3] or "")][:3]}');check({x[0] for x in b}=={0,1},f'{lang}: only one of them talks about the cricket {b[:4]}')
        big=[x for x in b if x[1] in('six','four','out','bowled','drop')];check(sum(x[0]==1 for x in big)>=2 and sum(x[0]==0 for x in big)>=2,f'{lang}: not both on the big moments {big}');check([x for x in r if x[2] and 'romance' in (x[3] or '')],f'{lang}: no flirting between balls')
        F=[x[5] for x in r if x[2]];check(len(F)>3 and all(F),f'{lang}: a line that is in no story {F}')
        for a,b in zip(F,F[1:]):check(a[0]==b[0] and b[1]==a[1]+1 or a[1]==a[2]-1 and b[1]==0,f'{lang}: they did not go on from where they stopped {a} {b}')
        t.close()
    g=t.page(2);r=g.evaluate("""()=>{const C=window.CM||CM,q=[];C.st.style='romance';for(const l of['en','hi']){C.st.lang=l;const ok=new Set(Object.values(TAKE[l].quick).flat().flatMap(s=>[C.him(s,l=='hi','she'),C.him(s,l=='hi','he')])),fl=new Set([...Object.values(STORY[l].romance.ev).flat(),...Object.entries(LINES[l].romance).filter(([e])=>e!='chat').flatMap(([,a])=>a.flatMap(s=>s.split('|').slice(1)))]);for(const k of['six','four','out','bowled','drop','runs','dot'])for(let i=0;i<20;i++)for(const x of C.reacts(k))for(const w of x.raw)if(fl.has(w))q.push([l,k,w]);for(const[k,tg,rn]of[['appeal',0,0],['notout',0,0],['close',0,0],['review',0,0],['win',150,151],['lose',150,146],['win',0,0],['lose',150,60]])for(let i=0;i<10;i++){/* a hiding has only one true line, and it is said once */G.target=tg;G.runs=rn;G.max=120;G.balls=tg?119:70;G.wmax=10;G.wk=5;const one=k=='win'&&!tg||k=='lose'&&rn==60,a=C.exchange(k);if(a.length!=(one?1:2)||!one&&a[0].who==a[1].who)q.push([l,k,'not both']);for(const x of a)if(!ok.has(x.raw[0]))q.push([l,k,x.raw[0]])}}return q}""");check(not r,f'phone voices flirt about a ball {r[:4]}')
@test
def net_practice_has_no_romance(t):
    g=t.page(2);r=g.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),b=document.querySelector('#cst [data-k=romance]'),o={};b.onclick();o.home=[CM.st.style,b.hidden];start('nets');await w(1500);CM.open(true);o.nets=[CM.st.style,b.hidden||getComputedStyle(b).display=='none',JSON.parse(localStorage.getItem('nn_com')).style];CM.open(false);$('quit').click();await w(100);o.back=[CM.st.style,b.hidden];MATCH.begin('bat',true);await w(1500);o.match=[CM.st.style,b.hidden];$('quit').click();await w(100);
      start('nets');await w(600);document.querySelector('#cst [data-k=boring]').onclick();$('quit').click();await w(100);o.chosen=CM.st.style;b.onclick();SIR.open&&SIR.open();return o}""");print('   ',r)
    check(r['home']==['romance',False],f'{r}');check(r['nets'][0]=='serious' and r['nets'][1],'net practice still has romance');check(r['nets'][2]=='romance','the chosen style was lost');check(r['back']==['romance',False]==r['match'],'romance did not come back after the nets');check(r['chosen']=='boring','a style picked in the nets was not kept')
@test
def home_screen_says_what_each_button_changes(t):
    # four buttons with a name and the present value. Each opens only its own setting, and the button shows the new value afterwards. A saved match and a new match cannot be mixed up
    for w,h in((390,740),(360,600),(740,360)):
        c=t.b.new_context(viewport={'width':w,'height':h});t.open.append(c);g=t.page(2,ctx=c);g.evaluate("RAIN.sky='cloudy';RAIN.pct=75;G.ov=10;G.diff=6;VN.use(5);menuUI();HOME.open();0")
        T=g.evaluate("[...document.querySelectorAll('#vnb button')].map(b=>[b.dataset.p,b.firstChild.textContent,b.lastChild.textContent])");print('   ',w,T);check([x[1] for x in T]==['Ground','Match length','Difficulty','Weather','Your batter'],f'{T}');check(T[1][2]=='10 overs each' and T[2][2]=='6 of 10, tricky' and '75%' in T[3][2] and T[3][2][0]=='C',f'{T}');check(g.text_content('#go')=='Play','a new player should just see Play');check(g.text_content('#vnb p')=='Your match','wrong heading')
        O={'gnd':'#vnl','len':'#fmt','lvl':'#dfr','wx':'#wxr'}
        for k,q in O.items():
            g.click(f'#vnb [data-p={k}]');see=[a for a,b in O.items() if g.is_visible(b)];check(see==[k],f'{k} opens {see}');check(g.text_content('#vnh')==dict((x[0],x[1]) for x in T)[k],'the page has the wrong title')
            if k=='len':g.click('#fmt [data-k="2"]')
            if k=='wx':check(g.is_visible('#rnr'),'no slider for the rain');g.click('#wxr [data-k=sunny]')
            g.click('#vnx')
        U=g.evaluate("[...document.querySelectorAll('#vnb button b')].map(b=>b.textContent)");check(U[1]=='2 overs each' and U[3]=='Clear sky' or U[3].lower().startswith('s') or 'clear' in U[3].lower(),f'the buttons did not follow {U}');check(U[1]=='2 overs each',f'{U}')
        g.evaluate("G.ov=10;MATCH.begin('bat',true);run(2);G.runs=0;G.wk=4;G.balls=9;save();$('quit').click();HOME.open()");a=g.evaluate("[$('rs').innerText,$('go').textContent,document.querySelector('#vnb p').textContent]");print('   ',a);check('Continue your last match' in a[0] and '4 out' in a[0] and a[1]=='Play new match' and a[2]=='Start a new match',f'{a}')
        z=g.evaluate("""()=>{const m=$('menu'),r=x=>x.getBoundingClientRect(),bad=[];for(const b of[...document.querySelectorAll('#vnb button,#rs,#go,#pmx,#day')]){const q=r(b);if(q.width<44||q.height<44)bad.push([b.id||b.dataset.p,q.width|0,q.height|0]);if(b.scrollWidth>b.clientWidth+1)bad.push(['wide',b.id||b.dataset.p])}return{bad,over:m.scrollHeight-m.clientHeight}}""");check(not z['bad'],f'{w}: {z}');print('   ',w,'scroll',z['over'])
        if os.environ.get('SHOT'):g.screenshot(path=f'/tmp/home{w}.png')
        t.close()
# ---------- stepping out, sweeps and scoops
SHOT="""window.setB=(z,kmh=90,x=0)=>{newBall();const t=D.t;D=Object.assign(sim(kmh/3.6,x,z,0,0),{kmh,pz:z,name:'x',mov:'',t})};window.upTo=T=>{let n=0;while(D.t<T&&G.st=='run'&&n++<4000)step(1/240)};window.after=()=>{let n=0;while(G.st=='run'&&n++<900)step(1/240)};window.CC=(k,out)=>tz(D,ZC[k]+(out?STEP:0))-LEAD;0"""
@test
def new_shots_go_where_they_should(t):
    for hand in('r','l'):
        g=t.page(2);g.evaluate(SHOT);r=g.evaluate("""h=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();TEAM.roster().forEach(p=>p.hand=h);const o={};for(const[n,k,sp,th,kmh,z]of[['sweep','sweep',1,-90,85,6],['rev','rev',1,90,85,6],['scoop','scoop',2,175,130,4]]){o[n]=[];for(let i=0;i<8;i++){MATCH.begin('bat',true);run(.4);setB(z,kmh);upTo(CC(k));swing(th*G.H,0,sp);const kk=W&&W.k;after();const p=B&&B.v;o[n].push([kk,W&&W.hit,G.st,p?Math.round(Math.atan2(-p[0]*G.H,p[2])*180/PI):null,B.v[1]>3])}}o.H=G.H;return o}""",hand);print('   ',hand,r['H'],{k:v[0] for k,v in r.items() if k!='H'})
        check((r['H']<0)==(hand=='l'),'the batter has the wrong hand')
        for k,lo,hi in(('sweep',-110,-50),('rev',50,110)):check(all(x[0]==k and x[1]==3 and lo<x[3]<hi for x in r[k]),f'{hand} {k} {r[k]}')
        check(all(x[0]=='scoop' and x[1]==3 and abs(x[3])>140 and x[4] for x in r['scoop']),f'{hand} scoop {r["scoop"]}');t.close()
@test
def new_shots_are_risky_like_the_real_ones(t):
    g=t.page(2);g.evaluate(SHOT);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';const c={},go=(n,f)=>{c[n]={};for(let i=0;i<24;i++){MATCH.begin('bat',true);run(.4);f();after();let n0=0;const m=G.st=='field'?'hit':$('msg').firstChild.textContent;c[n][m]=(c[n][m]||0)+1}};
      go('sweep fast, late',()=>{setB(2.2,145);upTo(CC('sweep')+.075*DF().win);swing(-90,0,1)});go('scoop, early',()=>{setB(2.2,135);upTo(CC('scoop')-.13);swing(180,0,2)});
      go('out, spinner, miss',()=>{MEN[1].z=-6.6;setB(6,80);MEN[1].z=-6.6;upTo(-.3);stepOut();upTo(CC('drive',1)-.13);swing(0)});go('home, spinner, miss',()=>{setB(6,80);upTo(CC('drive')-.13);swing(0)});
      const w=(k,sp,kmh)=>{let a=0;for(let e=-.12;e<.02;e+=.01){MATCH.begin('bat',true);run(.4);setB(5,kmh);upTo(CC(k)+e);swing(sp==2?180:-90,0,sp);if(W&&W.hit)a++}return a};c.win={spin:w('sweep',1,80),fast:w('sweep',1,145)};return c}""");print('   ',r)
    check(sum(v for k,v in r['sweep fast, late'].items() if k in('BOWLED','HOWZAT?'))>12,'a missed sweep at a fast full ball should bowl you or bring an appeal');o=r['out, spinner, miss'];check(o.get('STUMPED',0)>5 and o.get('STUMPED',0)+o.get('BOWLED',0)+o.get('HOWZAT?',0)>10,'stepping out and missing should get you stumped');check('STUMPED' not in r['home, spinner, miss'],'stumped inside the crease');check(r['win']['spin']>r['win']['fast'],'a sweep should be easier against spin')
@test
def late_cut_and_leg_glance(t): # 0.45.8, asked for by the owner: without another button. A swipe slanting down to the off side is a late cut, to the leg side a leg glance, for both hands, with real touches and with every angle around them
    g=t.page(2,w=440,h=760);g.evaluate(SHOT);g.evaluate("()=>{VN.use(0);RAIN.sky='sunny';MATCH.begin('bat',true);run(1)}")
    def swipe(pts,x0):
        g.evaluate("x=>{MATCH.noBoard();G.hold=false;setB(6,120,x);upTo(CC('glance')-.02)}",x0);x,y=210,330;g.mouse.move(x,y);g.mouse.down()
        for a,b in pts:g.mouse.move(x+a,y+b)
        g.mouse.up();g.wait_for_timeout(140);return g.evaluate("W&&[W.k,W.sp]")
    H=g.evaluate('G.H')
    for deg,want in((95,('cut','drive')),(108,('cut','drive')),(118,('late',)),(130,('late',)),(142,('late',)),(-95,('pull','flick')),(-108,('pull','flick')),(-118,('glance',)),(-130,('glance',)),(-142,('glance',)),(160,('scoop','rev')),(-160,('scoop','sweep')),(178,('scoop',))):
        import math;a=math.radians(deg*H);r=swipe([(math.sin(a)*d,-math.cos(a)*d) for d in(12,26,45,75,110)],0);check(r and r[0] in want,f'a swipe at {deg} degrees played {r}')
    for name,pts,want in(('down, then left',[(0,20),(-4,45),(-25,70),(-65,85)],('sweep','rev')),('down, then right',[(0,20),(4,45),(25,70),(65,85)],('rev','sweep')),('down',[(0,20),(1,60),(2,110)],('scoop',))):
        r=swipe(pts,0);check(r and r[0] in want,f'{name} is no longer the old shot: {r}')
    t.close()
    for hand in('r','l'):
        g=t.page(2);g.evaluate(SHOT);r=g.evaluate("""h=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();TEAM.roster().forEach(p=>p.hand=h);const o={H:G.H},put=(kmh,want)=>{/* a ball on this line when it reaches him: minus is outside off */newBall();const t=D.t;for(let i=0;i<4000;i++){D=Object.assign(sim(kmh/3.6,Math.random()*2-1,6,0,0),{kmh,pz:6,name:'x',mov:'',t});if(Math.abs(at(D,tz(D,.5))[0]*G.H-SM.sx-want)<.05)return}throw Error('no such ball')};
          for(const[n,k,th,x,kmh,loft]of[['late','late',130,-.30,130,0],['glance','glance',-130,.05,130,0],['lateslow','late',130,-.30,82,0],['glanceslow','glance',-130,.05,82,0],['lateloft','late',130,-.30,130,1],['wrongside','late',130,.15,130,0],['wrongglance','glance',-130,-.40,130,0]]){o[n]=[];for(let i=0;i<14;i++){MATCH.begin('bat',true);run(.4);G.loft=!!loft;put(kmh,x);upTo(CC(k));swing(th*G.H,0,3);const w=W&&[W.k,W.hit];after();const v=B&&B.v;o[n].push([...(w||[0,0]),G.st,v?Math.round(Math.atan2(-v[0]*G.H,v[2])*180/PI):null,v?+Math.hypot(...v).toFixed(1):0,v?+v[1].toFixed(1):0])}}G.loft=false;o.H=G.H;return o}""",hand)
        print('   ',hand,{k:v[0] for k,v in r.items() if k!='H'});check((r['H']<0)==(hand=='l'),'the batter has the wrong hand');av=lambda k:sum(x[4] for x in r[k])/len(r[k])
        check(all(x[0]=='late' and x[1]==3 and x[2]=='field' and 125<x[3]<168 for x in r['late']),f"{hand} late cut {r['late']}");check(all(x[0]=='glance' and x[1]==3 and x[2]=='field' and -168<x[3]<-118 for x in r['glance']),f"{hand} leg glance {r['glance']}")
        check(all(x[5]<2 for k in('late','glance') for x in r[k]),'on Ground it goes up in the air');check(all(x[5]>2 for x in r['lateloft']),'on Loft it stays down')
        check(av('late')>av('lateslow')*1.2 and av('glance')>av('glanceslow')*1.2,'the pace of the ball makes no difference');check(av('wrongside')<av('late')*.85,'a late cut to a ball on the legs is as good as one outside off');check(av('wrongglance')<av('glance')*.85,'a glance to a ball outside off is as good as one on the legs');t.close()
@test
def new_shots_by_touch(t):
    g=t.page(2,w=440,h=760);g.evaluate(SHOT);g.evaluate("()=>{VN.use(0);RAIN.sky='sunny';MATCH.begin('bat',true);run(1)}")
    def swipe(pts):
        g.evaluate("()=>{setB(5,95);upTo(CC('drive')-.02)}");x,y=200,330;g.mouse.move(x,y);g.mouse.down()
        for a,b in pts:g.mouse.move(x+a,y+b)
        g.mouse.up();return g.evaluate("W&&[W.k,W.sp]")
    for name,pts,want in(('up',[(0,-20),(0,-60)],'drive'),('up to the right',[(15,-20),(45,-50)],('drive','cut')),('to the left',[(-20,-5),(-60,-10)],('pull','flick')),('to the right',[(20,-3),(60,-4)],('cut','drive')),('straight down',[(0,20),(1,60),(2,110)],'scoop'),('down and bent left',[(0,20),(-4,45),(-25,70),(-65,85)],'sweep'),('down and bent right',[(0,20),(4,45),(25,70),(65,85)],'rev')):
        r=swipe(pts);print('   ',name,r);check(r and r[0] in want,f'{name} played {r}')
    r=g.evaluate("()=>{setB(6,85);upTo(-1);return[D.st]}");g.mouse.click(200,330);r1=g.evaluate("()=>{const a=D.st!=null;upTo(D.t+.1);return a}");g.mouse.click(200,330);r2=g.evaluate("()=>{const a=D.st!=null,z0=pose.pel[2];upTo(.45);return[a,pose.pel[2]-z0,!!W]}");print('    double tap',r1,r2);check(not r1,'one tap was enough');check(r2[0] and 1.1<r2[1]<1.6 and not r2[2],f'a double tap did not bring the batter down the ground {r2}')
    r=g.evaluate("()=>{setB(6,85);upTo(.1);return 1}");g.mouse.click(200,330);check(g.evaluate("W&&W.k")=='block','a tap after the ball is bowled should still defend')
# ---------- the new gully
@test
def gully_models_arrive_and_the_simple_street_waits_for_them(t):
    names=['house1','house3','car','neighbour','pots','tree','shop','aunty','dog','rider','scooter','mum','uncle','kid','chai','auto']
    g=t.page(1,w=440,h=760);r=g.evaluate("""async n=>{VN.use(5);const a=GLY.full();await MD.need(n);G.ov=2;MATCH.begin('bat',true);run(1);fr=0;render();const L=GLY.models();return{miss:n.filter(k=>!MD.has(k)),full:GLY.full(),n:L.length,err:gl.getError(),kinds:[...new Set(L.map(x=>x[0]))].length}}""",names);print('   ',r);check(not r['miss'] and r['full'] and r['n']>50 and r['kinds']>10 and r['err']==0,str(r))
    for e in('scooter','dog','aunty','mum'):
        r=g.evaluate("""e=>{home();G.st='hold';G.t=0;G.q=[GLY.EV[e](2)];G.fin=()=>{};run(1.2);fr=0;render();const L=GLY.models().map(x=>x[0]);const o=[L.includes(e=='scooter'?'rider':e),gl.getError()];G.t=99;run(.1);return o}""",e);check(r==[True,0],f'{e}: {r}')
    t.close();c=t.b.new_context(viewport={'width':440,'height':760});t.open.append(c);c.route(re.compile(r'/g_\w+\.js'),lambda r:r.abort());c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','1')");g=t.page(ctx=c);r=g.evaluate("()=>{VN.use(5);G.ov=2;MATCH.begin('bat',true);run(2);fr=0;render();return[GLY.full(),GLY.models().length,gl.getError(),!!VN.cur.old]}");check(r==[False,0,0,True],f'without the models the old street should play {r}')
@test
def fetch_commentary_follows_the_player_and_sometimes_misleads(t):
    g=t.page(2);g.evaluate(NAT);g.evaluate(FETCH.replace('window.run=','window.run0='));r=g.evaluate("""async()=>{VN.use(5);await box('funny','en');VN.use(5);const at=[];const real=CM.fetch;let T=0,F=0,E=[];CM.fetch=e=>{E.push(e);if(/^at/.test(e)){const n=FT.now;+e.slice(2)==n.ball?T++:F++}real(e)};
      for(let k=0;k<8;k++){toFetch('house');let n=0;while(FT.now&&n++<4000){const m=FT.now;if(m.stage=='ask')m.tap();else if(m.stage=='search'){if(n%700==0)m.good&&m.pick()}else if(m.good)m.tap();step(1/60)}}
      toFetch('naali');fetchPlay('well');const heard=SAID.filter(x=>x.tp).length;return{E:[...new Set(E)],T,F,chat:SAID.filter(x=>x.chat).length}}""");print('   ',r)
    for e in('f_go','f_jump','f_look','f_found','f_throw','f_good','f_reach','f_got','f_dry','f_dried'):check(e in r['E'],f'nothing is said for {e} {r["E"]}')
    check(r['F']>=3 and r['T']>=1,f'the tips should be right sometimes and wrong more often {r}')
    q=g.evaluate("()=>{const bad=[];for(const l in TAKE)for(const k in TAKE.en.quick){const a=TAKE[l].quick[k];if(!a||a.length!=TAKE.en.quick[k].length)bad.push(l+' '+k);else for(const s of a)if(l!='en'!=/[\u0900-\u097f]/.test(s))bad.push(s)}return bad}");check(not q,f'lines missing in a language {q[:5]}')
# ---------- the team editor
@test
def face_preview_is_seen_and_follows_every_change(t):
    for w,h in((430,760),(375,600)):
        g=t.page(2,w,h);g.click('#tmo');g.evaluate("()=>{TEAM.on=false;document.getElementById('myb').click();run(.5)}")
        r=g.evaluate("""()=>{const c=S.cam,VP=mm(persp(c.f*DG,cv.clientWidth/cv.clientHeight,.1,400),lookM(c.e,c.c)),y=p=>(.5-.5*(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/(VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15]))*cv.clientHeight,e=R.eye;return{eyes:y(e),chin:y([e[0],e[1]-.13,e[2]]),top:y([e[0],e[1]+.20,e[2]]),panel:$('team').getBoundingClientRect().top}}""")
        check(r['top']>0 and r['chin']<r['panel']-8,f'the face is hidden behind the menu at {w} by {h}: {r}')
    shot="(()=>{fr=0;render();fr=0;render();const k=document.createElement('canvas');k.width=60;k.height=100;const x=k.getContext('2d');x.drawImage(cv,0,0,60,100);return Array.from(x.getImageData(0,0,60,38).data)})()"
    g.evaluate("window.pic=()=>{S.t=1;step(1/60);S.t=1;step(1/60);return "+shot+"};0");a=g.evaluate("pic()")
    for pick in('Afro','Bald','Short'):
        g.evaluate("k=>[...document.querySelectorAll('#ted button')].find(b=>b.textContent.trim()==k).click()",pick);g.wait_for_timeout(120);b=g.evaluate("pic()");d=sum(abs(x-y) for x,y in zip(a,b))/len(a);check(d>.35,f'{pick} did not change the picture ({d:.2f})');a=b
    # every choice on every page of the menu has to show on the face
    r=g.evaluate("""async()=>{const wait=n=>new Promise(r=>setTimeout(r,n)),W=cv.width,shot=()=>{S.t=1;step(1/60);S.t=1;step(1/60);fr=0;render();fr=0;render();const k=document.createElement('canvas');k.width=W;k.height=300;const x=k.getContext('2d');x.drawImage(cv,0,0);return x.getImageData(0,0,W,300).data},dif=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(abs(a[i]-b[i])+abs(a[i+1]-b[i+1])+abs(a[i+2]-b[i+2])>13)n++;return n};
      const dead=[],seen={};[...document.querySelectorAll('#lkp button')].find(b=>b.textContent.trim()=='Short').click();await wait(120);const tabs=[...document.querySelectorAll('#lkt button')].map(b=>b.textContent);for(const T of tabs){const open=()=>[...document.querySelectorAll('#lkt button')].find(b=>b.textContent==T).click();open();const n=document.querySelectorAll('#lkp button,#lkp input').length;seen[T]=n;for(let i=0;i<n;i++){open();let c=document.querySelectorAll('#lkp button,#lkp input')[i];if(!c||c.getAttribute('aria-pressed')=='true')continue;if(T=='Hair'&&c.parentNode.className=='dt'){[...document.querySelectorAll('#lkp button')].find(b=>b.textContent.trim()=='Short').click();await wait(110);c=document.querySelectorAll('#lkp button,#lkp input')[i]}const a=shot(),nm=T+': '+(c.textContent||c.getAttribute('aria-label')||c.parentNode.textContent||c.style.background);if(c.tagName=='INPUT'){c.value=c.max;c.dispatchEvent(new Event('input',{bubbles:true}))}else c.click();await wait(110);const d=dif(a,shot());if(d<12&&!/dark/i.test(nm))dead.push(nm+' '+d)}}return{seen,dead}}""")
    print('   ',r);check(sum(r['seen'].values())>30,f'the menu is nearly empty {r["seen"]}');check(not r['dead'],f'changes that cannot be seen: {r["dead"]}')
# ---------- Sharma Sir ki Class
CLASS="""window.cls=(o={})=>{window.NOWAIT=1;Object.assign(SIR.cfg,{lang:'en',lv:5,bowl:'sir',n:24,snd:false},o);SIR.begin();SIR.plan0=SIR.plan0||SIR.plan;SIR.plan=SIR.plan0};
window.ballIs=(lk,mk='none',ln=0,kmh=120)=>{SIR.plan=()=>({lk,mk,ln,kmh,pz:(LZ[lk][0]+LZ[lk][1])/2})};
window.kindOf=th=>{const y=at(D,tz(D,.5))[1],a=abs(th);return a<30?'drive':th>0?(y>.80||th>82?'cut':'drive'):y>.78?'pull':'flick'};
window.bat=(th,e=0,o={})=>{let n=0;while(G.st!='run'&&n++<4000)step(1/60);if(th!=null){const k=o.tap?'block':kindOf(th),T=tz(D,ZC[k])-LEAD+e;while(D.t<T&&G.st=='run')step(1/480);G.loft=!!o.loft;swing(th,o.tap)}n=0;const c=SIR.A.length;while(SIR.A.length==c&&n++<4000)step(1/60);if(SIR.A.length==c)throw Error('the ball never ended '+G.st+' '+D.t);return SIR.A[SIR.A.length-1]};
window.ideal=()=>{let n=0;while(G.st!='run'&&n++<4000)step(1/60);const y=at(D,tz(D,.4)),x=y[0]*G.H;if(abs(x)>.45)return bat(null);if(D.lk=='york')return bat(0,0,{tap:1});return bat(D.lk=='short'?(x<-.15?88:-60):x>.1?-45:0,0)};0"""
def klass(t,**k):
    g=t.page(2);g.evaluate(CLASS);g.evaluate("o=>cls(o)",k);return g
@test
def sharma_sir_class_opens_from_the_home_screen(t):
    g=t.page(2);v=g.evaluate("S.v");d=g.evaluate("G.diff");g.click('#nets');check(g.is_visible('#sir'),'the class panel did not open');g.click('#sil button[data-k=en]');g.click('#sin button[data-k="12"]')
    for _ in range(2):g.click('#sip')
    lv=g.evaluate("SIR.cfg.lv");g.click('#sig');r=g.evaluate("()=>{run(1);return{v:S.v,lv:G.diff,n:SIR.cfg.n,lang:SIR.cfg.lang,on:SIR.on,men:MEN.filter(q=>q.on).map(q=>q.i),rain:S.wet||0,mt:!!G.mt,mp:!!G.mp,rnm:getComputedStyle($('rnm')).display,rn:getComputedStyle($('rn')).display}}")
    check(r['on'] and r['v']==6 and r['lv']==lv and r['n']==12 and r['lang']=='en',f'the class started wrongly {r}');check(r['men']==[0,10],f'only the bowler and Sharma Sir should be there {r["men"]}');check(r['rain']==0 and not r['mt'] and not r['mp'] and r['rnm']=='none' and r['rn']=='none',f'rain, a match or runs in the class {r}')
    g.click('#pau');g.click('#pq');r=g.evaluate("[S.v,G.diff,SIR.on,document.body.className,document.body.dataset.cls||'']");check(r==[v,d,False,'menu',''],f'leaving the class did not put things back {r}')
    g.reload();g.wait_for_function(WAIT,timeout=120000);check(g.evaluate("(document.getElementById('nets').click(),SIR.cfg.lv)")==lv,'the level was forgotten')
@test
def sharma_sir_says_what_he_saw(t):
    g=klass(t,n=36);r=g.evaluate("""()=>{const o={},go=(n,b,...a)=>{ballIs(...b);if(G.st=='run')newBall();const k=SIR.heard.length,x=bat(...a);o[n]=[x.code,SIR.heard.slice(k).map(h=>h[0]),x.hit]};
      go('perfect',['full'],0,0);go('early',['full'],0,-.095);go('late',['full'],0,.095);go('driveshort',['short'],0,.06);go('crossbat',['full'],90,.06);go('leavegood',['good','none',-.62],null);go('leavebad',['full'],null);go('block',['good'],0,0,{tap:1});go('loft',['full'],0,.055,{loft:1});go('loftgood',['full'],0,0,{loft:1});go('early2',['full'],0,-.18);go('perfect2',['short','none',.05],-60,0);return o}""")
    print('   ',{k:v[1] for k,v in r.items()})
    want={'perfect':['perfect'],'early':['early','edge','bowled'],'late':['late','edge','bowled'],'driveshort':['driveshort'],'crossbat':['pullfull','bowled'],'leavegood':['leavegood'],'leavebad':['bowled','leavebad'],'block':['block'],'loft':['loft','edge'],'loftgood':['loftgood'],'early2':['early2','bowled'],'perfect2':['perfect']}
    for k,w in want.items():check(r[k][0] in w,f'{k}: he said {r[k]}')
    check(all(v[1] for v in r.values()),f'a ball went by in silence {r}')
@test
def sharma_sir_spots_a_habit_and_an_improvement(t):
    g=klass(t,n=36,bowl='fast');r=g.evaluate("""()=>{ballIs('full');newBall();for(let i=0;i<3;i++)bat(0,-.095);const a=SIR.heard.map(h=>h[0]);let b=[];for(let i=0;i<8;i++){bat(0,-.095);const k=SIR.heard.length;bat(0,-.02);b.push(...SIR.heard.slice(k).map(h=>h[0]))}return[a,b]}""")
    check('early3' in r[0],f'three early balls and he did not notice {r[0]}');check('better' in r[1],f'he never said it got better {r[1]}')
@test
def sharma_sir_sets_drills_and_counts_them(t):
    g=klass(t,n=36);r=g.evaluate("""()=>{const o=[];let d=null;for(let i=0;i<30&&SIR.st.done<2;i++){d=SIR.st.drill;ideal();o.push([d,SIR.st.got,SIR.st.tries,$('need').textContent])}return{o,done:SIR.st.done,heard:SIR.heard.map(h=>h[0])}}""")
    check(any(x[0] for x in r['o']),f'no drill was ever set {r}');check('dok' in r['heard'] and r['done']>=1,f'a perfect batter finished no drill {r}');check(any(' of 3' in x[3] for x in r['o']),'the drill is not on the board')
    f=g.evaluate("""()=>{const o={};for(const k in SIR.DR){const s=SIR.st;const b=[...Array(20)].map(()=>SIR.DR[k].b());o[k]=b.every(z=>LZ[z[0]]&&['none','off','leg','ins','out'].includes(z[1])&&isFinite(z[2]))}return o}""");check(all(f.values()),f'a drill asks for a ball that does not exist {f}')
@test
def sharma_sir_bowls_at_the_weak_spot(t):
    g=klass(t,n=36);r=g.evaluate("""()=>{const o=[];for(let i=0;i<34;i++){while(G.st!='run')step(1/60);const c=D.lk=='york'?'york':'x';o.push([SIR.st.weak,D.lk]);D.lk=='york'||D.lk=='short'?bat(0,-.2):ideal()}return{o,h:SIR.heard.map(h=>h[0]).filter(k=>/^weak/.test(k))}}""")
    check(r['h'],f'he never found the weak spot {r["o"]}');w=[x for x in r['o'] if x[0] in('york','short')];check(len(w)>=2 and all(x[0]==x[1] for x in w),f'he found it but bowled something else {w}')
@test
def sharma_sir_writes_a_report_card(t):
    g=klass(t,n=12);g.evaluate("localStorage.removeItem('nn_sir')");r=g.evaluate("()=>{for(let i=0;i<12;i++)ideal();let n=0;while($('srp').hidden&&n++<600)step(1/60);return{R:SIR.R,t:$('srb').textContent,h:SIR.heard.map(h=>h[0]).slice(-4)}}");R=r['R'];check(g.is_visible('#srp'),'no report card')
    check(R['n']==12 and R['timing']>85 and R['choice']>75 and R['total']>80,f'a perfect batter got {R}');check(any(k in('endtop','endok') for k in r['h']) and any(k.startswith('f') for k in r['h']),f'he did not sum up {r["h"]}');check('out of 100' in r['t'] and 'One thing to fix' in r['t'],r['t'])
    g.evaluate("run(1)");check(g.evaluate("G.st")=='hold','the class went on after the report card');g.click('#sra')
    r=g.evaluate("()=>{ballIs('good');newBall();for(let i=0;i<12;i++)bat(0,-.2);let n=0;while($('srp').hidden&&n++<600)step(1/60);return{R:SIR.R,t:$('srb').textContent}}");check(r['R']['total']<45 and r['R']['fix']=='fearly',f'an early swinger got {r["R"]}');check('Down' in r['t'],'no comparison with last time '+r['t']);g.click('#srq');check(g.evaluate("document.body.className")=='menu','the report card does not lead home')
@test
def sharma_sir_level_changes_the_class(t):
    r=[]
    for lv in(1,10):g=klass(t,lv=lv,bowl='fast');r.append(g.evaluate("()=>{let s=0;for(let i=0;i<30;i++){newBall();s+=D.kmh}return[s/30,DF().win]}"))
    check(r[1][0]>r[0][0]*1.2 and r[1][1]<r[0][1],f'level 1 and level 10 are the same class {r}')
@test
def sharma_sir_knows_both_languages(t):
    g=klass(t);r=g.evaluate("""()=>{const a=Object.keys(SIRL.en),b=Object.keys(SIRL.hi),bad=[];for(const k of a){if(!SIRL.hi[k]||SIRL.hi[k].length!=SIRL.en[k].length)bad.push(k);if(!(SIRL.hi[k]||[]).every(x=>/[\u0900-\u097f]/.test(x)))bad.push('hi '+k);if(!SIRL.en[k].every(x=>/^[\x20-\x7e]+$/.test(x)))bad.push('en '+k)}return{n:a.length,m:b.length,bad}}""");check(r['n']==r['m'] and not r['bad'],f'missing lines {r}')
    r=g.evaluate("""()=>{const said=[],y=window.speechSynthesis;SIR.cfg.snd=true;SIR.cfg.lang='hi';SIR.say('perfect');return new Promise(z=>setTimeout(()=>z({q:SIR.busy(),h:SIR.heard.at(-1)}),300))}""");check(r['h'][0]=='perfect',str(r))
    for l in('en','hi'):
        f=os.path.join(ROOT,'voices',f'sir-{l}.bin')
        if os.path.exists(f):
            b=open(f,'rb').read();n=int.from_bytes(b[:4],'little');ix=json.loads(b[4:4+n]);k=g.evaluate("l=>Object.keys(SIRL[l]).flatMap(k=>SIRL[l][k].map((_,i)=>k+i))",l);miss=[x for x in k if x not in ix];check(len(miss)<=len(k)*.06,f'{len(miss)} lines were not recorded in {l}: {miss[:8]}');check(all(4+n+a+c<=len(b) for a,c in ix.values()),'the voice file is cut short')
@test
def sharma_sir_stays_out_of_matches(t):
    g=klass(t);g.evaluate("()=>{ideal();$('quit').click();VN.use(0);G.ov=2;MATCH.begin('bat',true);run(3)}");r=g.evaluate("[SIR.on,S.v,MEN.filter(q=>q.on).length,G.mode,!!G.mt,!$('sir').hidden]");check(r[0] is False and r[1]==0 and r[2]>11 and r[4] and not r[5],f'something of the class is still there {r}');check(g.evaluate("(MEN[10].o.pl||{}).name!='SIR'||!dressed(10)"),'Sharma Sir is umpiring the match')
# ---------- two phones
CARD="JSON.stringify([G.mt.c1,G.card].filter(Boolean).map(c=>[c.runs,c.wk,c.balls,c.ex,Object.values(c.bat).map(b=>b.r+'/'+b.b+b.how).join(';')]))"
# ---------- skills of the eleven
@test
def skills_never_go_over_the_limit(t):
    g=t.page(2);r=g.evaluate("""()=>{TEAM.on=true;$('tmo').click();TEAM.on=true;TEAM.sync();$('edt').click();const L=TEAM.list,o={start:STARS.total(L),lim:STARS.LIMIT};document.querySelectorAll('#tel .ed')[0].click();
      const was=L[0].rb;$('sb1p').click();o.same=L[0].rb==was;o.why=$('snt').textContent;$('sb1m').click();o.less=L[0].rb==was-.5;o.after=STARS.total(L);$('sb1p').click();o.back=L[0].rb==was;
      for(let i=0;i<20;i++)$('sb2m').click();o.low=L[0].rw;for(const p of L){p.rb=1;p.rw=1}o.free=STARS.total(L);for(let i=0;i<20;i++){$('sb1p').click();$('sb2p').click()}o.top=[L[0].rb,L[0].rw,STARS.total(L)];
      document.querySelector('#sbt1 [data-k=leg]').click();document.querySelector('#sbh [data-k=l]').click();o.type=[L[0].bt,L[0].bh,L[0].hand];$('skp').click();o.kp=L.filter(p=>p.kp).length;o.kp0=L[0].kp;return o}""")
    check(r['start']==40==r['lim'],f'weight {r}');check(r['same'] and 'weight' in r['why'],f'went over the limit {r}');check(r['less'] and r['back'] and r['after']==39.5,f'stars do not move by a half {r}');check(r['low']==1 and r['free']==0,f'one star is not free {r}')
    check(r['top']==[5,5,10],f'five stars {r}');check(r['type'][0]=='leg' and r['type'][1]=='l' and r['type'][2]=='r',f'bowling type or arm {r}');check(r['kp']==1 and r['kp0'],f'not exactly one keeper {r}');g.reload();g.wait_for_function(WAIT,timeout=120000)
    check(g.evaluate("TEAM.list[0].bt+TEAM.list[0].bh+TEAM.list[0].rb")=='legl5','skills were not remembered')
@test
def stars_change_how_the_game_plays(t):
    g=t.page(2);r=g.evaluate("""()=>{const p=(rb,rw,bt='fast')=>({rb,rw,bt,bh:'r',kp:false}),a=p(1,1),b=p(3,3),c=p(5,5);return{win:[a,b,c].map(STARS.win),power:[a,b,c].map(STARS.power),pace:[a,b,c].map(STARS.pace),sweep:[a,b,c].map(STARS.sweep),gloves:[a,b,c].map(STARS.gloves),bend:[a,b,c].map(STARS.bend)}}""")
    for k,v in r.items():check(v[0]<v[1]<v[2],f'{k} does not grow with the stars {v}')
    check(r['win'][1]==1==r['power'][1],'three stars should play as the level says')
    o=g.evaluate("""()=>{TEAM.on=true;VN.use(0);RAIN.sky='sunny';G.ov=5;const L=TEAM.list,o={};MATCH.begin('bat',true);run(.5);const q=G.ro[G.on[0]];q.rb=1;const w1=DF().win;q.rb=5;o.win=DF().win/w1;MATCH.begin('bowl',true);run(1);o.can=MATCH.canBowl().map(i=>L[i].kp);
      const see=i=>{G.mt.bwl=i;MATCH.dressBowler();newBall();run(.5);return{b:[...document.querySelectorAll('#bk1 button')].filter(b=>!b.hidden).map(b=>b.dataset.k).join(),arm:G.arm,v:+[...document.querySelectorAll('button')].find(b=>/^Quicker/.test(b.textContent)).textContent.match(/\\d+/)[0]}};L[7].bt='fast';L[7].bh='r';L[9].bt='off';L[9].bh='l';o.fast=see(7);o.off=see(9);run(.1);o.mir=[MEN[0].o.mir,MEN[0].x<0];return o}""".replace('\\\\','\\'))
    check(1.8<o['win']<1.9,f'batting stars do not change the time to hit {o}');check(not any(o['can']),'the keeper was asked to bowl');check(o['fast']['b']=='none,ins,out' and o['off']['b']=='none,off',f'wrong balls to choose {o}');check(o['fast']['arm']==1 and o['off']['arm']==-1,f'bowling arm {o}');check(o['fast']['v']>o['off']['v']+25,f'a spinner as quick as a fast bowler {o}')
# ---------- the sculpted players
@test
def new_bodies_arrive_and_draw_everywhere(t):
    for tier in(0,1,2):
        g=t.page(tier);g.evaluate("BD.ready");g.wait_for_function("['mbat','mbowl','fbat','fbowl'].every(k=>BD.live(k))",timeout=20000)
        r=g.evaluate("""()=>{CM.st.on=false;TEAM.on=true;TEAM.sync();G.ov=2;RAIN.sky='sunny';const bad=[],K=(P,b)=>{const x=BD.of(P,b);return Object.keys(BD.M).find(k=>BD.M[k]==x)||''};
          if(K({sex:'he'})!='mbat'||K({sex:'she'})!='fbat'||K({sex:'he'},1)!='mbowl'||K({sex:'she'},1)!='fbowl')bad.push('wrong body');
          for(const v of[0,1,2,3,4,5])for(const side of['bat','bowl']){VN.use(v);MATCH.begin(side,true);for(const i of[0,1]){const P=TEAM.list[i];TEAM.dress(P);if(side=='bat')star.pl=P;run(.3);fr=0;render();const e=gl.getError();if(e)bad.push([v,side,i,e])}}
          // a photograph of the batter must change when the body does, and not be empty
          VN.use(0);MATCH.begin('bat',true);star.pl=TEAM.list[1];run(.5);const shot=()=>{S.cam={e:[star.x-2.4,1.2,star.z+1.6],c:[star.x,1,star.z],f:40};fr=0;render();const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(cv,0,0,64,64);return x.getImageData(0,0,64,64).data};
          const a=shot();window.NOBODY=true;const b=shot();window.NOBODY=false;let d=0;for(let i=0;i<a.length;i+=4)d+=Math.abs(a[i]-b[i])>12;if(d<20)bad.push('the new body is not drawn '+d);return bad}""")
        check(not r,f'level {tier}: {r}');t.close()
@test
def game_plays_without_the_new_bodies(t):
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);c.route('**/b_*.js*',lambda r:r.abort());c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')");g=t.page(ctx=c);g.evaluate("BD.ready");r=g.evaluate("()=>{MATCH.begin('bat',true);run(2);fr=0;render();return[Object.keys(BD.M).length,gl.getError(),G.st]}");check(r[0]==0 and r[1]==0,f'{r}')
@test
def ball_stays_in_the_bowlers_hand(t):
    g=t.page(2);g.evaluate("BD.ready");g.wait_for_function("['mbowl','fbowl'].every(k=>BD.live(k))",timeout=20000)
    r=g.evaluate("""()=>{CM.st.on=false;TEAM.on=true;TEAM.sync();G.ov=2;VN.use(0);RAIN.sky='sunny';const bad=[];for(const w of[6,7,9]){MATCH.begin('bowl',true);run(1.2);G.mt.bwl=w;MATCH.dressBowler();newBall();run(.4);MATCH.aim={x:-.1,z:5};MATCH.go();run(.38);MATCH.release();let n=0,far=0;while(D.t<-.02&&n++<600){step(1/60);if(D.t<0){const o=MEN[0].o,k=BD.of(o.pl,1);far=Math.max(far,len(sub(S.ball.p,mp(o.hb,k.palm))))}}const f=md(MEN[0].o.hb,PALMN);if(far>.01||f[2]>-.7||n<20)bad.push([w,far,f[2],n])}return bad}""");check(not r,f'bowler, ball away from the hand, palm: {r}')
@test
def funny_gestures_are_all_there(t):
    g=t.page(2);g.evaluate("BD.ready");r=g.evaluate("""()=>{CM.st.on=false;TEAM.on=true;TEAM.sync();VN.use(0);MATCH.begin('bat',true);run(.5);const bad=[],sum=o=>[...o.B].map(x=>x.toFixed(3)).join(),seen=new Set();
      const P=TEAM.list[1];TEAM.dress(P);star.pl=P;OUTS.forEach((f,i)=>{for(const k of[.4,1.2,2]){solve(POSE({...PS.sad,yaw:-12,face:[0,0,1],free:1,...f(k)}),S.base,[0,1.4,6],star,null);if([...star.B].some(x=>!isFinite(x)))bad.push(['out',i,k]);if(k==1.2)seen.add(sum(star));fr=0;render()}});
      const q=MEN[2];MOVES.forEach((f,i)=>{for(const k of[.4,.9,1.5]){const[o,y]=f(k);q.P=pp(o);placeMan(q);if([...q.o.B].some(x=>!isFinite(x)))bad.push(['move',i,k]);if(k==.9)seen.add('m'+sum(q.o));fr=0;render()}});return[OUTS.length,MOVES.length,seen.size,bad,gl.getError()]}""")
    check(r[0]>=9 and r[1]>=14,f'gestures are missing {r[:2]}');check(r[2]==r[0]+r[1],f'some gestures look the same {r[2]}');check(not r[3] and r[4]==0,f'{r[3:]}')
@test
def fetch_choice_comes_first_and_ignores_the_tap_before_it(t):
    c=t.b.new_context(viewport={'width':390,'height':740},has_touch=True,is_mobile=True);t.open.append(c);c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')")
    for txt,where in(('IN THE HOUSE','house'),('IN THE NAALI','naali')):
        g=t.page(ctx=c);g.evaluate(GUL);r=g.evaluate("""([txt,k])=>{G.balls=7;G.wk=1;home();B={p:[k=='naali'?-4.8:4.8,.03,12],v:[0,0,0],t:0,side:1};result(0,txt,'x','');let n=0;while(!FT.now&&n++<900)step(1/60);step(1/60);const wait=n/60,o={wait};$('fco').click();step(1/60);o.early=!!FT.now&&FT.now.stage;$('gmg').querySelector('button').click();step(1/60);o.early2=!!FT.now&&FT.now.stage;return o}""",[txt,where])
        check(r['wait']<1.8,f'{txt}: the choice took {r["wait"]:.1f} seconds');check(r['early']=='ask' and r['early2']=='ask',f'{txt}: an old tap answered for the player {r}')
        g.evaluate("run(.6)");g.locator('#fco').tap();g.evaluate("run(.1)");check(g.evaluate("!FT.now"),f'{txt}: Continue did nothing');g.close()
@test
def uploaded_face_keeps_its_proportions(t):
    g=t.page(2);r=g.evaluate("""async()=>{const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},c=mk(700,900),x=c.getContext('2d');x.fillStyle='#05060c';x.fillRect(0,0,700,900);x.fillStyle='rgb(176,124,96)';x.beginPath();x.ellipse(350,470,160,250,0,0,7);x.fill();x.fillStyle='#120c0a';for(const a of[274,426])x.fillRect(a-22,395,44,12);x.fillStyle='rgb(150,70,70)';x.fillRect(300,594,100,14);
      const P=[[274,400],[426,400],[350,600]],f=TEAM.fromPhoto(c,P),p=TEAM.list[1],d=f.getContext('2d').getImageData(0,0,f.width,f.height).data,at=(a,b)=>{const i=((b*f.height/1000|0)*f.width+(a*f.width/1000|0))*4;return[d[i],d[i+1],d[i+2]]};TEAM.on=true;TEAM.sync();p.img=f;p.face=f.toDataURL('image/jpeg',.88);p.sh=f.sh;p.sex='he';p.hair='short';TEAM.dress(p);star.pl=p;run(.3);
      const B=star.B.slice(64,80),w=Math.hypot(B[0],B[1],B[2]),h=Math.hypot(B[4],B[5],B[6]);return{size:f.width,sh:f.sh,ratio:w/h,edge:[at(322,300),at(678,300),at(310,480),at(690,480)],small:TEAM.small(p).length,gl:gl.getError()}}""")
    want=(152/200)/(174/169);check(r['size']==1024,f'photo is kept small {r}');check(abs(r['ratio']-want)<.03,f"the head is {r['ratio']:.2f}, the photo asks for {want:.2f}")
    for q in r['edge']:check(sum(q)>200,f"the dark background is on the cheek {r['edge']}")
    check(r['small']<2e5,f"too big to send to a friend {r['small']}")
@test
def your_photo_name_and_look_are_easy_to_find(t): # 0.45.6, reported by the owner: the photo, name and look of the batter were gone. From the home page with nothing but taps, for a team and for one batter, on a tall, a small and a wide phone, and all of it is still there after a reload
    for w,h,one in((390,760,False),(320,568,True),(844,390,False)):
        g=t.page(2,w=w,h=h);g.wait_for_timeout(300)
        seen=lambda q:(g.locator(q).scroll_into_view_if_needed(),g.evaluate("q=>{const e=document.querySelector(q),b=e.getBoundingClientRect(),x=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return b.width>=44&&b.height>=40&&(x==e||e.contains(x))}",q))[1]
        check(seen('#tmo'),f'{w}x{h}: no Team on the home page');g.click('#tmo')
        if one:g.click('#who [data-k=s]')
        else:g.click('#who [data-k=t]')
        check(seen('#myb') and 'photo' in g.text_content('#myb') and 'name' in g.text_content('#myb'),f'{w}x{h}: the button for your own batter cannot be seen');g.click('#myb')
        for q in('#pn2','#pup','#prn'):check(seen(q),f'{w}x{h}: {q} cannot be reached')
        g.fill('#pn2','Ankur Test')
        with g.expect_file_chooser() as fc:g.click('#pup')
        fc.value.set_files(os.path.join(ROOT,'front.jpg'));g.wait_for_selector('#pal:not([hidden])');g.locator('#pzo').scroll_into_view_if_needed();g.click('#pzo');g.wait_for_selector('#phl:not([hidden])');g.click('#phl [data-k=he]')
        check(seen('#lkt'),f'{w}x{h}: no looks to choose');g.locator('#ped').scroll_into_view_if_needed();g.click('#ped');check(g.is_hidden('#team') and seen('#hp'),f'{w}x{h}: not back on the home page after saving')
        who="(()=>{const p=TEAM.on?TEAM.list[0]:TEAM.roster()[0];return[p.name,p.sex,!!p.face,!!p.img,TEAM.on]})()";a=g.evaluate(who);g.reload();g.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11");g.wait_for_timeout(1500);b=g.evaluate(who);print('   ',w,h,a,b);check(a==['ANKUR TEST','he',True,True,not one] and b==a,f'{w}x{h}: not kept {a} {b}');t.close()
@test
def photo_asks_man_or_woman(t):
    g=t.page(2);r=g.evaluate("""()=>{TEAM.on=true;$('tmo').click();TEAM.on=true;TEAM.sync();$('edt').click();document.querySelectorAll('#tel .ed')[2].click();const p=TEAM.list[2];p.hair='long';const a=$('phl').hidden;$('phl').hidden=false;document.querySelector('#phl [data-k=he]').click();return[a,p.sex,p.hair,$('phl').hidden,$('pn2').maxLength]}""");check(r==[True,'he','short',True,18],f'{r}')
def two(t,ven,team,relays=None,mute=None,sky='sunny',eleven=False,tie=False,drs=False):
    c=t.b.new_context(viewport={'width':390,'height':700});t.open.append(c)
    if relays is not None:c.add_init_script('window.RELAYS='+json.dumps(relays)+';'+READ('fake_relays.js'));c.route('**/unpkg.com/**',lambda r:r.abort())
    c.add_init_script(("" if relays is not None else "window.NN_TABS=1;")+"try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");P=[t.page(ctx=c),t.page(ctx=c)]
    if mute:P[1].evaluate('m=>{window.RMUTE=m}',mute)
    for g in P:g.evaluate(READ('drive_team.js' if team else 'drive_against.js'))
    if eleven:
        for g in P:g.evaluate("()=>{TEAM.on=true;TEAM.sync();window.SAVED=localStorage.getItem('nn_team2');for(const p of TEAM.list)p.rb=1;for(const p of TEAM.list.slice(0,4))p.rb=3}")
    if tie:
        for g in P:g.evaluate("()=>{const d=MATCH.done;window.SOS=0;MATCH.done=()=>{if(G.mt&&!G.mt.so){G.runs=G.card.runs=20}else SOS++;d()}}")
    if drs: # every ball that beats the bat is an appeal, and the umpire is wrong on every second one
        for g in P:g.evaluate("""()=>{window.MISS=1;window.VOTES=[];window.ASK=[];DRS.behind=p=>{if(W&&W.hit)return false;const truth=G.balls%2==0;S.mark=[0,0,0,0];G.st='hold';G.t=0;DRS.appeal({kind:'cb',name:'caught behind',truth,given:false,n:{d:D,m:.2,p:p.slice(),s:[0,.8,0],t:S.t},done:o=>{VOTES.push([G.balls,o,G.rev,G.frev].join());o?result('W','CAUGHT','caught behind','out',1):result(0,'NOT OUT','no bat on it','',1)}});return true}}""")
    a,h=P;a.bring_to_front();a.click('#mpo');a.evaluate("$('mpn').value='Ankur'");a.evaluate(f'VN.use({ven});G.ov=2;RAIN.pct=0;RAIN.sky="{sky}"');a.click('#mpv');a.wait_for_function("$('mpc').textContent.length==5");code=a.text_content('#mpc')
    h.bring_to_front();h.evaluate("$('fn').value='Rohan Test';TEAM.sync()");h.click('#mpo');h.evaluate("$('mpn').value='Rohan'");h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function('MP.on',timeout=20000);a.bring_to_front();a.wait_for_function('MP.on')
    h.wait_for_function(f'S.v=={ven}',timeout=20000) # the friend's phone follows the settings
    a.click('#mpv2' if team else '#mpv1');a.wait_for_timeout(2600)
    for _ in range(3):
        for g in P:
            if g.evaluate("document.body.className!='play'&&$('tsc').children.length>0"):g.evaluate("$('tsc').firstChild.click()")
        a.wait_for_timeout(500)
    t0=time.time()
    while time.time()-t0<(420 if relays else 240):
        for g in P:g.evaluate('RAIN.kind&&(window.WX=RAIN.kind)')
        if drs:
            for g in P:g.evaluate("()=>{if(!$('rv').hidden&&DRS.A&&DRS.A!=window.AA){window.AA=DRS.A;ASK.push(G.balls);$(ASK.length%3==0?'rvn':'rvy').click()}}")
        s=[g.evaluate('drive(%d)'%(14 if relays is None else 4)) for g in P];a.wait_for_timeout(8 if relays is None else 60)
        if relays is not None and any(g.evaluate("!$('lost').hidden") for g in P):check(False,'the connection was lost '+str([g.evaluate('JSON.stringify(RSTAT)') for g in P]))
        if s==['menu end','menu end']:break
    check(s==['menu end','menu end'],f'the match did not finish {s} '+str([g.evaluate("[G.st,G.balls,G.wk,G.aim,MATCH.phase].join()") for g in P]))
    if mute:
        r=P[1].evaluate('RSTAT');print('   ',r,round(time.time()-t0),'s');check(r['muted']<r['sent']*.25,f'still talking to relays that ignore it: {r}')
    w=[g.evaluate("WX") for g in P];check(w[0]==w[1]==sky,f'different weather on the two phones {w}')
    if not team:
        q=[g.evaluate("[window.BALLS||[],window.SHF||0,window.SLD||0]") for g in P];A,B_=[dict((x.split(',')[0],x) for x in y[0]) for y in q];both=[k for k in A if k in B_];same=sum(A[k]==B_[k] for k in both);print('    moves',q[0][1]+q[1][1],'line changes',q[0][2]+q[1][2],'same ball on both phones',same,'of',len(both))
        check(q[0][1]+q[1][1]>8 and q[0][2]+q[1][2]>4,'nobody moved in the crease');check((len(both)>5 or drs) and same>=len(both)-1,f'the phones saw different balls {[(A[k],B_[k]) for k in both if A[k]!=B_[k]][:3]}')
    if team:q=[g.evaluate("MP.joint.map(p=>[p.name,p.rb,p.rw,p.bt,p.bh,p.kp].join()).join('|')") for g in P];check(q[0]==q[1],f'the two phones know different skills {q}')
    if eleven:
        r=[g.evaluate("[window.PKN||0,localStorage.getItem('nn_team2')==SAVED,MP.team?1:0,TEAM.club]") for g in P];print('   ',r);check(r[0][0]+r[1][0]>0,f'nobody was asked who bats next {r}');check(r[0][1] and r[1][1],'a match changed a saved team')
    if drs:
        v=[g.evaluate("[VOTES,ASK]") for g in P];print('   ',v);n=len(v[0][1])+len(v[1][1]);check(n>=1,f'nobody was asked for a review {v}');check(any(',true,' in x for x in v[0][0]) or any(x.split(',')[3]!='1' for x in v[0][0]),f'a review changed nothing {v}');check([x for x in v[0][0]]==[x for x in v[1][0]],f'the two phones decided differently {v}')
    if tie:
        r=[g.evaluate("[SOS,$('ttl').textContent,$('sub').textContent]") for g in P];print('   ',r);check(r[0][0]>=2 and r[0][0]==r[1][0],f'no super over {r}');check({r[0][1],r[1][1]} in({'You won the super over','You lost the super over'},{'It is a tie'}),f'the phones disagree {r}')
    k=[g.evaluate(CARD) for g in P];check(k[0]==k[1],f'scorecards differ {k}');L=sum([g.evaluate('LOG') for g in P],[]);d=[x for x in L if x.startswith('DIFF')];check(len(L)>3 and len(d)<=1,f'{len(d)} of {len(L)} balls differed: {d[:3]}')
@test
def two_phones_against_each_other(t):two(t,0,False)
@test
def two_phones_on_the_same_team(t):two(t,1,True)
@test
def two_phones_with_a_team_of_eleven_each(t):two(t,1,False,eleven=True)
@test
def two_phones_review_in_step(t):two(t,0,False,drs=True) # 0.36: the bowling side reviews on its own phone, and both phones show the same decision
@test
def two_phones_gully_against_each_other(t):two(t,5,False)
@test
def two_phones_gully_on_the_same_team(t):two(t,5,True)
@test
def two_phones_in_the_wind(t):two(t,4,False,sky='windy')
@test
def two_phones_in_the_snow(t):two(t,2,True,sky='snow')
@test
def hotel_wifi_match_with_strict_relays(t):two(t,5,False,{'rate':2.5})
@test
def hotel_wifi_match_when_two_relays_are_down(t):two(t,0,True,{'rate':3,'dead':['relay.primal.net','offchain.pub']})
@test
def match_survives_relays_that_drop_one_side_in_silence(t):two(t,5,False,{'rate':6,'dead':['offchain.pub']},['relay.primal.net','bitcoiner.social'])
@test
def a_late_ball_does_not_make_the_phones_forget_the_friends_team(t):
    # when the batter's result comes in late the ball is ended by hand. After that the bowler's phone must still wait for the friend to choose the next batter
    c=t.b.new_context(viewport={'width':390,'height':700});t.open.append(c);c.add_init_script("window.NN_TABS=1;try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");P=[t.page(ctx=c),t.page(ctx=c)];a,h=P
    for g in P:g.evaluate(READ('drive_against.js'));g.evaluate("TEAM.on=true;TEAM.sync();0")
    a.bring_to_front();a.click('#mpo');a.evaluate("$('mpn').value='Ankur'");a.evaluate('VN.use(5);G.ov=2;RAIN.pct=0;RAIN.sky="sunny"');a.click('#mpv');a.wait_for_function("$('mpc').textContent.length==5");code=a.text_content('#mpc')
    h.bring_to_front();h.click('#mpo');h.evaluate("$('mpn').value='Rohan'");h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function('MP.on',timeout=20000);a.bring_to_front();a.wait_for_function('MP.on');h.wait_for_function('S.v==5',timeout=20000);a.click('#mpv1');a.wait_for_timeout(2600)
    for _ in range(3):
        for g in P:
            if g.evaluate("document.body.className!='play'&&$('tsc').children.length>0"):g.evaluate("$('tsc').firstChild.click()")
        a.wait_for_timeout(500)
    late=0;t0=time.time()
    while time.time()-t0<150 and late<2:
        # the bowler's phone runs far ahead of the result, which is what a slow connection does
        for g in P:g.evaluate('drive(14)')
        a.wait_for_timeout(8);late+=sum(g.evaluate("(()=>{const L=MP.L;if(!L.on||L.lead||L.res||G.st!='field'||window.LATE==L.i)return 0;window.LATE=L.i;result(0,'No run','','',0,0);return L.pend?1:0})()") for g in P)
    a.wait_for_timeout(300)
    for _ in range(200):
        for g in P:g.evaluate('drive(14)')
        a.wait_for_timeout(8)
        if not any(g.evaluate('MP.L.pend') for g in P):break
    r=[g.evaluate('[MP.solo,MP.team.length,new Set(MP.team.map(p=>p.name)).size]') for g in P];print('    late balls',late,r);check(late>=2,'no late ball was made');check(all(x[0] is False for x in r),f'a phone thinks the friend has no team {r}');check(all(x[2]>5 for x in r),str(r))
@test
def blocked_wifi_is_explained(t):
    c=t.b.new_context();t.open.append(c);c.add_init_script("window.WebSocket=class{constructor(){setTimeout(()=>this.onerror&&this.onerror({}),50)}send(){}close(){}}");c.route('**/unpkg.com/**',lambda r:r.abort());g=t.page(ctx=c);g.click('#mpo');g.click('#mpv');g.wait_for_function("/mobile data/.test($('mpm').textContent)",timeout=40000)
@test
def the_ball_trail_is_red(t):
    g=t.page()
    r=g.evaluate("""()=>{const L=[RED([0,1,5],.1,1),RED([0,1,5],.1,.5)];return{red:L.every(s=>s[4]>1&&s[4]>20*s[5]&&s[4]>20*s[6]||s[4]>.9&&s[4]>20*s[5]),solid:L[0][7]}}""")
    check(r['red'],f'the trail is not red {r}');check(r['solid']>.7,'the trail is see-through, so it turns yellow on grass')
@test
def the_highlight_clip_has_the_red_trail(t):
    g=t.page(2);r=g.evaluate("""()=>{MATCH.begin('bat',true);for(let n=0;n<6&&!Object.keys(CLIP.HL).length;n++){const b=G.balls;let w=0;while(G.balls==b&&w++<9000){if(G.st=='run'&&D&&!W&&D.t>tz(D,.56)-LEAD){G.loft=true;swing(20)}if(G.st=='field')MATCH.bat();if((G.st=='hold'||G.st=='scene')&&G.t>.25)G.t=99;step(1/60)}for(let i=0;i<60;i++)step(1/60)}CLIP.close();const k=Object.keys(CLIP.HL)[0];if(!k)return{k:0};const o=CLIP.begin(k);let red=0,yellow=0;const seen={};
      for(let q=0;q<o.c.end;q+=.1){seen[CLIP.frame(o,q)]=1;for(const s of S.spr)if(s[7]>.05){if(s[4]>15*s[5]&&s[4]>15*s[6])red++;else yellow++}else if(s[4]>.3)yellow++}return{k,red,yellow,seen:Object.keys(seen).join()}}""");print('   ',r)
    check(r['k'],'no clip was kept');check(r['red']>20 and not r['yellow'],f'wrong trail in the clip {r}');check(r['seen']=='in,live,slow,end',str(r))
@test
def gully_fetch_is_offered_in_every_kind_of_match(t):
    for kind,go in(('normal',"MATCH.begin('bat',true)"),('challenge a friend',"DUEL.set(2)"),('chasing a friend',"DUEL.take({ov:2,diff:5,runs:9,balls:12,wk:1,kmh:120,seed:777,name:'Raj'})")):
        for k in('house','naali'):
            g=t.page(2);g.evaluate("()=>{VN.use(5);G.ov=2}");g.evaluate('()=>{'+go+';run(1)}')
            r=g.evaluate("""k=>{G.balls=1;let n=0;while(D.t<tz(D,.56)-LEAD&&n++<2000)step(1/60);swing(0);n=0;while(G.st!='field'&&n++<300)step(1/60);if(G.st!='field')return{miss:1};if(k=='naali'){B.p=[-3.2,.05,14];B.v=[-6,0,0];B.air=false;B.first=1}else{B.p=[GLY.X-.3,GLY.roof(1,16)+1,16];B.v=[9,3,1]}n=0;while(G.st=='field'&&n++<900)step(1/60);const s=[G.runs,G.wk,G.balls].join();n=0;while(!FT.now&&G.st!='run'&&n++<900)step(1/60);step(1/60);const o={on:FT.now&&FT.now.stage,wait:n/60,see:!$('gmg').hidden&&!$('fco').hidden};if(FT.now){run(.6);FT.tap();step(1/60);o.next=FT.now&&FT.now.stage;FT.now.skip();run(.2)}o.same=[G.runs,G.wk,G.balls].join()==s;o.back=G.st;return o}""",k)
            print('   ',kind,k,r)
            if not r.get('miss'):check(r['on']=='ask' and r['see'],f'{kind}: no choice to fetch from the {k} {r}');check(r['wait']<1.9,f'{kind}: the choice is late {r}');check(r['next']==('fence' if k=='house' else 'reach'),f'{kind}: Fetch does not start the game {r}');check(r['same'],f'{kind}: fetching changed the score {r}')
            t.close()
@test
def gully_ball_stands_out_from_the_ground(t):
    g=t.page(1,w=440,h=760);r=g.evaluate("""()=>{VN.use(5);RAIN.sky='sunny';G.ov=2;MATCH.begin('bat',true);run(1);G.balls=1;const out=[];const px=()=>{fr=0;render();const w=cv.width,h=cv.height,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return{b,w,h}};
      for(const u of[.25,.4]){let n=0;while(D.t<u&&n++<2000)step(1/240);const V=lookM(S.cam.e,S.cam.c),P=mm(persp(S.cam.f*DG,cv.width/cv.height,.1,400),V),p=S.ball.p,q=P[3]*p[0]+P[7]*p[1]+P[11]*p[2]+P[15],x=(P[0]*p[0]+P[4]*p[1]+P[8]*p[2]+P[12])/q*.5+.5,y=(P[1]*p[0]+P[5]*p[1]+P[9]*p[2]+P[13])/q*.5+.5;
        const I=px(),X=Math.round(x*I.w),Y=Math.round(y*I.h),R=Math.ceil(I.w*.03);let best=0,mean=[0,0,0],c=0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const k=((Y+j)*I.w+X+i)*4;if(hypot(i,j)>R*.7){for(let a=0;a<3;a++)mean[a]+=I.b[k+a];c++}}mean=mean.map(a=>a/c);let red=0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const k=((Y+j)*I.w+X+i)*4,d=hypot(I.b[k]-mean[0],I.b[k+1]-mean[1],I.b[k+2]-mean[2]);best=max(best,d);if(I.b[k]>130&&I.b[k]>2*I.b[k+1]&&I.b[k]>2*I.b[k+2])red++}out.push({best:Math.round(best),red,big:S.ball.k})}
      return out}""");print('   ',r)
    for q in r:check(q['best']>95 and q['red']>3,f'the ball is lost against the ground {r}')
    check(r[0]['big']>1.2,'the ball should be drawn bigger when it is far away')
@test
def the_landing_mark_is_red_and_stands_out_on_every_ground(t):
    g=t.page(1,w=440,h=760);r=g.evaluate("""()=>{const out={};for(const[v,sky]of[[0,'sunny'],[1,'sunny'],[2,'sunny'],[2,'snow'],[3,'sunny'],[3,'rain'],[4,'sunny'],[5,'sunny'],[5,'cloudy']]){VN.use(v);RAIN.sky=sky;G.ov=2;MATCH.begin('bat',true);run(1);let n=0;while((D.t<.12||!(S.mark[3]>.7))&&n++<1500)step(1/120);const o=S.mark.slice();
      const px=m=>{S.mark=m;fr=0;render();const w=cv.width,h=cv.height,b=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b};const A=px([0,0,0,0]),B_=px(o);let red=0,white=0,bg=[0,0,0],c=0,rc=[0,0,0];
      for(let k=0;k<A.length;k+=4){const d=hypot(A[k]-B_[k],A[k+1]-B_[k+1],A[k+2]-B_[k+2]);if(d<45)continue;c++;for(let a=0;a<3;a++)bg[a]+=A[k+a];if(B_[k]>120&&B_[k]>1.9*B_[k+1]&&B_[k]>1.9*B_[k+2]){red++;for(let a=0;a<3;a++)rc[a]+=B_[k+a]}else if(B_[k+1]>170)white++}
      bg=bg.map(x=>x/(c||1));rc=rc.map(x=>x/(red||1));out[v+' '+sky]={red,white,diff:Math.round(hypot(bg[0]-rc[0],bg[1]-rc[1],bg[2]-rc[2]))};$('quit').click()}return out}""")
    for k,q in r.items():print('   ',k,q)
    for k,q in r.items():check(q['red']>60,f'ground {k}: the mark is not red {q}');check(q['diff']>95,f'ground {k}: the mark blends into the pitch {q}')
@test
def never_mixes_files_from_two_versions(t):
    # an old copy of the gully code is handed out at first, the way a phone gets it in the minutes after a release
    ver=re.search(r"window\.VER='([^']+)'",open(os.path.join(ROOT,'index.html')).read())[1];hits={'n':0}
    for bad in(2,6):
        hits['n']=0;c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);c.add_init_script("localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')")
        def code(r):
            f=r.request.url.split('?')[0].split('/')[-1];p=os.path.join(ROOT,f)
            if not os.path.exists(p):return r.continue_()
            s=open(p,encoding='utf-8').read()
            if f=='index.html':return r.fulfill(body=s.replace('window.STAMP=0','window.STAMP=1'),content_type='text/html')
            s=re.sub(r'\n//@[\d.]+\s*$','',s)
            if f=='gully.js':
                hits['n']+=1
                if hits['n']<=bad:return r.fulfill(body=s.replace("FT.trip('house')","told('old','old')")+'\n//@0.0.1\n',content_type='text/javascript')
            r.fulfill(body=s+('\n//@'+ver+'\n' if not re.match(r'm\d\.js|assets\.js',f) else ''),content_type='text/javascript')
        c.route(re.compile(r'(index\.html|\.js)(\?|$)'),code);g=t.page(ctx=c);w=g.evaluate("GLY.after.toString().includes(\"FT.trip('house')\")");print('   ',bad,'old copies,',hits['n'],'asked, right code:',w);check(w,f'started with old code after {bad} old copies');check(hits['n']==bad+1,'asked the wrong number of times '+str(hits))
@test
def fetch_works_in_real_time_for_one_batter_and_eleven(t):
    for eleven in(False,True):
        g=t.page(2);g.evaluate("on=>{VN.use(5);G.ov=2;TEAM.on=on;TEAM.sync();MATCH.begin('bat',true);run(1)}",eleven)
        r=g.evaluate("""()=>{G.balls=1;while(D.t<tz(D,.56)-LEAD)step(1/60);swing(0);let n=0;while(G.st!='field'&&n++<300)step(1/60);if(G.st!='field')return 0;B.p=[GLY.X-.3,GLY.roof(1,16)+1,16];B.v=[9,3,1];last=performance.now();frozen=0;return new Set(G.ro.map(q=>q.name)).size}""")
        if not r:g.close();continue
        check(r==(5 if eleven else 1),f'names in the team: {r}');g.wait_for_function("()=>FT.now&&FT.now.stage=='ask'",timeout=60000);b=g.locator('#gmg button').first;g.evaluate('()=>{window.T0=S.t}');g.wait_for_function('()=>S.t>T0+.7',timeout=60000);check(b.is_visible(),'no Fetch button');b.click();g.wait_for_function("()=>FT.now&&FT.now.stage=='fence'",timeout=60000);print('    eleven names' if eleven else '    one name','fetch starts');g.close()
# ----------
@test
def every_device_gets_its_own_random_team(t):
    a=t.page(2);b=t.page(2);L="TEAM.list.map(p=>[p.name,p.num,p.rb,p.rw,p.bt,p.hand,p.sex].join())";x,y=a.evaluate(L),b.evaluate(L);check(x!=y,'two phones got the same team');check(x[0].startswith('RIYA MEHTA,26,4,1') and y[0].startswith('RIYA MEHTA,26,4,1'),x[0]);check(len(set(x))==11,'names repeat')
    bad=a.evaluate("""()=>{const o=[];for(let k=0;k<400;k++){const L=TEAM.fresh11(k*7919+3),B=L.filter(p=>!p.kp&&p.rw>=2);if(STARS.total(L)>40||new Set(L.map(p=>p.name)).size<11||new Set(L.map(p=>p.num)).size<11||L.filter(p=>p.kp).length!=1||B.length<5||L.filter(p=>p.sex=='she').length<4||!L.some(p=>p.sex=='he')||L.some(p=>CM.dev(p.name.split(' ')[0])==p.name.split(' ')[0]&&CM.dev(p.name.toLowerCase().replace(/(^| )./g,c=>c.toUpperCase())).match(/[A-Za-z]/)))o.push(k)}return o}""");check(not bad,f'{len(bad)} random teams break a rule')
    a.reload();a.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11&&!document.getElementById('load')",timeout=60000);check(a.evaluate(L)==x,'the team changed when the game was opened again')
@test
def a_close_run_never_stops_the_match(t):
    # the ball hits the stumps while the batter is only just home, or only just out. In every ground the ball must get a result and the next one must come
    for ven in range(6):
        g=t.page(2);r=g.evaluate("""ven=>{const o=[];VN.use(ven);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);for(const m of[-.6,-.05,.4])for(const e of[0,1]){newBall();G.balls=2;W={k:'drive',hit:3,th:0,tc:0,t0:0,e:0,from:PS.stance,D:PS.stance,C:PS.stance,Fp:PS.stance};B={p:[0,.5,e?18:0],v:[0,0,0],t:2,air:false,th:0,first:1,tip:0,who:1,live:false,tc:9,o:[0,0,0],max:9};G.st='field';
          let hit=0;for(let s=0;s<=1&&!hit;s+=.002)for(const dir of[1,-1]){RN={on:true,s,dir,done:0,more:0,used:true,sp:5};const d=short(e);if(Math.abs(d-m)<.05){hit=1;break}}
          if(!hit){o.push([ven,m,e,'no such run']);continue}const n0=G.balls,w0=G.wk;arrive(e);let i=0;while((G.balls==n0||!G.aim&&G.st!='run')&&i++<2400){if(G.q[0]&&G.q[0].ask)G.t=99;step(1/60)}if(G.balls==n0||G.st=='hold')o.push([ven,m,e,G.st,G.balls-n0,G.q.length]);if(CO.picking)CO.settle0();G.wk=0}return o}""",ven);check(not r,f'stopped {r}');t.close()
@test
def the_game_opens_in_one_go(t):
    # every code file carries the mark of its version. Without it the page asks for the file again and then loads itself again, which once took 50 seconds
    ix=open(os.path.join(ROOT,'index.html')).read();ver=re.search(r"VER='([^']+)'",ix)[1];code=re.findall(r"'([\w]+\.js)'",re.search(r'const CODE=\[(.*?)\]',ix)[1]);check(len(code)>30,code)
    bad=[f for f in code if not open(os.path.join(ROOT,f)).read().rstrip().endswith('//@'+ver)];check(not bad,f'no version mark in {bad}')
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);ask=[];nav=[];c.on('request',lambda r:ask.append(r.url.split('/')[-1]))
    c.on('request',lambda r:r.is_navigation_request() and nav.append(1));t.page(2,ctx=c);check(len(nav)==1,f'the page loaded {len(nav)} times');again=[x for x in ask if '&r=' in x];check(not again,f'asked for again: {again[:4]}')
@test
def pause_and_the_batter_list_are_never_on_top_of_each_other(t):
    for v in(2,5):
        g=t.page(2,w=393,h=690)
        g.evaluate("v=>{CM.st.on=false;TEAM.on=true;TEAM.sync();VN.use(v);G.ov=5;MATCH.begin('bat',true);for(let k=0;k<6&&!CO.picking;k++){let n=0;while(G.st!='run'&&n++<4000)step(1/60);result('W','BOWLED','x','out');n=0;while(!CO.picking&&G.st!='run'&&n++<4000)step(1/60)}}",v)
        sh="()=>['pk','pz'].map(i=>$(i).offsetParent!==null||getComputedStyle($(i)).display!='none'&&!$(i).hidden)"
        check(g.evaluate(sh)==[True,False],f'the list of batters did not come up {g.evaluate(sh)}')
        for how in("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden","hold(true)"):
            g.evaluate("()=>{%s}"%how);check(g.evaluate(sh)==[False,True],f'the pause screen and the list of batters are both open {g.evaluate(sh)}')
            hit=g.evaluate("()=>{const r=$('res').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&e.id}");check(hit=='res',f'something lies over Resume: {hit}')
            g.evaluate("$('res').click()");check(g.evaluate(sh)==[True,False],f'the list of batters is not back after Resume {g.evaluate(sh)}')
        r=g.evaluate("()=>{const i=CO.picking.opts[1],b=$('pkl').children[1];b.click();let n=0;while(G.st!='run'&&n++<4000){G.sk=1;step(1/60)}return[G.on.includes(i),G.st,G.hold,$('pk').hidden]}");check(r==[True,'run',False,True],f'the match does not go on with the batter who was picked {r}')
    g=t.page(2,store={'nn_ctl':1});r=g.evaluate("()=>{MATCH.begin('bat',true);const a=!$('gd').hidden;Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;const b=$('pz').hidden;$('gdg').click();return[a,b,$('pz').hidden,G.hold]}");check(r==[True,True,True,False],f'leaving the page on the controls screen: {r}')

DRSJ="""()=>{window.untilAsk=(kind,given,truth,side,uc)=>{G.side=side;document.body.dataset.side=side;G.q=[];let n=0;while((G.st!='run'||!D||D.t<.1)&&n++<4000)step(1/60);window.DONE=null;
  const near={d:D,m:.2,p:[.1,.8,0],s:[0,.8,0],t:S.t};G.st='hold';G.t=0;const b=[G.rev,G.frev];
  let a={kind,name:kind=='cb'?'caught behind':'leg before',truth,given,uc:!!uc,n:near,done:o=>{window.DONE=o;result(o?'W':0,o?'CAUGHT':'NOT OUT','x','out',1)}};if(kind=='lbw'){const L=drsPath();a.L=L}DRS.appeal(a);n=0;while($('rv').hidden&&window.DONE==null&&n++<900)step(1/60);return b};
  window.drsPath=()=>({pit:[0,.03,4],imp:[0,.4,.3],st:[0,.5,-1.22],pitch:'In line',impact:'In line',wkts:'Hitting'});window.untilDone=()=>{let n=0;while(window.DONE==null&&n++<4000)step(1/60);return window.DONE}}"""
@test
def drs_reviews_for_both_sides(t): # 0.36
    g=t.page(2);g.evaluate(DRSJ);r=g.evaluate("""()=>{const o={};const go=(k,ov,kind,given,truth,side,act,uc)=>{$('quit').click();G.ov=ov;VN.use(0);MATCH.begin(side,true);const b=untilAsk(kind,given,truth,side,uc);const up=!$('rv').hidden,tx=$('rvn').textContent,c=$('rvs').textContent;if(act=='yes')DRS.vote(1);else if(act=='no')DRS.vote(0);const out=untilDone();o[k]={up,tx,c,out,rev:[G.rev-b[0],G.frev-b[1]],b,hid:$('rv').hidden}};
      go('bowl_right',5,'cb',false,true,'bowl','yes');go('bowl_wrong',5,'cb',false,false,'bowl','yes');go('bowl_leave',5,'cb',false,true,'bowl','no');go('bowl_wait',5,'cb',false,true,'bowl','');go('bowl_lbw',5,'lbw',false,true,'bowl','yes');go('bat_right',5,'lbw',true,false,'bat','yes');go('bat_wrong',2,'cb',true,true,'bat','yes');go('close',5,'lbw',false,true,'bowl','yes',true);return o}""")
    print('   ',{k:[v['up'],v['out'],v['rev']] for k,v in r.items()})
    for k,v in r.items():check(v['up'] and v['hid'],f'{k}: no question, or it stays {v}')
    want={'bowl_right':[True,[0,0]],'bowl_wrong':[False,[0,-1]],'bowl_leave':[False,[0,0]],'bowl_wait':[False,[0,0]],'bowl_lbw':[True,[0,0]],'bat_right':[False,[0,0]],'bat_wrong':[True,[-1,0]],'close':[False,[0,0]]}
    for k,w in want.items():check([r[k]['out'],r[k]['rev']]==w,f'{k}: {r[k]} instead of {w}')
    check(r['bowl_right']['b'][1]==2 and r['bat_wrong']['b'][0]==1,f"reviews per innings {r['bowl_right']['b']} {r['bat_wrong']['b']}");check(r['bowl_right']['tx']=='Leave it' and r['bat_right']['tx']=='Walk off','the wrong words on the button')
@test
def drs_pictures_come_and_go(t): # 0.36: sound wave, then Hawk-Eye, in every ground and both ways up
    for w,h in((393,690),(740,390)):
        g=t.page(2,w=w,h=h);g.evaluate(DRSJ);r=g.evaluate("""()=>{const o=[];for(const v of[0,1,2,3,4]){$('quit').click();G.ov=5;VN.use(v);MATCH.begin('bowl',true);untilAsk('lbw',false,true,'bowl');DRS.vote(1);const seen=[];let n=0,bad=0;while(window.DONE==null&&n++<4000){step(1/60);const t=$('tv').hidden?'':$('tvt').textContent;if(t&&seen[seen.length-1]!=t)seen.push(t);const c=S.cam;if([...c.e,...c.c,c.f].some(x=>!isFinite(x)))bad++}const rows=[...$('tvr').querySelectorAll('b')].map(b=>b.textContent);o.push([v,seen,rows,bad,$('dc').hidden,$('tv').hidden,window.DONE])}return o}""")
        for v,seen,rows,bad,dc,tv,done in r:check('Hawk-Eye' in seen and not bad and dc and done is True,f'{w}x{h} ground {v}: {seen} {rows} bad {bad} left over {dc} {tv} decision {done}')
@test
def a_tap_skips_the_pictures_of_a_review(t): # 0.36
    g=t.page(2);g.evaluate(DRSJ);r=g.evaluate("""()=>{const o=[];for(const tap of[0,1]){$('quit').click();G.ov=5;VN.use(0);MATCH.begin('bowl',true);untilAsk('lbw',false,true,'bowl');DRS.vote(1);let n=0;while(window.DONE==null&&n++<4000){if(tap)G.sk=1;step(1/60)}o.push(n)}return o}""");print('    steps',r);check(r[1]<r[0]*.6,f'a tap does not shorten it {r}')
@test
def clean_catch_is_a_real_low_catch(t): # 0.36: hands on the grass under the ball, and the ball never leaves the picture
    g=t.page(2);r=g.evaluate("""()=>{const o=[];for(const ok of[true,false]){$('quit').click();G.ov=5;VN.use(1);MATCH.begin('bat',true);for(let i=0;i<200;i++)step(1/60);const i=5,c=tape.slice();const tt=c[c.length-20].t;const s=DRS.clean({i,ok,t:tt,clip:c});G.st='scene';G.t=0;let end=0,low=9,hand=9,off=0,jump=0,was=null,n=0;G.q=[{...s,end(){s.end();end=1}}];G.fin=()=>{};while(!end&&n++<700){step(1/60);if(end)break;const b=S.ball.p,q=MEN[i];if(b[1]<low){low=b[1]}if(q.o&&q.o.gr)hand=Math.min(hand,q.o.gr[13]);if(G.t>5.8){const a=toScr(b);if(!a||a[0]<0||a[0]>innerWidth||a[1]<0||a[1]>innerHeight)off++}if(!isFinite(b[0]+b[1]+b[2]))off+=100}o.push({ok,low,hand,off,n,dc:$('dc').hidden})}return o}""");print('   ',r)
    for x in r:check(x['off']==0 and x['hand']<.25 and x['dc'],f'{x}')
    check(r[0]['low']>.07 and r[1]['low']<.05,f'the ball should touch the grass only when it is not clean {r}')
@test
def wicket_replays_once_and_never_over_a_list(t): # 0.36
    g=t.page(2);r=g.evaluate("""()=>{const o=[];TEAM.on=true;TEAM.sync();for(const v of[0,2,5]){$('quit').click();VN.use(v);G.ov=5;MATCH.begin('bat',true);let n=0;while((G.st!='run'||!D||D.t<-.3)&&n++<4000)step(1/60);while(D.t<tz(D,-1.2))step(1/60);smash(0,.02);B={p:[.02,.55,-1.2],v:[1,1.5,-3],air:true,first:1,t:0,th:0};result('W','BOWLED','x','out');let seen=0,was='',over=0;n=0;while(G.st!='run'&&n++<4000){step(1/60);const t=$('tv').hidden?'':$('tvt').textContent;if(t=='Bowled'&&was!=t)seen++;was=t;if(CO.picking){if(t)over++;$('pkl').children[0].click()}}o.push([v,seen,over])}return o}""");print('   ',r)
    for v,s_,over in r:check(s_<=1 and not over,f'ground {v}: replay {s_} times, over the list {over}')
    check(r[0][1]==1,f'no stump camera when bowled {r}')
@test
def welcome_names_the_ground(t): # 0.36: all grounds, styles and languages, and a look round the ground that a tap ends
    g=spot_page(t);g.evaluate(NAT);r=g.evaluate("""()=>{const o={miss:[],n:0,both:0};for(let v=0;v<6;v++){VN.use(v);for(const l of['en','hi','bho','pan','har'])for(const s of['romance','argue','funny','cuss','serious','boring']){const a=SPOT.ground(l,s),b=SPOT.ground(l,s);o.n++;const w=['city','beach','snow','farm','mars','gully'][v];if(a.length!=2||a[0].who!=0||a[1].who!=1||!a.every(x=>x.tp[0]=='more-'+l+'-'+s&&x.tp[1].includes('ground-'+s+'-'+w+'-')))o.miss.push([v,l,s,a.map(x=>x.tp)]);if(a[0]&&b[0]&&a[0].tp[1]!=b[0].tp[1])o.both++}}o.miss=o.miss.slice(0,4);return o}""");print('   ',r);check(r['n']==180 and not r['miss'] and r['both']==180,f'{r}')
    r=g.evaluate("""()=>{const o=[];for(const tap of[0,1]){let b=1;const g0=Object.getOwnPropertyDescriptor(CM,'busy');Object.defineProperty(CM,'busy',{configurable:true,get:()=>!!b});$('quit').click();VN.use(1);G.ov=5;MATCH.begin('bat',true);let n=0,st={};while(n++<1500){if(n>400)b=0;if(tap&&n>120)G.sk=1;step(1/60);if(document.body.classList.contains('tour'))st.tour=(st.tour||0)+1;if(st.tour&&G.st=='run')break}o.push([n,st.tour||0,G.balls,document.body.classList.contains('tour'),D.t<0]);if(g0)Object.defineProperty(CM,'busy',g0)}return o}""");print('   ',r)
    check(r[0][1]>300 and r[1][1]<200 and all(x[2]==0 and not x[3] and x[4] for x in r),f'the look round the ground {r}')

@test
def one_over_from_the_home_screen(t): # 0.39, asked for by the owner: six balls, a small target, and the next one is a tap away. Harder after a win, the very same over after a loss
    g=t.page(2);g.evaluate("()=>{G.ov=10;G.diff=4;VN.use(1);RAIN.sky='rain';menuUI()}");b=g.evaluate("()=>{const r=$('qk').getBoundingClientRect();return[$('qk').textContent,r.height,r.bottom<=innerHeight]}");check('12 to win' in b[0] and b[1]>=48 and b[2],b);g.click('#qk')
    if g.evaluate("()=>GUIDE.on"):g.evaluate("()=>GUIDE.go?GUIDE.go():document.querySelector('#gd button,#guide button')?.click()")
    r=g.evaluate("""()=>{const o=[],see=()=>[G.max,G.target,G.wmax,G.seed,S.v,document.body.className,$('go').textContent,$('ttl').textContent];if(document.body.className!='play')QK.play();run(.3);const a=see();G.runs=5;G.balls=6;finish();o.push(a,see());$('go').click();run(.3);o.push(see());G.runs=G.target;G.balls=4;finish();o.push(see());$('go').click();run(.3);o.push(see());$('quit').click();return[o,G.ov,G.diff,RAIN.sky,RAIN.day,$('qk').textContent,QK.st.w,QK.st.best]}""");o=r[0];print('   ',o[1][6:],o[3][6:],r[1:])
    check(o[0][:3]==[6,12,2] and o[0][5]=='play' and o[1][6]=='Same over again','a wrong start');check(o[2][3]==o[0][3] and o[2][1]==12,'it was not the same over');check(o[3][6]=='Next over: 14 to win' and o[4][1]==14 and o[4][3]!=o[0][3],'no harder one');check(r[1]==10 and r[2]==4 and r[3]=='rain' and r[4]=='' and r[7]==1,f'your own settings are gone {r[1:]}')
@test
def rematch_without_menu_or_toss(t): # 0.39, asked for by the owner: a lost chase comes back as the same chase at one tap
    g=t.page(2,team=True);r=g.evaluate("""()=>{const o=[];const end=(first,mine,theirs)=>{VN.use(0);RAIN.sky='sunny';G.ov=2;MATCH.begin(first,true);G.open=false;run(.2);G.runs=first=='bat'?mine:theirs;const c=JSON.parse(JSON.stringify(G.card));c.runs=G.runs;MATCH.rechase({...G.mt,inn:2,c1:c,bwl:10,rn:null});G.open=false;run(.2);G.runs=first=='bat'?theirs:mine;G.balls=12;MATCH.done();const a=[$('ttl').textContent,$('rem').hidden,$('rem').textContent,$('go').textContent];$('rem').click();G.open=false;run(.2);o.push([...a,document.body.className,G.side,G.target,G.runs,G.balls,G.mt.inn,$('ts').hidden,$('rem').hidden]);$('quit').click()};end('bowl',10,20);end('bowl',21,20);end('bat',10,11);return o}""")
    for x in r:print('   ',x)
    for w,h in((390,690),(320,568),(740,360)):
        g.set_viewport_size({'width':w,'height':h});q=g.evaluate("()=>{VN.use(0);G.ov=2;MATCH.begin('bat',true);G.open=false;run(.2);G.mt.inn=2;G.mt.c1={...JSON.parse(JSON.stringify(G.card)),runs:9};G.runs=10;MATCH.done();const b=$('sub').getBoundingClientRect();const o=[b.height,$('rem').getBoundingClientRect().height,$('sub').textContent.length];$('quit').click();return o}");check(q[0]>15 and q[1]>=48 and q[2]>10,f'{w}x{h}: the result or the rematch cannot be seen {q}')
    a,b,c=r;check(a[0]=='You lost' and a[2]=='Same chase again: 21 to win' and a[4:10]==['play','bat',21,0,0,2] and a[10] and a[11],a);check(b[0]=='You won' and b[2]=='Rematch, no toss' and b[5]=='bowl' and b[9]==1 and b[10],b);check(c[0]=='You lost' and c[2]=='Same match again, no toss' and c[5]=='bat' and c[9]==1,c)
CUPJ="""()=>{window.cupMatch=async w=>{CUP.go();for(let i=0;i<200&&!TALE.cur&&$('ts').hidden;i++)await new Promise(r=>setTimeout(r,50));if(TALE.cur){TALE.skip();for(let i=0;i<20;i++)step(1/60)}for(let i=0;i<60&&$('ts').hidden;i++)await new Promise(r=>setTimeout(r,50));const L=CUP.live&&JSON.stringify(CUP.live);MATCH.begin('bat',true);for(let i=0;i<20;i++)step(1/60);const o=[G.ov,G.diff,S.v,MATCH.theirName(),TEAM.on];G.mt.inn=2;G.mt.c1={...JSON.parse(JSON.stringify(G.card)),runs:w?20:3};G.mode='chase';G.target=G.mt.c1.runs+1;G.runs=10;MATCH.done();o.push($('ttl').textContent,$('cpn').hidden);$('cpn').click();for(let i=0;i<200&&$('cup').hidden;i++){if(TALE.cur&&G.q[0]){TALE.skip();for(let i=0;i<20;i++)step(1/60)}await new Promise(r=>setTimeout(r,50))}o.push(!$('cup').hidden);return o}}"""
@test
def tournament_from_the_first_match_to_the_cooker(t): # 0.39
    # five opponents, harder and harder. One loss in the first three is forgiven. What you had set for yourself is back afterwards
    g=t.page(2);g.evaluate("()=>{G.diff=5;G.ov=5;VN.use(0);menuUI()}");g.evaluate(CUPJ);r=g.evaluate("async()=>{const o=[];for(const w of[1,0,1,1,1])o.push(await cupMatch(w));return[o,CUP.st(),[G.ov,G.diff,S.v],$('cpl').children.length,$('cpc').textContent,$('cpm').textContent.length]}");print('   ',r[0],r[2:])
    check(len({x[3] for x in r[0]})==5 and [x[1] for x in r[0]]==[3,4,5,6,6] and all(x[0]==2 and x[2]==5 and x[4] and x[6]==False and x[7] for x in r[0]),r[0]);check(r[0][4][5]=='Champions!' and r[1]['won']==1 and r[1]['cups']==1 and 'one cooker' in r[4] and r[5]>30,r[1]);check(r[2]==[5,5,0],f'your own settings are gone {r[2]}')
@test
def tournament_ends_when_you_lose(t): # 0.39
    for W,n in(([0,0],2),([1,1,1,0],4),([1,1,1,1,0],5)):
        g=t.page(2);g.evaluate(CUPJ);r=g.evaluate("async W=>{let o;for(const w of W)o=await cupMatch(w);return[o,CUP.st().out,CUP.st().n,$('cpg').hidden,$('cpa').textContent]}",W);check(r[1]==1 and r[2]==n and r[3] and r[0][5]=='You are out',r);g.click('#cpa');check(g.evaluate("()=>[CUP.st().n,CUP.st().out,$('cpg').hidden]")==[0,0,False],'cannot start again');t.close()
@test
def tournament_is_saved_even_in_the_middle_of_a_match(t): # 0.39
    g=t.page(2);g.evaluate(CUPJ);g.evaluate("async()=>{await cupMatch(1);CUP.go();for(let i=0;i<200&&!TALE.cur;i++)await new Promise(r=>setTimeout(r,50));TALE.skip();for(let i=0;i<20;i++)step(1/60);MATCH.begin('bat',true);for(let i=0;i<20;i++)step(1/60);G.balls=4;G.runs=7;save()}")
    g.reload();g.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11&&!document.getElementById('load')",timeout=60000);r=g.evaluate("()=>{CUP.open();const a=[CUP.st().n,$('cpg').textContent];$('cpg').click();for(let i=0;i<5;i++)step(1/60);return[...a,G.runs,G.balls,JSON.stringify(G.mt.cup),MATCH.theirName(),document.body.className]}");print('   ',r);check(r[0]==1 and r[1]=='Continue match 2' and r[2]==7 and r[3]==4 and '"n":1' in r[4] and r[5]=='Tuition Class Tigers',r)
@test
def story_scenes_play_in_both_languages(t): # 0.39
    # every scene has a timing for Hindi and English that fits its recording, somebody is in the picture at every line, and Skip ends it
    import subprocess
    for l in('hi','en'):
        g=t.page(1);r=g.evaluate("""async l=>{CM.st.lang=l;const o=[];for(const k in TALE.FILMS){let over=0;await TALE.play(k,()=>{over=1});const C=TALE.cues(k),T=[];let bad=0;for(const[n,a,b]of C){while(G.t<(a+b)/2)step(1/20);if(!TALE.ev||!TALE.ev.length)bad++;const c=S.cam;if([...c.e,...c.c,c.f].some(x=>!isFinite(x)))bad++}fr=0;render();const e=gl.getError(),d=G.q[0].d;const ord=C.every((c,i)=>c[2]>c[1]&&(!i||c[1]>=C[i-1][2]-.01));TALE.skip();for(let i=0;i<10;i++)step(1/20);const h=(await fetch('tales/'+k+'-'+l+'.mp3')).status;o.push([k,C.length,bad,e,ord,d,over,document.body.dataset.tale||'',h,STORYTEXT.say[k]?404:200])}return o}""",l);print('   ',l,[(x[0],round(x[5])) for x in r]);check(len(r)>=14 and len(r)%7==0 and all(x[1]>=7 and x[2]<=(x[0]=='mpl-open') and x[3]==0 and x[4] and 18<x[5]<95 and x[6]==1 and x[7]=='' and x[8]==x[9] for x in r),r);t.close()
RPJ="""()=>{window.oneBall=(want,sw)=>{for(let g=0;g<80;g++){let n=0;while((G.st!='run'||!D||D.t<-.2)&&n++<4000){if(CO.picking)$('pkl').children[0].click();G.sk=1;step(1/60);G.wk=0;G.balls=Math.min(G.balls,8)}G.loft=true;const T=tz(D,.3);if(sw=='miss'){while(D.t<T-.02)step(1/60);swing(70)}else{while(D.t<T-.115)step(1/60);swing([20,-35,60,5][g%4])}n=0;while(G.st=='run'&&n++<300)step(1/60);n=0;while(G.st=='field'&&n++<900)step(1/60);if(want())return true}return false}}"""
@test
def commentary_button_on_the_match_screen(t): # 0.38, asked for by the owner: it is there while you bat and while you bowl, on small and wide screens, covers nothing and opens the settings
    for w,h in((390,690),(320,568),(740,360)):
        g=t.page(2,w=w,h=h);g.evaluate("()=>{VN.use(2);RAIN.sky='sunny';G.ov=5;document.body.dataset.x=1}")
        for side in('bat','bowl'):
            g.evaluate("s=>{$('quit').click();MATCH.begin(s,true);G.open=false;run(.6);$('rpb').hidden=false}",side);r=g.evaluate("""()=>{const q=i=>{const e=$(i),r=e.getBoundingClientRect();return e.hidden||!r.width||getComputedStyle(e).visibility=='hidden'?null:[r.left,r.top,r.right,r.bottom]},c=q('com2'),hit=(a,b)=>a&&b&&a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1,o=[];$('bn').textContent='Vivaan Sood';$('spd').textContent='121 km/h';$('len').textContent='Good length, outswing';for(const i of['pau','mute','rpb','top','tip','side','rn','bk','sg','sl','rad','bgo','bw1'])if($(i)&&hit(c,q(i)))o.push(i);const m=document.elementFromPoint((c[0]+c[2])/2,(c[1]+c[3])/2);return[c,o,!!m.closest('#com2')]}""")
            check(r[0] and r[0][2]-r[0][0]>=44 and r[0][3]-r[0][1]>=44 and r[0][0]>=0 and r[0][2]<=w,f'{w}x{h} {side} {r}');check(not r[1] and r[2],f'{w}x{h} {side}: it covers {r}')
        g.click('#com2');check(g.evaluate("()=>!$('com').hidden"),'it does not open');g.click('#cdn');check(g.evaluate("()=>$('com').hidden"),'it does not close');t.close()
@test
def a_replay_title_never_comes_before_its_picture(t): # 0.38, from a screenshot of the owner: the title stood over a fielder and over the name of the bowler
    g=t.page(2);g.evaluate(RPJ);r=g.evaluate("""()=>{const o=[];for(const k of['spin','bat','two']){$('quit').click();VN.use(2);G.ov=5;G.diff=2;MATCH.begin('bat',true);G.open=false;oneBall(()=>G.last>=4&&W&&W.hit>=2);for(let i=0;i<55;i++)step(1/60);RPL.L=RPL.mk();const x=RPL.L&&RPL.P[k](RPL.L);if(!x)continue;$('tv').hidden=true;G.st='scene';G.t=0;G.fin=()=>{};G.q=[x];step(1/60);const first=!$('tv').hidden;let up=0,away=0;for(let i=0;i<60;i++){step(1/60);if(!$('tv').hidden){up++;const a=toScr([0,1,0]);if(!a||a[0]<-60||a[0]>innerWidth+60)away++}}o.push([k,first,up,away])}return o}""");g.wait_for_timeout(700);r=[x+[g.evaluate("()=>$('tv').hidden?'0':getComputedStyle($('side')).opacity")] for x in r];print('   ',r,g.evaluate("()=>$('tv').hidden"));check(len(r)>=2 and all(not x[1] and x[2]>40 and x[3]==0 and x[4]=='0' for x in r),r)
@test
def changing_the_commentary_changes_nothing_else(t): # 0.39, reported by the owner: in the middle of a match, style and language can change while the bowler runs in and during a replay. The match, the field and the ball stay as they are, and nobody welcomes you again
    g=t.page(2);r=g.evaluate("""async()=>{const o=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),out=()=>FS.check(MEN.filter((q,i)=>i>1&&FI(i)).map(q=>[q.x,q.z]),9).out,shot=()=>JSON.stringify([G.balls,G.runs,G.wk,G.max,FS.phase().lim,FS.phase().tag,out(),G.st,G.mode,D&&D.kmh]);const said=[],o0=CM.say;
      VN.use(3);RAIN.sky='sunny';for(const at of[3,14,20,26]){G.ov=5;G.diff=3;MATCH.begin('bat',true);G.open=false;run(.5);Object.assign(G,{balls:at,runs:41,wk:0,bb:9,log:[1,2,1]});newBall();G.st='run';D.t=-1.2;for(const k of['style','lang']){const a=shot(),t0=D.t;$('com2').click();if(!G.pause)o.push(['the match does not wait',at]);document.querySelector(k=='style'?'#cst [data-k='+(at%2?'argue':'serious')+']':'#cla [data-k='+(at%2?'en':'hi')+']').click();$('cdn').click();await wait(150);const b=shot();if(a!=b||Math.abs(D.t-t0)>.6)o.push([k,at,a,b,t0,D.t]);if(G.pause||G.hold)o.push(['stopped',k,at])}$('quit').click()}return o}""");check(not r,r)
@test
def the_welcome_is_said_once_only(t): # 0.39, reported by the owner: a new style in the middle of the match sounded like a new match
    g=t.page(2);g.evaluate(BOX);r=g.evaluate("""async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms)),o={};VN.use(2);G.ov=5;MATCH.begin('bat',true);G.open=false;await wait(900);o.first=SAID.filter(x=>x.k=='start').length;for(const how of['style','mute']){for(let n=-1,k=0;k<40&&(n!=SAID.length||CM.state.fly);k++){n=SAID.length;await wait(400)}G.balls=how=='style'?13:14;G.log=[1,2];SAID.length=0;if(how=='style'){$('com2').click();document.querySelector('#cst [data-k=serious]').click();$('cdn').click()}else{$('mute').click();await wait(80);$('mute').click()}await wait(900);o[how]=SAID.filter(x=>x.k=='start').length;SAID.length=0;CM.say('four',true);await wait(700);o[how+' talks']=SAID.length}return o}""");print('   ',r);check(r['first']>0 and r['style']==0 and r['mute']==0 and r['style talks']>0 and r['mute talks']>0,r)
@test
def a_closed_title_is_not_on_the_screen(t): # 0.39, from two screenshots of the owner: the title "Freeze" of a replay stayed while the next ball was bowled
    g=t.page(2);r=g.evaluate("""()=>{const o=[];document.body.className='play';for(const c of['','mini','mini drs','mini drs hk','vo','vn']){$('tv').className=c;$('tv').hidden=false;const a=getComputedStyle($('tv')).display;$('tv').hidden=true;o.push([c,a!='none',getComputedStyle($('tv')).display])}return o}""");check(all(x[1] and x[2]=='none' for x in r),r)
    g.evaluate(RPJ);r=g.evaluate("""()=>{const o=[];for(const k of['spin','bat','two']){$('quit').click();VN.use(3);G.ov=5;G.diff=2;MATCH.begin('bat',true);G.open=false;oneBall(()=>G.last>=4&&W&&W.hit>=2);for(let i=0;i<55;i++)step(1/60);RPL.L=RPL.mk();const x=RPL.L&&RPL.P[k](RPL.L);if(!x)continue;G.st='scene';G.t=0;G.fin=()=>newBall();G.q=[x];let n=0,seen=0,late=0;while(n++<900&&!(G.st=='run'&&D&&D.t>-1)){step(1/60);const v=getComputedStyle($('tv')).display!='none';if(v&&G.st=='scene')seen++;if(v&&G.st=='run')late++}o.push([k,seen>30,late,G.st])}return o}""");print('   ',r);check(len(r)>=2 and all(x[1] and x[2]==0 and x[3]=='run' for x in r),r)
@test
def an_attacking_field_still_guards_the_rope(t): # 0.39, reported by the owner: after a wicket all the fielders came inside the circle, as if the powerplay had begun again
    g=t.page(2);r=g.evaluate("""()=>{const o={};for(const v of[0,1,2,3,4])for(const ov of[5,10,20,50]){VN.use(v);RAIN.sky='sunny';G.diff=5;G.ov=ov;MATCH.begin('bat',true);G.open=false;run(.2);for(const p of['early','late']){const L=ov>20?G.max*.5:G.max*.6;Object.assign(G,{balls:p=='early'?2:floor(L),runs:20,wk:2,bb:0,log:[1,1,'W']});const f=SM.field(FS.phase().lim,FS.preset,FS.fit),c=FS.check(f,FS.phase().lim);o[v+' '+ov+' '+p]=[SM.mood(),FS.phase().lim,c.out,c.ok,f.filter(q=>Math.hypot(...q)<13).length]}$('quit').click()}return o}""");print('   ',r)
    for k,x in r.items():check(x[0]=='attack' and x[3] and x[4]>=1,f'{k} {x}');check(x[2]<=2 if k.endswith('early') else x[2]>=4,f'{k}: {x[2]} outside the circle')
@test
def the_shaadi_cup_from_the_shoes_to_the_shoes(t): # 0.45: the second league, on the village ground, with its own results next to those of the first
    g=t.page(2);g.evaluate("()=>{G.diff=5;G.ov=5;VN.use(0);menuUI()}");g.evaluate(CUPJ);r=g.evaluate("async()=>{await cupMatch(1);const m0=JSON.stringify(CUP.st('mpl').res);el=0;CUP.shut();CUP.open('shd');const o=[];for(const w of[1,0,1,1,1])o.push(await cupMatch(w));return[o,CUP.st('shd'),m0==JSON.stringify(CUP.st('mpl').res),[G.ov,G.diff,S.v],$('cpc').textContent,$('cpm').textContent,$('cpb').textContent,$('cpb-shd').textContent]}");print('   ',r[0],r[2:5])
    check(len({x[3] for x in r[0]})==5 and all(x[0]==2 and x[2]==3 and x[4] and x[7] for x in r[0]),r[0]);check(r[1]['won']==1 and len(r[1]['seen'])==6 and r[2],r[1:3]);check(r[3]==[5,5,0],f'your own settings are gone {r[3]}');check('pair of shoes' in r[4] and 'Rinki' in r[5] and 'Match 2 is next' in r[6] and 'shoes are back' in r[7],r[4:]);t.close()
    g=t.page(2);g.evaluate(CUPJ);r=g.evaluate("async()=>{CUP.open('shd');let o;for(const w of[0,0])o=await cupMatch(w);return[o,CUP.st().out,CUP.st().seen]}");check(r[1]==1 and 'shd-lost' in r[2],r)
@test
def everybody_in_the_wedding_films_is_in_the_picture(t): # 0.45: whoever talks can be seen, the mouth moves with the words, and the team looks the same as before afterwards
    g=t.page(2,w=390,h=740);before=g.evaluate("()=>[10,11,12].map(i=>[MEN[i].o.pl&&MEN[i].o.pl.name,!!MEN[i].o.bare])");bad=[];n=0
    for k in('shd-open','shd-2','shd-3','shd-semi','shd-final','shd-won','shd-lost'):
        g.evaluate("k=>{TALE.play(k,()=>{window.OVER=1})}",k);g.wait_for_function("TALE.cur&&G.q[0]",timeout=60000)
        r=g.evaluate("""k=>{const M={bittu:10,rinki:11,pihu:12},o=[];S.slow=0;for(const[n,a,b]of TALE.cues(k)){const w=n.replace(/\\d+$/,''),t=a+(b-a)*.5;let c=0;while(G.t<t&&c++<9000)step(1/30);const q=G.q[0].f(G.t,0),i=M[w];if(i==null)continue;const m=MEN[i],d=[m.x-q.e[0],1.5-q.e[1],m.z-q.e[2]],f=[q.c[0]-q.e[0],q.c[1]-q.e[1],q.c[2]-q.e[2]],l=v=>Math.hypot(...v),an=Math.acos((d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/l(d)/l(f))*180/Math.PI;let mo=0;for(let j=0;j<8;j++){step(1/30);mo=Math.max(mo,LIFE.face(null,i)[1])}o.push([n,Math.round(an),Math.round(l(d)*10)/10,mo>.1,m.o.pl.name])}return o}""",k)
        bad+=[(k,x) for x in r if x[1]>17 or x[2]>6 or not x[3]];n+=len(r);g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}")
    print('    lines looked at:',n);check(n>=34,n);check(not bad,bad);check(g.evaluate("()=>[10,11,12].map(i=>[MEN[i].o.pl&&MEN[i].o.pl.name,!!MEN[i].o.bare])")==before and g.evaluate("()=>TALE.cast===null&&!document.body.dataset.tale&&/Mohalla/.test($('tlxt').innerHTML)"),'the wedding is still going on')
@test
def the_office_cup_from_chair_to_chair(t): # 0.46: the third league, in the big stadium, with its own results next to those of the first
    g=t.page(2);g.evaluate("()=>{G.diff=5;G.ov=5;VN.use(0);menuUI()}");g.evaluate(CUPJ);r=g.evaluate("async()=>{await cupMatch(1);const m0=JSON.stringify(CUP.st('mpl').res);el=0;CUP.shut();CUP.open('off');const o=[];for(const w of[1,0,1,1,1])o.push(await cupMatch(w));return[o,CUP.st('off'),m0==JSON.stringify(CUP.st('mpl').res),[G.ov,G.diff,S.v],$('cpc').textContent,$('cpm').textContent,$('cpb').textContent,$('cpb-off').textContent]}");print('   ',r[0],r[2:5])
    check(len({x[3] for x in r[0]})==5 and all(x[0]==2 and x[2]==0 and x[4] and x[7] for x in r[0]),r[0]);check(r[1]['won']==1 and len(r[1]['seen'])==6 and r[2],r[1:3]);check(r[3]==[5,5,0],f'your own settings are gone {r[3]}');check('no squeak' in r[4] and 'Sir' in r[5] and 'Match 2 is next' in r[6] and 'Chair is yours' in r[7],r[4:]);t.close()
    g=t.page(2);g.evaluate(CUPJ);r=g.evaluate("async()=>{CUP.open('off');let o;for(const w of[0,0])o=await cupMatch(w);return[o,CUP.st().out,CUP.st().seen]}");check(r[1]==1 and 'off-lost' in r[2],r)
@test
def from_the_lane_to_mars_on_five_grounds(t): # 0.49: the fourth league goes on tour. Every match has a ground of its own, its film ends on that ground, and your own settings come back
    g=t.page(2);g.evaluate("()=>{G.diff=5;G.ov=5;VN.use(1);menuUI()}");g.evaluate(CUPJ);r=g.evaluate("async()=>{CUP.open('mar');const o=[],v=[];for(const w of[1,0,1,1,1]){o.push(await cupMatch(w));v.push(CUP.LIST.mar.G[o.length-1].ven)}return[o,CUP.st('mar'),v,[G.ov,G.diff,S.v],$('cpc').textContent,$('cpb-mar').textContent]}");print('   ',r)
    check(all(x[0]==2 and x[4] and x[7] for x in r[0]) and r[2]==[5,3,1,0,4],r);check([x[2] for x in r[0]]==r[2],f'the wrong ground {[x[2] for x in r[0]]}');check(r[1]['won']==1 and len(r[1]['seen'])==6 and r[3]==[5,5,1] and 'whistle' in r[4],r[1:]);t.close()
    g=t.page(2);g.evaluate(CUPJ);r=g.evaluate("async()=>{CUP.open('mar');let o;for(const w of[0,0])o=await cupMatch(w);return[o,CUP.st().out,CUP.st().seen]}");check(r[1]==1 and 'mar-lost' in r[2],r)
@test
def the_bhoot_league_is_played_at_night(t): # 0.50: five matches after dark in the village. The other side is see-through whoever bats, your own side never is, and when the league is over the village lies in the sun again
    g=t.page(2);g.evaluate("()=>{G.diff=5;G.ov=5;VN.use(1);menuUI()}");g.evaluate(CUPJ)
    r=g.evaluate("async()=>{CUP.open('bht');const o=[];for(const w of[1,1,1,1,1])o.push(await cupMatch(w));return[o,CUP.st('bht'),[G.ov,G.diff,S.v],$('cpc').textContent,GHO.on()]}");print('   ',r)
    check(all(x[0]==2 and x[2]==3 and x[4] and x[7] for x in r[0]),r[0]);check(r[1]['won']==1 and len(r[1]['seen'])==6 and r[2]==[5,5,1] and 'scorebook' in r[3] and not r[4],r[1:]);t.close()
    g=t.page(2);g.evaluate(CUPJ);r=g.evaluate("async()=>{CUP.open('bht');let o;for(const w of[0,0])o=await cupMatch(w);return[o,CUP.st().out,CUP.st().seen]}");check(r[1]==1 and 'bht-lost' in r[2],r);t.close()
    g=t.page(2,team=True);L="""()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);render();gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);let s=0;for(let i=0;i<b.length;i+=4)s+=b[i]+b[i+1]+b[i+2];return s/(w*h*3)}"""
    o={}
    for side in('bat','bowl'):
        g.evaluate("s=>{CUP.live=null;VN.use(3);RAIN.sky='sunny';G.ov=2;G.mode='match';MATCH.begin(s,true);let c=0;while(G.st!='run'&&c++<2000)step(1/60);S.slow=0}",side);day=g.evaluate(L);a=g.evaluate("()=>[GHO.on(),MEN.filter((q,i)=>GHO.is(i)).length,GHO.bat()]")
        g.evaluate("()=>{CUP.live={k:'bht',n:0}}");night=g.evaluate(L);b=g.evaluate("()=>[GHO.night(),MEN.filter((q,i)=>q.on&&q.P&&GHO.is(i)).length,MEN.every((q,i)=>!q.on||!q.P||i>11||(GHO.is(i)==(G.side=='bat'?FI(i)&&i!=PT:i==PT))),GHO.bat(),gl.getError()]");o[side]=[day,night,a,b]
        g.evaluate("GHO.fade=0");gone=g.evaluate(L);g.evaluate("GHO.fade=1;CUP.live=null");o[side].append(gone)
    print('    light by day, by night:',o)
    for s in o:check(o[s][1]<o[s][0]*.62 and o[s][1]>12 and not o[s][2][0] and o[s][2][1]==0,f'no night {o}');check(o[s][3][0]==1 and o[s][3][2] and o[s][3][4]==0 and o[s][4]!=o[s][1],o[s])
    check(o['bat'][3][1]>=9 and not o['bat'][3][3] and o['bowl'][3][1]<=1 and o['bowl'][3][3],o)
@test
def everybody_in_the_ghost_films_is_in_the_picture(t): # 0.50: whoever talks stands in front of the camera. The captain's head lies on the table in match three only, and at the end the sun is up and the ghosts are gone
    g=t.page(2,w=390,h=740);bad=[];n=0;end={}
    for k in('bht-open','bht-2','bht-3','bht-semi','bht-final','bht-won','bht-lost'):
        g.evaluate("k=>{TALE.play(k,()=>{window.OVER=1})}",k);g.wait_for_function("k=>TALE.cur==k&&G.q[0]",arg=k,timeout=60000)
        r=g.evaluate("""k=>{const M={gullu:['kid',1.0],chacha:['uncle',1.35],aunty:['aunty',1.3]},N={sahab:10,tuntun:11,ump:12},o=[];let head=0;S.slow=0;const A=(q,p)=>{const d=p.map((x,i)=>x-q.e[i]),f=q.c.map((x,i)=>x-q.e[i]),l=v=>Math.hypot(...v);return[Math.round(Math.acos((d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/l(d)/l(f))*180/Math.PI),l(d)]};
          for(const[n,a,b]of TALE.cues(k)){const w=n.replace(/\d+$/,'');let c=0;while(G.t<(a+b)/2&&c++<9000)step(1/30);const q=G.q[0].f(G.t,0);if(TALE.extra)head++;if(w=='raja')continue;let best=[999,0];if(N[w])best=A(q,[MEN[N[w]].x,1.3,MEN[N[w]].z]);else for(const x of TALE.ev)if(x[0]==M[w][0]){const m=x[1],z=A(q,[m[12],m[13]+M[w][1],m[14]]);if(z[0]<best[0])best=z}o.push([n,best[0],Math.round(best[1]*10)/10])}render();return[o,head,[GHO.sun,GHO.fade],gl.getError()]}""",k)
        end[k]=r[1:];bad+=[(k,x) for x in r[0] if (x[1]>20 or x[2]>7)and(k,x[0]) not in(('bht-final','gullu0'),('bht-3','gullu0'),('bht-3','sahab2'),('bht-won','sahab2'))];n+=len(r[0]);g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}");check(g.evaluate("!TALE.extra&&!TALE.ghosts&&!GHO.on()&&!MEN.some(q=>q.o.nohd)"),f'{k}: something stays behind')
    print('    lines looked at:',n,end,bad);check(n>=45,n);check(not bad,bad);check(all((end[k][0]>0)==(k=='bht-3') and end[k][2]==0 for k in end),end);check(end['bht-won'][1]==[1,0] and end['bht-open'][1]==[0,1],end)
@test
def everybody_in_the_mars_films_is_in_the_picture(t): # 0.49: (three pictures show the cow, the name in the sand and the line on the ground instead) whoever talks stands in front of the camera, nobody else has Pinku's place, and the final really changes from the lane to Mars
    g=t.page(2,w=390,h=740);bad=[];n=0;gr={}
    for k in('mar-open','mar-2','mar-3','mar-semi','mar-final','mar-won','mar-lost'):
        g.evaluate("k=>{TALE.play(k,()=>{window.OVER=1})}",k);g.wait_for_function("k=>TALE.cur==k&&G.q[0]",arg=k,timeout=60000)
        r=g.evaluate("""k=>{const M={gullu:['kid',1.0],chacha:['uncle',1.35],aunty:['aunty',1.3]},o=[],v=[];S.slow=0;const A=(q,p)=>{const d=p.map((x,i)=>x-q.e[i]),f=q.c.map((x,i)=>x-q.e[i]),l=v=>Math.hypot(...v);return[Math.round(Math.acos((d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/l(d)/l(f))*180/Math.PI),l(d)]};
          for(const[n,a,b]of TALE.cues(k)){const w=n.replace(/\d+$/,'');let c=0;while(G.t<(a+b)/2&&c++<9000)step(1/30);const q=G.q[0].f(G.t,0);if(v[v.length-1]!=S.v)v.push(S.v);if(w=='raja')continue;let best=[999,0];if(w=='pinku')best=A(q,[MEN[10].x,1.3,MEN[10].z]);else for(const x of TALE.ev)if(x[0]==M[w][0]){const m=x[1],z=A(q,[m[12],m[13]+M[w][1],m[14]]);if(z[0]<best[0])best=z}o.push([n,best[0],Math.round(best[1]*10)/10])}return[o,v]}""",k)
        gr[k]=r[1];bad+=[(k,x) for x in r[0] if (x[1]>20 or x[2]>7)and(k,x[0]) not in(('mar-2','gullu1'),('mar-3','gullu0'),('mar-semi','chacha0'))];n+=len(r[0]);g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}")
    print('    lines looked at:',n,gr,bad);check(n>=45,n);check(not bad,bad);check(gr['mar-final']==[5,4] and gr['mar-won']==[4,5] and gr['mar-3']==[1],gr)
@test
def a_film_without_voices_shows_what_they_say(t): # 0.48, asked for by the owner: until the voices are recorded every line stands on the screen, with the name, long enough to read, clear of the Skip button
    for w,h in((390,740),(320,568),(844,390)):
        g=t.page(2,w=w,h=h);n=0
        for l in('en','hi'):
            for k in g.evaluate("Object.keys(STORYTEXT.say)"):
                check(not os.path.exists(os.path.join(ROOT,'tales',f'{k}-{l}.mp3')),f'{k} has a voice now: take its text out')
                g.evaluate("([k,l])=>{CM.st.lang=l;TALE.play(k,()=>{window.OVER=1})}",[k,l]);g.wait_for_function("k=>TALE.cur==k&&G.q[0]",arg=k,timeout=60000)
                r=g.evaluate("""([k,l])=>{const bad=[],C=TALE.cues(k),L=STORYTEXT.say[k],b=$('tlsub'),sk=document.querySelector('#tlx button').getBoundingClientRect();S.slow=0;for(let i=0;i<C.length;i++){const[n,a,z]=C[i];let c=0;while(G.t<(a+z)/2&&c++<9000)step(1/30);const x=L[n][l=='en'?0:1],q=b.getBoundingClientRect(),e=(C[i+1]?Math.min(C[i+1][1]-.1,z+.6):z+1.2)-a+.1;
                  if(b.hidden||b.lastElementChild.textContent!=x||!b.firstElementChild.textContent)bad.push([n,'text',b.textContent]);if(q.left<0||q.right>innerWidth||q.top<innerHeight*.3||q.bottom>innerHeight)bad.push([n,'place',q.top,q.bottom]);if(q.right>sk.left&&q.left<sk.right&&q.bottom>sk.top&&q.top<sk.bottom)bad.push([n,'skip']);if(x.length/e>18)bad.push([n,'too fast',x.length,e])}
                  return[C.length,bad]}""",[k,l]);n+=r[0];check(not r[1],(w,l,k,r[1][:4]));g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}");check(g.evaluate("$('tlsub').hidden"),'the text stays after the film')
        print('    lines:',n);check(n>=420,n);g.evaluate("()=>{CM.st.lang='en';TALE.play('mpl-2',()=>{})}");g.wait_for_function("TALE.cur=='mpl-2'&&G.q[0]",timeout=60000);check(g.evaluate("()=>{for(let i=0;i<60;i++)step(1/30);return $('tlsub').hidden}"),'text under a film that has voices');t.close()
@test
def everybody_in_the_office_films_is_in_the_picture(t): # 0.46: whoever talks can be seen, the mouth moves with the words, and the team looks the same as before afterwards
    g=t.page(2,w=390,h=740);before=g.evaluate("()=>[9,10,11,12].map(i=>[MEN[i].o.pl&&MEN[i].o.pl.name,!!MEN[i].o.bare])");bad=[];n=0
    for k in('off-open','off-2','off-3','off-semi','off-final','off-won','off-lost'):
        g.evaluate("k=>{TALE.play(k,()=>{window.OVER=1})}",k);g.wait_for_function("TALE.cur&&G.q[0]",timeout=60000)
        r=g.evaluate("""k=>{const M={rakesh:9,mishra:10,neha:11,chintu:12},o=[];S.slow=0;for(const[n,a,b]of TALE.cues(k)){const w=n.replace(/\\d+$/,''),t=a+(b-a)*.5;let c=0;while(G.t<t&&c++<9000)step(1/30);const q=G.q[0].f(G.t,0),i=M[w];if(i==null)continue;const m=MEN[i],d=[m.x-q.e[0],1.5-q.e[1],m.z-q.e[2]],f=[q.c[0]-q.e[0],q.c[1]-q.e[1],q.c[2]-q.e[2]],l=v=>Math.hypot(...v),an=Math.acos((d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/l(d)/l(f))*180/Math.PI;let mo=0;for(let j=0;j<8;j++){step(1/30);mo=Math.max(mo,LIFE.face(null,i)[1])}o.push([n,Math.round(an),Math.round(l(d)*10)/10,mo>.1,m.o.pl.name])}return o}""",k)
        bad+=[(k,x) for x in r if (x[1]>17 or x[2]>6 or not x[3])and(k,x[0])!=('off-lost','rakesh0')];n+=len(r);g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}")
    print('    lines looked at:',n);check(n>=48,n);check(not bad,bad);check(g.evaluate("()=>[9,10,11,12].map(i=>[MEN[i].o.pl&&MEN[i].o.pl.name,!!MEN[i].o.bare])")==before and g.evaluate("()=>TALE.cast===null&&!document.body.dataset.tale&&/Mohalla/.test($('tlxt').innerHTML)"),'the office is still open')
@test
def the_tournament_button_on_the_home_page(t): # 0.40, asked for by the owner: a menu of its own for this tournament and the ones to come
    for w,h in((390,740),(320,568),(844,390),(667,375)):
        g=t.page(2,w=w,h=h);r=g.evaluate("()=>['qk','tnb'].map(i=>{const e=$(i),r=e.getBoundingClientRect();return[r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1,r.height>=44]})");check(all(all(x) for x in r),f'{w}: {r}');ids=g.evaluate("()=>{const s={};document.querySelectorAll('[id]').forEach(e=>{if(!e.closest('svg'))s[e.id]=(s[e.id]||0)+1});return Object.keys(s).filter(k=>s[k]>1)}");check(not ids,f'two things with one name {ids}')
        g.click('#tnb');check(g.is_visible('#cu0') and 'Mohalla Premier League' in g.text_content('#cpb'),f'{w}: no list');r=g.evaluate("()=>[...document.querySelectorAll('#cu2 button')].map(b=>[b.disabled,/Coming soon/.test(b.textContent)])");check(len(r)==0,f'still something coming soon {r}')
        g.evaluate("()=>{CUP.st().seen.push('mpl-open')}");g.click('#cpb');check(g.is_visible('#cup') and not g.is_visible('#cu0'),'it does not open');g.click('#cpx');check(g.is_visible('#cu0') and not g.is_visible('#cup'),'closing it does not go back to the list');g.click('#cu1');check(g.is_visible('#hp') and not g.is_visible('#cu0'),'the list does not close');t.close()
@test
def the_league_starts_with_its_film_and_its_sound(t): # 0.40, reported by the owner: straight from the home page, with real taps and nothing played before, the film has to start by itself and be heard
    g=t.page(2);check(g.evaluate("AC==null||AC.state!='running'"),'there is sound already, so this proves nothing');g.click('#tnb');g.click('#cpb');g.wait_for_function("TALE.cur=='mpl-open'",timeout=60000);g.wait_for_function("!!TALE.voice&&TALE.voice.at>.2",timeout=15000);r=g.evaluate("()=>[TALE.voice.len,$('cup').hidden,$('cu0').hidden]");print('   ',r);check(r[0]>20 and r[1] and r[2],r)
    g.evaluate("()=>{TALE.skip();run(.5)}");check(g.is_visible('#cup') and g.evaluate("CUP.st().seen.includes('mpl-open')&&!TALE.voice&&document.body.className=='menu'"),'the league does not come up after the film');g.click('#cpx');g.click('#cpb');check(g.is_visible('#cup') and g.evaluate("!TALE.cur"),'the film comes every time')
@test
def fielders_in_the_lane_take_their_time(t): # 0.40, asked for by the owner: it was hard to score in the gully and in the Mohalla Premier League. The same shots, with their fielders as they were and as they are. Yours are not slower
    g=t.page(2);r=g.evaluate("""()=>{VN.use(5);RAIN.sky='sunny';G.ov=5;G.diff=4;const go=(side,f,l)=>{window.GF=f;window.GL=l;MATCH.begin(side,true);G.open=false;run(.3);const o=[];for(let i=0;i<40;i++){G.wk=0;G.balls=8+i%12;G.q=[];G.st='run';newBall();home();G.st='run';G.aim=false;let z=.37*i%1;const T=tz(D,.3);D.t=T;W={k:'drive',F:'driveF',th:-14+i*.7,fit:1,e:0,hit:3,t0:T-.1,tc:T,from:pose,loft:false,b:at(D,T),st:0,sp:0,C:pose,D:pose,Fp:pose};const b0=G.balls;launch();RN.on=true;RN.used=true;RN.sp=1;let t=0,x=0;while(G.balls==b0&&t<8){step(1/60);t+=1/60;if(!x&&MEN.some(q=>q.st=='throw'))x=t}if(x)o.push(x);G.st='menu';G.hold=false}o.sort((a,b)=>a-b);return[o.length,+o[o.length>>1].toFixed(2)]};const r=[go('bat',.6,1.0001),go('bat',0,0),go('bowl',0,0)];$('quit').click();VN.use(0);G.side='bat';return[...r,LAZY()]}""");print('   ',r);check(r[0][0]>12 and r[1][0]>12 and r[2][0]>12,r);check(r[1][1]>r[0][1]*1.25,f'not much slower {r}');check(r[2][1]<r[0][1]*1.15,f'your own fielders are slower too {r}');check(r[3]==1,'slower on other grounds as well')
@test
def restart_the_tournament_from_the_middle_of_a_match(t): # 0.40.2, asked for by the owner: in the middle of the second match, from Pause, watch the intro or start again from match 1 with the intro
    for w,h in((390,740),(320,568),(844,390)):
        g=t.page(2,w=w,h=h);g.evaluate(CUPJ);g.evaluate("async()=>{await cupMatch(1);CUP.go();for(let i=0;i<200&&!TALE.cur;i++)await new Promise(r=>setTimeout(r,50));TALE.skip();run(.3);MATCH.begin('bat',true);run(1);$('gd').hidden=true;G.balls=4;G.runs=7;save();hold(true)}")
        check(g.is_visible('#pzt'),'no way to the tournament in Pause');g.click('#pzt');check(g.is_visible('#cup') and not g.is_visible('#pz'),'the tournament screen does not come up');T=lambda i:g.evaluate("i=>$(i).hidden?null:$(i).textContent",i);check([T('cpg'),T('cpi'),T('cpa')]==['Continue match 2','Watch the intro','Restart the tournament'],[T('cpg'),T('cpi'),T('cpa')])
        g.click('#cpi');g.wait_for_function("TALE.cur=='mpl-open'&&!!TALE.voice",timeout=60000);g.evaluate("()=>{TALE.skip();run(.4)}");check(T('cpg')=='Continue match 2' and g.is_visible('#cup'),'watching the intro lost the match')
        g.click('#cpa');check(g.evaluate("CUP.st().n")==1 and 'Tap again' in T('cpa'),'it did not ask first');g.click('#cpa');g.wait_for_function("TALE.cur=='mpl-open'&&!!TALE.voice",timeout=60000);g.evaluate("()=>{TALE.skip();run(.4)}")
        r=g.evaluate("()=>[CUP.st().n,CUP.st().res.length,$('cpg').textContent,!$('cup').hidden,!!(store('nn_inn')&&store('nn_inn').mt&&store('nn_inn').mt.cup)]");check(r==[0,0,'Play match 1',True,False],r)
        g.evaluate("()=>{$('cpx').onclick();$('cu1').onclick();MATCH.begin('bat',true);run(1);$('gd').hidden=true;hold(true)}");check(not g.is_visible('#pzt'),'the tournament button shows in an ordinary match');t.close()
@test
def every_film_of_the_league_is_heard(t): # 0.40.1, reported by the owner: the second film had no sound. All seven, in both languages, one after the other, with the sound of the page asleep before each, and once more with the first way of playing them broken
    for broken in(0,1):
        g=t.page(2);broken and g.evaluate("()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('no'))}");g.evaluate("()=>{document.addEventListener('click',()=>{const k=window.NEXT;if(k){NEXT=null;TALE.play(k,()=>{})}},true)}");o=[]
        for l in('hi','en'):
            for k in g.evaluate("Object.keys(TALE.FILMS).filter(k=>!STORYTEXT.say[k])"):
                g.evaluate("([k,l])=>{CM.st.lang=l;window.NEXT=k;return AC?AC.suspend().then(()=>1):0}",[k,l]);g.mouse.click(5,300);g.wait_for_function("k=>TALE.cur==k",arg=k,timeout=60000)
                try:g.wait_for_function("!!TALE.voice",timeout=8000);a=g.evaluate("TALE.voice");g.wait_for_timeout(350);b=g.evaluate("TALE.voice")
                except Exception:a=b=None
                o.append([k,l,a and a['way'],bool(a and b and b['at']>a['at']+.1),a and round(a['len'])]);g.evaluate("()=>{TALE.skip();run(.3)}");check(not g.evaluate("TALE.voice"),f'{k} goes on after the film')
        print('   ',o);check(len(o)==2*g.evaluate('Object.keys(TALE.FILMS).filter(k=>!STORYTEXT.say[k]).length')>=28 and all(x[3] and x[4]>20 and x[2]==('mixer' if broken else 'player') for x in o),o);t.close()
@test
def every_man_has_a_neck_and_riya_her_own_body(t): # 0.40, from a screenshot of the owner: shirt red where the neck should be, and Riya with the body of a man
    g=t.page(2);g.evaluate("BD.ready");g.wait_for_function("BD.live('mbat')&&BD.live('mbowl')&&BD.live('fbat')",timeout=60000)
    g.set_viewport_size({'width':400,'height':400});r=g.evaluate("""()=>{const o=[];VN.use(3);const cam=(p,h,b)=>{TEAM.dress(p);star.pl=p;star.bare=b;S.star=true;S.men=false;S.dof=0;S.ball.on=0;const f=star.fwd,e=star.eye;S.cam={e:[e[0]+f[0]*1.1,e[1]-.05,e[2]+f[2]*1.1],c:[e[0]+f[0]*.05,e[1]-.101,e[2]+f[2]*.05],f:14};scale=1;fr=0;render();const w=gl.drawingBufferWidth,H=gl.drawingBufferHeight,m=Math.floor(H*.08),px=new Uint8Array(4*m*m);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels((w-m)/2,(H-m)/2,m,m,gl.RGBA,gl.UNSIGNED_BYTE,px);let c=0;for(let i=0;i<px.length;i+=4)if(px[i]>110&&px[i+1]<px[i]*.36)c++;return+(c/m/m).toFixed(2)};
      for(const[sex,bare]of[['he',0],['he',1],['she',0]])o.push(cam({name:'A B',num:'7',sex,hand:'r',hair:'short',seed:77,face:null,own:false,wear:'none',fx:{}},0,bare));star.bare=0;const q={name:'RIYA MEHTA',num:'26',sex:'he',hand:'r',hair:'curls',seed:5,face:null,own:true,wear:'shades',fx:{}};TEAM.dress(q);return[o,q.sex]}""");print('   ',r);os.environ.get('PIC') and g.screenshot(path=os.environ['PIC']);check(max(r[0])<.15,f'shirt where the neck should be {r}');check(r[1]=='she','Riya still has the body of a man')
@test
def a_good_phone_does_not_stay_on_lighter_graphics(t): # 0.40, reported by the owner on an iPhone 17 Pro Max: one bad moment put it on lighter graphics for ever
    UA='Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1'
    def go(store,ua=UA,w=440,h=956):
        c=t.b.new_context(viewport={'width':w,'height':h},screen={'width':w,'height':h},user_agent=ua,has_touch=True,is_mobile=True);t.open.append(c);c.add_init_script("try{if(!sessionStorage.s0){sessionStorage.s0=1;const o="+json.dumps({'nn_dl':'1',**store})+";for(const k in o)localStorage.setItem(k,o[k])}}catch{}")
        c.route(re.compile(r'\.js(\?|$)'),lambda r:r.abort());g=c.new_page();g.goto(URL,wait_until='domcontentloaded');r=g.evaluate("[TIER,HQ,localStorage.getItem('nn_tier'),!!GOLIGHT]");c.close();return r
    now=int(time.time()*1000);V=re.search(r"VER='([0-9.]+)'",open(os.path.join(ROOT,'index.html')).read())[1];OLD='Mozilla/5.0 (Linux; Android 9; SM-J400F) AppleWebKit/537.36 Chrome/86.0 Mobile Safari/537.36'
    r={k:go(s,*a) for k,s,*a in(('stuck on light',{'nn_tier':'2','nn_hq':'0','nn_pick':'-1'}),('chosen',{'nn_tier':'2','nn_gfx':'1'}),('closed once',{'nn_boot':'1'}),('failed twice',{'nn_boot':'2'}),('just now',{'nn_tier':'2','nn_hq':'0','nn_auto':f'{V}|{now-60000}'}),('two hours ago',{'nn_tier':'2','nn_hq':'0','nn_auto':f'{V}|{now-7200000}'}),('old phone',{'nn_tier':'2','nn_hq':'0','nn_auto':f'0.1.0|{now-7200000}'},OLD,360,740),('old phone failed',{'nn_boot':'1'},OLD,360,740))};print('   ',r)
    check(all(r[k][:2]==[1,True] for k in('stuck on light','closed once','two hours ago')),r);check(all(r[k][0]==2 for k in('chosen','failed twice','just now','old phone','old phone failed')),r)
@test
def a_scoreboard_stands_on_every_ground(t): # 0.40, asked for by the owner: the full scorecard on the ground, always up to date
    for w,h in((390,690),(844,390)):
        g=t.page(2,w=w,h=h);r=g.evaluate("""()=>{const o=[];for(const v of[0,1,2,3,4,5]){$('quit').click();VN.use(v);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);G.open=false;run(.2);BRD.fresh();const n0=BRD.n;Object.assign(G,{balls:8,runs:9});G.card.balls=8;G.card.runs=9;BRD.fresh();const n1=BRD.n;BRD.fresh();const c=BRD.shot(3),V=lookM(c.e,c.c),VP=mm(persp(c.f*DG,innerWidth/innerHeight,.1,400),V),a=BRD.AT[v],y=a.y??Math.atan2(-a.p[0],CZ-a.p[2]),q=[];for(const i of[-1,1])for(const j of[-1,1]){const p=[a.p[0]+Math.cos(y)*i*a.w/2,a.p[1]+j*a.w*1180/1024/2,a.p[2]-Math.sin(y)*i*a.w/2],W=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];q.push((VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/W,(VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/W)}G.q=[{d:1e9,f:t=>BRD.shot(t)}];G.st='scene';G.t=0;run(.1);render();o.push([v,n1-n0,BRD.n-n1,Math.max(...q.map(Math.abs)),gl.getError()])}return o}""");print('   ',w,[[*x[:3],round(x[3],2),x[4]] for x in r]);check(len(r)==6 and all(x[1]==1 and x[2]==0 and .6<x[3]<1 and x[4]==0 for x in r),r);t.close()
@test
def the_scoreboard_has_room_for_everybody(t): # 0.40: eleven batters and seven bowlers with long names, and nothing runs off the board
    g=t.page(2);r=g.evaluate("""()=>{VN.use(3);G.ov=20;MATCH.begin('bat',true);G.open=false;run(.2);const c=G.card,T=[],f=CanvasRenderingContext2D.prototype.fillText;for(let i=0;i<11;i++)c.bat[i]={n:'Venkatanarasimha '+i,r:100+i,b:88,f:10,s:9,how:i<9?'st, b Subramaniam':''};for(let i=0;i<7;i++)c.bowl['Balasubramanian '+i]={b:23,r:104,w:i};c.runs=399;c.wk=9;c.balls=119;G.on=[9,10];CanvasRenderingContext2D.prototype.fillText=function(s,x,y){const w=this.measureText(s).width,l=this.textAlign=='right'?x-w:x;T.push([s,l,y,l+w]);f.apply(this,arguments)};BRD.fresh();CanvasRenderingContext2D.prototype.fillText=f;const has=k=>T.some(q=>String(q[0]).startsWith(k));let hit=0;for(const a of T)for(const b of T)if(a!=b&&Math.abs(a[2]-b[2])<8&&a[1]<b[3]-1&&b[1]<a[3]-1)hit++;return{end:BRD.end,n:T.length,out:T.filter(q=>q[1]<20||q[3]>1004||q[2]>1165).length,hit,all:[...Array(11)].every((_,i)=>T.some(q=>q[0]==100+i)),score:has('399/9'),bowl:T.filter(q=>q[0]=='3.5').length}}""");print('   ',r);check(r['end']<=1180 and r['out']==0 and r['hit']==0 and r['all'] and r['score'] and r['bowl']==7,r)
@test
def the_camera_looks_at_the_scoreboard_now_and_then(t): # 0.40: after a wicket and about once an over, never at the end of an over or in a live match, and a tap ends it
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);G.ov=20;MATCH.begin('bat',true);G.open=false;run(.2);const o={n:0,over:0,near:9};let l=-99;BRD.last=-9;for(let k=0;k<30;k++){BRD.last=-9;l=-99;for(let b=1;b<120;b++){G.balls=b;if(BRD.due(1,[0])){o.n++;if(b%6==0)o.over++;o.near=Math.min(o.near,b-l);l=b}}}o.n/=30*20;BRD.last=-9;G.balls=8;o.w=BRD.due('W',[0,0]);BRD.last=-9;o.rep=BRD.due(1,[0,0],()=>1);G.mp=true;BRD.last=-9;o.mp=BRD.due('W',[0]);G.mp=false;G.mode='nets';o.nets=BRD.due('W',[0]);G.mode='set';
      const Q=[];BRD.last=-9;BRD.after('W',Q);G.balls=8;G.st='scene';G.t=0;G.sk=0;G.q=[...Q,{d:9,f:()=>null}];run(.7);o.on=G.q[0]&&G.q[0].brd||0;G.sk=1;run(.1);o.off=G.q[0]&&G.q[0].brd||0;return o}""");print('   ',r);check(.4<r['n']<1.1 and r['over']==0 and r['near']>=5 and r['w'] is True and not r['rep'] and not r['mp'] and not r['nets'] and r['on']==1 and r['off']==0,r)
@test
def a_ground_shot_stays_on_the_ground(t): # 0.38, asked for by the owner: with Ground chosen the ball never lobs to a fielder, however bad the timing. Loft still goes up, and a thin edge behind the wicket can still be caught
    if 1:
        g=t.page(2);r=g.evaluate("""()=>{const o={};for(const ven of[0,1,2,3,4,5])for(const loft of[0,1])for(const hit of[3,2,1]){VN.use(ven);RAIN.sky='sunny';G.ov=20;G.diff=5;MATCH.begin('bat',true);G.open=false;run(.5);let front=0,edge=0,high=0,far=0,air=0,n=0;
          for(let i=0;i<20;i++){G.wk=0;G.balls=20+i%30;G.q=[];G.last=null;G.st='run';newBall();home();G.st='run';G.aim=false;const T=tz(D,.3);D.t=T;W={k:['drive','cut','pull','flick'][i%4],F:'driveF',th:[-110,-70,-45,-20,15,40,65,90,110][i%9],fit:.8+.04*(i%5),e:(i%2?1:-1)*[0,.09,.05,.01][hit],hit,t0:T-.1,tc:T,from:pose,loft:!!loft,b:at(D,T),st:0,sp:i%7==6?1:0,C:pose,D:pose,Fp:pose};const b0=G.balls,y0=W.b[1];launch();const e=B.edge;let k=0;while(G.balls==b0&&k++<900){step(1/60);if(B&&!B.first&&!e&&!B.held){high=Math.max(high,B.p[1]-y0);far=Math.max(far,hypot(B.p[0],B.p[2]))}}n++;if(G.last==='W'&&/CAUGHT/.test(G.how))e?edge++:front++}
          const q=o[(loft?'loft':'ground')+hit]=o[(loft?'loft':'ground')+hit]||{n:0,front:0,edge:0,high:0,far:0};q.n+=n;q.front+=front;q.edge+=edge;q.high=Math.max(q.high,high);q.far=Math.max(q.far,far)}return o}""");print('   ',{k:{a:round(b,2) for a,b in v.items()} for k,v in r.items()})
        for h in(3,2,1):x=r[f'ground{h}'];check(x['front']==0,f'a ground shot was caught in front of the wicket {h} {x}');check(x['high']<.12,f'a ground shot went up {h} {x}')
        check(r['loft1']['high']>3 and r['loft1']['front']>0,'a mistimed lofted shot carries no risk any more')
@test
def the_swipe_itself_keeps_ground_shots_down(t): # 0.38: the same thing through the real controls: Ground is chosen, the timing is early, late and right
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';G.ov=20;G.diff=5;MATCH.begin('bat',true);G.open=false;run(.5);const o=[];$('sg').click();for(let i=0;i<60;i++){G.wk=0;G.balls=20;G.q=[];G.st='run';newBall();home();G.st='run';G.aim=false;W=null;B=null;const T=tz(D,.3),off=[-.10,-.06,-.03,0,.03][i%5]*DF().win;D.t=.4;while(D&&D.t<T-LEAD+off&&G.st=='run')step(1/240);swing([-60,-25,10,35,75,100][i%6]);let k=0,hi=0;const loft=W&&W.loft,hit=W&&W.hit;while(G.st=='run'&&k++<200)step(1/60);const b=B&&B.o?B.o[1]:9,e=B&&B.edge;k=0;while(G.st=='field'&&k++<240){step(1/60);if(B&&!B.first&&!B.held)hi=Math.max(hi,B.p[1]-b)}o.push([hit,loft,e?1:0,hi])}return o}""");h=[x for x in r if x[0]];print('   ',len(h),'hits, timings',sorted({x[0] for x in h}),'highest',round(max(x[3] for x in h if not x[2]),2));check(len(h)>25 and {x[0] for x in h}=={1,2,3},r);check(not any(x[1] for x in h),'Ground was chosen and it was lofted');check(all(x[2] or x[3]<.14 for x in h),[x for x in h if not x[2] and x[3]>=.14])
@test
def players_live_between_balls_and_nothing_else_moves(t): # 0.38
    # breathing, glances and habits are only drawn: the poses and places the game works with stay as they are, and nobody fiddles with his cap while the ball is in play
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);G.ov=5;MATCH.begin('bat',true);run(.3);const h=new Set(),ys=[];let moved=0,busy=0,gl_=0;for(let i=0;i<60*70;i++){G.sk=0;const st=G.st;if(st=='run'&&D&&D.t>-1.3)D.t=-3;step(1/60);if(i%10==0){const q=MEN[4],a=JSON.stringify([q.x,q.z,q.yw,q.P]),o=LIFE.of(q);if(a!=JSON.stringify([q.x,q.z,q.yw,q.P])||o.x!=q.x||o.z!=q.z||o.o!=q.o)moved++;ys.push(o.P.pel[1]-q.P.pel[1]);if(hypot(o.lk[0]-q.lk[0],o.lk[2]-q.lk[2])>3)gl_++}MEN.forEach((q,k)=>{const s=LIFE.st[k];if(s&&s.h&&s.k>.5)h.add(k)})}
      D.t=-.4;run(.5);for(let i=0;i<60;i++){step(1/60);if(G.st=='field'||G.st=='run'&&D&&D.t>.2)LIFE.st.forEach(s=>{if(s.k>.15)busy++})}return{h:h.size,moved,busy,gl_,br:Math.max(...ys)-Math.min(...ys)}}""");print('   ',r)
    check(r['moved']==0,'drawing changed the game');check(r['h']>=8,'too few of them do anything');check(.001<r['br']<.1,'they do not breathe');check(r['gl_']>5,'nobody looks round');check(r['busy']==0,'somebody is busy with himself while the ball is in play')
@test
def players_blink_each_to_his_own_clock(t): # 0.38
    g=t.page(1);r=g.evaluate("""()=>{const o=[];for(const i of[2,3,20]){let n=0,was=0,c=0;S.t=0;for(let k=0;k<60*30;k++){S.t+=1/60;const b=LIFE.blink(i);if(b>.5&&was<=.5)n++;was=b;if(b>.5)c++}o.push([n,c])}MATCH.begin('bat',true);run(.3);fr=0;render();return[o,gl.getError()]}""");print('   ',r);check(all(6<=n<=12 and c<120 for n,c in r[0]) and r[1]==0,r)
@test
def the_pitch_stays_fresh_for_the_whole_match(t): # 0.39, asked for by the owner: no marks, no cracks, no rough, however many balls have been bowled
    g=t.page(2);r=g.evaluate("""()=>{const pic=()=>{const c=document.createElement('canvas');S.star=S.men=false;S.ball.on=0;S.mark=[0,0,0,0];S.cam={e:[1,2.2,2],c:[0,0,6],f:40};S.dof=0;S.t=5;fr=0;render();const p=new Uint8Array(4*60*60);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(gl.drawingBufferWidth/2-30,gl.drawingBufferHeight/2-30,60,60,gl.RGBA,gl.UNSIGNED_BYTE,p);let s=0,m=0;for(let i=0;i<p.length;i+=4)m+=p[i]/3600;for(let i=0;i<p.length;i+=4)s+=(p[i]-m)**2/3600;return Math.sqrt(s)};
      RAIN.sky='sunny';VN.use(0);G.ov=2;MATCH.begin('bat',true);run(.1);const a=[LIFE.n,LIFE.wear,LIFE.marks.length];const p0=pic();let n=0,k1=0;const was=[];while(!(G.mt&&G.mt.inn==2&&LIFE.n>k1)&&n++<60*900){G.sk=1;if(G.mt.inn==1)k1=LIFE.n;if(CO.picking){$('pkl').lastChild.click();continue}if(G.hold){$('sbt').textContent=='Innings break'?$('sbg').click():MATCH.shut();continue}if(G.side=='bowl'){if(MATCH.phase=='aim')MATCH.go();else if(MATCH.phase=='meter')MATCH.release()}step(1/60);if(G.mt.inn==1&&G.st=='run'&&G.balls>=3&&G.balls<10)G.balls=11}const b=[LIFE.n,LIFE.wear,LIFE.marks.length,G.mt&&G.mt.inn,k1];LIFE.n=90;LIFE.marks=[...Array(10)].map((_,i)=>[(i%3-1)*.12,5.7+(i%5)*.15,1]);const p1=pic();$('quit').click();MATCH.begin('bat',true);run(.1);const c=[LIFE.n,LIFE.marks.length];return{a,b,c,p0,p1}}""");print('   ',r)
    check(r['b'][3]==2 and r['b'][0]>r['b'][4]>=1,'the second innings was not reached');check(r['a'][1]==r['b'][1]==0,'the pitch wears');check(abs(r['p1']-r['p0'])<.25,f"the pitch looks different after ninety balls {r['p0']} {r['p1']}")
@test
def the_crowd_answers_what_happens(t): # 0.38
    # people stand up where a six lands, runs get applause, a wave goes round, and nobody waves in net practice
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);G.ov=5;MATCH.begin('bat',true);run(.2);const o={};S.ball.p=[10,8,90];LIFE.after(6,'SIX');o.six=LIFE.H.slice();LIFE.after(2,'2 RUNS');o.two=LIFE.clap.slice();LIFE.after(4,'FOUR');o.four=LIFE.clap.slice();LIFE.wave();const a=LIFE.W.t;for(let i=0;i<60;i++)LIFE.tick(1/60);o.wave=[a,LIFE.W.t];for(let i=0;i<60*6;i++)LIFE.tick(1/60);o.after=[LIFE.H[3],LIFE.clap[1]];const L=[];const f=gl.uniform4f;fr=0;render();o.err=gl.getError();G.mode='nets';LIFE.H[3]=0;LIFE.after(6,'SIX');o.nets=LIFE.H[3];return o}""");print('   ',r)
    check(r['six'][0]==10 and r['six'][3]>1 and r['four'][0]>r['two'][0]>0 and r['wave'][0]==0 and .9<r['wave'][1]<1.1 and r['after']==[0,0] and r['err']==0 and r['nets']==0,r)
@test
def the_new_people_at_the_rope(t): # 0.38
    g=t.page(1);g.evaluate("()=>{VN.use(0);MATCH.begin('bat',true);S.slow=0;run(.2);fr=0;render()}");K=['cameraman','photographer','dugout','dhol','flagman','wigfan']
    for i in range(80):
        if g.evaluate("k=>{S.slow=0;fr=0;render();return k.every(x=>MD.has(x))}",K):break
        g.wait_for_timeout(500)
    r=g.evaluate("""k=>{const o=[];for(const m of(()=>{const L=[];for(let a=0;a<12;a++){S.cam={e:[0,2,9],c:[9*Math.sin(a*.5236),2,9+9*Math.cos(a*.5236)],f:50};S.slow=0;L.push(...VN.models(S.cam.e))}return L})())if(k.includes(m[0]))o.push([m[0],Math.hypot(m[1][12],m[1][14]-8.84)]);return o}""",K);print('   ',len(r),sorted({x[0] for x in r}));check({x[0] for x in r}==set(K),'somebody is missing');check(all(66.9<x[1]<70 for x in r),f'somebody stands on the field {r}')
@test
def every_replay_runs_and_tidies_up(t): # 0.37
    for w,h in((393,690),(740,390)):
        g=t.page(2,w=w,h=h);g.evaluate(RPJ);r=g.evaluate("""()=>{const o=[];for(const[k,v,sw]of[['bat',1],['ball',0],['spin',2],['two',3],['phone',5],['back',1,'miss']]){$('quit').click();VN.use(v);G.ov=5;G.diff=2;MATCH.begin('bat',true);const ok=oneBall(sw?()=>/BOWLED/.test(G.how):v==5?()=>G.last>=1||G.last==='W':()=>G.last>=4&&W&&W.hit>=2,sw);for(let i=0;i<55;i++)step(1/60);RPL.L=RPL.mk();const x=RPL.L&&RPL.P[k](RPL.L);if(!x){o.push([k,ok,'none']);continue}let bad=0,end=0,n=0,off=0;G.st='scene';G.t=0;G.q=[{...x,end(){x.end();end=1}}];G.fin=()=>{};while(!end&&n++<600){step(1/60);const c=S.cam;if([...c.e,...c.c,c.f,...S.ball.p].some(q=>!isFinite(q)))bad++;if(c.e[1]<.1)bad++;const a=toScr(S.ball.p);if(!a||a[0]<-20||a[0]>innerWidth+20||a[1]<-20||a[1]>innerHeight+20)off++}o.push([k,ok,n,bad,Math.round(off/n*100),$('tv').hidden,$('dc').hidden,S.star,solo])}return o}""");print('   ',w,r)
        for x in r:check(x[2]!='none' and 120<x[2]<360 and x[3]==0 and x[5] and x[6] and x[8]==-1,f'{w}x{h} {x}')
        for x in r:
            check(x[0]=='back' and not x[1] or x[4]<(20 if x[0] in('bat','ball') else 45),f'the ball is out of the picture {w}x{h} {x}')
@test
def one_replay_a_ball_and_two_an_over(t): # 0.37
    g=t.page(2);r=g.evaluate("""()=>{const o={per:0,over:0,w:0,wn:0,kinds:{},end:''};for(const v of[0,3,5]){$('quit').click();VN.use(v);G.ov=5;G.mode='set';MATCH.begin('bat',true);G.wmax=99;const seen={};const A=RPL.after;for(let b=0;b<24;b++){let n=0;while((G.st!='run'||!D||D.t<-.3)&&n++<4000){if(CO.picking)$('pkl').children[0].click();G.sk=1;step(1/60)}if(G.st!='run')break;const w=b%5==4,x=w?'W':b%2?6:4;W=W||{hit:3,k:'drive'};if(!w){B={p:[0,5,60],v:[0,0,0],t:0};}G.st='field';result(x,w?'CAUGHT':x==6?'SIX':'FOUR',x==6?'95 metres':'','big');W=null;const k=G.q.filter(q=>q.rp||q.usual).length;o.per=Math.max(o.per,k);G.q.forEach(q=>{if(q.rp)o.kinds[q.rp]=1});if(!w&&x!=6){const ov=(G.balls-1)/6|0;seen[ov]=(seen[ov]||0)+k}if(w)o.wn++}o.over=Math.max(o.over,...Object.values(seen))}o.kinds=Object.keys(o.kinds);return o}""");print('   ',r)
    check(r['per']<=1,f'more than one replay for a ball {r}');check(r['over']<=2,f'too many in an over {r}');check(len(r['kinds'])>=3,f'always the same replay {r}')
@test
def replay_you_turn_with_a_finger(t): # 0.37
    g=t.page(2);g.evaluate(RPJ);g.evaluate("()=>{VN.use(1);G.ov=5;G.diff=2;MATCH.begin('bat',true);oneBall(()=>G.last>=4);G.st='hold';G.t=0;G.q=[wait(99)];for(let i=0;i<20;i++)step(1/60);frozen=0}")
    g.wait_for_function("!$('rpb').hidden",timeout=30000);b=g.evaluate("()=>{const r=$('rpb').getBoundingClientRect(),p=$('pau').getBoundingClientRect();return[r.width,r.height,r.top>=p.bottom,innerWidth-r.right]}");check(b[0]>=44 and b[1]>=44 and b[2] and b[3]>=0,f'the replay button {b}')
    s0=g.evaluate("[G.balls,G.runs,G.st,G.hold]");g.click('#rpb');check(g.evaluate("RPL.on&&G.hold&&!$('rpv').hidden"),'the replay did not open')
    a=g.evaluate("RPL.ang");g.mouse.move(100,300);g.mouse.down();g.mouse.move(260,360,steps=6);g.mouse.up();z=g.evaluate("RPL.ang");check(abs(z[0]-a[0])>.8 and z[1]>a[1]+.1,f'dragging does not turn it {a} {z}');g.wait_for_timeout(600)
    check(g.evaluate("[...S.cam.e,...S.cam.c].every(isFinite)"),'a broken camera');g.click('#rpx');s1=g.evaluate("[G.balls,G.runs,G.st,G.hold]");check(s1==s0 and not g.evaluate("RPL.on"),f'closing the replay changed the match {s0} {s1}')
    g.click('#pau');g.wait_for_function("!$('pzr').hidden",timeout=20000);g.click('#pzr');check(g.evaluate("[RPL.on,$('pz').hidden]")==[True,True],'Pause: watch again');g.click('#rpx');check(g.evaluate("[RPL.on,$('pz').hidden,G.hold]")==[False,False,True],'back to Pause');g.click('#res')
    g.click('#pau');g.evaluate("$('quit').click()");check(g.evaluate("[RPL.can(),$('rpb').hidden]")==[False,True] or g.evaluate("RPL.can()")==False,'the replay is offered on the home screen')
@test
def best_moments_video(t): # 0.37
    g=t.page(2);g.evaluate(RPJ);r=g.evaluate("""()=>{VN.use(1);G.ov=5;G.diff=2;TEAM.on=true;TEAM.sync();MATCH.begin('bat',true);const n0=CLIP.TOP.length;for(let i=0;i<20&&CLIP.TOP.length<5;i++)oneBall(()=>G.last>=4);oneBall(()=>G.last>=4);for(let i=0;i<60;i++)step(1/60);CLIP.close();const T=CLIP.TOP,s0=[star.pl.name,G.side,G.bw,S.v];$('cl').hidden=false;const o=CLIP.begin('top');let bad=0,at={};for(let t=0;t<o.c.end;t+=.4){CLIP.topFrame(o,t);at[o.at]=1;if([...S.cam.e,...S.cam.c].some(q=>!isFinite(q)))bad++}const d=document.getElementById('clc').getContext('2d').getImageData(0,0,720,1280).data;let sum=0;for(let i=0;i<d.length;i+=4000)sum+=d[i];$('cl').hidden=true;return{n0,n:T.length,len:o.c.end,seen:Object.keys(at).length,bad,sum,frames:T.map(q=>q.fr.length),order:o.top.map(q=>q.n)}}""");print('   ',r)
    check(r['n0']==0 and r['n']==5 and r['seen']==5 and r['bad']==0 and 18<r['len']<24 and r['sum']>5000,f'{r}');check(r['order']==sorted(r['order']),'not in the order they happened');check(max(r['frames'])<=165,'too many frames kept')
    g.evaluate("()=>{$('quit').click();MATCH.begin('bat',true)}");check(g.evaluate("CLIP.TOP.length")==0,'moments of the last match are still there')

@test
def controls_come_up_before_a_match(t):
    # batting on the left and bowling on the right, after the toss and before the first ball. It can be switched off, and opened again from the pause screen
    for w,h in((390,740),(360,600),(844,390)):
        g=t.page(2,w=w,h=h,store={'nn_ctl':1});g.evaluate("$('go').click()");check(g.evaluate("[$('gd').hidden,$('ts').hidden]")==[True,False],'the toss does not come first');g.evaluate("$('ts').hidden=true;MATCH.begin('bat',true)");r=g.evaluate("""()=>{const q=i=>$(i).getBoundingClientRect(),a=q('gdb'),b=q('gdw'),R=$('gdr');return{on:!$('gd').hidden,toss:!$('ts').hidden,side:a.right<=b.left+1&&Math.abs(a.top-b.top)<3,n:[$('gdb').children.length,$('gdw').children.length],wide:R.scrollWidth<=R.clientWidth+1,go:q('gdg').bottom<=innerHeight&&q('gdg').height>=44,fits:R.scrollHeight<=R.clientHeight+1,cut:[...R.querySelectorAll('b,span')].filter(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).display!='inline').length,txt:$('gdr').textContent}}""")
        check(r['on'] and not r['toss'],f'{w}: no controls before the first ball {r}');check(r['side'] and r['wide'] and r['go'] and r['n']==[7,6] and not r['cut'],f'{w}: {r}');check(w!=390 or r['fits'],'the controls do not fit on a phone screen')
        for x in('Swipe','defend','Double tap','scoop','Loft','Drag on the pitch','Field','middle'):check(x in r['txt'],f'{x} is not explained')
        r=g.evaluate("()=>{const a=[G.hold,G.t];$('gdg').click();return[a[0],$('gd').hidden,G.hold,document.body.className]}");check(r==[True,True,False,'play'],f'the match does not wait for the button, or does not go on after it {r}');t.close()
    g=t.page(2,store={'nn_ctl':1});r=g.evaluate("()=>{const o=[];for(let i=0;i<3;i++){MATCH.begin('bat',true);o.push($('gd').hidden);$('gdg').click();$('quit').click()}Object.defineProperty(navigator,'webdriver',{get:()=>false});store('nn_ctl',0);MATCH.begin('bat',true);o.push($('gd').hidden);return[o,!!$('gdc'),$('gd').querySelectorAll('input').length]}");check(r==[[False]*4,False,0],f'the controls do not come up before every match, or can be switched off {r}')
    r=g.evaluate("()=>{$('ts').hidden=true;MATCH.begin('bat',true);$('gdg').click();$('pau').click();$('pzc2').click();const q=$('pzc2').getBoundingClientRect(),z=$('res').getBoundingClientRect(),a=!$('gd').hidden&&q.top>=z.bottom&&q.bottom<innerHeight*.45&&/controls/.test($('pzc2').textContent);$('gdg').click();return[a,$('gd').hidden,!$('pz').hidden]}");check(r==[True,True,True],f'Pause, Controls: {r}');t.close()
    g=t.page(2,store={'nn_ctl':1});g.evaluate("$('mpo').click()");check(g.evaluate("[$('gd').hidden,$('mp').hidden]")==[True,False],'the controls come before the multiplayer screen')
@test
def controls_come_up_on_every_way_into_a_match(t):
    # the daily challenge, a friend's challenge and a match that is continued. The match starts only after the button, and the tick box can be switched on again from the pause screen
    g=t.page(2,store={'nn_ctl':1});r=g.evaluate("()=>{$('day').click();$('dyg').click();const a=[!$('gd').hidden,document.body.className.includes('menu')];$('gdg').click();return[...a,document.body.className]}");check(r==[True,True,'play'],f'daily challenge: {r}');t.close()
    g=t.page(2,store={'nn_ctl':1});r=g.evaluate("()=>{TEAM.on=true;TEAM.sync();G.ov=5;MATCH.begin('bat',true);G.runs=G.card.runs=23;G.balls=G.card.balls=7;save();$('quit').click();menuUI();$('rs').click();const a=[!$('gd').hidden,document.body.className.includes('menu')];$('gdg').click();return[...a,document.body.className,G.runs,G.balls]}");check(r==[True,True,'play',23,7],f'continued match: {r}')
    r=g.evaluate("()=>{$('pau').click();$('pzc2').click();const a=!$('gd').hidden;$('gdg').click();return[a,$('gd').hidden,$('pz').hidden]}");check(r==[True,True,False],f'the controls from the pause screen: {r}')
def pair(t,relays=None,store=None,on='cc'):
    # two phones. Each keeps its own notes about the match, also after its page has been loaded again
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c)
    if relays is not None:c.add_init_script('window.RELAYS='+json.dumps(relays)+';'+READ('fake_relays.js'));c.route('**/unpkg.com/**',lambda r:r.abort())
    c.add_init_script(("" if relays is not None else "window.NN_TABS=1;")+"try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");P=[]
    if on=='cc':
        for k in'ah':
            g=t.page(ctx=c,me=k);P.append(g)
        return P
    # a is Chrome set up as an Android phone, s is Safari's engine set up as an iPhone, which every browser on an iPhone uses
    dev=lambda n:{x:y for x,y in PW.devices[n].items() if x!='default_browser_type'}
    for k,w in zip('ah',on):
        if w=='a':d=t.b.new_context(**dev('Pixel 7'));t.open.append(d)
        elif w=='o':d=old_phone(t)
        else:
            b=PW.webkit.launch();t.more.append(b);d=b.new_context(**dev('iPhone 14 Pro Max'));t.open.append(d)
        d.add_init_script('window.RELAY_HTTP=1;window.RELAYS='+json.dumps(relays or{})+';'+READ('fake_relays.js'));d.route('**/unpkg.com/**',lambda r:r.abort());d.add_init_script("try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");P.append(t.page(ctx=d,me=k))
        if w=='o':d.new_cdp_session(P[-1]).send('Emulation.setCPUThrottlingRate',{'rate':4})
    return P
def safari():
    # not on every computer. On the ones that check a release it has to be there
    if os.path.exists(PW.webkit.executable_path):return True
    check(not os.environ.get('CI'),'Safari is not installed on this computer');print('    Safari is not installed here, left out');return False
def ready(g):
    g.wait_for_function(WAIT,timeout=120000);g.evaluate("()=>{frozen=1;CM.st.on=false;window.$=i=>document.getElementById(i);window.run=s=>{for(let i=0;i<s*60;i++)step(1/60)}}")
def invite(a):
    a.click('#mpo');a.click('#mpv');a.wait_for_function("$('mpc').textContent.length==5",timeout=30000);a.wait_for_timeout(300);return a.text_content('#mpc')
MET="MP.on&&!$('mpd').hidden"
@test
def multiplayer_is_two_buttons_and_five_letters(t):
    a,h=pair(t);a.click('#mpo');r=a.evaluate("[...$('mpa').children].filter(x=>x.offsetHeight>60).map(x=>x.id)");check(r==['mpv','mpt1'],f'more than two choices {r}');a.click('#mpx');code=invite(a);check(re.fullmatch('[a-z2-9]{5}',code),code)
    h.click('#mpo');h.click('#mpt1');h.type('#mpi',' '+code.upper()[:4]);h.wait_for_timeout(300);check(h.evaluate('MP.on') is False and h.is_visible('#mpi'),'joined too early');h.type('#mpi',code[4]);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET,timeout=20000)
    r=a.evaluate("[$('mpv1').textContent,$('mpv2').textContent].join('|')");check('Against' in r and 'Same team' in r,r)
    h.click('#mpv2');a.wait_for_function("!$('ts').hidden&&MP.co",timeout=8000);h.wait_for_function("!$('ts').hidden")
@test
def same_team_is_chosen_on_the_qr_screen(t): # 0.39, asked for by the owner: the choice is on the screen with the QR code, survives a reload, and the toss starts by itself when the friend joins
    for sel,co in(('#mps2',True),('#mps1',False)):
        a,h=pair(t);code=invite(a);check(a.is_visible('#mpqr') and a.is_visible('#mps1') and a.is_visible('#mps2'),'the choice is not on the QR screen');check(a.evaluate("['mps1','mps2'].every(i=>$(i).getAttribute('aria-pressed')=='false'&&$(i).offsetHeight>=44)"),'something is chosen already, or too small')
        a.click(sel);check(a.get_attribute(sel,'aria-pressed')=='true','it does not show the choice')
        if co:a.reload();ready(a);a.wait_for_function("!$('mpb').hidden",timeout=20000);check(a.get_attribute(sel,'aria-pressed')=='true' and a.text_content('#mpc')==code,'forgotten after a reload')
        h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code)
        for g in(a,h):g.wait_for_function("!$('ts').hidden",timeout=25000)
        r=[g.evaluate('MP.co') for g in(a,h)];check(r==[co,co],f'{sel}: {r}');t.close()
    a,h=pair(t);code=invite(a);a.click('#mps2');a.click('#mps2');h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET,timeout=20000);a.wait_for_timeout(2500);check(a.is_visible('#mpv1') and not a.is_visible('#ts'),'nothing was chosen, and it did not ask');t.close()
@test
def friends_choose_ground_overs_and_weather(t): # Ankur, 27 December
    # with real taps: while waiting for the friend, and after both have joined, on either phone. Both phones show it, and the match that follows is played that way
    a,h=pair(t);L="[...document.querySelectorAll('#mpset button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height>=44).map(b=>[b.firstChild.textContent,b.lastChild.textContent])"
    def tap(g,part,sel):
        g.click(f'#mpset [data-p={part}]');check(g.is_visible('#vn') and g.evaluate("(()=>{const r=document.querySelector(%s).getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+Math.min(r.height/2,20))?.closest(%s)!=null})()"%(json.dumps(sel),json.dumps(sel))),f'{part} does not open on top of the friends screen');g.click(sel);g.wait_for_timeout(250);g.click('#vnx');check(not g.is_visible('#vn') and g.is_visible('#mpset'),f'{part}: it does not come back to the friends screen')
    code=invite(a);r=a.evaluate(L);check([x[0] for x in r]==['Ground','Match length','Difficulty','Weather'],f'while waiting: {r}');check(a.evaluate("document.querySelector('#fmt [data-k=\"50\"]').disabled"),'50 overs can be chosen with a friend')
    tap(a,'gnd','#vnl [data-k="2"]');tap(a,'len','#fmt [data-k="5"]');r=dict(a.evaluate(L));check('5 overs' in r['Match length'] and r['Ground']==a.evaluate('VN.LIST[2][0]') if a.evaluate('!!VN.LIST') else '5 overs' in r['Match length'],r)
    h.click('#mpo');check(not h.is_visible('#mpset'),'settings before there is a match');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET,timeout=20000);h.wait_for_function('S.v==2&&G.ov==5',timeout=8000);check(h.evaluate(L)==a.evaluate(L) and len(h.evaluate(L))==4,f'two phones, two stories: {h.evaluate(L)} {a.evaluate(L)}')
    # the friend changes the ground, and the one who invited the weather, the overs and the level
    tap(h,'gnd','#vnl [data-k="1"]');a.wait_for_function('S.v==1',timeout=8000);tap(a,'len','#fmt [data-k="10"]');h.wait_for_function('G.ov==10',timeout=8000)
    k=a.evaluate("(()=>{const b=[...document.querySelectorAll('#wxr button')];b.forEach((x,i)=>x.id='wx_'+i);return b.findIndex(x=>x.getAttribute('aria-pressed')!='true')})()");tap(a,'wx',f'#wx_{k}');sky=a.evaluate('RAIN.sky');h.wait_for_function('s=>RAIN.sky==s',arg=sky,timeout=8000)
    a.click('#mpset [data-p=lvl]');a.evaluate("()=>{$('dfr').value=8;$('dfr').oninput()}");a.click('#vnx');h.wait_for_function('G.diff==8',timeout=8000);x,y=a.evaluate(L),h.evaluate(L);print('   ',x);check(x==y,f'not the same on both phones {x} {y}')
    h.click('#mpv1');a.wait_for_function("!$('ts').hidden",timeout=8000);r=[g.evaluate("[S.v,G.ov,RAIN.sky,G.diff]") for g in(a,h)];check(r[0]==r[1]==[1,10,sky,8],f'the match is not the one they chose {r}');t.close()
    # small and sideways phones: everything can be reached
    for w,hh in((360,640),(844,390)):
        g=t.page(2,w=w,h=hh);g.click('#mpo');g.evaluate("()=>{$('mpa').hidden=true;$('mpd').hidden=$('mpset').hidden=false;$('mpv1').textContent='Against Rohit';VN.ui()}")
        for s in('#mpset [data-p=gnd]','#mpset [data-p=len]','#mpset [data-p=lvl]','#mpset [data-p=wx]','#mpv1','#mpv2'):g.locator(s).scroll_into_view_if_needed();check(g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.height>=44}",s),f'{w}x{hh}: {s} cannot be reached')
        t.close()
@test
def a_friend_scans_the_code_and_joins(t): # Ankur, 27 December
    a,h=pair(t);code=invite(a);r=a.evaluate("""()=>{const c=$('mpqr'),b=c.getBoundingClientRect(),x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return{w:c.width,css:b.width,top:b.top,bot:b.bottom,px:[...x].filter((_,i)=>i%4==0)}}""");check(r['css']>=140 and r['top']>=0 and r['bot']<=740,f'the QR code is too small or off the screen {r["css"]} {r["top"]} {r["bot"]}')
    # what the picture says is worked out again from its own pixels: the link of this very match, and the clean or the cussing version as on the phone that made it
    want=a.evaluate("MP.link");check(want.endswith('#play-'+code),want);n=a.evaluate("t=>QRC.make(t).length",want);k=r['w']//(n+8);got=[[int(r['px'][((i+4)*k+k//2)*r['w']+(j+4)*k+k//2]<128) for j in range(n)] for i in range(n)];check(got==a.evaluate("t=>QRC.make(t)",want),'the picture is not the code')
    check(all(r['px'][i]==255 for i in range(r['w']*k*3)),'no white edge')
    try:
        import cv2,numpy as np
        z=cv2.QRCodeDetector().detectAndDecode(np.array(r['px'],np.uint8).reshape(r['w'],r['w']))[0];check(z==want,f'a QR reader reads {z!r}');print('    a QR reader reads it')
    except ImportError:
        g=a.evaluate("()=>{let h=0;for(const t of['https://ankurvit.github.io/night-nets/#play-k7m2p','y'.repeat(75),'t'.repeat(210)])for(const x of QRC.make(t).flat())h=(h*31+x)%1000003;return h}");check(g==219916,f'the QR codes have changed: {g}')
    h.evaluate("u=>{location.hash=new URL(u).hash}",want);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET,timeout=20000)
@test
def a_tapped_link_joins_by_itself(t):
    a,h=pair(t);code=invite(a);h.evaluate("c=>{location.hash='#play-'+c}",code);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET)
    # the friend loads the page again before the toss, and then the one who invited does
    h.reload();ready(h);h.wait_for_function(MET,timeout=20000);a.wait_for_timeout(800);check(a.evaluate(MET),'the one who invited lost the friend')
    a.reload();ready(a);a.wait_for_function(MET,timeout=20000);h.wait_for_function(MET,timeout=20000);h.click('#mpv1');a.wait_for_function("!$('ts').hidden",timeout=8000)
@test
def an_invitation_survives_closing_the_panel_and_loading_again(t):
    for relays in(None,{}):
        a,h=pair(t,relays);code=invite(a);a.click('#mpx');check(a.is_visible('#mpk') and code in a.text_content('#mpk').lower(),'the home screen does not say that it is waiting')
        a.reload();ready(a);a.wait_for_function("!$('mpb').hidden",timeout=20000);check(a.text_content('#mpc')==code,'another code after loading again');h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=40000);a.wait_for_function(MET,timeout=20000);t.close()
@test
def the_friend_can_come_first(t):
    # the link is tapped while the other phone is still in WhatsApp. They meet as soon as it is back, however long that took
    a,h=pair(t,{});code=invite(a);a.goto('about:blank');h.evaluate("c=>{location.hash='#play-'+c}",code);h.wait_for_timeout(13000);check(h.evaluate("!$('mp').hidden&&!MP.on"),'gave up');a.goto(URL);ready(a);h.wait_for_function(MET,timeout=30000);a.wait_for_function(MET,timeout=20000)
@test
def dead_lines_are_built_again(t):
    # a phone that was minimised often comes back with lines that look open and carry nothing
    a,h=pair(t,{});code=invite(a);a.evaluate("()=>{ZOMBIE();Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_timeout(5000);check(not h.evaluate('MP.on'),'the test cut nothing')
    a.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}");h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET,timeout=20000);t.close()
    # nobody was minimised, and one side's lines died anyway
    a,h=pair(t,{});code=invite(a);a.evaluate("ZOMBIE()");h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=60000);a.wait_for_function(MET,timeout=20000)
def walks_back(t,team,cuts,ven=0,relays=None,on='cc',squads=None,deaf=False,late=0):
    # a whole match in which pages are closed and opened again. cuts: (balls bowled in the match so far, what is going on, which phone: a, h, ah for both, or z for a phone that only goes quiet)
    P=pair(t,relays,on=on);a,h=P;D=READ('drive_team.js' if team else 'drive_against.js')
    for g in P:g.evaluate(D)
    LATE="""ms=>{const B=window.BroadcastChannel;window.BroadcastChannel=class extends B{set onmessage(f){super.onmessage=e=>/^.{6}back/.test(e.data.d||"")?setTimeout(()=>f({data:e.data}),ms):f(e)}}}""" # the word of the friend who is back takes its time, as it does through a slow relay
    if late:
        for g in P:g.evaluate(LATE,late)
    if squads: # who plays with a team in this match, whatever the phone would start with next time
        for g,x in zip(P,squads):g.evaluate("x=>{TEAM.on=x;TEAM.sync();localStorage.setItem('nn_teamon',String(!x))}",x)
    a.evaluate(f'VN.use({ven});G.ov=2;RAIN.pct=0;RAIN.sky="sunny";0');code=invite(a);h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=40000);a.wait_for_function(MET,timeout=20000);h.wait_for_function(f'S.v=={ven}',timeout=20000);a.click('#mpv2' if team else '#mpv1');a.wait_for_timeout(2600)
    for _ in range(4):
        for g in P:
            if g.evaluate("document.body.className!='play'&&$('tsc').children.length>0"):g.evaluate("$('tsc').firstChild.click()")
        a.wait_for_timeout(500)
    if deaf: # the first phone never hears who comes in next, and whoever bats misses everything until somebody is out
        a.evaluate("CO.heard=(f=>m=>{if(m.k!='nb')f(m)})(CO.heard);0")
        for g in P:g.evaluate("window.swing=(f=>(...q)=>{if(G.wk||!MP.L.lead)f(...q)})(swing);0") # only for the one who bats: the other phone has to copy every swing
    t0=time.time();cuts=list(cuts);done=[];K="[(G.mt&&G.mt.inn==2?G.mt.c1.balls:0)+G.balls,!$('sb').hidden&&$('sbt').textContent=='Innings break'?'break':CO.picking?'pick':G.aim?'aim':G.st,G.card?G.card.runs+'/'+G.card.wk:'',MP.L.lead]";s=['','']
    while time.time()-t0<((270 if relays is None else 600) if on=='cc' else 1200):
        if cuts and cuts[0][1]=='break':P['ah'.index(cuts[0][2])].evaluate("$('sbg').click=()=>{};0") # stays on the board until it has been closed there
        for g in P:g.evaluate("n=>{if(!MP.away)drive(n)}",10 if relays is None else 4)
        a.wait_for_timeout(8 if relays is None else 60);s=[g.evaluate('document.body.className') for g in P]
        for i,g in enumerate(P):
            if not cuts or cuts[0][2] not in('ah'[i],'ah','z'):continue
            n,w,who=cuts[0];q=g.evaluate(K)
            if q[0]<n or w and q[1]!=w or s[i]!='play':continue
            if deaf and h.evaluate(K)[1]!='aim':continue
            cuts.pop(0);before=[x.evaluate(K) for x in P];L=P if who in('ah','z') else [g]
            if who=='z':
                g.evaluate("QUIET(1)") if relays is not None else None;a.wait_for_timeout(11000);check(any(x.evaluate("!$('wt2').hidden") for x in P),'nobody says that the friend is away');g.evaluate("QUIET(0)");a.wait_for_function("$('wt2').hidden",timeout=40000);h.wait_for_function("$('wt2').hidden",timeout=40000)
            else:
                for x in L:
                    x.evaluate('window.ZZ=(window.LOG||[]).slice()');x.OLD=getattr(x,'OLD',[])+x.evaluate('ZZ');x.reload();ready(x);x.evaluate(D);late and x.evaluate(LATE,late);check(x.is_visible('#rjg'),f'the match is not offered after loading again {q}')
                for x in L:x.click('#rjg')
                for _ in range(400 if late else 0): # whoever stayed plays on, as fast as they can, while the friend is on the way back
                    for x in P:
                        if x not in L:x.evaluate("n=>{if(!MP.away)drive(n)}",10)
                    if L[0].evaluate("$('rj').hidden"):break
                    a.wait_for_timeout(8)
                for x in P:x.wait_for_function("$('rj').hidden&&(document.body.className=='play'||document.body.className=='menu end')",timeout=45000)
            done.append((n,w,who,before,[x.evaluate(K) for x in P]));break
        if s==['menu end']*2:break
    for d in done:print('   ',d)
    check(s==['menu end']*2,f'the match did not finish {s} '+str([g.evaluate(K) for g in P]));n=a.evaluate('(G.mt.c1?G.mt.c1.balls:0)+G.balls');check(len(done)>=1 or not cuts,f'too little was tried {done}');check(not cuts or cuts[0][0]>=n-1,f'not everything was tried {cuts} of {n} balls')
    k=[g.evaluate(CARD) for g in P];check(k[0]==k[1],f'scorecards differ {k}')
    for n,w,who,b,c in done:
        for x,y in zip(b,c):check(y[0]>=x[0]-1,f'went back more than a ball {x} {y}')
    L=sum([getattr(g,'OLD',[])+g.evaluate('LOG') for g in P],[]);d=[x for x in L if x.startswith('DIFF')];check(len(d)<=1,f'{len(d)} of {len(L)} balls differed: {d[:3]}')
@test
def a_closed_page_comes_back_against_each_other(t):walks_back(t,False,[(2,'aim','h'),(4,'run','a'),(6,'field','h'),(8,'hold','a'),(10,'field','ah')])
@test
def the_test_match_has_one_button_and_then_the_overs(t): # 0.47.1, from a screenshot of the owner: two rows of bare numbers, and nothing said that the second one was the Test
    g=t.page(2,team=True);g.evaluate("()=>{document.body.dataset.pm=1;menuUI();$('vn').dataset.only='len';$('vn').hidden=false}")
    S="()=>({b:$('tmb').innerText,on:$('tmb').getAttribute('aria-pressed'),x:!!$('tmt').offsetWidth,l:$('tml').offsetWidth?$('tml').innerText:'',sel:TT.sel,f:[...document.querySelectorAll('#fmt [aria-pressed=true]')].map(b=>+b.dataset.k),d:[...document.querySelectorAll('#tmt [aria-pressed=true]')].map(b=>+b.dataset.k)})"
    a=g.evaluate(S);check('Test match' in a['b'] and a['on']=='false' and not a['x'] and len(a['f'])==1,a)
    g.click('#tmb');b=g.evaluate(S);check(b['on']=='true' and b['x'] and 'overs a day' in b['l'] and b['sel']==20 and b['d']==[20] and not b['f'],b)
    g.click('#tmt [data-k="60"]');g.click('#tmt [data-k="60"]');c=g.evaluate(S);check(c['sel']==60 and c['d']==[60] and '60 overs a day' in c['b'],c)
    g.click('#fmt [data-k="5"]');d=g.evaluate(S);check(d['sel']==0 and not d['x'] and d['f']==[5] and d['on']=='false',d)
    g.click('#tmb');e=g.evaluate(S);check(e['sel']==60,('the overs used last time are back',e))
    w=g.evaluate("()=>[...document.querySelectorAll('#vn .vp[data-p=len] button')].filter(b=>b.offsetWidth&&(b.scrollWidth>b.clientWidth+1||b.offsetHeight<44)).map(b=>b.innerText)");check(not w,w)
    f=g.evaluate("()=>{const v=S.v;S.v=5;menuUI();const r=[$('tmb').disabled,$('tmh').textContent,$('tmt').offsetWidth];S.v=v;menuUI();return r}");check(f[0] and 'gully' in f[1] and not f[2],f)
@test
def nobody_bowls_before_the_friend_has_said_where_they_are(t):walks_back(t,False,[(1,'aim','h'),(2,'aim','a'),(3,'aim','h'),(4,'aim','a'),(6,'aim','h'),(7,'aim','a'),(9,'aim','h')],late=1400) # 0.47.0, found by a match between two computers: a friend came back and the other phone bowled before it had heard where they were. That ball counted on one phone only
@test
def a_closed_page_comes_back_on_the_same_team(t):walks_back(t,True,[(2,'aim','a'),(4,'run','h'),(6,'field','a'),(8,'hold','h'),(10,'aim','ah')])
@test
def a_closed_page_comes_back_between_innings_and_at_the_end(t):walks_back(t,False,[(1,'break','a'),(13,'','h')],ven=5)
@test
def a_team_and_one_batter_come_back_in_the_gully(t):
    for q in((True,False),(False,True)):walks_back(t,False,[(2,'aim','ah'),(4,'hold','h'),(7,'aim','a')],ven=5,squads=q);t.close()
@test
def the_next_batter_is_not_forgotten_when_both_leave(t): # 0.40, found by the repeat run of 0.38: both phones are closed right after a wicket, and only one of them knows who was chosen
    walks_back(t,False,[(1,'pick','ah')],ven=5,squads=(False,True),deaf=True)
@test
def a_closed_page_comes_back_over_slow_relays(t):walks_back(t,False,[(2,'field','h'),(5,'aim','ah'),(9,'hold','a')],relays={})
@test
def android_and_iphone_meet_in_every_way(t):
    for on in(('as','sa','ss','aa') if safari() else ('aa',)):
        a,h=pair(t,{},on=on);code=invite(a);h.evaluate("$('mpo').click();$('mpt1').click()");h.fill('#mpi',code);h.wait_for_function(MET,timeout=60000);a.wait_for_function(MET,timeout=30000)
        # the friend loads the page again, and then the one who invited
        h.reload();ready(h);h.wait_for_function(MET,timeout=60000);a.wait_for_timeout(1500);a.reload();ready(a);a.wait_for_function(MET,timeout=60000);h.wait_for_function(MET,timeout=30000);print('   ',on,'met, and met again');t.close()
        # the link is tapped while the other phone is minimised
        a,h=pair(t,{},on=on);code=invite(a);a.evaluate("()=>{ZOMBIE();Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}");h.evaluate("c=>{location.hash='#play-'+c}",code);h.wait_for_timeout(4000)
        a.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}");h.wait_for_function(MET,timeout=60000);a.wait_for_function(MET,timeout=30000);t.close()
@test
def android_invites_iphone_and_both_come_back(t):safari() and walks_back(t,False,[(2,'field','h'),(5,'aim','a')],relays={},on='as')
@test
def iphone_invites_android_and_both_come_back(t):safari() and walks_back(t,True,[(2,'aim','a'),(5,'','h')],relays={},on='sa')
@test
def two_androids_play_and_both_come_back(t):walks_back(t,True,[(2,'','ah'),(6,'','a')],ven=1,relays={},on='aa')
@test
def two_iphones_play_and_both_come_back(t):safari() and walks_back(t,False,[(2,'','ah'),(6,'','h')],ven=5,relays={},on='ss')
@test
def a_quiet_phone_is_waited_for(t):walks_back(t,False,[(2,'run','z'),(7,'aim','z')],relays={})
@test
def the_match_can_be_finished_alone(t):
    # the friend never comes back
    for who in(0,1):
        P=pair(t);a,h=P
        for g in P:g.evaluate(READ('drive_against.js'))
        a.evaluate('VN.use(0);G.ov=2;RAIN.pct=0;RAIN.sky="sunny";0');code=invite(a);h.click('#mpo');h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function(MET,timeout=20000);a.wait_for_function(MET);h.wait_for_function('S.v==0');a.click('#mpv1');a.wait_for_timeout(2600)
        for _ in range(4):
            for g in P:
                if g.evaluate("document.body.className!='play'&&$('tsc').children.length>0"):g.evaluate("$('tsc').firstChild.click()")
            a.wait_for_timeout(500)
        for _ in range(400):
            for g in P:g.evaluate('drive(10)')
            a.wait_for_timeout(8)
            if a.evaluate('G.balls>=3'):break
        g=P[who];o=P[1-who];n=g.evaluate('G.balls');o.goto('about:blank')
        if who:g.reload();ready(g);g.click('#rjg');g.wait_for_selector('#rjc:not([hidden])',timeout=30000);g.click('#rjc')
        else:g.wait_for_selector('#wtc:not([hidden])',timeout=30000);g.click('#wtc')
        r=g.evaluate("[document.body.className,G.mp,G.hold,G.balls,MP.on]");check(r[0]=='play' and r[1] is False and r[2] is False and r[3]>=n-1 and r[4] is False,f'{who} {r}');g.evaluate("run(30)");check(g.evaluate("G.balls")>=r[3],'stuck');g.reload();ready(g);check(g.evaluate("$('rj').hidden"),'a finished match is offered again');t.close()
@test
def two_links_one_without_cussing(t):
    # the usual link has no cussing at all, even on a phone that had chosen it. The other link has it as a choice in the menu, but does not start with it, and both hand on the same kind of link to friends
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);c.add_init_script("try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");ask=[];c.on('request',lambda r:ask.append(r.url))
    Q="[CM.st.style,!!document.querySelector('#cst [data-k=cuss]'),LINK,$('cmb').textContent]"
    u=t.page(ctx=c,hash='?uncut');r=u.evaluate(Q);check(r[0]!='cuss' and r[1] and r[2].endswith('?uncut'),f'uncut link: {r}');u.evaluate("document.querySelector('#cst [data-k=cuss]').click()");u.reload();ready(u);check(u.evaluate(Q)[0]=='cuss','the choice was not remembered');u.close()
    g=t.page(ctx=c);r=g.evaluate(Q);check(r[0]!='cuss' and not r[1] and 'uncut' not in r[2],f'clean link after the uncut one: {r}');g.evaluate("localStorage.setItem('nn_com',JSON.stringify({on:true,style:'cuss',lang:'hi'}))");ask.clear();g.reload();ready(g);r=g.evaluate(Q);check(r[0]=='funny' and not r[1],f'an old choice brings the cussing back: {r}')
    g.evaluate("()=>{CM.st.on=true;MATCH.begin('bat',true);run(20)}");g.wait_for_timeout(1500);check(not [x for x in ask if '-cuss' in x],'the clean link loads the cussing voices')
@test
def every_ground_has_its_new_models(t):
    # each arrives by itself, is drawn where the camera looks, and takes the place of the simple shape. On the lightest graphics nothing extra is drawn
    want={0:{'trophy','elephant'},1:{'palm','brolly','beachhut','boat','crab'},2:{'chalet','pine','stupa','cable'},3:{'mudhut','banyan','cow','cart','school'},4:{'dome','rover','ufo','alien'}};SEE="""v=>{const o=new Set(),e=S.cam.e;let most=0;for(let a=0;a<24;a++){const t=a/24*2*PI;S.cam.e=[cos(t)*20,5,CZ+sin(t)*20];S.cam.c=[cos(t)*88,6,CZ+sin(t)*88];S.cam.f=50;const L=VN.models(S.cam.e);most=Math.max(most,L.length);for(const m of L)o.add(m[0]);if(a%6==0){fr=0;render()}}S.cam.e=e;return{k:[...o],most,gl:gl.getError(),v:S.v}}"""
    g=t.page(0)
    for v,w in want.items():
        g.evaluate("v=>{VN.use(v);MATCH.begin('bat',true);run(.5);fr=0;render()}",v);g.wait_for_function("w=>w.every(k=>MD.has(k))",arg=sorted(w),timeout=60000)
        if v==1:g.evaluate("G.last=4;FUN.EV.crab().on;0")
        r=g.evaluate(SEE,v);print('   ',v,sorted(r['k']),'most at once',r['most']);check(r['v']==v and r['gl']==0,f'{r}');check(w-{'crab'}<=set(r['k']),f'ground {v}: never seen {w-set(r["k"])}');check(r['most']<=26,f'too many at once {r}')
    r=g.evaluate("""()=>{VN.use(1);MATCH.begin('bat',true);run(1);S.ball.p=[30,.05,40];const e=FUN.EV.crab();G.q=[e];G.st='scene';G.t=0;e.on&&e.on();e.f(1.2,.016);const o=[];FUN.models(o,k=>MD.has(k));return o.map(x=>x[0])}""");check(r==['crab'],f'the crab is the old one {r}');t.close()
    g=t.page(2);r=[];
    for v in want:g.evaluate("v=>{VN.use(v);MATCH.begin('bat',true);run(.5)}",v);r+=g.evaluate(SEE,v)['k']
    check(not r,f'light graphics draw models {r}')
@test
def a_slow_phone_gets_lighter_pictures_and_keeps_time(t):
    # ten pictures a second. The game first gives up sharpness, then shadows and extra models, remembers it for the next visit, and never runs in slow motion
    g=t.page(1,w=360,h=640);r=g.evaluate("""()=>{window.requestAnimationFrame=()=>0;const draw=render;render=()=>{};VN.use(1);MATCH.begin('bat',true);frozen=0;up=100;let t=1e6;last=t;const s0=S.t,R=[];for(let i=0;i<160;i++){loop(t+=100);if(i%40==39)R.push([+scale.toFixed(2),S.slow||0])}frozen=1;fr=0;draw();return{R,sec:S.t-s0,tier:localStorage.getItem('nn_tier'),m:VN.models(S.cam.e).length,gl:gl.getError()}}""");print('   ',r)
    check(r['R'][-1]==[.5,1],f'it did not get lighter {r}');check(r['sec']>15,f"16 seconds took {r['sec']:.1f} in the match");check(r['tier']=='2' and r['m']==0 and r['gl']==0,r);g.reload();ready(g);check(g.evaluate('TIER')==2,'forgotten on the next visit');t.close()
    # a quick phone keeps everything
    g=t.page(1,w=390,h=740);r=g.evaluate("""()=>{window.requestAnimationFrame=()=>0;render=()=>{};MATCH.begin('bat',true);frozen=0;up=100;let t=1e6;last=t;for(let i=0;i<200;i++)loop(t+=16.7);frozen=1;return[scale,S.slow||0]}""");check(r==[1,0],f'a quick phone was turned down {r}')
def old_phone(t,rate=6,**k):
    # a small cheap phone from years ago: a processor several times slower, and a weak 3G signal
    c=t.b.new_context(viewport={'width':360,'height':640},is_mobile=True,has_touch=True,device_scale_factor=1.5,user_agent='Mozilla/5.0 (Linux; Android 8.1.0; Redmi 5A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Mobile Safari/537.36');t.open.append(c);c.route('**/unpkg.com/**',lambda r:r.abort());return c
@test
def an_old_phone_on_a_weak_signal_can_play(t):
    c=old_phone(t);g=c.new_page();g.on('pageerror',lambda e:t.errors.append(str(e)[:300]));q=c.new_cdp_session(g);q.send('Emulation.setCPUThrottlingRate',{'rate':4});q.send('Network.enable');q.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200e3,'uploadThroughput':60e3})
    c.add_init_script("try{localStorage.setItem('nn_ctl','0')}catch{}");t0=time.time();g.goto(URL,wait_until='domcontentloaded',timeout=120000);g.wait_for_function(WAIT,timeout=240000);s=time.time()-t0;ready(g);print('    opened in',round(s),'seconds');check(s<150,f'{s:.0f} seconds to open')
    g.tap('#hp');g.tap('#go');g.wait_for_function("$('tsc').children.length>0",timeout=20000);r=g.evaluate("()=>{$('ts').hidden=true;G.ov=2;MATCH.begin('bat',true);let n=0;while(document.body.className=='play'&&G.balls<6&&n++<9000){if(G.st=='run'&&D&&!W&&D.t>tz(D,.56)-LEAD)swing(20);if(!$('sb').hidden)MATCH.shut();if(CO.picking)CO.settle0();if((G.st=='hold'||G.st=='scene')&&G.t>.3)G.t=99;step(1/30)}fr=0;render();return[G.balls,gl.getError()]}");check(r[0]>=3 and r[1]==0,f'{r}')
    r=g.evaluate("[...document.querySelectorAll('#hud button,#legs button,#shot button,#pau')].filter(b=>b.offsetParent).filter(b=>{const q=b.getBoundingClientRect();return q.right>innerWidth+1||q.bottom>innerHeight+1||q.left<-1}).map(b=>b.id||b.textContent)");check(not r,f'buttons outside a small screen {r}')
@test
def a_slow_phone_plays_a_quick_phone(t):walks_back(t,False,[(3,'','h')],relays={},on='ao')
@test
def the_second_visit_downloads_almost_nothing(t):
    # models and code of this version stay on the phone. The first visit asks for many files at once
    c=t.b.new_context(viewport={'width':390,'height':740});t.open.append(c);ask=[];c.on('request',lambda r:ask.append(r.url.split('/')[-1]));t.page(2,ctx=c);first=[x for x in ask if '.js' in x];ask.clear();check(len(first)>30,first)
    g=t.page(2,ctx=c);again=[x for x in ask if '.js?' in x];check(not again,f'{len(again)} files were asked for again {again[:6]}')
    k=g.evaluate("async()=>{const c=await caches.open('nn-models');return[(await c.keys()).length,VER]}");check(k[0]>30,k)
@test
def nobody_bats_twice(t):
    # the bowler's phone may be set to one player while the other side is a full team. After a wicket the next one in must be somebody who has not batted, on both phones
    for team in(True,False):
        g=t.page(2);r=g.evaluate("""team=>{TEAM.on=team;TEAM.sync();VN.use(5);RAIN.sky='sunny';G.ov=5;MATCH.begin('bowl',true);const B=G.card.bat,row=()=>({r:0,b:1,how:'c'});for(const i of[0,1,2,3,5])B[i]=row();G.on=[2,4];G.nx=3;G.wk=3;G.balls=9;G.last='W';G.pout=0;G.odd=false;next();return[G.on,G.nx]}""",team);check(4 in r[0] and not {0,1,2,3,5}&set(r[0]),f'team {team}: somebody bats twice {r}');t.close()
@test
def every_phone_gets_its_own_team_name(t):
    N=[]
    for i in range(4):
        g=t.page(2);N.append(g.evaluate("TEAM.club"));check(g.evaluate("JSON.parse(localStorage.getItem('nn_tname'))==TEAM.club"),'the name was not saved')
        if i==0:
            g.reload();g.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11&&!document.getElementById('load')",timeout=60000);check(g.evaluate("TEAM.club")==N[0],'the name changed when the game was opened again')
            r=g.evaluate("()=>{const r=()=>{const n=new Uint32Array(1);crypto.getRandomValues(n);return n[0]},L=Array.from({length:2000},()=>CLUBS.make(r));return{n:new Set(L).size,bad:L.filter(x=>x.length>22||/[<>]/.test(x)||CLUBS.OLD.includes(x)||!/^[A-Z]/.test(x)||/undefined/.test(x)).slice(0,5)}}")
            check(r['n']>1800,f"only {r['n']} different names in 2000");check(not r['bad'],r['bad'])
            r=g.evaluate("()=>{TEAM.on=true;TEAM.sync();G.ov=2;MATCH.begin('bat',true);return G.card.who}");check(r==N[0],f'the score board says {r}')
        t.close()
    print('   ',N);check(len(set(N))==4,f'two phones have the same team name {N}')
@test
def old_team_names_are_replaced_once(t):
    g=t.page(2);T=g.evaluate("JSON.parse(localStorage.getItem('nn_team2'))");t.close();L="TEAM.club"
    g=t.page(2,store={'nn_team2':T,'nn_tname':'Nukkad Knights'});a=g.evaluate(L);check(a and a!='Nukkad Knights','the old name is still there');check(g.evaluate("TEAM.list.map(p=>p.name)")==[p['name'] for p in T],'the players changed too');t.close()
    g=t.page(2,store={'nn_team2':T,'nn_tname':'Ankur Eleven'});check(g.evaluate(L)=='Ankur Eleven','a name typed by hand was lost')
    g.evaluate("()=>{$('tnew').onclick();$('tnew').onclick()}");check(g.evaluate(L)=='Ankur Eleven','a new team took away the name typed by hand')
    r=g.evaluate("()=>{$('tnm').value='';$('tnm').oninput();const a=TEAM.club;$('tnew').onclick();$('tnew').onclick();return[a,TEAM.club]}");check(r[0] and r[1] and r[0]!=r[1] and r[0] not in('Nukkad Knights','Chai Point Champs'),f'an empty name, and a new team: {r}')
@test
def an_old_team_is_replaced_once(t):
    g=t.page(2,store={'nn_team':[{'name':'OLD ONE'}]*11,'nn_pick':3});r=g.evaluate("[TEAM.list.map(p=>p.name),localStorage.getItem('nn_team'),TEAM.who,JSON.parse(localStorage.getItem('nn_team2')).length]");check('OLD ONE' not in r[0] and r[0][0]=='RIYA MEHTA',r);check(r[1] is None and r[2]==-1 and r[3]==11,r[1:])
@test
def whole_team_is_edited_in_one_list(t):
    g=t.page(2);r=g.evaluate("""()=>{TEAM.on=true;TEAM.sync();$('tmo').click();TEAM.on=true;TEAM.sync();$('edt').click();const T=$('tls'),R=i=>$('tel').children[i],o={rows:$('tel').children.length,scroll:T.scrollHeight>T.clientHeight*2,x:[...$('tel').children].every(d=>d.offsetLeft==R(0).offsetLeft),side:T.scrollWidth<=T.clientWidth};
      const n=TEAM.list.map(p=>p.name);R(1).querySelector('.dn').click();o.moved=TEAM.list[2].name==n[1]&&TEAM.list[1].name==n[2];const h=TEAM.list[0].hand;R(0).querySelector('.hd').click();o.hand=TEAM.list[0].hand!=h;R(0).querySelectorAll('.tr2')[0].querySelector('.m').click();o.less=TEAM.list[0].rb;
      const s=R(0).querySelector('select');s.value='leg';s.onchange();o.type=TEAM.list[0].bt;const k=TEAM.list.findIndex(p=>p.kp),s2=R(k).querySelector('select');s2.value='fast';s2.onchange();o.kept=TEAM.list[k].kp&&!!R(k).querySelector('.trn').textContent;$('tnm').value='Test Tigers';$('tnm').oninput();o.sum=$('tsk').textContent;o.small=[...document.querySelectorAll('#tel button,#tel select')].filter(b=>b.offsetHeight<44||b.offsetWidth<40).length;return o}""")
    check(r['rows']==17 and r['scroll'] and r['x'] and r['side'],r);check(r['moved'] and r['hand'] and r['less']==3.5 and r['type']=='leg' and r['kept'],r);check(r['small']==0,f"{r['small']} buttons are too small")
    n=g.evaluate("TEAM.list.map(p=>p.name)");g.reload();g.wait_for_function("typeof TEAM!='undefined'&&TEAM.list.length==11&&!document.getElementById('load')",timeout=60000);check(g.evaluate("[TEAM.list.map(p=>p.name),TEAM.club,TEAM.list[0].bt,TEAM.list[0].rb]")==[n,'Test Tigers','leg',3.5],'changes were not saved')
    r=g.evaluate("()=>{TEAM.on=true;TEAM.sync();G.ov=5;MATCH.begin('bat',true);return[G.ro[G.on[0]].name,G.ro[G.on[1]].name,G.card.who]}");check(r==[n[0],n[1],'Test Tigers'],'the batting order is not the order of the list')
WKT="""()=>{G.t=99;run(.1);return !!CO.picking}"""
@test
def next_batter_is_chosen_after_a_wicket(t):
    g=t.page(2);g.evaluate("()=>{CM.st.on=false;TEAM.on=true;TEAM.sync();VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true);run(1);W=null;result('W','BOWLED','','out')}")
    check(any(g.evaluate(WKT) for _ in range(30)),'nobody asked who bats next');r=g.evaluate("[$('pk').hidden,document.querySelectorAll('#pkl button').length,document.querySelectorAll('#pkl .st5').length,$('pkc').textContent,$('pkl').textContent.includes('handed')]");check(r==[False,9,9,'',True],r)
    r=g.evaluate("()=>{const n=G.ro[7].name;document.querySelectorAll('#pkl button')[5].click();run(.3);return[G.name==n,G.on,G.st,$('pk').hidden]}");check(r in([True,[7,1],'run',True],[True,[7,1],'scene',True]),r);check(g.evaluate("()=>{for(let i=0;i<40&&G.st!='run';i++){G.sk=1;run(.5)}return G.st}")=='run','the new batter never got to the crease') # since 0.45.2 the new batter walks out first
    # and again: whoever has batted is not offered, and the next in the list is the first choice
    g.evaluate("()=>{W=null;result('W','BOWLED','','out')}");check(any(g.evaluate(WKT) for _ in range(30)),'not asked the second time');check(g.evaluate("CO.picking.opts")==[2,3,4,5,6,8,9,10],'wrong names offered');g.evaluate("()=>{$('quit').click();run(.2)}");check(g.evaluate("$('pk').hidden&&!CO.picking"),'the list stayed open after leaving')
    g.evaluate("()=>{TEAM.on=false;TEAM.sync();MATCH.begin('bat',true);run(1);W=null;result('W','BOWLED','','out')}");check(not any(g.evaluate(WKT) for _ in range(30)),'asked in one batter mode')
@test
def next_bowler_is_chosen_after_an_over(t):
    g=t.page(2);r=g.evaluate("""()=>{CM.st.on=false;TEAM.on=true;TEAM.sync();VN.use(0);RAIN.sky='sunny';G.ov=5;MATCH.begin('bowl',true);run(1);const first=G.mt.bwl;G.balls=6;G.card.balls=6;G.card.bowl={};G.card.bowl[nice(TEAM.list[first].name)]={b:6,r:8,w:1};MATCH.rota();MATCH.board('over');const B=[...document.querySelectorAll('#sbx .pkr button')],o={n:B.length,st:document.querySelectorAll('#sbx .st5').length,last:B.some(b=>+b.dataset.p==first),kp:B.some(b=>TEAM.list[+b.dataset.p].kp),go:$('sbg').textContent};const x=B[3];x.click();o.now=G.mt.bwl==+x.dataset.p;o.pl=MEN[0].o.pl==TEAM.list[G.mt.bwl];return o}""")
    check(r['n']==9 and r['st']==9 and not r['last'] and not r['kp'] and r['now'] and r['pl'],r);check(r['go']=='Next over','there is a time limit in a match against the computer');g.wait_for_timeout(8500);check(not g.evaluate("$('sb').hidden"),'the list closed by itself')
@test
def three_more_languages_in_every_style(t):
    g=t.page(2);r=g.evaluate("""()=>{CM.st.on=true;$('tmo').click();$('cmb').click();const o=[...document.querySelectorAll('#cla button')].map(b=>b.dataset.k);document.querySelector('#cla [data-k=pan]').click();const n=$('cmb').textContent;$('cdn').click();return[o,n,JSON.parse(localStorage.getItem('nn_com')).lang]}""");check(r==[['en','hi','pan','bho','har'],r[1],'pan'] and 'Punjabi' in r[1],r);t.close()
    for l in('bho','pan','har'):
        for s in(*STYLES,'serious'):
            g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async([s,l])=>{const J=new Set(takeJobs(['Riya'],[l]).map(j=>j.p+j.k));await box(s,l);G.name='RIYA MEHTA';for(const k of['dot','four','runs','six','over','dot','out','newbat','drop','wide','six','bowled','runs','win']){await zz(s=='boring'?1000:380);ends(k)}await zz(700);$('quit').click();return SAID.map(x=>({...x,job:!!x.tp&&J.has(x.tp.join('')),en:/[A-Za-z]/.test(x.raw)}))}""",[s,l])
            check(len(r)>10,f'{l} {s}: hardly anybody talks {len(r)}');bad=[x for x in r if not x['tp'] or not x['job'] or x['en'] or not x['tp'][0].startswith('take-'+l)];check(not bad,f'{l} {s}: a line that was not written for this language {bad[:2]}');t.close()
@test
def new_languages_have_every_line_the_game_asks_for(t):
    g=t.page(2);r=g.evaluate("""()=>{const o=[];for(const l of['bho','pan','har']){for(const p of['quick','shout'])for(const k in TAKE.hi[p])if(!TAKE[l][p][k]||TAKE[l][p][k].length<2)o.push(l+' '+p+' '+k);for(const s of['romance','argue','funny','cuss','serious','boring']){const x=STORY[l][s];if(!x||x.st.length<2||x.st.some(a=>a.length<8))o.push(l+' '+s);for(const e of['six','four','out','drop','runs','dot'])if(x.ev[e].length!=2)o.push(l+' '+s+' '+e)}}return o}""");check(not r,r[:8])
@test
def commentators_say_less_and_do_not_repeat_themselves(t):
    g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async()=>{await box('funny','en');G.name='RIYA MEHTA';const quiet=[];for(let i=0;i<40;i++){const n=SAID.length;ends('dot');await zz(70);quiet.push(SAID.slice(n).some(x=>x.k=='dot')?0:1)}const small=SAID.filter(x=>/^(dot|runs|wide)$/.test(x.k)).map(x=>x.raw);for(let i=0;i<8;i++){ends('six');await zz(420)}const six=SAID.filter(x=>x.k=='six').length;$('quit').click();return{quiet:quiet.reduce((a,b)=>a+b)/40,rep:small.length-new Set(small).size,small:small.length,six}}""");print('    ',r)
    check(.3<r['quiet']<1,f"dull balls in silence {r['quiet']}");check(r['small']>1 and r['rep']==0,f'the same remark twice in a match {r}');check(r['six']>=8,f'a six without a word {r}')
@test
def commentators_talk_like_people(t):
    g=t.page(2);r=g.evaluate("""()=>{const o={};for(const s of['argue','funny','romance','serious','boring']){const a=[];let snd=0;for(let i=0;i<900;i++){a.push(HUMAN.over(s,{who:0,chat:true},{who:1}));HUMAN.reset();if(HUMAN.sound(s,{who:0,chat:true,k:'chat'},false))snd++}o[s]=[a.filter(x=>x>0).length/900,a.filter(x=>x<-.2).length/900,Math.max(...a),Math.min(...a),snd/900]}HUMAN.reset();const w=[];for(let i=0;i<60;i++){const z=HUMAN.sound('funny',{who:0,k:'out',i:0},false);if(z)w.push(z[1])}o.out=[w.length,w.every(x=>x===1)];return o}""");print('    ',r)
    check(r['argue'][0]>.55 and r['argue'][2]<.6,'they do not talk over each other in an argument');check(r['boring'][0]==0 and r['boring'][1]>.6,'boring must be slow');check(r['romance'][1]>.3,'nobody stops to think');check(all(.02<r[s][4]<.4 for s in('argue','funny','romance','serious','boring')),'too many or too few sounds');check(10<r['out'][0]<50 and r['out'][1],'a wicket gets a gasp from the other one, not every time')
@test
def daily_challenge_is_the_same_for_everybody(t):
    a=t.page(2);b=t.page(2);P="Array.from({length:200},(_,i)=>JSON.stringify(DAILY.plan(20000+i)))";x,y=a.evaluate(P),b.evaluate(P);check(x==y,'two phones have different challenges');D=[json.loads(q) for q in x];check(all(6<=d['balls']<=12 and 1.2<=d['target']/d['balls']<=2.4 and d['wk'] in(2,3) for d in D),'an impossible target');check({d['ven'] for d in D}==set(range(6)) and {d['kind'] for d in D}=={'fast','medium','spin'},'not enough variety')
    J="""()=>{window.DAYN=20814;DAILY.ui();$('day').click();$('dyg').click();run(.1);const o=[];for(let i=0;i<6;i++){G.balls=i;newBall();o.push([D.kmh.toFixed(2),D.pz.toFixed(3),D.mov].join())}return[o,G.max,G.target,G.wmax,G.team]}""";x,y=a.evaluate(J),b.evaluate(J);check(x==y,f'different balls {x} {y}')
@test
def daily_challenge_counts_once_and_the_streak_grows(t):
    g=t.page(2);PLAY="""w=>{DAILY.open();$('dyg').click();run(.2);let n=0;while(document.body.className=='play'&&n++<40){if(!$('sb').hidden)MATCH.shut();W=null;B=null;RN.done=0;result(w?4:'W',w?'FOUR':'BOWLED','','big');for(let i=0;i<40&&G.st=='hold';i++){G.t=99;run(.05)}run(.1)}const s=[DAILY.st.pts,DAILY.st.streak,DAILY.st.day.won,$('ttl').textContent];$('quit').click();return s}"""
    g.evaluate("()=>{window.DAYN=20814;TEAM.on=true;TEAM.sync();DAILY.ui()}");a=g.evaluate(PLAY,True);check(a[2]==1 and a[1]==1 and 100<a[0]<=200,a);b=g.evaluate(PLAY,True);check(b[0]==a[0] and b[1]==1,f'practice changed the score {b}');check(g.evaluate("TEAM.on&&G.seed==null&&!DAILY.mode"),'the team was not put back')
    r=g.evaluate("""f=>{const o=[],P=eval(f);for(const d of[20815,20816,20818,20819,20821,20822]){window.DAYN=d;DAILY.ui();const p=DAILY.st.pts,s=P(d!=20816);o.push([s[1],Math.round(s[0]-p)])}return o}""",PLAY);print('    ',r);check([x[0] for x in r]==[2,3,4,5,1,2],f'the streak is wrong {r}');check(r[1][1]==20 and r[2][1]>r[1][1],'points for losing or winning are wrong')
@test
def leaving_the_daily_challenge_uses_the_try(t):
    g=t.page(2);r=g.evaluate("""()=>{window.DAYN=20814;DAILY.ui();DAILY.play();run(.2);$('quit').click();const a=!!DAILY.st.day.done;DAILY.play();run(.2);W=null;result(0,'DOT','','');$('quit').click();return[a,DAILY.st.day.done,DAILY.st.day.won,DAILY.st.streak]}""");check(r==[False,1,0,1],r)
@test
def points_follow_the_rules_and_never_go_down(t):
    g=t.page(2);r=g.evaluate("""()=>{CM.st.on=false;const o={},P=()=>DAILY.st.pts,go=(d,side,r,ran=0)=>{G.diff=d;VN.use(0);RAIN.sky='sunny';MATCH.begin(side,true);run(.3);const p=P();W=null;B=null;RN.done=0;result(r,'X','','',true,ran);const z=P()-p;$('quit').click();return Math.round(z*10)/10};o.one=go(5,'bat',1);o.four=go(5,'bat',4);o.six=go(5,'bat',6);o.hard=go(10,'bat',6);o.easy=go(1,'bat',6);o.wk=go(5,'bowl','W');o.dot=go(5,'bowl',0);o.gave=go(5,'bowl',6);o.out=go(5,'bat','W');DAILY.begin();const p=P();G.diff=5;DAILY.match(true);o.win=P()-p;DAILY.match(false);DAILY.add(-50);DAILY.add(NaN);o.same=P()-p;$('nets').click();return o}""");print('    ',r);check([r[k] for k in('one','four','six','hard','easy','wk','dot','gave','out','win','same')]==[1,6,10,20,2,20,1,0,0,50,50],r)
    n=g.evaluate("DAILY.st.pts");g.reload();g.wait_for_function("typeof DAILY!='undefined'&&DAILY.st.day&&!document.getElementById('load')",timeout=60000);check(g.evaluate("DAILY.st.pts")==n,'points were lost')
@test
def level_scores_go_to_a_super_over(t):
    g=t.page(2);r=g.evaluate("""()=>{CM.st.on=false;VN.use(0);RAIN.sky='sunny';const o={rounds:0,log:[]};G.ov=2;MATCH.begin('bat',true);run(.3);const fin=(r,w)=>{G.runs=r;G.card.runs=r;G.wk=w||0;G.balls=G.max;MATCH.done()};const past=()=>{for(let i=0;i<80&&$('sb').hidden;i++){G.t=99;run(.1)}$('sbg').click();run(.3)};
      fin(14);past();fin(14);o.t1=$('sbt').textContent;o.first=1;past();o.log.push([G.side,G.max,G.wmax,G.mt.so.n]);fin(7);past();o.log.push([G.side,G.target,G.wmax]);fin(7);o.t2=$('sbt').textContent;past();o.log.push([G.side,G.mt.so.n]);fin(9);past();G.runs=10;G.card.runs=10;MATCH.done();o.end=$('ttl').textContent;o.sub=$('sub').textContent;o.ov=G.ov;return o}""");print('    ',r)
    check(r['t1']=='Super over' and r['t2']=='Super over',r);check(r['log'][0]==['bowl',6,2,1] and r['log'][1]==['bat',8,2] and r['log'][2]==['bat',2],f'wrong order or length {r["log"]}');check('super over' in r['end'] and '14' in r['sub'] and r['ov']==2,r)
    r=g.evaluate("""()=>{$('quit').click();G.ov=2;MATCH.begin('bat',true);run(.3);G.runs=G.card.runs=9;G.balls=G.max;MATCH.done();for(let i=0;i<80&&$('sb').hidden;i++){G.t=99;run(.1)}$('sbg').click();run(.2);G.runs=G.card.runs=9;G.balls=G.max;MATCH.done();$('sbg').click();run(.2);const r=playMatch.length;$('quit').click();return[G.ov,document.body.className]}""");check(r==[2,'menu'],f'leaving in a super over {r}')
@test
def two_phones_play_a_super_over(t):two(t,0,False,tie=True)
@test
def a_fielder_placed_by_hand_stays_there(t):
    g=t.page(2);g.evaluate("()=>{CM.st.on=false;TEAM.on=false;TEAM.sync();TEAM.roster().forEach(p=>p.hand='r');MATCH.theirs().forEach(p=>p.hand='r');VN.use(0);RAIN.sky='sunny';G.ov=2;MATCH.begin('bowl',true);run(1)}")
    for nm,x,z in(('Long on',14,46),('Long off',-14,50),('Fine leg',30,-32),('Long on',20,62)):
        g.evaluate("()=>{const i=G.fp?1:0;G.fp=null;G.fk=null;G.fld='normal';localStorage.removeItem('nn_fld');localStorage.removeItem('nn_fldk');MATCH.ui()}");g.click('#bf1 [data-k=custom]');g.click('#fes [data-k=normal]');b=g.locator('#fec').bounding_box();k=b['width']/138;cz=g.evaluate('CZ');X=lambda v:b['x']+b['width']/2-v*k;Y=lambda v:b['y']+b['width']/2-(v-cz)*k
        i,a,c=g.evaluate("()=>{const i=FS.F.findIndex(p=>FS.name(...p,FS.F)=='Mid on');return[i,...FS.F[i]]}");g.mouse.move(X(a),Y(c));g.mouse.down();g.mouse.move(X((a+x)/2),Y((c+z)/2),steps=4);g.mouse.move(X(x),Y(z),steps=4);g.mouse.up()
        check(g.evaluate("i=>FS.name(...FS.F[i],FS.F)",i)==nm,f'{nm} could not be placed');g.click('#feu');told=g.text_content('#fep')
        if not g.evaluate("$('fe').hidden"):check('moved to' in told and not told.startswith(nm),f'not told who moved: {told}');g.click('#feu')
        r=g.evaluate("""i=>{const q=MEN[i+2],n=()=>FS.name(q.x*G.H,q.z,[]),o=[n()];MATCH.go();MATCH.release();let k=0;while(G.st!='field'&&G.st!='hold'&&k++<3000)step(1/60);o.push(n());while(!G.aim&&k++<20000){G.t=99;step(1/60);if(!$('sb').hidden)MATCH.shut()}o.push(n(),FS.check(FS.now(),FS.phase().lim).ok);G.balls=0;G.wk=0;return o}""",i);check(r==[nm,nm,nm,True],f'{nm}: {r} ({told})')
# ---------- the opponent plays the match
@test
def computer_batter_plays_to_the_situation(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();const out={};
      const go=(name,ov,need,balls,wk,n,lvl)=>{const c={six:0,four:0,one:0,dot:0,W:0,wd:0,block:0,loft:0,n:0};for(let i=0;i<n;i++){G.diff=lvl;G.ov=ov;MATCH.begin('bowl',true);run(.3);G.mode='chase';G.target=need+20;G.runs=20;G.balls=G.max-balls;G.wk=wk;G.card=null;MATCH.pickBall('none',1);newBall();MATCH.pickBall('none',1);MATCH.aim={x:-.05,z:3+random()*3};MATCH.go();MATCH.release();const r0=G.runs,w0=G.wk;let k=0;while(G.st=='run'&&k++<900)step(1/60);if(W){c.n++;if(W.k=='block')c.block++;if(W.loft)c.loft++}k=0;while(G.st=='field'&&k++<3000)step(1/60);const d=G.runs-r0;if(G.last=='W')c.W++;else if(d>=6)c.six++;else if(d>=4)c.four++;else if(d>0)c.one++;else c.dot++;G.st='menu'}return c};
      for(const l of[1,5,10])out['6 off 1, level '+l]=go('a',2,6,1,2,24,l);out['14 off 1']=go('b',2,14,1,1,16,5);out['1 off 6']=go('c',2,1,6,1,24,5);out['1 off 1']=go('e',2,1,1,1,20,5);
      const w=(o,m)=>{Object.assign(G,o);G.mode=m;return SM.want()};G.ov=5;G.max=30;G.wmax=5;G.bb=20;out.calm=w({runs:30,wk:1,balls:12,log:[1,0,1,1,1,0,1,1]},'set').a;out.collapse=w({runs:30,wk:3,balls:12,log:[1,'W',1,'W',1,'W',1,1]},'set').a;out.death=w({runs:30,wk:1,balls:26,log:[1,0,1]},'set').a;return out}""")
    for k,v in r.items():print('   ',k,v)
    for l in(1,5,10):q=r[f'6 off 1, level {l}'];check(q['block']==0 and q['loft']==q['n'] and q['one']==0,f'six needed off the last ball, level {l}: {q}')
    check(r['14 off 1']['loft']==r['14 off 1']['n'] and r['14 off 1']['one']==0,'a lost chase should still be swung at');check(r['6 off 1, level 10']['six']>=r['6 off 1, level 1']['six'],'a better computer should hit more sixes')
    check(r['1 off 6']['loft']==0,f"one needed off six, and it hit in the air {r['1 off 6']}");check(r['1 off 1']['block']==0 and r['1 off 1']['one']>8,f"one off the last ball {r['1 off 1']}");check(r['collapse']<r['calm']<r['death'],'it does not rebuild or finish hard')
@test
def computer_batter_has_the_special_shots(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();const c={},how={};const go=(name,kind,z,n)=>{for(let i=0;i<n;i++){G.diff=8;G.ov=2;MATCH.begin('bowl',true);run(.2);G.mode='chase';G.target=60;G.runs=30;G.balls=0;G.bb=9;MATCH.pickBall(kind,1);MATCH.aim={x:-.05,z};MATCH.go();MATCH.release();let k=0;while(G.st=='run'&&k++<900)step(1/60);const s=D.st!=null?'down the track':W?W.k:'left';c[name+': '+s]=(c[name+': '+s]||0)+1;if(D.st!=null||W&&W.sp){k=0;while(G.st=='field'&&k++<3000)step(1/60);const m=$('msg').firstChild;if(G.last=='W'&&m)how[m.textContent]=(how[m.textContent]||0)+1}G.st='menu'}};go('spin','leg',5,130);for(let x=0;x<6&&!(c['spin: rev']&&c['spin: sweep']&&c['spin: down the track']);x++)go('spin','leg',5,60);go('pace','none',5.5,50);return{c,how}}""");print('   ',r);c=r['c']
    for k in('down the track','sweep','rev'):check(c.get('spin: '+k,0)>0,f'never played: {k}')
    check(sum(v for k,v in c.items() if k.startswith('spin') and k.split(': ')[1] in('down the track','sweep','rev','scoop'))<.77*sum(v for k,v in c.items() if k.startswith('spin')),'it plays them nearly every ball');check(sum(c.get('pace: '+k,0) for k in('sweep','rev','down the track'))==0,'swept a fast bowler');check(sum(r['how'].values())>0,'there is no risk in them')
@test
def computer_bowler_and_field_follow_the_match(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();G.diff=8;const o={};const go=(name,s,n=160)=>{const L={},F=[];MATCH.begin('bat',true);run(.2);Object.assign(G,{ov:5,max:30,wmax:5,log:[1,1,0,1],bb:9,...s});if(s.target)G.mode='chase';for(let i=0;i<n;i++){newBall();L[D.lk]=(L[D.lk]||0)+1;if(!SM.trick){const f=FS.now(),k=FS.check(f,FS.phase().lim);F.push([k.ok,f.filter(p=>Math.hypot(...p)>40).length,Math.max(...f.map(p=>Math.hypot(...p)))])}}o[name]={L,ok:F.every(f=>f[0]),out:F[0][1],far:F[0][2],mood:SM.mood()}};
      go('six off the last ball',{sched:[0,1,2,0,3],balls:29,runs:40,target:46,wk:2});go('one to win',{balls:20,runs:40,target:41,wk:2});go('new batter',{balls:14,runs:20,wk:2,bb:0,log:[1,1,'W']});go('middle',{balls:14,runs:20,wk:1});
      MATCH.begin('bat',true);G.ov=5;const last=[];for(let i=0;i<40;i++)last.push(rotaFor(5,random,1).at(-1));o.last=last.filter(k=>k==3).length;
      let tr=0,lie=0,n=0;for(let i=0;i<500;i++){Object.assign(G,{ov:5,max:30,balls:14,mode:'set',bb:9,wk:1,log:[1]});newBall();if(SM.trick){tr++;FS.check(FS.now(),FS.phase().lim).ok||n++;const T=SM.TRICK[SM.trick.i];if(D.lk!=T.see)lie++}}o.tricks=[tr,lie,n];return o}""")
    for k,v in r.items():print('   ',k,v)
    s=r['six off the last ball'];check(s['mood']=='spread' and s['L'].get('york',0)>66 and s['out']>=4,f'defending six off the last ball {s}');check(r['one to win']['mood']=='save' and r['one to win']['far']<27.5,'the field is not up when one run wins it');check(r['new batter']['mood']=='attack','no attack on a new batter');check(all(r[k]['ok'] for k in r if isinstance(r[k],dict)),'a field against the rules');check(r['last']==40,'the best bowler does not bowl the last over');check(r['tricks'][0]>20 and r['tricks'][1]>r['tricks'][0]*.4 and r['tricks'][2]==0,f'mind games {r["tricks"]}')
@test
def batter_can_be_moved_in_the_crease(t):
    g=t.page(2,w=440,h=760);g.evaluate(SHOT);r=[]
    for hand in('r','l'):
        g.evaluate("h=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();TEAM.roster().forEach(p=>p.hand=h);G.diff=1;MATCH.begin('bat',true);run(1);setB(5,100);upTo(-1.2)}",hand);g.evaluate("()=>{S.cam={e:[-.3,3,-9],c:[0,1,6],f:50}}")
        x,y=g.evaluate("toScr([S.base[0]*G.H,.9,S.base[2]])");g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+30,y-6,steps=3);g.mouse.move(x+60,y-40,steps=3);a=g.evaluate("[SM.sx*G.H,SM.sz,D.t]");g.mouse.up();s=g.evaluate("()=>[!!W,S.base[0]]");print('   ',hand,a,s);check(a[0]<-.1 and a[1]>.1,f'{hand}: dragging right and up moved the batter {a}');check(not s[0],'moving played a shot')
        # the same finger goes on into the shot
        x,y=g.evaluate("()=>{setB(5,100);upTo(-.4);S.cam={e:[-.3,3,-9],c:[0,1,6],f:50};return toScr([S.base[0]*G.H,.9,S.base[2]])}");g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+20,y,steps=2);g.evaluate("()=>upTo(CC('drive',0)-.02)");g.mouse.move(x+22,y);g.mouse.move(x+22,y-30);g.mouse.move(x+22,y-70);g.mouse.up();k=g.evaluate("W&&W.k");check(k=='drive',f'the shot after a move was {k}')
        q=g.evaluate("()=>{const a=SM.shift(.1,.1);newBall();return[a,SM.sx,SM.sz]}");check(q==[False,0,0],f'moved after the ball was bowled, or not back in the middle {q}')
    q=g.evaluate("""()=>{TEAM.roster().forEach(p=>p.hand='r');const c=()=>{let hit=0,st=0;for(let i=0;i<30;i++){MATCH.begin('bat',true);run(.3);MEN[1].z=-6.6;setB(6,80,-.42);MEN[1].z=-6.6;SM.put(0,window.zz);upTo(-.05);after();if($('msg').firstChild.textContent=='STUMPED')st++}return st};window.zz=.9;const a=c();window.zz=0;return[a,c()]}""");print('    stumped out of the crease, at home',q);check(q[0]>5 and q[1]==0,f'stumpings {q}')
@test
def bowlers_answer_when_the_batter_moves(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';TEAM.on=false;TEAM.sync();const o={};for(const l of[1,10]){let n=0,late=0;G.diff=l;for(let i=0;i<60;i++){MATCH.begin('bat',true);run(.1);newBall();const p=[D.P.px,D.P.pz];while(D.t<-.9)step(1/60);SM.put(.3,.6);while(D.t<-.02)step(1/60);if(D.P.px!=p[0]||D.P.pz!=p[1])n++;const h=[D.P.px,D.P.pz];while(D.t<.05)step(1/60);if(h[0]!=D.P.px)late++;G.st='menu'}o[l]=[n,late]}
      MATCH.begin('bowl',true);run(.3);MATCH.aim={x:0,z:5};MATCH.go();MATCH.release();const a=[D.P.px,D.P.pz];const s1=SM.slide(.3,0),b=D.P.px;while(D.t<-.4)step(1/60);const s2=SM.slide(-.3,0);o.slide=[s1,b-a[0],s2,D.P.px-b,S.mark[3]];let mv=0,back=0;for(let i=0;i<80;i++){G.st='menu';MATCH.begin('bowl',true);run(.2);MATCH.aim={x:0,z:4};MATCH.pickBall('leg',1);MATCH.go();MATCH.release();while(G.st=='run'&&D.t<0)step(1/60);if(SM.sx||SM.sz)mv++}o.moves=mv;return o}""");print('   ',r)
    check(r['10'][0]>45 and r['1'][0]<r['10'][0],'the computer bowler does not follow a batter who moves');check(r['1'][1]==r['10'][1]==0,'the ball changed after it was bowled');check(r['slide'][0] and abs(r['slide'][1]-.3)<.01 and not r['slide'][2] and r['slide'][3]==0,f"sliding to change the line {r['slide']}");check(4<r['moves']<60,f"the computer batter moved {r['moves']} times in 80")
@test
def autoplay_finishes_an_over_or_an_innings(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';RAIN.pct=0;TEAM.on=true;TEAM.sync();const o={};const inn=(side,l,ov=5)=>{const T=[],W_=[];for(let i=0;i<60;i++){G.diff=l;G.ov=ov;MATCH.begin(side,true);run(.05);MATCH.simulate();const c=G.card||G.mt.c1;T.push(c.runs);W_.push(c.wk);G.st='menu';G.hold=false;$('sb').hidden=true}return[T.reduce((a,b)=>a+b)/60,W_.reduce((a,b)=>a+b)/60,Math.min(...T),Math.max(...T)].map(x=>Math.round(x*10)/10)};
      for(const s of['bat','bowl'])for(const l of[1,5,10])o[s+l]=inn(s,l);o.bat20=inn('bat',5,20);
      const ch=(n,b)=>{let w=0;for(let i=0;i<200;i++){G.diff=5;G.ov=2;MATCH.begin('bowl',true);run(.05);G.mode='chase';G.mt.inn=2;G.mt.c1=JSON.parse(JSON.stringify(G.card));G.target=30;G.runs=30-n;G.balls=12-b;MATCH.simulate();if(G.runs>=30)w++;G.st='menu';G.hold=false}return w};o.six1=ch(6,1);o.one6=ch(1,6);return o}""");print('   ',r)
    check(r['bat1'][0]>r['bat5'][0]>r['bat10'][0],'your autoplay should score less on harder levels');check(r['bowl1'][0]<r['bowl5'][0]<r['bowl10'][0],'the computer should score more on harder levels');check(25<r['bat5'][0]<65 and 100<r['bat20'][0]<220,'scores are not realistic');check(4<r['six1']<70 and r['one6']>170,f"chases: six off one {r['six1']}, one off six {r['one6']} of 200")
    g=t.page(2);r=g.evaluate("""()=>{VN.use(0);RAIN.sky='sunny';RAIN.pct=0;G.ov=5;DAILY.st.pts=0;MATCH.begin('bat',true);run(1);hold(true);return[$('pz').hidden,$('pzau').hidden]}""");check(r==[False,False],'no autoplay on the pause screen');p0=g.evaluate("DAILY.st.pts");g.click('#psa');r=g.evaluate("()=>[G.balls,G.card.balls,G.runs-G.card.runs,G.st,$('sb').hidden,DAILY.st.pts]");print('   ',r);check(r[:4]==[6,6,0,'run'] and r[5]==p0,f'one over: {r}')
    g.evaluate("()=>{MATCH.shut();run(.5);hold(true)}");g.click('#psim');r=g.evaluate("()=>[G.balls==G.max||G.wk>=G.wmax,$('sbt').textContent]");print('   ',r);check(r==[True,'Innings break'],f'whole innings: {r}');g.click('#sbg');r=g.evaluate("()=>{run(1);hold(true);return $('pzau').hidden}");check(r==False,'no autoplay while bowling');g.click('#psim');r=g.evaluate("()=>[G.st,$('ttl').textContent,DAILY.st.pts]");print('   ',r)
    if r[0]=='hold':check(g.evaluate("()=>$('sbt').textContent=='Super over'&&!$('sb').hidden&&G.runs==G.target-1&&G.balls==G.max") and r[2]==p0,f'neither won, lost nor level {r}') # level scores: a super over is right
    else:check(r[0]=='end' and r[2]==p0,f'the match did not end, or gave points {r}')
def pair_bowling(t,ov=2,ven=0,tier='2'):
    # two phones on the same team that bowl first
    c=t.b.new_context(viewport={'width':390,'height':700});t.open.append(c);c.add_init_script("window.NN_TABS=1;try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_gfx','1');localStorage.setItem('nn_tier','2')}catch{}");P=[t.page(ctx=c),t.page(ctx=c)]
    for g in P:g.evaluate(READ('drive_team.js'))
    a,h=P;a.bring_to_front();a.click('#mpo');a.evaluate("$('mpn').value='Ankur'");a.evaluate(f'VN.use({ven});G.ov={ov};RAIN.pct=0;RAIN.sky="sunny"');a.click('#mpv');a.wait_for_function("$('mpc').textContent.length==5");code=a.text_content('#mpc')
    h.bring_to_front();h.click('#mpo');h.evaluate("$('mpn').value='Rohan'");h.click('#mpt1');h.fill('#mpi',code);h.wait_for_function('MP.on',timeout=20000);a.bring_to_front();a.wait_for_function('MP.on');h.wait_for_function(f'S.v=={ven}',timeout=20000)
    a.click('#mpv2');a.wait_for_timeout(2600);both=lambda js:[g.evaluate(js) for g in P]
    for g in P:g.evaluate("()=>{if(document.body.className!='play'&&$('tsc').children.length)$('tsc').firstChild.click()}")
    a.wait_for_timeout(500)
    if both('document.body.className')!=['play','play']:
        for g in P:g.evaluate("()=>{if(document.body.className!='play'&&$('tsc').children.length)$('tsc').firstChild.click()}")
        a.wait_for_timeout(500)
    check(both('document.body.className')==['play','play'],'the match did not start');return P,both
def spin_on(P,until,sec=150,js='drive(14)'):
    t0=time.time()
    while time.time()-t0<sec:
        for g in P:g.evaluate(js)
        P[0].wait_for_timeout(8)
        if until():return True
    return False
# nobody bowls and nobody taps: only the clock runs, as on two phones that lie on the table. Batting is still played by the test
IDLE="G.side=='bowl'?(()=>{for(let i=0;i<14&&document.body.className=='play';i++){if(!$('sb').hidden)return;MP.steps(1/60)}})():drive(14)"
@test
def friends_autoplay_the_other_innings(t): # 0.45.6, asked for by the owner: same team, and the computer bowls for both. One asks, the other agrees, all by real taps
    P,both=pair_bowling(t);a,h=P
    if a.evaluate("G.side")=='bat':check(spin_on(P,lambda:both("G.side=='bowl'&&G.aim")==[True,True]),'the innings did not change')
    else:check(spin_on(P,lambda:both('G.aim')==[True,True],20,IDLE),'no ball')
    check(both("$('aub').hidden")==[False,False] and a.text_content('#au1')=='Autoplay their innings','no button');a.bring_to_front();a.click('#au1');h.wait_for_function("AU.st=='asked'");check('Waiting for Rohan'==a.text_content('#au1') and 'Ankur wants to autoplay' in h.text_content('#aut'),'the friend is not asked')
    if os.environ.get('SHOT'):a.screenshot(path='/tmp/s1.png');h.bring_to_front();h.wait_for_timeout(300);h.screenshot(path='/tmp/s2.png')
    h.bring_to_front();h.click('#au2');a.wait_for_function("AU.st==''");check(both('AU.on')==[False,False],'it started without a yes')
    for g in P:g.evaluate('()=>{if(G.target)G.target+=90;G.wmax=10}') # nobody may win after four balls
    h.click('#au1');a.wait_for_function("AU.st=='asked'");a.bring_to_front();a.click('#au1');h.wait_for_function('AU.on');n0=both('G.balls');check(both('MATCH.phase')==['auto','auto'] and both("$('bwl').hidden")==[True,True],both('MATCH.phase'))
    check(spin_on(P,lambda:min(both('G.balls'))>=n0[0]+7,90,IDLE),f"nobody bowls {both('[G.st,G.balls,MATCH.phase,MP.L.on]')}");print('    balls without a tap',both('G.balls'));os.environ.get('SHOT') and (h.bring_to_front(),h.wait_for_timeout(200),h.screenshot(path='/tmp/s3.png'),h.set_viewport_size({'width':844,'height':390}),h.wait_for_timeout(300),h.screenshot(path='/tmp/s4.png'),h.set_viewport_size({'width':390,'height':700}))
    # one of them takes the ball back, and the other sees it
    h.bring_to_front();h.click('#au2');a.wait_for_function('!AU.on');check(both('AU.on')==[False,False],'it goes on');check(spin_on(P,lambda:sorted(both("G.aim?MATCH.phase:''"))==['aim','watch'],30,IDLE),both('[G.st,MATCH.phase]'));b1=both('G.balls');spin_on(P,lambda:False,2,IDLE);check(both('G.balls')==b1,'it still bowls')
    # and the rest of the match is played by hand
    check(spin_on(P,lambda:both('document.body.className')==['menu end','menu end'],200),'the match did not finish');k=both(CARD);check(k[0]==k[1],f'scorecards differ {k}');d=[x for x in sum(both('LOG'),[]) if x.startswith('DIFF')];check(len(d)<=1,d[:3])
@test
def friends_skip_to_the_end_and_see_the_same_score(t): # 0.45.6: worked out on each phone, so it has to be the same to the last run. In the stadium and in the gully, from either phone, from the start or in the middle
    for ven,mid,who in((0,0,0),(5,3,1),(3,8,0)):
        P,both=pair_bowling(t,ov=5,ven=ven)
        if both("G.side")[0]=='bat':
            for g in P:g.evaluate("()=>{G.max=6;G.wmax=2}")
            check(spin_on(P,lambda:both("G.side=='bowl'&&G.aim")==[True,True]),'the innings did not change')
        else:spin_on(P,lambda:both('G.aim')==[True,True],20,IDLE)
        P[0].evaluate('AU.ask()');P[1].wait_for_function("AU.st=='asked'");P[1].evaluate('AU.yes()');P[0].wait_for_function('AU.on')
        done=lambda:both("!$('sb').hidden||document.body.className=='menu end'")==[True,True];check(spin_on(P,lambda:min(both('G.balls'))>=mid or done(),90,IDLE),f"it does not get to the middle {both('[G.st,G.balls,MATCH.phase]')}");inn=both('G.mt.inn');P[who].evaluate('AU.skip()')
        check(spin_on(P,lambda:both("!$('sb').hidden||document.body.className=='menu end'")==[True,True],60,IDLE),f"no end {both('[G.st,G.balls,MATCH.phase]')}");c=both("JSON.stringify([G.card.bat,G.card.bowl,G.card.runs,G.card.wk,G.card.balls])");print('    ground',ven,'innings',inn,both('[G.card.runs,G.card.wk,G.card.balls]'));check(c[0]==c[1],f'different scorecards {c}');check(both('AU.on')==[False,False],'autoplay is still on')
        for g in P:g.context.close()
@test
def default_player_is_riya_mehta(t):
    g=t.page(2);r=g.evaluate("()=>[TEAM.list[0].name,TEAM.list[0].num,TEAM.solo?TEAM.solo.name:null,TEAM.list.filter(p=>/^RIYA/.test(p.name)).length,(document.body.innerText+[...document.querySelectorAll('input')].map(i=>i.value+i.placeholder).join()).match(/nainy|नैनी/i)]");print('   ',r);check(r[0]=='RIYA MEHTA' and str(r[1])=='26' and r[3]==1 and r[4] is None,f'default player {r}')
    old=[{'name':'NAINY GILL','num':'26','sex':'she','hand':'r','rb':4,'rw':1,'bt':'medium','bh':'r'}]+[{'name':f'MATE {i}','num':str(i+1),'sex':'he','hand':'r','rb':2,'rw':2,'bt':'fast','bh':'r'} for i in range(10)];key='nn_team2' if g.evaluate("!!localStorage.getItem('nn_team2')||/nn_team2/.test(document.documentElement.innerHTML)||typeof TEAM.club!='undefined'") else 'nn_team'
    for first,want in(('NAINY GILL','RIYA MEHTA'),('MY SISTER','MY SISTER')):
        old[0]['name']=first;g=t.page(2,store={key:old});r=g.evaluate("TEAM.list[0].name");check(r==want,f'a saved {first} became {r}')
    for l in('en','hi'):
        g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async l=>{const J=new Set(takeJobs(['Riya']).map(j=>j.p+j.k));const o={};await box('funny',l);for(const[n,k]of[['RIYA MEHTA','fifty'],['RIYA MEHTA','ton'],['RIYA MEHTA','out'],['RIYA MEHTA','newbat'],['RIYA MEHTA','start'],['AARAV MEHTA','fifty'],['AARAV MEHTA','out']]){if(n[0]=='A'&&!o['A fifty'])await zz(1500);G.name=n;G.nb={name:n};G.pout=0;if(k=='start'){G.ro=G.ro.slice();G.ro[0]={...G.ro[0],name:n}}let c=0;for(let i=0;i<6;i++){const a=SAID.length;ends(k);await zz(420);if(SAID.slice(a).some(x=>/Riya Mehta|रिया मेहता/.test(x.raw)))c++}o[n[0]+' '+k]=c}return o}""",l);print('   ',l,r)
        check(all(r['R '+k]>0 for k in('fifty','ton','out','newbat','start')),f'{l}: her full name is missing {r}');check(r['A fifty']==r['A out']==0,'somebody else was called Riya Mehta')
@test
def hindi_cussing_has_its_word(t):
    for l in('hi','en'):
        g=t.page(2);g.evaluate(NAT);r=g.evaluate("""async l=>{const o={},w={0:0,1:0};await box('cuss',l);for(const k of['six','four','out','drop','dot','over']){let c=0;for(let i=0;i<10;i++){const a=SAID.length;ends(k);await zz(380);const x=SAID.slice(a).find(x=>/बहनचोद/.test(x.raw)&&!x.chat);if(x){c++;w[x.who]++}}o[k]=c}return[o,w]}""",l);print('   ',l,r)
        if l=='hi':check(all(r[0][k]>=3 for k in('six','four','out','drop')),f'the word is missing {r}');check(r[1]['0']>2 and r[1]['1']>2,f'only one of them says it {r}');check(r[0]['dot']==r[0]['over']==0,'said at an ordinary moment')
        else:check(sum(r[0].values())==0,'Hindi in the English commentary')
    g=t.page(2);g.evaluate(NAT);n=g.evaluate("async()=>{await box('funny','hi');for(let i=0;i<8;i++){ends(['six','out'][i%2]);await zz(300)}return SAID.filter(x=>/चोद/.test(x.raw)).length}");check(n==0,'swearing outside the cuss style')
# while a release is checked, every part says which test it is on, so that the progress page can show it
def tell(i,n,bad,end=False):
    sha,tok=os.environ.get('GITHUB_SHA'),os.environ.get('GH_TOKEN')
    if not sha or not tok or ONLY:return
    import urllib.request
    d={'context':'tests/'+os.environ.get('NN_PART','0/1').split('/')[0],'state':('failure' if bad else 'success') if end else 'pending','description':f"{i} of {n};"+','.join(map(str,bad))[:90]}
    try:urllib.request.urlopen(urllib.request.Request(f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/statuses/{sha}",json.dumps(d).encode(),{'Authorization':'Bearer '+tok,'Accept':'application/vnd.github+json'}),timeout=8).read()
    except Exception as e:print('   (progress not sent:',str(e)[:80]+')')
def main():
    if os.environ.get('LIST'):print(json.dumps([f.__name__ for f in TESTS]));return
    bad=[];n=0
    global PW
    with sync_playwright() as p:
        PW=p;part=[int(x) for x in os.environ.get('NN_PART','0/1').split('/')]
        mine=TESTS[part[0]::part[1]];badi=[]
        for ix,f in enumerate(mine):
            if ONLY and ONLY not in f.__name__:continue
            tell(ix,len(mine),badi)
            for go in(1,2):
                b=p.chromium.launch(args=ARGS);t=Game(b);t0=time.time();err=None
                try:f(t);check(not t.errors,'errors on the page: '+' | '.join(t.errors[:3]))
                except Exception as e:err=str(e) if isinstance(e,AssertionError) else traceback.format_exc()[-700:]
                if COVER:collect(t)
                b.close()
                for q in t.more:q.close()
                if not err or isinstance(err,str) and go==2:break
                print(f'  retry {f.__name__}: {err[:300]}',flush=True)
            n+=1;print(('PASS' if not err else 'FAIL'),f'{time.time()-t0:5.0f}s',f.__name__.replace('_',' '),'' if not err else '\n     '+err,flush=True)
            if err:bad.append(f.__name__);badi.append(ix)
        tell(len(mine),len(mine),badi,True)
    if COVER:cover_report()
    print(f'\n{n-len(bad)} of {n} passed'+(', failed: '+', '.join(bad) if bad else ''));sys.exit(1 if bad else 0)
main()
