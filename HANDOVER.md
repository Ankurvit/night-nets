# Night Nets Cricket: handover

Written on 29 December 2026 by Claude, for the next developer (Google Gemini, in Antigravity or any other coding agent) and for the owner, Ankur.

Read all of it before you change anything. Where this file and the code disagree, the code is right: tell the owner and correct this file.

## Contents

1. The game in one minute, and the links
2. Read this first: the ten rules that protect the live game
3. Where to push, and where not to
4. State today: what is live, what is being checked, what is half built
5. How the owner checks progress
6. How a version is made, step by step
7. The tools in this handover
8. Architecture
9. File by file
10. The match engine in detail
11. Live matches between two phones
12. Commentary and voices
13. Graphics, models and bodies
14. Tournaments and films
15. Saved settings on the phone
16. The tests
17. GitHub Actions
18. Product rules the owner has set
19. Agreed plan and open questions
20. What to do and what not to do
21. Lessons from bugs that really happened
22. History, version by version
23. Third-party services, licences and permissions
24. First task, and a prompt to start with

---

## 1. The game in one minute, and the links

Night Nets Cricket is a 3D cricket game for phones that runs in the browser. It has no app, no server of its own, no framework and no build step. It is plain JavaScript with a hand-written WebGL 2 engine, hosted free on GitHub Pages.

You bat by swiping and bowl by choosing a ball, a spot and a moment on a meter. There are six grounds (one is Mars, one is a narrow Indian lane), live matches between two phones, a coach mode, a daily challenge, a tournament with animated films, and two spoken commentators in five languages and six styles.

| What | Address |
|---|---|
| The game, clean | https://ankurvit.github.io/night-nets/ |
| The game with the cussing commentary | https://ankurvit.github.io/night-nets/?uncut |
| Progress page for the owner | https://ankurvit.github.io/night-nets/progress.html |
| Test of the live match connection | https://ankurvit.github.io/night-nets/connection-test.html |
| Repository (public) | https://github.com/Ankurvit/night-nets |
| Checks that are running | https://github.com/Ankurvit/night-nets/actions |
| Release notes | https://github.com/Ankurvit/night-nets/blob/main/CHANGELOG.md |
| Private copy inside Claude | https://claude.ai/artifact/MHLhSGrHMdzsxinhMpZopC |

The private copy inside Claude can only be updated by Claude. Ignore it. It will be older than the website while somebody else works on the game, and that is fine.

---

## 2. Read this first: the ten rules that protect the live game

1. **`main` is live.** Whatever lands on `main` is on people's phones one to three minutes later. There is no staging step after it.
2. **Never push to `main` before both checks are green on the branch `internet-test`:** "integration tests" (5 jobs) and "Real match over the internet" (26 jobs).
3. **Every version needs one version number everywhere.** `window.VER` in `index.html`, the last line `//@0.x.y` in each of the 48 code files, the top entry in `releases.js`, and `CHANGELOG.md`. If one code file has an old mark, phones ask for it again and again and reload the page. This really happened and made the game open very slowly for a day. Use `tools/stamp.py` (section 7).
4. **If the simulation changes, raise `PV` in `mp.js`.** Both phones calculate the same ball. If one phone runs older rules, the two scorecards drift apart. Raise it when in doubt.
5. **Randomness that can change the ball, a fielder or the score must come from `RND()`.** `Math.random` (also available as `random`) is only for things you see or hear.
6. **Do not delete, rename or re-record anything in `voices/`.** Those files cost real money and cannot be made again for free.
7. **Do not reformat, minify, "clean up" or convert the code** to TypeScript, modules, React or a bundler. Lines are long on purpose, files are plain scripts that share globals, and the load order matters. A formatter would touch everything and make every later comparison useless.
8. **Only one AI or person changes the game at a time.** The owner says who. Before you start, check that nobody else's check is running.
9. **Every feature and every bug fix gets a test in `tests/integration.py`,** and all older tests keep running.
10. **Ask the owner before spending money or credits,** before inventing new funny content, and before removing anything a player can see.

---

## 3. Where to push, and where not to

### Branches you use

| Branch | What for | Who sees it |
|---|---|---|
| `gemini/<topic>`, for example `gemini/sleek-look` | Your daily work. Make as many as you like. Pushing here starts no checks and changes nothing live | Nobody |
| `internet-test` | The candidate. Force-push your finished branch here to start both checks. It is overwritten all the time, so never keep work only here | Nobody, but the checks run |
| `main` | The live game. Only after both checks are green | Everybody, at once |
| `progress` | One file, `status.json`, which feeds the progress page. Written only by `tools/progress.py`. It is force-pushed with a single commit each time | The owner |
| `handover` | This file, the tools and unfinished work. Not game code | Whoever looks |

### Branches you leave alone

All branches that start with `voices-`, plus `trial-*`, `early-*`, `hunt*`, `match-23`, `mars-only`, `relay-*`, `tests-only`, `left-over` and `join-natural`. They are old recording runs and experiments. Some hold the only source of a voice pack. Do not delete, merge or push to them. Pushing to some `voices-*` branches starts long recording jobs.

**Never merge an old branch into `main`.** Many contain outdated copies of the whole game.

### Paths on `main`

| Path | Rule |
|---|---|
| `*.js` in the root listed in `CODE` in `index.html` | Game code. You may change it |
| `index.html` | Page, all styles and the loader. You may change it, but read section 8 on the loader first |
| `releases.js` | Write the release note here. Never write `CHANGELOG.md` by hand |
| `CHANGELOG.md` | Made by `tools/stamp.py` |
| `tests/` | Add tests. Do not delete or weaken one to make a check pass |
| `m0.js` to `m5.js`, `assets.js` | Packed models and textures. Do not touch. If you must, `MH` in `index.html` has to change (the stamp tool does that) |
| `b_*.js`, `g_*.js` | Bodies and models made in Meshy and converted. Add new ones. Do not edit by hand |
| `voices/` | Do not touch, see rule 6 |
| `tales/` | Sound of the tournament films. Add new ones, leave the old ones |
| `tools/voices*` | Do not touch. A change in `tools/voices/**` or `tools/voices-hindi/**` on `main` starts a recording job on up to 20 machines and can block all checks for hours |
| `tools/internet-match/`, `tools/relay-check/` | Test tools. Change with care |
| `.github/workflows/` | Change only when the owner agrees |
| `.nojekyll`, `manifest.webmanifest`, icons, `poster.jpg` | Leave alone |

