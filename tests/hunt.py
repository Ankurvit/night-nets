import sys;V='27';sys.argv=['x','.','zzzz']
F=__import__('os').path.abspath('tests/integration.py')
src=open(F).read().replace('\nmain()\n','\n');exec(compile(src.replace("__file__",repr(F)),'i','exec'))
GO="()=>{let l=performance.now(),c=0;window.STALL={ms:0,max:0,run:0,balls:0};setInterval(()=>{const t=performance.now(),d=t-l;l=t;if(document.body.className!='play')return;const L=MP.L,st=L.on&&!L.lead&&L.n>=L.last&&L.last<1e8;if(st){STALL.ms+=d;STALL.run+=d;STALL.max=Math.max(STALL.max,STALL.run)}else STALL.run=0;drive(Math.max(1,Math.min(7,Math.round(d*.06))))},16)}"
HK="window.TR=[];{const n=next,R=result,W=MATCH.wide;next=function(){const a='N '+[G.balls,G.last,G.on.join('-'),+G.odd,+!!G.pout,CO.got?CO.got.i:'',MP.L.over?+!!MP.L.over.odd:'n'].join(',');n();TR.push(a+' > '+G.on.join('-'))};result=function(...a){const x='R '+[G.mt&&G.mt.inn,G.balls,a[0],a[1],RN.done,G.on.join('-'),MP.L.on?1:0,MP.L.lead?1:0,MP.L.i,MP.L.res?MP.L.res.a[0]+'/'+MP.L.res.odd:'-',G.st].join(',');R(...a);TR.push(x+' > '+G.balls+' '+G.on.join('-')+' odd '+G.odd+' '+(MP.L.over?MP.L.over.odd:'n'))}}0"
import re
s=src[src.index('def two('):];s=s[:s.index('\n@test')]
s=s.replace("def two(","def two9(").replace("G.ov=2","G.ov=5").replace("time.time()-t0<240","time.time()-t0<900").replace("    t0=time.time()\n","    for g in P:g.evaluate(HK)\n    t0=time.time()\n",1).replace("READ('drive_team.js' if team else 'drive_against.js')","open('tests/drive_hunt.js').read()+';0'")
s=s.replace("s=[g.evaluate('drive(%d)'%(14 if relays is None else 4)) for g in P];a.wait_for_timeout(8 if relays is None else 60)","s=[g.evaluate('document.body.className') for g in P];a.wait_for_timeout(400)").replace('for g in P:g.evaluate(HK)','for g in P:g.evaluate(HK);g.evaluate(GO)')
s=s[:s.index("    check(s==['menu end'")]+"    T=[g.evaluate('TR') for g in P];C=[g.evaluate(CARD) for g in P];print('SAME' if C[0]==C[1] else 'DIFF',len(T[0]),len(T[1]),s,round(time.time()-t0),flush=True)\n    if C[0]!=C[1]:print(C);print('\\n'.join(f'{a:60}|{b}' for a,b in __import__('itertools').zip_longest(*T,fillvalue='')),flush=True)\n"
exec(s)
with sync_playwright() as p:
    t0=time.time()
    for k in range(60):
        if time.time()-t0>1700:break
        b=p.chromium.launch(args=ARGS);t=Game(b)
        try:two9(t,5,False,{'rate':[4,8,20][k%3],'delay':[150,500,1100][k%3]},sky='snow',eleven=True)
        except Exception as e:print('ERR',str(e)[:300],flush=True)
        b.close()
