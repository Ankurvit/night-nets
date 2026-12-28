#!/usr/bin/env python3
"""Night Nets Cricket: gives a checkout one version number, everywhere, or checks that it has.

  python3 stamp.py 0.41.0        set the version (releases.js must already have a note for it, at the top)
  python3 stamp.py --check       change nothing, only report what is wrong

Run it from the root of the repository, or give the folder as the last argument. Needs Python 3 and Node.
It does what the old private build script did to the files that are in the repository:
  1. window.VER in index.html
  2. the last line //@VERSION of every code file in the CODE list of index.html (a wrong one makes phones reload again and again)
  3. CHANGELOG.md, written from releases.js
  4. window.MH in index.html, when a model file (m0..m5.js, assets.js) has changed since the last commit
  5. voices/index.json "v", when a voice pack has changed since the last commit
"""
import sys,re,os,json,hashlib,subprocess,glob
a=[x for x in sys.argv[1:] if x!='--check'];CHECK='--check' in sys.argv
new=next((x for x in a if re.fullmatch(r'0\.\d+\.\d+',x)),None);root=next((x for x in a if x!=new),'.');os.chdir(root)
if not CHECK and not new:sys.exit(__doc__)
bad=[];read=lambda f:open(f,encoding='utf-8').read()
def write(f,s):
    if read(f)==s:return
    if CHECK:bad.append(f+' is not up to date')
    else:open(f,'w',encoding='utf-8').write(s);print('wrote',f)
git=lambda *x:subprocess.run(['git',*x],capture_output=True,text=True).stdout
html=read('index.html');ver=re.search(r"window\.VER='([^']+)'",html)[1];new=new or ver
code=re.findall(r"'([a-z0-9_]+\.js)'",re.search(r'const CODE=\[(.*?)\]',html,re.S)[1])
for f in code:
    if not os.path.exists(f):sys.exit(f'{f} is in the CODE list of index.html but the file is missing')
R=json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(new Function(require("fs").readFileSync("releases.js","utf8")+";return RELEASES")()))']))
if R[0]['v']!=new:sys.exit(f"releases.js has {R[0]['v']} at the top, not {new}. Write the note first")
k=[tuple(map(int,r['v'].split('.'))) for r in R]
if k!=sorted(set(k),reverse=True):sys.exit('releases.js: the versions are out of order')
if 'window.STAMP=1' not in html:bad.append('index.html: window.STAMP must be 1 on the web')
html=html.replace(f"window.VER='{ver}'",f"window.VER='{new}'",1)
dirty={l[3:] for l in git('status','--porcelain').splitlines()}
if dirty&{f'm{i}.js' for i in range(6)}|dirty&{'assets.js'}:
    h=hashlib.sha256(b''.join(open(f,'rb').read() for f in [f'm{i}.js' for i in range(6)]+['assets.js'])).hexdigest()[:8]
    html=re.sub(r"window\.MH='[^']*'",f"window.MH='{h}'",html,count=1)
write('index.html',html)
for f in code:
    s=re.sub(r'(\n//@[0-9.]+)+\s*$','',read(f).rstrip());write(f,s.rstrip()+f'\n//@{new}\n')
write('CHANGELOG.md','# Release notes\n\nVersions are 0.x.y. A major update raises x and sets y back to 0. A minor update raises y.\n'+''.join(f"\n## {r['v']} ({r['d']})\n\n**{r['t']}**\n\n"+''.join('- '+n+'\n' for n in r['n']) for r in R))
if os.path.isdir('voices') and any(x.startswith('voices/') and x.endswith('.bin') for x in dirty):
    h=hashlib.sha1()
    for f in sorted(glob.glob('voices/*.bin')):h.update(open(f,'rb').read())
    d=json.loads(read('voices/index.json'));d['v']=h.hexdigest()[:8]
    d['sets']=sorted(os.path.basename(f)[:-4] for p in('take','ball','hello','more','run') for f in glob.glob(f'voices/{p}-*.bin') if 'take-fx' not in f)
    write('voices/index.json',json.dumps(d,ensure_ascii=False,separators=(',',':')))
for f in glob.glob('*.js'):
    r=subprocess.run(['node','--check',f],capture_output=True,text=True)
    if r.returncode:bad.append(f+': '+r.stderr.strip().splitlines()[-1] if r.stderr else f)
print('\n'.join(bad) if bad else f'version {new}: {len(code)} code files, page, notes and CHANGELOG agree');sys.exit(1 if bad else 0)