### Getting a copy

The repository is large: about 460 MB of voices, and about 1.4 GB of history. Take a small copy:

```bash
git clone --depth 30 --filter=blob:none https://github.com/Ankurvit/night-nets.git
```

Two more facts about size: GitHub Pages has a limit of about 1 GB for a site, so there is not unlimited room for more voices. And never commit videos, screenshots or zip files.

---

## 4. State today

Check `CHANGELOG.md` and the progress page first. This section was true at 00:10 on 29 December 2026 (Indian time) and may have moved on.

| Version | What | State |
|---|---|---|
| **0.40.1** | Every film has its sound | **Live.** `PV` is 22 |
| **0.40.2** | Restart the tournament at any point, watch the intro at any time, a Tournament button in Pause. In the gully a ball inside a home is a dot ball every time | Built. Candidate 2 is on `internet-test`, both checks running. `PV` is 23. If both are green it goes to `main` as it is |
| **0.41** | Sleek look, plus more grip in close finishes | Chosen by the owner. A first version of the look exists as `unfinished/sleek-look.patch` |
| 0.42 to 0.48 | See section 19 | Not started |

### The two checks of 0.40.2

- integration tests: https://github.com/Ankurvit/night-nets/actions/runs/52357438862
- Real match over the internet: https://github.com/Ankurvit/night-nets/actions/runs/52357438726

If `main` still says 0.40.1 when you start and both are green, releasing 0.40.2 is your first job (section 6, from step 7).

### `unfinished/sleek-look.patch`

Made against 0.40.0. It has been tried against 0.40.2 with `patch -p1 --dry-run` and fits. It contains:

- `engine.js`: a two-tone kit drawn in the shader for the sculpted bodies. Dark shoulders and sleeves, a fine gold line, dark side panels, a double stripe on the trousers, a stronger edge of light round the player
- `world.js`: bigger name and number on the back
- `game.js`: the batting camera is lower and closer (the line that sets `ce`, `cc` and `cf`)
- `index.html`: the small map, the tip and the sound buttons fade while the ball is on its way

Still missing: a cleaner ball trail, matching kits for the other teams, a look at all six grounds, both hands, upright and sideways phones, small phones, lighter graphics, and tests. **No helmet:** the owner said so. It must be our own design: he showed a screenshot of another cricket game as a feeling, not as something to copy.

```bash
git switch -c gemini/sleek-look origin/main     # after 0.40.2 is live
patch -p1 --dry-run < sleek-look.patch
patch -p1 < sleek-look.patch
```

### More grip in close finishes (asked for on 28 December)

The owner wants the commentary to become as exciting as real cricket once a match is close. What I found:

- `tension()` in `game.js` already gives 0 to 1 for how tight a chase is. It drives the sound of the crowd in `bed()`.
- The recorded lines do not follow it. A four in the last over plays the same recordings as a four in the first. `moodOf()` in `commentary.js` shapes only the phone's own computer voices, not recordings.
- The only recordings made for a tight chase are `sit-last_over`, `sit-need_six`, `sit-one_run` and `sit-level` (two or three lines each, the same for every style) and `talk-<style>-chase`.
- After an over the pair may still tell a story or a fact in the middle of a tight finish (`gossip` and `BREAK` in `commentary.js`).

**Part 1, free, belongs in 0.41.** While `tension()` is above about .45: no stories, facts or flirting about anything but the match; every ball gets a call; before every ball of the last over they say what is needed (the recordings `num-need-*` and `num-off-*` in `spot.js` exist); the crowd goes quiet in the run-up and loud afterwards; the second voice comes in sooner. Write a test for each.

**Part 2 needs new paid recordings.** The owner was asked and had not answered when this was written. Record nothing until he says yes.

---

## 5. How the owner checks progress

Ankur, these are your ways to see what is happening, from the easiest to the most detailed:

1. **The progress page:** https://ankurvit.github.io/night-nets/progress.html. It shows what is happening now, each version with its steps, how many tests have passed, which are running, and when each version is expected. It asks GitHub by itself, but the words "now", the plan and the expected times are only as fresh as the last `tools/progress.py` call. Gemini has to make those calls.
2. **Which version is live:** open the game. The version is at the bottom of the home screen. Tap it for the release notes.
3. **The Actions page:** https://github.com/Ankurvit/night-nets/actions. A yellow dot is running, a green tick has passed, a red cross has failed. Tap a run to see its jobs, and tap a job to read what failed. The free GitHub app on your phone shows the same.
4. **What went live and when:** https://github.com/Ankurvit/night-nets/commits/main

A normal version takes about 45 to 60 minutes in the checks, plus one to three minutes to go live.

### Gemini: what the owner expects

- Call `tools/progress.py` at every step: build started, tests written, checks started (with the run numbers), checks passed, live, stopped. If you stop work on purpose, the page must say "Stopped" and why.
- List the features of each version on the page (`feat`). Add one as soon as it is added to the version.
- Give times from a real clock, in Indian time. Never guess the time.
- Start the commit message with the version, for example `v0.41.0 candidate 1: sleek look`. The page uses this to find the right test run.
- When you report in chat, use a small table with done, pending and expected time.
- With every release, send: both links, what is new in plain words, which bugs are fixed, and the list of new tests.
- Use simple words. The owner is a technical program manager. He knows how software is made, but wants short explanations without jargon.

---

## 6. How a version is made, step by step

