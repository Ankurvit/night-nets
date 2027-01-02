# film.py <build> <out.png> <league prefix> [film film ...]: one small picture from the middle of every line of every film
import sys,http.server,threading,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def __init__(s,*a,**k):super().__init__(*a,directory=sys.argv[1],**k)
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':260,'height':480},has_touch=True);g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.goto(f'http://127.0.0.1:{sv.server_port}/index.html');g.wait_for_timeout(7000);g.evaluate("CM.st.lang='en'")
    for k in sys.argv[3:]:
        g.evaluate("k=>{TALE.play(k,()=>{window.OVER=1})}",k);g.wait_for_function("k=>TALE.cur==k&&G.q[0]",arg=k,timeout=60000);P=[]
        for n,a,z in g.evaluate("k=>TALE.cues(k)",k):
            g.evaluate("t=>{let c=0;while(G.t<t&&c++<5000)step(1/30)}",a+(z-a)*.6);g.wait_for_timeout(350);im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');ImageDraw.Draw(im).text((6,4),n,fill='#ff0');P.append(im)
        g.evaluate("()=>{TALE.skip();for(let i=0;i<20;i++)step(1/60)}");W=8;R=-(-len(P)//W);s=Image.new('RGB',(W*262,R*482));[s.paste(im,(i%W*262,i//W*482)) for i,im in enumerate(P)];s.save(sys.argv[2]+k+'.png')
