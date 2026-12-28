# cuts the facts and adds them to the story packs: packs_f/more-<lang>-<style>.bin, key = who + fact-<style>-<fact>-<line>
import json,sys,struct,subprocess,os,numpy as np
sys.path.insert(0,'/home/claude/el');import al,cut
T=json.load(open('/home/claude/el/v34/tlines.json'));M=json.load(open('/home/claude/el/v34/mms.json'));cut.M=M;cut.BR='48k';0
al.lines=lambda n:[{'t':t,'k':k} for t,k in zip(T[n]['t'],T[n]['k'])];FAST={'boring':.96,'romance':1.04,'serious':1.08};P={};D=[]
for n in M:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/el/v34/raw/{n}.mp3','-ac','1','-ar',str(cut.SR),'-f','f32le','-'],stdout=-1).stdout,np.float32)
    for i,q in enumerate(M[n]):
        if not q:print('EMPTY',n,T[n]['t'][i]);a=M[n][i-1][-1][2] if i else 0;M[n][i]=[['?',a,a+.2,0]]
    # a border that fell inside speech moves to the nearest real pause
    d=cut.env(x);tp=np.percentile(d,95);q=d<tp-32;S=[];s0=None
    for k in range(len(q)):
        if q[k] and s0 is None:s0=k
        if not q[k] and s0 is not None:
            if k-s0>=14:S.append((s0/100,k/100))
            s0=None
    O=cut.place(n,x)[2]
    for i in range(1,len(O)):
        if min(O[i-1][2],1)>=.12 and O[i][2]>=.12:continue
        e,b0=M[n][i-1][-1][2],M[n][i][0][1]
        if any(u<=b0+.05 and v>=e-.05 for u,v in S):continue
        m=(e+b0)/2;C=[(abs((u+v)/2-m),u,v) for u,v in S if u>M[n][i-1][0][1]+.15 and v<M[n][i][-1][2]-.1 and abs((u+v)/2-m)<1.3]
        if C:_,u,v=min(C);print('moved',n,round(m,2),'->',round((u+v)/2,2),T[n]['t'][i-1][:30],'|',T[n]['t'][i][:30]);M[n][i-1]=[z for z in M[n][i-1] if z[1]<u] or M[n][i-1][:1];M[n][i-1][-1][2]=u;M[n][i]=[z for z in M[n][i] if z[2]>v] or M[n][i][-1:];M[n][i][0][1]=v
    L,W,O=cut.place(n,x);lv=[cut.lufs(x[int(a*cut.SR):int(b*cut.SR)]) for a,b,_ in O];med=np.median(lv);w=n.split('-')[1]
    for j,wd,(a,b,g),v in zip(L,W,O,lv):
        l,k=j['k'].split('|');s=k.split('-')[1];y=x[int(a*cut.SR):int(b*cut.SR)];y=y*10**((-20.5+np.clip((v-med)*.35,-2,2)-v)/20)
        P.setdefault(f'more-{l}-{s}',{})[w+k]=cut.enc(y,FAST.get(s,1.12));real=[z[3] for z in wd if z[0]!='*'];D.append((round(float(np.mean(real or [0])),2),round(b-a,2),round(g,2),round((b-a)/max(.3,al.wt(j['t'])),3),n,j['t']))
os.makedirs('/home/claude/el/packs_t',exist_ok=True)
for p,q in P.items():
    b=open(f'/home/claude/el/packs_f/{p}.bin','rb').read();h=struct.unpack('<I',b[:4])[0];A={k:b[4+h+a:4+h+a+z] for k,(a,z) in json.loads(b[4:4+h]).items()};n0=len(A);A.update(q);ix={};body=b''
    for k,v in A.items():ix[k]=[len(body),len(v)];body+=v
    h=json.dumps(ix,separators=(',',':')).encode();open(f'/home/claude/el/packs_t/{p}.bin','wb').write(struct.pack('<I',len(h))+h+body)
print(len(P),'packs',len(D),'lines, low',sum(d[0]<.4 for d in D),'tight',sum(d[2]<.12 for d in D));r=np.median([d[3] for d in D])
D.sort();print(*D[:14],sep='\n');print('odd length');print(*[d for d in D if d[3]>2.4*r or d[3]<.4*r][:12],sep='\n')