```bash
# 0. nobody else is working, and no check is running
gh run list -R Ankurvit/night-nets -L 5

# 1. start from the live game
git fetch origin
git switch -c gemini/my-topic origin/main

# 2. build it, look at it in a browser at phone size
python3 -m http.server 8000        # then open http://localhost:8000

# 3. write new tests in tests/integration.py, and run them alone
pip install playwright && playwright install chromium webkit
python3 tests/integration.py . part_of_the_test_name

# 4. put the release note at the TOP of the list in releases.js, then stamp
python3 stamp.py 0.41.0
python3 stamp.py --check

# 5. commit, and send the candidate to both checks
git add -A && git commit -m "v0.41.0 candidate 1: sleek look"
git push origin gemini/my-topic
git push --force origin HEAD:internet-test

# 6. wait for both: "integration tests" and "Real match over the internet"
gh run list -R Ankurvit/night-nets -b internet-test -L 2
gh run view <run id> --log-failed          # if something failed
gh run rerun <run id> --failed             # only if the machine was at fault

# 7. both green: put exactly the checked commit live
git fetch origin
git log --oneline origin/main..HEAD        # only your commits may be listed
git push origin HEAD:main

# 8. wait for "pages build and deployment" to finish, then open the live game
#    and see that the version on the home screen is the new one
gh run list -R Ankurvit/night-nets -b main -L 4
```

Notes:

- `gh` is GitHub's own command line tool. Without it, use the Actions page in a browser. You need the owner's permission to push to this repository. He gives it when he connects GitHub. Never ask him for a password or a token in a chat.
- **Version numbers** are `0.x.y`. A larger version raises x and sets y to 0. A fix raises y. Stay below 1.0 until the owner says otherwise. The version shows on the home screen only, never in a match.
- **Pushing to `main` runs the integration tests once more** on the released commit. Look at the result. If it fails with something real, fix it at once.
- **If a release turns out to be broken:** `git revert <commit>`, stamp a new higher version with a note, and push that. Never put an older version number back, because phones compare and cache by version.
- **Do not send a second candidate while the first is running,** unless you mean to replace it. A new push cancels the running integration tests, but not the old internet matches: cancel those with `gh run cancel <id>`, or the 20 machines are blocked.
- **Small urgent fix:** the same steps. There is no shortcut around the checks.

---

## 7. The tools in this handover

In the branch `handover`:

| File | What it does |
|---|---|
| `tools/stamp.py` | Sets one version number everywhere, writes `CHANGELOG.md` from `releases.js`, changes `MH` if a packed model changed and the voice number if a voice pack changed, and checks the syntax of all files. `--check` only looks. Copy it outside the repository or run it by its path from the root of the repository |
| `tools/progress.py` | Writes the progress page. `progress.py show` prints the present state |
| `unfinished/sleek-look.patch` | See section 4 |
| `reference/` | The old private scripts, **only to read.** They use folders that exist nowhere but on my machine. `cand.sh` and `rel.sh` show how a candidate and a release were sent, `build_web.py` how the public copy was made, `conv.py` and `conv_static.py` how models were converted, `cut_match_talk.py` and `place_lines.py` how long recordings were cut into lines |

You do not need my old build. It mainly copied files, added the version marks and wrote the change log. `stamp.py` does the same directly in the repository. Two things it did are already in the files on `main`: `window.STAMP=1` and the web page tags in `index.html`. Keep both.

---

## 8. Architecture

### The whole thing on one page

```
index.html ── styles, all screens (HTML), and the loader
   │
   ├─ m0..m5.js, assets.js        packed 3D models, textures, the face of the default player
   ├─ 48 code files               in the order of the CODE list. Plain scripts sharing globals
   │
   │  engine.js   maths, shaders, WebGL        world.js   stadium, players, render()
   │  game.js     the ball, the match, step(), loop()      match.js   toss, innings, bowling
   │  mp.js       live matches                 commentary.js + voice.js + spot.js   the commentators
   │
   ├─ after the start: b_*.js     sculpted bodies
   ├─ when a ground needs them: g_*.js   houses, animals, people
   ├─ when they speak: voices/*.bin      recorded commentary
   └─ in a tournament: tales/*.mp3       film sound
```

There is **no server**. Everything is saved on the phone in `localStorage`. Two phones talk through public relays and, when possible, directly.

### Plain scripts that share globals

Files are not modules. They all run in the same global scope, in the order of `CODE`. Many are one object made by a function that runs at once:

```js
const CUP=(()=>{ /* private */ return{open,go,done,/* ... */}})();
```

- **A new global name must be free everywhere.** Search all files first. `LIGHT` is a piece of shader text in `engine.js`, `G`, `D`, `W`, `B`, `S`, `T` and `R` are taken. A clash stops the game from starting.
- **The same goes for element ids** in `index.html` and for `localStorage` names.
- **A new code file** has to be added to `CODE` in `index.html` at the right place, and it needs the version mark (the stamp tool adds it).
- `'use strict'` is at the top of the files. Keep it.
- The code uses short names and long lines. New code should look like the code around it. Comments are plain English sentences that say why.

### The loader (the script at the end of `index.html`)

It loads files ten at a time, shows a bar, gives up on a stalled file after 12 seconds and tries again, and keeps files in the browser cache `nn-models`.

- Code files are asked for as `file.js?v=VER`, packed models as `m0.js?v=MH`. So a new version downloads the code again, but not the models.
- `stale()` checks that each code file ends with `//@VER`. After a release, a phone may get the new page with yesterday's code. Then the file is asked for again, and in the end the page reloads itself. This is why the marks matter.
- `nn_boot` counts starts that never finished. After a failed start the next one uses lighter graphics.
- `window.TIER` is 0 (computer), 1 (phone) or 2 (lighter graphics). `window.HQ` is the best picture, for newer phones and computers. `GOLIGHT(1)` turns lighter graphics on automatically, and that choice expires. A choice made by the player (`nn_gfx`) does not expire.
- `window.UNCUT` is true for the link with `?uncut`.

### The main loop

`loop()` in `game.js` runs once per picture. It calls `step(dt)` to move the world, then `render()` to draw it. In a live match `MP.steps()` calls `step` in fixed pieces of 1/60 second, so that both phones do the same sum.

In tests, `frozen=1` stops the loop, and the test calls `step(1/60)` by itself. That makes a match run much faster than real time.

