# cuts every line out of its take, levels it, speeds it up, and builds the packs. cut.py <out dir>; also writes report.json
import json,subprocess,sys,os,glob,struct,numpy as np,re
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude/el');import al
BR='64k';SR=24000;M=json.load(open('/home/claude/el/mms.json'));FAST={'boring':.92,'romance':1.02,'serious':1.06}
SKIP=set(json.load(open('/home/claude/el/skip.json'))) if os.path.exists('/home/claude/el/skip.json') else set()
def rd(n):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/el/raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],stdout=-1).stdout,np.float32)
def env(x,h=240):e=np.sqrt(np.mean(x[:len(x)//h*h].reshape(-1,h)**2,1)+1e-12);return 20*np.log10(e)        # 10 ms
def place(n,x):
    L=al.lines(n);W=M[n];db=env(x);top=np.percentile(db,95);q=db<top-34;N=len(db);out=[]
    cuts=[None]*(len(L)+1);gaps=[]
    for i in range(len(L)+1):
        a=W[i-1][-1][2] if i else 0;b=W[i][0][1] if i<len(L) else N/100;a=max(0,a-.04);b=min(N/100,b+.04);r=[];s=None      # the longest quiet spell between two lines
        for k in range(int(a*100),max(int(b*100),int(a*100)+1)+1):
            v=k<N and q[k] and k<int(b*100)
            if v and s is None:s=k
            if not v and s is not None:r.append((k-s,s,k));s=None
        cuts[i]=max(r) if r else None;gaps.append(cuts[i][0]/100 if cuts[i] else 0)
    for i in range(len(L)):
        s=cuts[i][2]/100 if cuts[i] else W[i][0][1]-.02;e=cuts[i+1][1]/100 if cuts[i+1] else W[i][-1][2]+.03
        if W[i][0][1]-s>1.3:s=W[i][0][1]-1.3
        if e-W[i][-1][2]>1.6:e=W[i][-1][2]+1.6
        out.append((max(0,s-.03),min(len(x)/SR,e+.06),min(gaps[i] if i else 1,gaps[i+1] if i<len(L)-1 else 1)))
    return L,W,out
def lufs(y):
    e=y[:len(y)//2400*2400].reshape(-1,2400) if len(y)>=2400 else y[None];p=np.mean(e**2,1);p=p[p>np.max(p)*.05];return 10*np.log10(np.mean(p)+1e-12)
def enc(y,k):
    f=f'afade=t=in:d=0.012,areverse,afade=t=in:d=0.04,areverse'+(f',atempo={k}' if k!=1 else '')+',alimiter=limit=0.95'
    return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f,'-ar','24000','-b:a',BR,'-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=y.astype(np.float32).tobytes(),stdout=-1).stdout
def main(out,only=None):
    P={};R=[]
    for n in sorted(M):
        if '@' not in n or only and only not in n:continue
        c,l,g=n.split('-')[:3];x=rd(n);L,W,O=place(n,x);lv=[lufs(x[int(a*SR):int(b*SR)]) for a,b,_ in O];med=np.median(lv);J=[]
        for j,w,(a,b,gp),v in zip(L,W,O,lv):
            y=x[int(a*SR):int(b*SR)];tg=-20.5+np.clip((v-med)*.35,-2,2);y=y*10**((tg-v)/20);J.append((j,y))
            R.append({'n':n,'t':j['t'],'k':j['k'],'d':round(b-a,2),'a':round(a,2),'gap':gp,'sc':round(float(np.mean([z[3] for z in w])),2),'lo':min(z[3] for z in w),'r':round((b-a)/al.wt(j['t']),3),'lv':round(float(v-med),1)})
        with ThreadPoolExecutor(3) as ex:B=list(ex.map(lambda z:enc(z[1],FAST.get(g,1.12)),J))
        for (j,_),b in zip(J,B):
            p=j['p']+('' if g!='quick' or c=='main' else '-'+c)
            if n+'|'+j['k'] not in SKIP:P.setdefault(p,{})[j['k']]=b
        print(n,len(L),'low',sum(r['sc']<.5 for r in R if r['n']==n),'tight',sum(r['gap']<.12 for r in R if r['n']==n),flush=True)
    os.makedirs(out,exist_ok=True)
    for p,q in P.items():
        ix={};body=b''
        for k,v in q.items():ix[k]=[len(body),len(v)];body+=v
        h=json.dumps(ix,separators=(',',':')).encode();open(f'{out}/{p}.bin','wb').write(struct.pack('<I',len(h))+h+body);print(p,len(ix),len(body)//1024,'kB')
    json.dump(R,open('/home/claude/el/report.json','w'),ensure_ascii=False)
if __name__=='__main__':main(*sys.argv[1:])
