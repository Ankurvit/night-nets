# makes tales/ground.bin: trims, levels and packs the sounds. Loops are folded over themselves so that they repeat without a seam
import subprocess,numpy as np,json,struct
SR=32000;rd=lambda n:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],stdout=-1).stdout,np.float32).copy()
rms=lambda x:np.sqrt(np.mean(x**2));db=lambda x:20*np.log10(rms(x)+1e-9)
def enc(y,br):return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,'-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=np.clip(y,-.98,.98).astype(np.float32).tobytes(),stdout=-1).stdout
O={}
for n,L,pk in(('sweet',.6,.80),('edge',.35,.55),('dull',.6,.75),('pitch',.45,.70),('stumps',1.6,.85),('gloves',.5,.75)):
    x=rd(n);e=np.abs(x);i=int(np.argmax(e>e.max()*.12));i=max(0,i-int(.003*SR));y=x[i:i+int(L*SR)];f=int(len(y)*.35);y[-f:]*=np.linspace(1,0,f)**2;y*=pk/np.abs(y).max();O[n]=[enc(y,'96k')]
for n,a,L,lv in(('roar',.9,9,-15),('clap',.0,6,-22),('gasp',.0,4.2,-18),('groan',.0,4.2,-17)):
    x=rd(n);y=x[int(a*SR):int((a+L)*SR)];p=int(.12*SR);y[:p]*=np.linspace(0,1,p);f=int(len(y)*.45);y[-f:]*=np.linspace(1,0,f)**1.5;w=y[:int(min(2.5,L)*SR)];y*=10**((lv-db(w))/20);y=np.tanh(y*1.05);O[n]=[enc(y,'64k')]
for n,lv in(('hum',-34),('lane',-32),('field',-32)):
    x=rd(n);X=int(1.5*SR);P=len(x)-X;t=np.linspace(0,np.pi/2,X);y=x[:P].copy();y[:X]=y[:X]*np.sin(t)+x[P:P+X]*np.cos(t);
    # single loud clicks or whistles would be noticed every time round
    k=int(.05*SR);e=np.array([rms(y[i:i+k]) for i in range(0,len(y)-k,k)]);m=np.median(e);g=np.interp(np.arange(len(y)),np.arange(len(e))*k+k/2,np.minimum(1,m*2.6/np.maximum(e,1e-9)));y=y*g;y*=10**((lv-db(y))/20);O[n]=[enc(np.concatenate([y,y[:SR]]),'64k'),round(P/SR,4)]
ix={};b=b''
for k,v in O.items():ix[k]=[len(b),len(v[0])]+v[1:];b+=v[0]
h=json.dumps(ix,separators=(',',':')).encode();open('/home/claude/g_0440/tales/ground.bin','wb').write(struct.pack('<I',len(h))+h+b);print({k:len(v[0]) for k,v in O.items()},len(b))