---

## 9. File by file

| File | Main object | What it holds |
|---|---|---|
| `engine.js` | | Matrix maths, WebGL set-up, shaders for sky, ground, skin and cloth, hair, crowd, shadows and the final picture |
| `unpack.js` | | Unpacks the packed models |
| `world.js` | `S`, `PS`, `MEN` | Geometry builder `Geo`, City Lights Stadium, player poses, shirts, the players and `render()` |
| `venues.js` | `VN` | The other grounds, the ground picker, drinks break, flying saucer |
| `models.js` | `MD` | Loads and draws the `g_*.js` models. If one never arrives, the old simple shape stays |
| `gully.js` | `GLY` | Gullu's Street: houses, windows, car, open drain ("naali"), lane rules, visitors |
| `fetch.js` | `FT` | The small games in which you fetch the ball |
| `funny.js` | `FUN` | Funny moments per ground: lights out, drone, crab, wave, cow, uncle |
| `tale.js` | `TALE` | Films between tournament matches |
| `sirlines.js`, `class.js` | `SIRL`, `SIR` | Net practice with the coach, Sharma Sir |
| `look.js` | `LOOK` | Faces, hair, beards, make-up |
| `lines.js`, `story.js`, `takes.js`, `takes2.js`, `takes3.js`, `hindi.js` | `LINES`, `STORY`, `TAKE` | Texts of the commentary. The text is part of the key of a recording: change a letter and the recording is not found |
| `human.js` | `HUMAN` | Overlaps, pauses, laughs, and no repeats |
| `voice.js` | `REC` | Plays recorded packs |
| `spot.js` | `SPOT` | What the pair sees: where the ball went, the shot, the chase, field changes. Match talk by style, facts, the welcome to the ground |
| `commentary.js` | `CM` | Decides who says what and when. Settings in `CM.st` |
| `strip.js` | `STRIP` | The small pitch that shows where the batters are, and the partner's shouts |
| `tv.js` | `TVC`, `BOOM` | TV cameras between balls, big titles |
| `drs.js` | `DRS` | Reviews, ball tracking, sound wave, slow motion |
| `replays.js` | `RPL` | Twelve kinds of replay |
| `living.js` | `LIFE` | Breathing, blinking, crowd waves. Changes only the picture |
| `scorecard.js` | `BRD` | The big scoreboard on every ground |
| `body.js` | `BD` | The sculpted bodies `b_*.js` |
| `skill.js` | `STARS` | Star ratings, 40 stars per team |
| `clubs.js` | `CLUBS` | Random team names |
| `team.js` | `TEAM` | Players, editor, photos on faces |
| `fields.js` | `FS` | Fielding positions, ICC limits, own field |
| `rain.js` | `RAIN`, `DLS` | Weather, rain breaks, Duckworth-Lewis-Stern |
| `smart.js` | `SM` | How the computer bats, bowls, sets a field and reacts |
| `match.js` | `MATCH` | Toss, innings, your bowling, the computer's batting, scorecards |
| `squad.js` | `SQ` | Sixteen players, choose eleven (five in the gully) |
| `share.js` | `CLIP`, `DUEL`, `WEB`, `LINK`, `seeded` | Clips, challenges, and the seeded random numbers |
| `relay.js` | `RELAY`, `SCH` | Encrypted relays for live matches |
| `qr.js` | `QRC` | QR code of the invitation |
| `mp.js` | `MP` | Live matches: protocol, lobby, coming back |
| `coop.js` | `CO` | Two friends on one team, and choosing the next batter |
| `daily.js` | `DAILY` | Daily challenge, streak, points |
| `cup.js` | `CUP` | Tournaments |
| `quick.js` | `QK` | One over from the home screen, rematch |
| `releases.js` | `RELEASES`, `NEWS` | Release notes |
| `guide.js` | `GUIDE` | The controls screen before the first ball |
| `game.js` | `G`, `D`, `W`, `B` | Ball physics, batting, fielding, running, results, screens, main loop. Loaded last |

---

## 10. The match engine in detail

### Space

Metres. The batter stands at x = 0, z = 0. The bowler comes from z of about 20. y is up. For a right-hander the off side is x below 0. For a left-hander the world is mirrored by `G.H` (1 or -1). **Multiply x by `G.H` whenever you work with sides.** Forgetting it is the most common mistake with left-handers.

### The state

| Name | What |
|---|---|
| `G` | The match: `runs`, `wk`, `balls`, `max`, `target`, `side` ('bat' or 'bowl'), `mode` ('set', 'chase', 'nets' ...), `mt` (the whole match, with innings), `diff` (level 1 to 10), `ov` (overs), `q` (queue of scenes), `last` (result of the last ball), `team`, `ro` (players), `on` (the two batters), `mp`, `co`, `seed` |
| `G.st` | What is going on now: 'menu', 'run' (the ball is on its way), 'field' (it has been hit or missed), 'scene', 'hold', 'end' and others |
| `D` | The delivery: calculated in advance by `sim()`. `D.t` is the time, about 0 when it reaches the batter |
| `W` | The swing: which shot, how well timed |
| `B` | The ball after it was hit or missed: `p` place, `v` speed |
| `RN` | Running between the wickets |
| `S` | The scene: time, camera, light, ground (`S.v`) |
| `MEN` | All figures on the field |

`S.v` is the ground: 0 City Lights, 1 Sunny Beach, 2 Snow Mountain, 3 Village Farm, 4 Mars, 5 Gullu's Street, 6 the school ground of net practice.

### One ball, from start to end

1. `newBall()` chooses or takes over the delivery and calls `sim()`
2. The player swipes and `swing()` makes `W`. `stepOut()` is a double tap
3. `launch()` sends the ball away
4. `field()` moves fielders and ball, `running()` moves the batters
5. `settle()` and `result(r,txt,sub,...)` add the score. `r` is the number of runs, 'W' for a wicket. **Every score goes through `result()`**
6. `result()` fills `G.q` with scenes: replay, umpire, reaction, review. `scenes()` plays them one after the other
7. `next()` prepares the next ball, the next batter, the next over or the end

