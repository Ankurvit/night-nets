# guessed times for films without voices: python3 mkcue.py <league folder in ho/unfinished>  -> JSON. Long enough to read, about as long as it is spoken
import sys,re,json
def cues(l):
    ns={};exec(open(f'/home/claude/ho/unfinished/{l}/script.py').read(),ns);O={}
    for k,L in ns['F'].items():
        O[k]={}
        for li,c in((3,'hi'),(4,'en')):
            t=0;n={};a=[]
            for x in L:
                i=n.get(x[0],0);n[x[0]]=i+1;s=re.sub(r'\[[^\]]*\]','',x[li]);d=max(1.3,len(s)/15+.55);t+=x[1]+(.15 if a else 0);a.append([f'{x[0]}{i}',round(t,2),round(t+d,2)]);t+=d
            O[k][c]=a
    return O
if __name__=='__main__':print(json.dumps(cues(sys.argv[1]),separators=(',',':')))
