# makes ../night-nets, the copy for GitHub and the open web: no real face, no real name, nothing that only works inside Claude
import re,os,shutil
FACE_OK=True
_i=open('index.html').read();VER_=re.search(r"window\.VER='([^']+)'",_i)[1];CODE_=re.findall(r"'([a-z0-9_]+\.js)'",re.search(r'const CODE=\[(.*?)\]',_i)[1])
O='/home/claude/night-nets';shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
SW=[('RIYA MEHTA','MEERA RAWAT'),('Riya Mehta','Meera Rawat')]
PX='data:image/gif;base64,R0lGODlhAQABAIAAAMOWegAAACwAAAAAAQABAAACAkQBADs='
for f in 'index.html engine.js world.js venues.js models.js gully.js fetch.js funny.js tale.js sirlines.js class.js look.js lines.js story.js takes.js takes2.js takes3.js commentary.js hindi.js human.js voice.js spot.js strip.js tv.js drs.js replays.js living.js scorecard.js body.js b_mbat.js b_mbowl.js b_fbat.js b_fbowl.js skill.js clubs.js team.js fields.js rain.js smart.js match.js squad.js share.js relay.js qr.js connection-test.html mp.js coop.js daily.js cup.js quick.js releases.js guide.js game.js unpack.js m0.js m1.js m2.js m3.js m4.js m5.js assets.js'.split()+sorted(x for x in os.listdir('.') if re.fullmatch(r'g_[a-z0-9]+\.js',x)):
    s=open(f).read()
    if FACE_OK:pass
    elif f=='assets.js':
        s,n=re.subn(r'window\.FACE="[^"]*"','window.FACE="%s"'%PX,s);assert n==1
    else:
        for a,b in SW:s=s.replace(a,b)
        s=re.sub(r'\bNAME\b','STARTER',s)
    if f=='index.html':
        d='Night Nets Cricket: a 3D cricket game for your phone. Bat under the lights, put your friends in the team, and send your score as a challenge.'
        s=re.sub(r'<meta name="claude:search"[^>]*>\n',f'''<meta name="description" content="{d}">
<meta property="og:title" content="Night Nets Cricket"><meta property="og:description" content="{d}"><meta property="og:type" content="website">
<meta name="theme-color" content="#120d16"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Night Nets Cricket"><meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">
''',s,count=1)
        if not FACE_OK:s=s.replace('<script>\n// load step by step','<script>window.OPEN_BUILD=1</script>\n<script>\n// load step by step',1)
    if f=='index.html':assert 'window.STAMP=0' in s;s=s.replace('window.STAMP=0','window.STAMP=1',1)
    elif f.endswith('.js') and f in CODE_:s=s.rstrip()+'\n//@'+VER_+'\n' # so the loader can tell files of another version apart
    open(f'{O}/{f}','w').write(s)
open(O+'/manifest.webmanifest','w').write('{"name":"Night Nets Cricket","short_name":"Night Nets Cricket","start_url":"./","display":"standalone","background_color":"#120d16","theme_color":"#120d16","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}')
shutil.copy('poster.jpg',O+'/poster.jpg')
shutil.copytree('tales',O+'/tales',dirs_exist_ok=True)
open(O+'/.nojekyll','w').write('')
open(O+'/README.md','w').write('''# Night Nets Cricket

A 3D cricket batting game that runs in a phone browser. Plain JavaScript and WebGL 2, with no build step. Live matches load one library, PeerJS, to connect the two phones.

- Toss the coin, then bat and bowl a full match of 2 to 50 overs, on easy, medium or hard
- Play a friend live, against each other or batting together on the same team
- Change hair, eyes, cheeks, moustache, beard, skin tone and glasses in 3D
- Choose from five stadiums: a floodlit arena, a beach, the Himalayas, a village and Mars
- Rain, with targets reset by the Duckworth-Lewis-Stern method
- Set your own field, checked against the ICC rules and powerplays
- Build a team of eleven with names, numbers and face photos. Photos stay on the device
- Two spoken commentators in English, Hindi or both
- Films your best shot or worst dismissal as a vertical video
- Send your score as a challenge. Your friend faces the same bowling

## Run it on your computer

    python3 -m http.server 8000

Then open http://localhost:8000.

## Put it on the web

In the repository, open Settings, then Pages. Under Branch choose `main` and `/ (root)`, then Save. The game appears at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/` a minute or two later.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Screens, styles and the loader |
| `engine.js`, `world.js` | Drawing: maths, shaders, stadium, players |
| `game.js` | The match: bowling, batting, running, umpires |
| `match.js` | Toss, innings, bowling, the computer's batting, scorecards |
| `mp.js` | Live matches between two phones |\n| `relay.js` | The encrypted relay for live matches |\n| `smart.js` | How the computer thinks: shots, bowling, field and moving in the crease |\n| `coop.js` | Two friends on the same team |
| `team.js`, `look.js` | The team editor, face photos, hair and beards |
| `share.js` | Clips and challenges |
| `commentary.js`, `lines.js` | The commentators and what they say |
| `releases.js` | The version history shown in the game |
| `m0.js` to `m5.js`, `assets.js` | 3D models, packed small |
| `hindi.js`, `voice.js`, `voices/` | Plays the recorded commentary (English with Kokoro, Apache 2.0, `tools/voices`; Hindi with Chatterbox, MIT, `tools/voices-hindi`) |
| `unpack.js` | Unpacks the models on the phone |

## Versions

Every push has a version number, 0.x.y. A major update raises x and sets y back to 0. A minor update raises y. The notes for each one are in [CHANGELOG.md](CHANGELOG.md) and in the game: tap the version number on the start screen.

## Live matches

Two phones meet through free public MQTT relays (EMQX, HiveMQ and shiftr.io), and switch to a direct link through PeerJS when their networks allow one. Relay messages are encrypted with keys made for each match. If you expect many players, run your own relay and change the addresses in `relay.js`.

The default batter appears with her permission. Every other player and bowler is invented.
''')
import cv2,numpy as np
A=cv2.LINE_AA;im=np.zeros((512,512,3),np.uint8);im[:]=(22,42,169)
for r in range(17):
    for c in range(17):cv2.circle(im,(16+c*32+(16 if r%2 else 0),r*32),5,(216,241,255),-1,A)
cv2.circle(im,(256,256),170,(18,10,23),-1,A);cv2.circle(im,(256,256),112,(77,194,255),-1,A)
cv2.ellipse(im,(110,256),(130,130),0,-41,41,(22,42,169),9,A);cv2.ellipse(im,(402,256),(130,130),180,-41,41,(22,42,169),9,A)
for n in(192,512):cv2.imwrite(f'{O}/icon-{n}.png',cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA))

# the version on the screen, the newest release note and CHANGELOG.md must agree
import json,subprocess
R=json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(new Function(require("fs").readFileSync("releases.js","utf8")+";return RELEASES")()))']))
ver=re.search(r"window\.VER='([^']+)'",open('index.html').read())[1]
assert ver==R[0]['v'] and re.fullmatch(r'0\.\d+\.\d+',ver),('version mismatch',ver,R[0]['v'])
k=[tuple(map(int,r['v'].split('.'))) for r in R];assert k==sorted(set(k),reverse=True),'versions out of order'
open(O+'/CHANGELOG.md','w').write('# Release notes\n\nVersions are 0.x.y. A major update raises x and sets y back to 0. A minor update raises y.\n'+''.join(f"\n## {r['v']} ({r['d']})\n\n**{r['t']}**\n\n"+''.join('- '+n+'\n' for n in r['n']) for r in R))
print('built',ver)