A scene is an object: `{d: seconds, on(){start}, f(t,dt){draw, return the camera}, end(){tidy up}}`.

### Saving

`save()` writes the match to `nn_inn` after every ball, so it can be continued after closing the page. New things that must survive belong in the list `KEEP` or in `G.mt`.

---

## 11. Live matches between two phones

This is the most delicate part. Please read it twice before you change it.

### How they meet

The host gets a five-character code. The friend taps a link, scans the QR code or types it. Both connect in two ways at once: through several public relays (MQTT brokers and Nostr relays, see `HOSTS` in `relay.js`), and directly with WebRTC through PeerJS. Everything on the relays is encrypted, because anybody can listen there. Hotel and office networks block some routes, so several relays on the ordinary web port are there on purpose.

### How they stay the same (lockstep)

The phone of the person who bats leads. It sends the ball with its seed, and each tap with the number of the step in which it happened. The other phone runs the same `step()` calls with the same seed and the same taps, a moment later. At the end of each ball the leader's result counts (`MP.settleUp()`).

That only works if both do exactly the same sum. So:

- Use `RND()` for everything in the simulation. It is seeded for each ball.
- `Math.random` in the simulation is a bug, even when it "only" changes a fielder by a centimetre.
- Calling `RND()` one more or one less time shifts all numbers after it. If only one phone thinks (for example the computer opponent), swap the source meanwhile, as `match.js` does: `const k=RND;RND=random; ... RND=k`.
- Nothing in the simulation may depend on the size of the screen, the language, the graphics level, whether the voices have loaded, or the time on the clock.
- Things only for the eye (`living.js`, replays, cameras) must not change the ball, positions used by the simulation, or `G`.
- Raise `PV` in `mp.js` when the simulation or the messages change. Phones with different numbers ask the players to reload.

### Coming back

A phone can be minimised, closed or lose its network. The other waits and says so. After reloading, the match is continued from saved steps. Many tests cover this (`a_closed_page_comes_back_*`, `dead_lines_are_built_again`, `a_quiet_phone_is_waited_for`).

### Two modes

"Against each other": one bats, one bowls. "Same team": both bat together against the computer (`coop.js`), each runs for himself. The choice can be made on the QR screen before the friend arrives.

---

## 12. Commentary and voices

### What the owner wants

This matters most to him. He called robotic commentary "the biggest turn off". It has to sound like two real people at a cricket ground: quick, with feeling, about the match. Spoken only, never written on the screen.

- The commentators are Maya and Raja.
- Styles: `romance`, `funny`, `argue`, `serious`, `boring`, `cuss`. Languages: `en`, `hi`, `bho` (Bhojpuri), `pan` (Punjabi), `har` (Haryanvi).
- **The match comes first.** Every ball is called. A second line may follow in the style of the pair. Stories and facts only in breaks: after an over, after a wicket, before the first ball.
- **A story goes on from the next line** after an interruption. It never starts again or changes the subject.
- **In Romantic both talk only about cricket while a ball is being played.** They flirt between balls. There is no Romantic in net practice.
- **Names only at big moments:** four, six, wicket, new batter, fifty.
- **Whole recordings only.** Never glue words or numbers into a sentence: that is what sounded robotic.
- **They may only say what is true.** `CLAIM` and `truth()` in `spot.js` check this.
- Boring is slow on purpose.
- In the cussing style the swearing is aimed at the cricket, never at a person or a group. It is reached only with `?uncut`.
- While fetching the ball in the gully they talk about what the player is doing, and they may mislead about where the ball is. The child on the wall always tells the truth.

### How it works

`result()` calls `CM.say('four')`. `CM` chooses lines through `natural()`, which asks `SPOT` (exactly this ball), then the lines of the style, then general shouts. Chosen lines wait in the queue `Q`, and `pump()` plays them. If a new ball begins, small talk is dropped and calls stay. If recordings are missing, the phone's own voices speak.

### The packs in `voices/`

A pack holds many short MP3s in one file:

```
4 bytes   length of the list, unsigned, little endian
list      JSON: {"key": [start, length], ...}
rest      the MP3s, one after the other
```

A key starts with the voice, 0 for Maya and 1 for Raja.

| Files | What |
|---|---|
| `take-<lang>.bin`, `take-<lang>-love.bin`, `take-<lang>-fun.bin` | Shouts and quick calls, one set for each couple of voices |
| `take-<lang>-<style>.bin` | Lines of a style |
| `ball-<lang>-main.bin`, `-love`, `-fun` | Where the ball went, situations, numbers |
| `more-<lang>-<style>.bin` | Stories, facts, match talk, welcome to the ground |
| `hello-*` | The first words of a match |
| `run-<lang>-m.bin`, `-f` | Shouts of the batting partner |
| `nm-main-0.bin` to `nm-main-399.bin`, `-love-`, `-fun-` | About 5,000 player names. Sorted by sound with `snd()` and `bucket()` |
| `sir-*` | The coach |
| `take-fx.bin` | Laughs, gasps, sighs |
| `en-*`, `hi-*`, `story-*` | Older free voices, still used as a reserve |
| `index.json` | List of packs. `v` changes the address, so that phones load changed packs. `sets` lists what exists: a pack that is not in it is never asked for |

The three couples of voices: `love` for Romantic, `fun` for Funny and Cussing, `main` for everything else. Do not mix them.

### Recording new lines, only after the owner's yes

1. Write the lines with a short direction in brackets, such as `[excited]`, and natural spoken language. Hindi in Devanagari, no Roman letters
2. Record many lines in one long take for each voice with ElevenLabs. Settings the owner chose: live cricket commentator, stability 0.4, played about 1.12 times as fast (not Boring)
3. Find where each line begins and ends. `reference/place_lines.py` matches sounds and also works for Hindi
4. Cut, level, make packs, add the keys, change `v` and `sets` (`stamp.py` does the last two)
5. **Send a sample first and wait for his opinion.** Then the rest
6. Add tests that every line the game can ask for has a recording

---

