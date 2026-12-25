# Night Nets

A mobile cricket fun game. Play it at https://ankurvit.github.io/night-nets/

A 3D cricket batting game that runs in a phone browser. Plain JavaScript and WebGL 2, with no build step and no libraries.

- Matches from 2 to 50 overs, on easy, medium or hard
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
| `team.js` | The team editor and face photos |
| `share.js` | Clips and challenges |
| `commentary.js`, `lines.js` | The commentators and what they say |
| `assets.js` | 3D models |

The default batter appears with her permission. Every other player and bowler is invented.
