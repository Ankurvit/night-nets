# Night Nets integration tests. They open the real game in a real browser and play it.
#   python tests/integration.py [folder with index.html] [only tests whose name contains this]
# A new feature gets a new @test here. A release needs every one of them to pass.
import sys,os,re,time,json,threading,functools,http.server,traceback
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..'));ONLY=sys.argv[2] if len(sys.argv)>2 else ''
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def __init__(s,*a,**k):super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a):pass
SRV=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=SRV.serve_forever,daemon=True).start();URL=f'http://127.0.0.1:{SRV.server_port}/index.html'
READ=lambda f:open(os.path.join(HERE,f)).read()+'\n;0'
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
WAIT="()=>typeof G!='undefined'&&!document.getElementById('load')"
TESTS=[]
def test(f):TESTS.append(f);return f
def check(ok,why):
    if not ok:raise AssertionError(why)
class Game:
    def __init__(s,b):s.b=b;s.open=[];s.errors=[]
    def page(s,tier=None,w=390,h=740,ctx=None,store=None,hash=''):
        c=ctx or s.b.new_context(viewport={'width':w,'height':h});
        if not ctx:s.open.append(c)
        if tier is not None or store:c.add_init_script('try{if(!sessionStorage.t0){sessionStorage.t0=1;localStorage.setItem("nn_dl","1");'+(f'localStorage.setItem("nn_tier","{tier}");' if tier is not None else '')+''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(json.dumps(v))});' for k,v in(store or{}).items())+'}}catch{}')
        g=c.new_page();g.on('pageerror',lambda e:s.errors.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and not re.search('net::|Failed to load',m.text) and s.errors.append(m.text[:300]))
        g.goto(URL+hash,wait_until='domcontentloaded');g.wait_for_function(WAIT,timeout=120000);g.evaluate("()=>{frozen=1;CM.st.on=false;window.$=i=>document.getElementById(i);window.run=s=>{for(let i=0;i<s*60;i++)step(1/60)}}");g.evaluate(READ('solo.js'));return g
    def close(s):
        for c in s.open:c.close()
        s.open=[]
# ---------- the game opens
@test
def opens_with_full_phone_and_light_graphics(t):
    for tier in(0,1,2):
        g=t.page(tier);check(g.evaluate('TIER')==tier,f'graphics level {tier} was not used');g.evaluate("()=>{fr=0;render()}");check(g.evaluate('gl.getError()')==0,'WebGL error on level '+str(tier));t.close()
@test
def home_screen_has_the_right_buttons(t):
    g=t.page();txt=g.evaluate("[...document.querySelectorAll('#ic4 button')].map(b=>b.textContent.trim())");check(txt==['Multiplayer','My team','Nets','Commentary'],txt)
    check(g.evaluate("[...document.querySelectorAll('#ic4 button')].every(b=>{const r=document.createRange();r.selectNodeContents(b);return r.getBoundingClientRect().width<=b.clientWidth+1})"),'a label does not fit its button');check(g.is_visible('#go'),'no Play button');check(g.evaluate("document.body.innerText.includes(VER)"),'version is not on the home screen')
    g.evaluate("MATCH.begin('bat',true);run(1)");check(not g.evaluate("document.body.innerText.includes('v'+VER)"),'version shows during a match')
@test
def panels_open_and_close(t):
    g=t.page()
    for b,p,x in(('#vnb','#vn','#vnx'),('#tmo','#tm1','#tmx'),('#mpo','#mp','#mpx')):
        g.click(b);check(g.is_visible(p),p+' did not open');g.click(x);check(not g.is_visible(p),p+' did not close')
    g.click('#cmi');check(g.is_visible('#com'),'commentary did not open')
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
        r=g.evaluate('o=>playMatch(o)',{'ven':ven,'ov':2,'first':first,'rain':rain});check(r['ended'],f'match did not finish {r}');check(not r['bad'],r['bad']);check(r['title'] in('You won','You lost','It is a tie','No result'),r['title'])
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
    g=t.page();g.evaluate("G.ov=5;MATCH.begin('bat',true);run(2);G.runs=7;G.balls=3;save();$('quit').click()");check(g.evaluate("document.body.className=='menu'"),'did not reach the menu');check(g.is_visible('#rs') and '7/0' in g.text_content('#rs'),g.text_content('#rs'));g.click('#rs');check(g.evaluate("[G.runs,G.balls,G.ov]")==[7,3,5],'score was lost')