## 13. Graphics, models and bodies

- Everything is WebGL 2, without a library. Shaders are text in `engine.js`. Grounds and small things are built in code with `Geo`.
- The player skeleton has 17 bones. Poses are in `PS` in `world.js`. The batter can be mirrored.
- `b_mbat`, `b_mbowl`, `b_fbat`, `b_fbowl` are the bodies: men and women, batting and bowling. Head, hands holding the bat, hair and face are our own. That keeps faces and photos working on every body.
- `g_<name>.js` are still models: `n` points, `t` indexes, `mn` and `sz` for the box, `d` base64 geometry, `i` the picture. Load them with `MD.need([...])`, draw them with `MD.draw`. Always keep a simple shape in case the file does not arrive.
- Funny gestures of players and umpires must stay when bodies or faces change. The test is `funny_gestures_are_all_there`.
- The batter's face photo is put on the head on the phone itself. The photo never leaves it, except to the friend's phone during a live match.
- Turn heavy effects off for `TIER` 2 and for `S.slow`. The game measures its own speed and lowers the resolution.
- After a change to a shader, look at all six grounds, day and night, both hands and all three graphics levels. A shader that compiles on a computer can fail on a phone: keep to simple GLSL ES 3.00 and check `gl.getError()`.
- The owner likes: strong clear colours, a bright side and a shaded side, real light, nothing in the way of the ball. He does not want: a helmet, a pitch that wears out, an arrow for the wind.

---

## 14. Tournaments and films

`LIST` in `cup.js` describes a tournament: five matches, opponents, level, overs, ground, names of the films, and a family chat after each match. `SOON` lists the ones that are coming. A tournament match carries `G.mt.cup={k,n}`. Everything is saved in `nn_cup`.

Rules from the owner: about five matches each. One of the first three may be lost. Lose a knock-out match and you are out. Progress is saved, also in the middle of a match. A story with funny films runs through the tournament, and every film can be skipped. A cup between friends comes later. Restart asks once, keeps the trophies and plays the intro film.

A film is one sound file for each language (`tales/<name>-hi.mp3` and `-en.mp3`), a list of who speaks when (`CUES`), and camera shots (`SCENES`). `TALE.play(name, then)` plays it. On iPhones, sound may only start inside a tap. That is what `wake()` is for. Do not move it.

To add the next tournament: write the story, let the owner read the idea, record the voices after his yes, build the scenes, add it to `LIST`, take it out of `SOON`, and write the same tests as for `mpl`.

---

## 15. Saved settings on the phone

`localStorage`, all names begin with `nn_`. **Never reuse a name for something else, and never change the shape of saved data without reading the old shape too.** People have teams, streaks and trophies in there.

| Name | What |
|---|---|
| `nn_inn` | Match in progress |
| `nn_cup` | Tournaments |
| `nn_day`, `nn_quick`, `nn_best` | Daily challenge with streak and points, one-over game, best score |
| `nn_team`, `nn_tname`, `nn_tauto`, `nn_teamon`, `nn_pick` | Team, its name, one batter or eleven, chosen batter |
| `nn_com`, `nn_com_x` | Commentary settings, clean link and `?uncut` |
| `nn_ov`, `nn_diff`, `nn_ven`, `nn_sky`, `nn_rain`, `nn_tip`, `nn_fld`, `nn_fldk` | Overs, level, ground, weather, one tip one hand, own field |
| `nn_class`, `nn_sir` | Net practice |
| `nn_me`, `nn_dev` | Name and random number of the phone in live matches |
| `nn_tier`, `nn_hq`, `nn_gfx`, `nn_auto`, `nn_boot`, `nn_dl` | Graphics level and failed starts |
| `nn_ctl` | Used by the tests to pass the controls screen |

In `sessionStorage`: `nn_mix` and `nn_up`, against endless reloads. Browser caches: `nn-models` and `nn-voices`.

---

## 16. The tests

`tests/integration.py` opens the real game in a real browser and plays it. In 0.40.2 it has 228 tests.

```bash
python3 tests/integration.py                       # all, more than an hour on a small machine
python3 tests/integration.py . gully               # only names that contain "gully"
LIST=1 python3 tests/integration.py                # print the names
NN_PART=0/5 python3 tests/integration.py           # the first of five parts, as on GitHub
COVER=1 python3 tests/integration.py               # also measures how much code is reached
```

A test looks like this:

```python
@test
def a_ball_in_a_home_is_a_dot_ball(t):
    g=t.page(2)                      # opens the game at graphics level 2, with the loop stopped
    g.evaluate("VN.use(5);MATCH.begin('bat',true);run(1)")   # run(seconds) moves the game on
    r=g.evaluate("[G.runs,G.wk]")
    check(r==[0,0],f'wrong score {r}')
```

- `t.page(tier, w=390, h=740, store={...}, team=True)` opens a page. `check(ok, why)` fails with a reason.
- Any JavaScript error on the page fails the test.
- A test that fails is tried once more. Fails twice, it counts.
- `tests/solo.js` plays a whole match by itself and checks that batting, bowling and total agree.
- `tests/fake_relays.js` pretends to be the relays, so that two pages can meet on one machine.
- Tests also run in the Safari engine (webkit), as Android and as iPhone, on a slowed-down processor and on a weak network.

`tools/internet-match/` makes two separate computers meet over the real internet and play whole matches, with cut lines, closed pages and blocked networks. Both must end with the same scorecard.

**What a new test must do:** use the feature the way a player does, at a small phone (320 x 568), a normal one (390 x 740) and sideways (844 x 390) when it has a screen. For a bug fix, first see that the test fails with the old code.

**Tests that sometimes fail because a machine is slow:** `natural_stories_go_on_from_the_next_line_after_a_ball`, and single internet matches when the partner's machine starts very late. Read the log before you call it a slow machine. More than once a "slow machine" turned out to be a real bug.

---

## 17. GitHub Actions

