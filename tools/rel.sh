#!/bin/bash
# rel.sh <source dir> <tests dir> "message": releases a checked version from its own folder
set -e
rm -f /home/claude/night-nets/*.js; rm -rf /tmp/relsrc; cp -a $1 /tmp/relsrc; cd /tmp/relsrc; sed -i "s#/home/claude/g\b#/tmp/relsrc#g" build_web.py; python3 build_web.py | tail -1
cmp -s <(grep -o "VER=.0[^;]*" $1/index.html | head -1) <(grep -o "VER=.0[^;]*" /home/claude/night-nets/index.html | head -1) || { echo "THE PACKED GAME IS NOT THIS VERSION, NOT SENT"; exit 1; }
cd /home/claude/repo/night-nets; git checkout -q -- .; git clean -fdq; git switch -q main; git pull -q --ff-only; cp -a /home/claude/night-nets/. .; cp $2/*.py $2/*.js tests/; [ -f /tmp/relsrc/fetch.js ] && cp /tmp/drive.js tools/internet-match/drive.js; cp /tmp/play.py tools/internet-match/play.py; python3 /tmp/readme.py >/dev/null 2>&1 || true
for f in *.js; do node --check $f; done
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
cp /home/claude/progress/progress.html .; python3 /tmp/wfix.py; touch *.js index.html tests/*; git add -A; git commit -qm "$3"; bash /home/claude/marks.sh || { echo "WRONG VERSION MARKS, NOT SENT"; exit 1; }; git push -q origin main; SHA=$(git rev-parse HEAD)
for i in $(seq 1 14); do S=$(gh api repos/Ankurvit/night-nets/commits/$SHA/check-runs -q '[.check_runs[]|.name+" "+.status+" "+(.conclusion//"")]|join("; ")'); case "$S" in *"deploy completed success"*) break;; esac; sleep 6; done; echo "$SHA $S"; date +%H:%M
V=$(grep -o "VER='0\.[0-9.]*" $1/index.html | head -1 | grep -o "0\.[0-9.]*$" | sed 's/^\(0\.[0-9]*\)\.0$/\1/'); case "$S" in *"deploy completed success"*) python3 /home/claude/st.py live $V "$(date '+%-I:%M %P %A')" -- now "Version $V is live. The full test run goes once more on the released game";; esac