@test
def every_ground_can_be_picked_and_is_remembered(t):
    g=t.page(2);n=g.evaluate('VN.LIST.length');check(n==6,n);g.click('#vnb')
    for i in range(n):g.click(f'#vnl button:nth-child({i+1})');g.wait_for_function(f'S.v=={i}',timeout=30000)
    g.reload(wait_until='domcontentloaded');g.wait_for_function(WAIT,timeout=120000);check(g.evaluate('S.v')==n-1,'the ground was forgotten')
@test
def nets_have_no_end(t):
    g=t.page();g.click('#nets');g.evaluate('run(20)');check(g.evaluate("G.mode=='nets'&&G.st!='end'"),'nets ended')
# ---------- gully cricket
GUL="VN.use(5);G.ov=2;MATCH.begin('bat',true);run(1);"
@test
def gully_house_rules(t):
    g=t.page(2);g.evaluate(GUL);r=g.evaluate("""()=>{const o={};o.wk=G.wmax;o.ro=G.ro.length;o.men=MEN.filter(q=>FI(q.i)).length;o.rain=G.mt.rn.p+'/'+G.mt.rn.plan.length;o.ring=FS.phase().lim;o.stones=S.stumps.length;
      const shot=(p,v,x={})=>{newBall();W={k:'drive',hit:3,th:0,tc:0,t0:0,e:0,from:PS.stance,D:PS.stance,C:PS.stance,Fp:PS.stance};B={p,v,t:.5,air:true,th:0,first:0,tip:0,who:1,live:false,tc:9,o:p.slice(),max:0,...x};G.st='field';RN={on:false,s:0,dir:1,done:0,more:0,used:false,sp:0};const n0=G.balls,r0=G.runs,w0=G.wk;let i=0;while(G.st=='field'&&i++<900){B.live=false;B.t=.5;step(1/60)}const m=$('msg').firstChild.textContent,a=[m,G.runs-r0,G.wk-w0];GLY.fresh();G.q=[];G.fin=null;return a};
      o.trial=shot([4.0,6.0,20],[9,6,0]);G.balls=1;o.house=shot([4.0,6.0,20],[9,6,0]);const w=GLY.WIN.find(w=>w.s==1&&w.y<2&&w.z>8);G.balls=1;o.glass=shot([3.5,w.y,w.z],[16,1,0]);G.balls=1;o.naali=shot([-4,.036,20],[-2.2,0,0],{air:false,first:1});G.balls=1;o.six=shot([0,4,42],[0,4,16]);G.balls=1;o.four=shot([0,.036,40],[0,0,14],{air:false,first:1,tip:1});G.balls=1;o.behind=shot([0,.036,40],[0,0,14],{air:false,first:1,tip:1,back:true});return o}""")
    check(r['wk']==6 and r['ro']==6 and r['men']==6,f'not six a side {r}');check(r['rain']=='0/0','Duckworth-Lewis is on in the gully');check(r['ring']==9,'there is a circle');check(r['stones']==14,'the wicket is not two stacks of seven')
    check(r['trial']==['TRIAL BALL',0,0],r['trial']);check(r['house']==['IN THE HOUSE',0,1],r['house']);check(r['glass']==['BROKEN GLASS',0,1],r['glass']);check(r['naali'][0]=='IN THE NAALI' and r['naali'][2]==0,r['naali']);check(r['six']==['SIX',6,0],r['six']);check(r['four']==['FOUR',4,0],r['four']);check(r['behind']==['NO RUN',0,0],r['behind'])