| Workflow | Starts | What |
|---|---|---|
| `integration tests` | push to `main` or `internet-test`, or by hand | 5 jobs, about 45 to 60 minutes |
| `Real match over the internet` | push to `internet-test`, or by hand | 26 jobs, about 45 minutes: relays, direct link, 12 matches with a host and a guest each, and the comparison |
| `Check live match relays` | `relay.js` or `tools/relay-check/**` changes on `main` | Are the public relays reachable |
| `Record commentary voices`, `Record Hindi commentary` | `tools/voices/**` or `tools/voices-hindi/**` changes on `main` | Old free voices. **Do not start them** |
| `pages build and deployment` | every push to `main` | Puts the site live |

At most 20 machines run at the same time, so two candidates at once make both slow and matches time out. Work comes back as a status on the commit, which the progress page reads.

If a match failed only because a partner came too late, use `gh run rerun <id> --failed`. The comparison may then read an old result. In that case compare the lines with `"card"` in the logs of host and guest yourself.

---

## 18. Product rules the owner has set

**Cricket and grounds**
- Gullu's Street: five a side, stacked stones as wicket, no circle, no leg before, no runs behind the wicket, the first ball is a trial, the last batter bats alone, one tip one hand is a setting, no Duckworth-Lewis, play goes on in the rain
- In the gully a ball inside a home, over the wall or through a window, is a dot ball every time (from 0.40.2). The car windscreen is still out. The owner was told and can change that
- Fielders of the other side are slower in the gully and in the Mohalla Premier League
- The pitch never deteriorates
- Mars has low gravity, a storm instead of rain, no snow
- Ground means along the ground: such a shot must not go up and be caught, except a thin edge
- The controls screen comes after the toss, right before the first ball, always, without a "do not show again" box

**Team**
- Sixteen in the squad, eleven play, five in the gully, 40 stars at most for those who play. One star is free
- Teams belong to each phone and are random at first. The default player is Riya Mehta
- Riya always keeps her own face and body

**Replays**
- Three to four seconds, a tap skips, at most one per ball, about two an over, wickets always. Shorter in matches with a friend

**Style**
- "Night Nets Cricket" is the name everywhere. "Gullu Cricket" for the lane
- Buttons and texts explain themselves. Few words, large touch areas, nothing on top of anything else
- Funny is good. Ask him about ideas for new jokes before you build them

**Content**
- No real players, no real teams, no logos, no film songs or tunes, no quotes from others
- No jokes about religion, caste, turbans, borders or real persons
- Facts must be true, checked, and not go out of date
- Photos that the owner sends in a chat are private. They never go into the repository

---

## 19. Agreed plan and open questions

| Version | What | Planned |
|---|---|---|
| 0.41 | Sleek look, more grip in close finishes (part without new recordings) | Tue 29 Dec |
| 0.42 | Players who move like people: real movement for batting, bowling and fielding. **First show one bowling action as a before and after video and say what it costs** | Thu 31 Dec |
| 0.43 | Confidence meter | Fri 1 Jan |
| 0.44 | Faces that react, real ground sound, afternoon light that turns into floodlights | Sat 2 Jan |
| 0.45 to 0.48 | Shaadi Cup, Office Cup, Gali se Mars tak, Bhoot League. One a day | From Sun 3 Jan |
| Later | Video clip to share, group photo, taunt link, singing commentary | |

These dates assumed that I go on without a break. Give the owner your own.

### Confidence meter, as agreed

- One bar for the batter, one for the bowler, both on the screen. Both start in the middle
- High batter: more power, cleaner hits, fewer edges and mishits. **Not** more time and **not** faster running
- High bowler: pace, movement, accuracy, fewer wides
- About 15% each way
- It lasts for this match. Only in tournaments does it carry over
- A batter is shaken by three or more dots in a row, a dropped catch, a close leg before, a bouncer or very fast ball, edges, three or more mistimed shots, playing and missing. **Not** by the partner getting out
- Too sure of himself: a very small extra risk, only at the very top
- Stars matter: a star stays calm and recovers faster, a tail-ender loses his nerve quickly
- It goes up with easy singles, a talk with the partner (once an innings, with a funny line), the captain's talk with the bowler (once an innings), a change of bowler or field
- The same on both phones, and the computer follows the same rules. This changes the simulation, so raise `PV`

### Waiting for the owner's answer

1. Record new lines for close finishes, in five languages or only Hindi and English? This costs credits
2. Which of these graphics next: better faces for the other players, hair, more detail close up, light and weather, a crowd in 3D?
3. A count of matches and returning players without names. **Not without his clear yes**

### Not to be built until he asks

- Two players on one phone without internet, and an offline opening
- A pitch that wears out, a helmet, an arrow for the wind

---

## 20. What to do and what not to do

**Please do**
- Start small. Make a one-line change with a test and take it through all steps before you begin something big
- Read the code around a change, and search for every other place that uses the same name
- Look at the game yourself after every visible change: screenshots at 390 x 740, 320 x 568 and 844 x 390
- Say honestly what is not finished and what you could not check
- Correct yourself when an explanation turns out to be wrong
- Keep versions small. One subject for each version
- Bring this handover up to date in the branch `handover` when a rule or the structure changes

**Please do not**
- Push to `main` without green checks, or force-push to `main` at all
- Rewrite, reformat, rename or restructure
- Add a library, a package manager, tracking, advertising, accounts or a server
- Delete tests, make them weaker, or raise waiting times just to make them pass
- Shorten the waiting times in `tools/internet-match/play.py`. It breaks the matches
- Change texts of recorded lines
- Change the default player, her face or her name
- Put keys, passwords or private photos into the repository. It is public, and history keeps everything
- Start two big things at the same time

---

## 21. Lessons from bugs that really happened

