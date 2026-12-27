# both players must end with the same scorecard, the same settings and the same weather
import json,glob,sys,os
bad=0
for k in sorted({os.path.basename(os.path.dirname(f)).split('-',1)[1] for f in glob.glob('r/*/result.json')}|set(sys.argv[1:])):
    r=[json.load(open(f)) for f in sorted(glob.glob(f'r/*-{k}/result.json'))]
    same=len(r)==2 and all(x.get('finished') and not x['errors'] for x in r) and all(r[0].get(q)==r[1].get(q) for q in('card','settings','weather'));bad+=not same
    print('SAME   ' if same else 'PROBLEM',k,'|'.join(f"{x.get('role')} {x.get('browser')} {x.get('place')} {x.get('minutes')} min, copied {x.get('copied')}, different {x.get('different')}, reconnects {(x.get('net') or {}).get('hosts')}" for x in r))
    if r:print('       settings',r[0].get('settings'),'weather',r[0].get('weather') or 'dry','|',r[0].get('title'))
    if not same:print('       ',[(x.get('role'),x.get('errors'),x.get('settings'),x.get('card'),(x.get('screen') or '')[:300]) for x in r])
sys.exit(bad>0)