@test
def gully_one_tip_one_hand_is_a_setting(t):
    g=t.page(2);g.evaluate(GUL);r=g.evaluate("""()=>[true,false].map(on=>{GLY.tip=on;let n=0;for(let i=0;i<300;i++){home();const q=MEN[3];q.x=0;q.z=20;B={p:[0,.8,20],v:[2,1,0],t:1,first:9,air:true,th:0,tip:1};G.st='field';W={k:'drive',hit:2,th:0};RND=random;G.wk=0;G.balls=3;take(q,.3);if(B.catch)n++;G.q=[]}return n/300})""");check(.25<r[0]<.75 and r[1]==0,r)
    g.evaluate("$('quit').click()");g.click('#vnb');check(g.is_visible('#gyt'),'no switch for one tip one hand');check(not g.is_visible('#rnr'),'the rain can be chosen in the gully');a=g.text_content('#gyt');g.click('#gyt');check(a!=g.text_content('#gyt'),'the switch does nothing')
@test
def gully_mini_games_can_be_won(t):
    g=t.page(2);g.evaluate(GUL)
    for k in('dry','climb'):
        r=g.evaluate("""k=>{B={p:[k=='dry'?-4.8:4.8,.03,12],v:[0,0,0],t:0};G.st='hold';G.t=0;let fin=0;G.q=[GLY[k](1)];G.fin=()=>{fin=1};let n=0,py=0;while(!fin&&n++<2400){step(1/60);const b=document.querySelector('#gmg button'),t=document.querySelector('#gmg b')?.textContent||'';if(!b||n<30)continue;if(k=='dry'){const y=S.ball.p[1];if(n==31||y>.7&&py>y)b.onpointerdown(new PointerEvent('pointerdown'));py=y}else if(!/Freeze/.test(t)&&n%14==0)b.onpointerdown(new PointerEvent('pointerdown'))}return[fin,n,$('gmg').hidden,document.body.className]}""",k);check(r[0]==1 and r[1]<1150 and r[2] and r[3]=='play',f'{k} {r}')
@test
def gully_visitors_come_and_go(t):
    g=t.page(2);g.evaluate(GUL)
    for e in('scooter','dog','aunty','mum'):check(g.evaluate("e=>{let f=0;home();G.st='hold';G.t=0;G.q=[GLY.EV[e](3)];G.fin=()=>{f=1};let n=0;while(!f&&n++<600){step(1/60);if(n%60==0){fr=0;render()}}return f&&gl.getError()==0}",e),e+' did not finish')
@test
def gully_weather_is_random_and_never_stops_play(t):
    g=t.page(2);r=g.evaluate("""()=>{VN.use(5);const k=new Set();for(let i=0;i<14;i++){G.ov=5;MATCH.begin('bat',true);run(4);k.add(S.pour>.6?'downpour':S.pour>.1?'drizzle':S.wet>.15?'clouds':'sun');G.balls=10;if(RAIN.hit(()=>{}))k.add('stopped');$('quit').click()}return[...k]}""");check('stopped' not in r and len(r)>=2,r)
# ---------- the funny moments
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
    g=t.page(2);r=g.evaluate("()=>[0,1,2,5].map(v=>{VN.use(v);MATCH.begin('bat',true);run(1);fr=0;render();const o=twins().filter(x=>x.pl&&x.pl.ump).map(x=>x.pl.ump);$('quit').click();return o.join()})");check(r==['','2','','1'],r)
