#!/bin/bash
# cand.sh <source dir> <tests dir> "message": sends a version to the full check
rm -f /home/claude/night-nets/*.js; rm -rf /tmp/csrc; cp -a $1 /tmp/csrc; cd /tmp/csrc; sed -i "s#/home/claude/g\b#/tmp/csrc#g" build_web.py; python3 build_web.py | tail -1
cmp -s <(grep -o "VER=.0[^;]*" $1/index.html | head -1) <(grep -o "VER=.0[^;]*" /home/claude/night-nets/index.html | head -1) || { echo "THE PACKED GAME IS NOT THIS VERSION, NOT SENT"; exit 1; }
R=$(gh run list -R ankurvit/night-nets -b internet-test -L 6 --json status -q "[.[]|select(.status!=\"completed\")]|length"); if [ "$R" != 0 ] && [ -z "$FORCE" ]; then echo "ANOTHER CHECK IS STILL RUNNING. Sending this one would stop it. FORCE=1 to do it anyway"; exit 1; fi
cd /home/claude/repo/night-nets; git checkout -q -- .; git clean -fdq; git switch -q main; git pull -q --ff-only; git switch -q -C internet-test main; cp -a /home/claude/night-nets/. .; cp $2/*.py $2/*.js tests/; cp /tmp/drive.js tools/internet-match/drive.js; cp /tmp/play.py tools/internet-match/play.py
if [ -f $1/story.js ]; then git checkout -q origin/voices-story-draft -- voices tools/voices-story; if [ -f $1/takes.js ]; then git fetch -q origin voices-natural-draft; git checkout -q FETCH_HEAD -- voices tools/voices-natural; git checkout -q origin/voices-story-draft -- voices/index.json; export TAKE=1; if grep -q 'const DUO' $1/voice.js; then rm -f voices/take-*.bin; git fetch -q origin $(grep -q takes3.js ${S:-$1}/index.html && echo voices-el3-draft || echo voices-el-draft); git checkout -q FETCH_HEAD -- voices; git checkout -q origin/voices-story-draft -- voices/index.json; export SETS=1; fi; fi
if grep -q nameOf $1/voice.js; then rm -f voices/take-{bho,pan,har}*.bin; cp /home/claude/el/packs_r/*.bin voices/; cp /home/claude/el/packs_n/*.bin voices/; N5=100; if grep -q 'const FACT' $1/spot.js 2>/dev/null; then rm -f voices/nm-*.bin; cp /home/claude/el/packs_n5/*.bin voices/; N5=400; fi; if grep -q 'Falling Maya' $1/story.js; then cp /home/claude/el/packs_s/*.bin voices/; fi; export NM=$N5; fi; rm -f voices/run-*.bin voices/ball-*.bin voices/hello-*.bin voices/more-*.bin; if [ -f $1/spot.js ]; then cp /home/claude/el/packs_v32/*.bin voices/; if grep -q 'const FACT' $1/spot.js; then cp /home/claude/el/packs_f/*.bin voices/; if grep -q 'const CLAIM' $1/spot.js; then cp /home/claude/el/packs_t/*.bin voices/; fi; fi; fi; if [ -f $1/zoo.js ]; then cp /home/claude/fx/take-zoo.bin voices/; fi; if [ -f $1/human.js ]; then cp /home/claude/fx/take-fx.bin voices/; export FX=1; fi
python3 - <<'P'
import json,hashlib,glob,os
h=hashlib.sha1()
for f in sorted(glob.glob('voices/*.bin')):h.update(open(f,'rb').read())
p='voices/index.json';d=json.load(open(p));d['v']=h.hexdigest()[:8];
if os.environ.get('TAKE'):d['take']=1
if os.environ.get('FX'):d['fx']=1
if os.environ.get('NM'):d['nm']=int(os.environ['NM'])
if os.environ.get('SETS'):d['sets']=sorted(os.path.basename(f)[:-4] for p in('take','ball','hello','more','run') for f in glob.glob('voices/'+p+'-*.bin') if 'take-fx' not in f)
json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'));print('voices',d['v'])
P
fi
python3 /tmp/wfix.py; touch *.js index.html tests/*; git add -A; git commit -qm "$3"; bash /home/claude/marks.sh || { echo "WRONG VERSION MARKS, NOT SENT"; exit 1; }; git push -qf origin internet-test 2>&1 | grep -v remote; sleep 9; gh run list -R Ankurvit/night-nets -b internet-test -L 2 --json databaseId,name,status -q '.[]|"\(.databaseId) \(.name) \(.status)"'
V=$(grep -o "VER='0\.[0-9]*" $1/index.html $1/*.js 2>/dev/null | head -1 | grep -o "0\.[0-9]*$"); T=$(gh run list -R Ankurvit/night-nets -b internet-test -L 4 --json databaseId,name,status -q '[.[]|select(.name=="integration tests" and .status!="completed")][0].databaseId'); M=$(gh run list -R Ankurvit/night-nets -b internet-test -L 4 --json databaseId,name,status -q '[.[]|select(.name!="integration tests" and .status!="completed")][0].databaseId')
[ -n "$V" ] && [ -n "$T" ] && [ -n "$M" ] && python3 /home/claude/st.py stage $V "Built" done -- stage $V "Full test run" run run=$T -- stage $V "Matches between two phones" run run=$M -- now "Version $V is in its full test run"
