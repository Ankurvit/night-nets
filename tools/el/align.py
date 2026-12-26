# places every known line inside a long take, and writes down what was really said so mistakes show
import json,glob,os,sys,re,stable_whisper
T=json.load(open('tools/el/lines.json'));m=stable_whisper.load_model('turbo',device='cpu');out={}
old='tools/el/done.json'
D=json.load(open(old)) if os.path.exists(old) else {}
for f in sorted(glob.glob('tools/el/raw/*.mp3')):
    n=os.path.basename(f)[:-4]
    if n in D or n not in T:continue
    L=T[n]['t'];l=T[n]['l'];r=m.align(f,'\n'.join(L),language=l,original_split=True)
    a=[[round(s.start,2),round(s.end,2),[[w.word,round(w.start,2),round(w.end,2),round(w.probability,2)] for w in s.words]] for s in r.segments]
    h=m.transcribe(f,language=l,word_timestamps=True,verbose=None);D[n]={'a':a,'h':[[round(s.start,2),round(s.end,2),s.text] for s in h.segments]};print(n,len(L),len(a),flush=True)
os.makedirs('out',exist_ok=True);json.dump(D,open('out/align.json','w'),ensure_ascii=False)