# ---------- two phones
CARD="JSON.stringify([G.mt.c1,G.card].filter(Boolean).map(c=>[c.runs,c.wk,c.balls,c.ex,Object.values(c.bat).map(b=>b.r+'/'+b.b+b.how).join(';')]))"
def two(t,ven,team,relays=None,mute=None):
    c=t.b.new_context(viewport={'width':390,'height':700});t.open.append(c)
    if relays is not None:c.add_init_script('window.RELAYS='+json.dumps(relays)+';'+READ('fake_relays.js'));c.route('**/unpkg.com/**',lambda r:r.abort())
    c.add_init_script(("" if relays is not None else "window.NN_TABS=1;")+"try{localStorage.setItem('nn_dl','1');localStorage.setItem('nn_tier','2')}catch{}");P=[t.page(ctx=c),t.page(ctx=c)]
    if mute:P[1].evaluate('m=>{window.RMUTE=m}',mute)
    for g in P:g.evaluate(READ('drive_team.js' if team else 'drive_against.js'))
    a,h=P;a.bring_to_front();a.click('#mpo');a.fill('#mpn','Ankur');a.evaluate(f'VN.use({ven});G.ov=2;RAIN.pct=0');a.click('#mpv');a.wait_for_function("$('mpc').textContent.length==6");code=a.text_content('#mpc')
    h.bring_to_front();h.evaluate("$('fn').value='Rohan Test';TEAM.sync()");h.click('#mpo');h.fill('#mpn','Rohan');h.fill('#mpi',code);h.click('#mpj');h.wait_for_function('MP.on',timeout=20000);a.bring_to_front();a.wait_for_function('MP.on')
    h.wait_for_function(f'S.v=={ven}',timeout=20000) # the friend's phone follows the settings
    if team:a.click('#mpv2')
    a.click('#mpg');a.wait_for_timeout(2600)
    for _ in range(3):
        for g in P:
            if g.evaluate("document.body.className!='play'&&$('tsc').children.length>0"):g.evaluate("$('tsc').firstChild.click()")
        a.wait_for_timeout(500)
    t0=time.time()
    while time.time()-t0<240:
        s=[g.evaluate('drive(%d)'%(14 if relays is None else 4)) for g in P];a.wait_for_timeout(8 if relays is None else 60)
        if relays is not None and any(g.evaluate("!$('lost').hidden") for g in P):check(False,'the connection was lost '+str([g.evaluate('JSON.stringify(RSTAT)') for g in P]))
        if s==['menu end','menu end']:break
    check(s==['menu end','menu end'],f'the match did not finish {s} '+str([g.evaluate("[G.st,G.balls,G.wk,G.aim,MATCH.phase].join()") for g in P]))
    if mute:
        r=P[1].evaluate('RSTAT');print('   ',r,round(time.time()-t0),'s');check(r['muted']<r['sent']*.25,f'still talking to relays that ignore it: {r}')
    k=[g.evaluate(CARD) for g in P];check(k[0]==k[1],f'scorecards differ {k}');L=sum([g.evaluate('LOG') for g in P],[]);d=[x for x in L if x.startswith('DIFF')];check(len(L)>3 and len(d)<=1,f'{len(d)} of {len(L)} balls differed: {d[:3]}')
@test
def two_phones_against_each_other(t):two(t,0,False)
@test
def two_phones_on_the_same_team(t):two(t,1,True)
@test
def two_phones_gully_against_each_other(t):two(t,5,False)
@test
def two_phones_gully_on_the_same_team(t):two(t,5,True)
@test
def hotel_wifi_match_with_strict_relays(t):two(t,5,False,{'rate':2.5})
@test
def hotel_wifi_match_when_two_relays_are_down(t):two(t,0,True,{'rate':3,'dead':['relay.primal.net','offchain.pub']})
@test
def match_survives_relays_that_drop_one_side_in_silence(t):two(t,5,False,{'rate':6,'dead':['offchain.pub']},['relay.primal.net','bitcoiner.social'])
@test
def blocked_wifi_is_explained(t):
    c=t.b.new_context();t.open.append(c);c.add_init_script("window.WebSocket=class{constructor(){setTimeout(()=>this.onerror&&this.onerror({}),50)}send(){}close(){}}");c.route('**/unpkg.com/**',lambda r:r.abort());g=t.page(ctx=c);g.click('#mpo');g.click('#mpv');g.wait_for_function("/mobile data/.test($('mpm').textContent)",timeout=40000)
# ----------
def main():
    bad=[];n=0
    with sync_playwright() as p:
        for f in TESTS:
            if ONLY and ONLY not in f.__name__:continue
            for go in(1,2):
                b=p.chromium.launch(args=ARGS);t=Game(b);t0=time.time();err=None
                try:f(t);check(not t.errors,'errors on the page: '+' | '.join(t.errors[:3]))
                except Exception as e:err=str(e) if isinstance(e,AssertionError) else traceback.format_exc()[-700:]
                b.close()
                if not err or isinstance(err,str) and go==2:break
                print(f'  retry {f.__name__}: {err[:300]}',flush=True)
            n+=1;print(('PASS' if not err else 'FAIL'),f'{time.time()-t0:5.0f}s',f.__name__.replace('_',' '),'' if not err else '\n     '+err,flush=True)
            if err:bad.append(f.__name__)
    print(f'\n{n-len(bad)} of {n} passed'+(', failed: '+', '.join(bad) if bad else ''));sys.exit(1 if bad else 0)
main()
