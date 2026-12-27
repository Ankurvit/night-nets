# Night Nets

A mobile cricket fun game. Play it at https://ankurvit.github.io/night-nets/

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

In the repository, open Settings, then Pages. Under Branch choose `main` and `/ (root)`, then Save. The game appears at `https://ankurvit.github.io/night-nets/` a minute or two later.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Screens, styles and the loader |
| `engine.js`, `world.js` | Drawing: maths, shaders, stadium, players |
| `game.js` | The match: bowling, batting, running, umpires |
| `match.js` | Toss, innings, bowling, the computer's batting, scorecards |
| `mp.js` | Live matches between two phones |
| `relay.js` | The encrypted relay for live matches |
| `smart.js` | How the computer thinks: shots, bowling, field and moving in the crease |
| `coop.js` | Two friends on the same team |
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
