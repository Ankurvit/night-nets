import re,hashlib,math,json,glob,os
K=[l.split('|')[0] for l in open('t/hi-funny.txt',encoding='utf8').read().strip().split('\n')]
# how it is said: a tag for her and one for him, by style and by what happened
T={'serious':{'hot':('[impressed]',''),'out':('[surprised]','[calmly]'),'calm':('',''),'tense':('[tense]',''),'joke':('[warmly]','[amused]'),'open':('','')},
'boring':{k:('','') for k in('hot','out','calm','tense','joke','open')},
'argue':{'hot':('[excited]','[annoyed]'),'out':('[shocked]','[annoyed]'),'calm':('[annoyed]','[firmly]'),'tense':('[nervous]','[shouting]'),'joke':('[firmly]','[annoyed]'),'open':('[excited]','[firmly]')},
'cuss':{'hot':('[excited]','[laughs]'),'out':('[shocked]','[laughs]'),'calm':('[annoyed]','[laughs]'),'tense':('[nervous]','[laughs]'),'joke':('[amused]','[laughs]'),'open':('[excited]','[laughs]')},
'funny':{'hot':('[excited]','[laughs]'),'out':('[shocked]','[laughs]'),'calm':('[amused]','[laughs]'),'tense':('[nervous]','[laughs]'),'joke':('[amused]','[laughs]'),'open':('[excited]','[laughs]')},
'romance':{'hot':('[softly]','[warmly]'),'out':('[sadly]','[softly]'),'calm':('[softly]','[warmly]'),'tense':('[nervous]','[gently]'),'joke':('[playfully]','[softly]'),'open':('[warmly]','[softly]')}}
def mood(k):
    if k.startswith('joke') or '-art-' in k:return'joke'
    if re.match(r'(mpl|shd)-(open|semi|final)',k):return'open'
    if '-big-' in k or '-ahead-' in k or k[:3] in('fou','six'):return'hot'
    if k.startswith('out') or '-out-' in k:return'out'
    if k.startswith('chase') or '-behind-' in k:return'tense'
    return'calm'
P={'main':('argue','serious','boring'),'fun':('funny','cuss'),'love':('romance',)}
L={};R={};tot=0;os.makedirs('b',exist_ok=True)
for p,ss in P.items():
    for w in(0,1):
        L[f'{p}-{w}']=[]
        for l in'en hi bho pan har'.split():
            for s in ss:
                if(l,s)==('hi','funny'):continue
                Q=[x.split('|') for x in open(f'w/{l}-{s}.txt',encoding='utf8').read().strip().split('\n')];assert len(Q)==83 and all(len(q)==2 and q[w].strip() for q in Q),(l,s)
                X=[(k,(T[s][mood(k)][w]+' '+q[w].strip()).strip()) for k,q in zip(K,Q)];z=sum(len(t)+1 for _,t in X);n=math.ceil(z/3700);ch=[[]];a=0
                for x in X:
                    if a>=z/n*len(ch) and len(ch)<n:ch.append([])
                    ch[-1].append(x);a+=len(x[1])+1
                for i,q in enumerate(ch):
                    b=f'{l}-{s}-{w}-{i}';t=('[flat, bored voice]' if s=='boring' else '[calm expert commentary]' if s=='serious' else '[live cricket commentary]')+'\n'+'\n'.join(x[1] for x in q);assert len(t)<4000,(b,len(t))
                    open(f'b/{b}.txt','w',encoding='utf8').write(t);R[b]=[[k,re.sub(r'^\[[a-z]+\] ','',x)] for k,x in q];tot+=len(t);L[f'{p}-{w}'].append((b,'sha256:'+hashlib.sha256(t.encode()).hexdigest()+f':/home/claude/el/v46/b/{b}.txt'))
json.dump(R,open('rec.json','w'),ensure_ascii=False);json.dump(L,open('lists.json','w'))
print({k:len(v) for k,v in L.items()},'letters',tot,'credits about',tot/2,'lines',sum(map(len,R.values())))
