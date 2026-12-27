import sys;V='27';sys.argv=['x','.','zzzz']
F=__import__('os').path.abspath('tests/integration.py')
src=open(F).read().replace('\nmain()\n','\n');exec(compile(src.replace("__file__",repr(F)),'i','exec'))
HK="""window.TR=[];{const n=next;next=function(){const a=[G.mt&&G.mt.inn,G.balls,G.last,G.on.join('-'),+G.odd,+!!G.pout,CO.got?CO.got.i:'',MP.L.over?+!!MP.L.over.odd:'n'].join(',');n();TR.push(a+' > '+G.on.join('-'))}}0"""
import re
s=src[src.index('def two('):];s=s[:s.index('\n@test')]
s=s.replace("def two(","def two9(").replace("G.ov=2","G.ov=5").replace("time.time()-t0<240","time.time()-t0<500").replace("    t0=time.time()\n","    for g in P:g.evaluate(HK)\n    t0=time.time()\n",1).replace("READ('drive_team.js' if team else 'drive_against.js')","open('tests/drive_hunt.js').read()+';0'")
s=s[:s.index("    check(s==['menu end'")]+"    T=[g.evaluate('TR') for g in P];C=[g.evaluate(CARD) for g in P];print('SAME' if C[0]==C[1] else 'DIFF',len(T[0]),len(T[1]),s,round(time.time()-t0),flush=True)\n    if C[0]!=C[1]:print(C);print('\\n'.join(f'{a:60}|{b}' for a,b in __import__('itertools').zip_longest(*T,fillvalue='')),flush=True)\n"
exec(s)
with sync_playwright() as p:
    t0=time.time()
    for k in range(60):
        if time.time()-t0>1700:break
        b=p.chromium.launch(args=ARGS);t=Game(b)
        try:two9(t,[5,5,1][k%3],False,sky=['snow','sunny'][k%2],eleven=True)
        except Exception as e:print('ERR',str(e)[:300],flush=True)
        b.close()
