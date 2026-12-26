# both players must end with the same scorecard
import json,glob,sys
bad=0
for k in('phones','team','plain'):
    r=[json.load(open(f)) for f in sorted(glob.glob(f'r/*{k}*/result.json'))]
    same=len(r)==2 and all(x.get('finished') for x in r) and r[0]['card']==r[1]['card'];bad+=not same
    print(k,'SAME SCORECARD' if same else 'PROBLEM')
    for x in r:print('  ',{q:x.get(q) for q in('role','place','version','finished','minutes','copied','different','cut','stall','net','errors')})
    if r:print('  ',r[0].get('card'))
sys.exit(bad>0)