| What went wrong | Why | What to remember |
|---|---|---|
| The game opened very slowly for a day | Two files had no version mark, so phones asked again and reloaded up to four times | Always run `stamp.py --check` |
| Players had a new page with old code right after a release | Pages and phones cache separately | Keep the loader's check |
| Two phones ended with different scorecards | One phone skipped batters who were already out, the other did not | Both phones must take the same path, also with one batter |
| A match froze when both left right after a wicket | The next batter was not saved | Test closing the page at every awkward moment |
| A phone came back with its own team settings instead of those of the match | It said the saved setting, not the one of this match | On coming back, use what the match says |
| Fielder stood beside the ball while the batters ran four | He was not allowed to pick up before a planned time | The nearest man goes to the ball itself |
| A fielder placed by hand vanished | The automatic correction moved exactly him | What a player has set is moved last |
| Good phones stayed on lighter graphics for ever | One bad start was remembered without an end | Automatic choices expire |
| Films had no sound on iPhones | Sound was started outside the tap | Sound begins inside a tap, and has a second way |
| A new name broke something far away | `LIGHT`, `tn` and `nn_pick` already existed | Search before you name something |
| The word "hidden" on an element did nothing | A style rule with `display` was stronger | Add a rule for `[hidden]` |
| Changing the commentary repeated the welcome and changed the field | It started things again that belong to the start of a match | Changing a setting changes only that setting |
| A photo looked nothing like the person | It was stretched to fit our face | Adjust the head to the photo, not the photo to the head |
| Matches failed in the checks for no reason | Machines were busy with recordings | Never record and check at the same time |

---

## 22. History, version by version

The project began on 25 December 2026. All dates are Indian time. `CHANGELOG.md` has every detail.

| Versions | Day | What was added |
|---|---|---|
| 0.1 to 0.5 | 25 Dec | First 3D batting game, then toss, bowling, scorecards, live matches, face editor, same team, taking turns in commentary, faster opening |
| 0.6 to 0.8 | 25 to 26 Dec | Recorded voices with free models, ten levels, bowlers who rotate, relays and direct link, Hindi again |
| 0.9 to 0.14 | 26 Dec | Own field with ICC rules, four more stadiums, rain and Duckworth-Lewis-Stern, left-handers, better graphics, one set of match settings |
| 0.15 to 0.19 | 26 Dec | Gullu Cricket, funny moments on every ground, alien umpires, net practice with Sharma Sir, fetching the ball, weather. The test suite began here |
| 0.20 to 0.23 | 26 Dec | Real conversations, skills in stars, new sculpted bodies, bright grounds, faces from photos |
| 0.24 to 0.27 | 26 to 27 Dec | Natural whole-line commentary, step out, sweeps and scoop, pretty gully with new models, own random team, better paid voices in place of the free ones |
| 0.28 to 0.31 | 27 Dec | Bhojpuri, Punjabi, Haryanvi, much faster opening, daily challenge, points, new home page, five-character codes, coming back after closing the page, a computer that thinks, two links, twenty new models |
| 0.32 to 0.34 | 27 to 28 Dec | Squad of sixteen, QR code, commentators who see where the ball goes, 275 stories, facts, 5,000 names, run strip, "the match comes first", 2,160 lines of match talk |
| 0.35 to 0.37 | 28 Dec | TV look, reviews with ball tracking, twelve replays, best moments video, welcome to each ground |
| 0.38 | 28 Dec | Shots along the ground stay down, players and crowd come alive |
| 0.39 | 28 Dec | Mohalla Premier League with films, one over, rematch, same team on the QR screen |
| 0.40, 0.40.1 | 28 Dec | Scoreboard on every ground, Tournament menu, slower lane fielders, film sound, necks |
| 0.40.2 | 29 Dec | Restart the tournament, ball in a home is a dot ball |

### Decisions behind the design

- **A web page and not an app:** it can be shared with a link and tested on any phone. Android and iPhone stores are possible later.
- **No server:** no cost and nothing to run. The price is dependence on public relays. If many people play, set up an own relay and change `HOSTS` in `relay.js`.
- **Lockstep and not sending positions:** very little data, so it also works on weak mobile networks. The price is the strict rule about random numbers.
- **Recorded whole lines and not computer speech:** gluing pieces and phone voices both sounded robotic.
- **An own engine and no Three.js:** small download and full control on slow phones.

---

## 23. Third-party services, licences and permissions

| What | Where used | Note |
|---|---|---|
| GitHub Pages and Actions | Hosting, checks | Free for a public repository |
| PeerJS 1.5.4 (MIT) | Direct link in live matches | Loaded from unpkg.com only when needed |
| Public MQTT and Nostr relays | Live matches | Free and without any guarantee |
| Google Fonts | Lettering | The game works without them |
| Meshy | Bodies and models | Made on a paid plan of the owner. Check its terms before selling the game |
| ElevenLabs | Voices | Made on a paid plan of the owner. Check its terms before selling the game |
| Kokoro (Apache 2.0), Chatterbox (MIT) | Older reserve voices | |
| MMS forced alignment (torchaudio) | Tool that finds lines in recordings, not part of the game | Its model is published for non-commercial use. Look at the licence before using it for a product that is sold |
| Duckworth-Lewis-Stern | Rain | The published Standard Edition table |

The face of the default player is that of a real person, used with her permission as the owner has confirmed. Do not use it for anything else and do not write her real name in new places.

Accounts, passwords, keys and payment belong to the owner alone. Never ask him to paste them into a chat. He connects services himself.

---

## 24. First task, and a prompt to start with

**First task:** read this file, then answer three questions for the owner without changing anything: which version is live, what is the state of the two checks on `internet-test`, and what you would do first. Then, if 0.40.2 is not live and both checks are green, release it (section 6, step 7). Then begin 0.41.

**Prompt for the owner to paste into Gemini:**

> You are taking over a live phone game, Night Nets Cricket, in the GitHub repository Ankurvit/night-nets. First read HANDOVER.md in the branch "handover" from beginning to end. It is binding. The branch "main" is live, so never push to it before both checks are green on the branch "internet-test". Work in branches that begin with "gemini/". Do not reformat or restructure the code, do not touch the folder "voices", and do not spend credits without my yes. Do not change anything yet. Tell me which version is live, how the two checks on "internet-test" stand, and what you would do first and why. Update the progress page at every step.

**Before two AIs share the game:** the one that stops says "I have stopped" and names its last commit and any running check. The one that starts fetches everything first. If Claude comes back later, it should read this file again and look at the commits on `main` since then.
