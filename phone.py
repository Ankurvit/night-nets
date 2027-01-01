# a real Android phone (emulated) with its own Chrome: what does the system do with pinch, swipes and back during a match?
import subprocess,time,json,sys,re,os
from playwright.sync_api import sync_playwright
ad=lambda *a:subprocess.run(['adb',*map(str,a)],capture_output=True,text=True).stdout
sh=lambda c:ad('shell',c)
URL=sys.argv[1];NAME=sys.argv[2];os.makedirs('shots',exist_ok=True);out=[]
def shot(n):open(f'shots/{NAME}-{n}.png','wb').write(subprocess.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def top():return (re.findall(r'(?:mResumedActivity|topResumedActivity)[^\n]*? ([\w.]+)/',sh('dumpsys activity activities'))or['?'])[0]
def note(k,v):out.append((k,v));print(NAME,k,v,flush=True)
ad('reverse','tcp:8123','tcp:8123')
sh("echo 'chrome --disable-fre --no-default-browser-check --no-first-run --ignore-gpu-blocklist --enable-unsafe-swiftshader' > /data/local/tmp/chrome-command-line");sh('am set-debug-app --persistent com.android.chrome')
sh('am force-stop com.android.chrome');sh(f'am start -a android.intent.action.VIEW -d "{URL}" com.android.chrome');time.sleep(25);shot('0-start');ad('forward','tcp:9222','localabstract:chrome_devtools_remote');time.sleep(3)
W,H=map(int,re.findall(r'(\d+)x(\d+)',sh('wm size'))[-1])
with sync_playwright() as p:
    b=p.chromium.connect_over_cdp('http://127.0.0.1:9222',timeout=120000);pg=[x for c in b.contexts for x in c.pages if '8123' in x.url][0];note('browser',b.version)
    pg.wait_for_function("typeof MP!='undefined'&&typeof G!='undefined'",timeout=400000);ev=pg.evaluate;cd=pg.context.new_cdp_session(pg)
    ev("()=>{window.here=1;VN.use(4);RAIN.sky='sunny';G.ov=5;MATCH.begin('bat',true)}");time.sleep(6);ev("()=>{if(GUIDE.on)document.querySelector('#gdgo,#gd button:last-child')?.click();MATCH.noBoard();G.hold=false}")
    st=lambda:dict(ev("()=>({cls:document.body.className,full:!!document.fullscreenElement,scale:visualViewport.scale,here:window.here,pause:G.pause,h:innerHeight,w:innerWidth})"))
    sh(f'input tap {W//2} {H//2}');time.sleep(4);note('after a tap',st());shot('1-match')
    def two(f):
        x,y=ev('[innerWidth/2,innerHeight/2]');a,c=(40,40*f);P=lambda d:[{'x':x-d/2,'y':y-d,'id':1},{'x':x+d/2,'y':y+d,'id':2}]
        cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(a)})
        for i in range(1,11):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(a+(c-a)*i/10)});time.sleep(.02)
        cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});time.sleep(1)
    two(2.5);note('pinch',st());shot('2-pinch')
    for n,(x0,y0,x1,y1) in {'swipe up in the middle':(W//2,H*.7,W//2,H*.3),'swipe up low down':(W//2,H*.93,W//2,H*.4),'swipe up from the very edge':(W//2,H-1,W//2,H*.35),'the same again':(W//2,H-1,W//2,H*.35),'swipe down from the top':(W//2,H*.12,W//2,H*.7),'back from the left edge':(0,H//2,W*.6,H//2)}.items():
        sh(f'input swipe {int(x0)} {int(y0)} {int(x1)} {int(y1)} 220');time.sleep(3);t=top();s=st() if 'chrome' in t else None;note(n,(t,s));shot(n.replace(' ','_'))
        if 'chrome' not in t:sh('am start -n com.android.chrome/com.google.android.apps.chrome.Main');time.sleep(4)
        try:ev("()=>{if(G.pause)document.getElementById('res').click()}");time.sleep(5);sh(f'input tap {W//2} {H//2}');time.sleep(3)
        except Exception as e:note('error',str(e)[:200])
json.dump(out,open(f'shots/{NAME}.json','w'),indent=1)
