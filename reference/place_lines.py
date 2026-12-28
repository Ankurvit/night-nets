# places every line inside a long take by matching the sounds (works for Hindi). A star between lines soaks up laughs and gasps
import json,glob,os,re,torch,torchaudio,subprocess,numpy as np,uroman as ur
T=json.load(open('tools/el/lines.json'));B=torchaudio.pipelines.MMS_FA;M=B.get_model(with_star=True).eval();K=B.get_dict(star='*');U=ur.Uroman();out={}
def rom(t):
    r=U.romanize_string(t.replace('’',"'").replace('-',' ')).lower();return[w for w in(re.sub("[^a-z']",'',x) for x in r.split()) if w.strip("'")]
def num(t):return re.sub(r'\d+',lambda m:{'50':'fifty','100':'hundred','2':'two','3':'three','4':'four','6':'six','360':'three sixty'}.get(m[0],'*'),t)
for f in sorted(glob.glob('tools/el/raw/*.mp3'))[int(os.environ.get('PART','0'))::int(os.environ.get('PARTS','1'))]:
    n=os.path.basename(f)[:-4]
    if n not in T:continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],stdout=-1).stdout,np.float32).copy()
    W=[('*',-1)]
    for k,t in enumerate(T[n]['t']):W+=[(w,k) for w in rom(num(t))]+[('*',-1)]
    with torch.inference_mode():e=M(torch.from_numpy(x)[None])[0].log_softmax(-1) if False else M(torch.from_numpy(x)[None])[0]
    tk=[K[c] for w,_ in W for c in w if c in K]
    a,s=torchaudio.functional.forced_align(e,torch.tensor([tk],dtype=torch.int32),blank=0)
    sp=torchaudio.functional.merge_tokens(a[0],s[0].exp());q=len(x)/e.shape[1]/16000;i=0;L={}
    for w,k in W:
        c=[ch for ch in w if ch in K];z=sp[i:i+len(c)];i+=len(c)
        if k<0:continue
        L.setdefault(k,[]).append([w,round(z[0].start*q,2),round(z[-1].end*q,2),round(sum(y.score*(y.end-y.start) for y in z)/sum(y.end-y.start for y in z),2)])
    out[n]=[L.get(k,[]) for k in range(len(T[n]['t']))];print(n,len(out[n]),'mean',round(float(np.mean([w[3] for l in out[n] for w in l])),2),flush=True)
os.makedirs('out',exist_ok=True);json.dump(out,open('out/mms.json','w'),ensure_ascii=False)
