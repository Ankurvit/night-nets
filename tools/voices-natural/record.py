"""Whole-line commentary with feeling, Hindi and English, with Chatterbox (MIT). Two or three takes of every line; the liveliest clear one is kept.
record.py <part> <parts> | join"""
import difflib, glob, json, os, pickle, re, struct, subprocess, sys, time
JOBS = json.load(open('tools/voices-natural/jobs.json', encoding='utf-8'))
if sys.argv[1] != 'join':
    import numpy as np, torch, perth, librosa
    me, n = int(sys.argv[1]), int(sys.argv[2]); todo = sorted(JOBS[me::n], key=lambda j: (j['w'], j['e'])); done, t0 = {}, time.time()
    load = torch.load; torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
    if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    try: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
    except TypeError: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    ear = WhisperModel('small', device='cpu', compute_type='int8'); flat = lambda s: re.sub(r'[^\u0904-\u0939\u0958-\u0961a-z]', '', s.lower().replace('\u093c', '')); cond = None
    for i, j in enumerate(todo):
        if time.time() - t0 > 300 * 60: print('OUT OF TIME, left', len(todo) - i); break
        c = (j['w'], j['e'])
        if c != cond: m.prepare_conditionals('tools/voices-hindi/' + ['woman.wav', 'man.wav'][j['w']], exaggeration=j['e']); conds = m.conds; cond = c
        want, best, good = flat(j['t']), None, 0
        for go in range(5):
            torch.manual_seed(1000 * go + 7 * i + me); m.conds = conds
            a = m.generate(j['t'], language_id='en' if j['l'] == 'en' else 'hi', exaggeration=j['e'], cfg_weight=.3, temperature=.85 - .06 * go).cpu().numpy().flatten(); loud = np.where(np.abs(a) > .012)[0]
            if not len(loud): continue
            a = a[max(0, loud[0] - 200):loud[-1] + 500]; sec, usual = len(a) / m.sr, len(j['t']) / 13 + .6
            heard = ' '.join(s.text for s in ear.transcribe(librosa.resample(a, orig_sr=m.sr, target_sr=16000), language='en' if j['l'] == 'en' else 'hi', beam_size=1, condition_on_previous_text=False)[0])
            sc = difflib.SequenceMatcher(None, want, flat(heard)).ratio() - max(0, sec / usual - 1.9) * .5 - max(0, .4 - sec / usual); lively = 0
            if len(a) > 4000: f = librosa.yin(a, fmin=70, fmax=420, sr=m.sr); f = f[(f > 75) & (f < 410)]; lively = min(.6, float(np.std(np.log2(f)))) if len(f) > 4 else 0
            v = min(sc, .85) * 2 + (0 if j['e'] < .4 else lively)
            if best is None or v > best[0]: best = (v, a, sc, heard)
            good += sc > .75
            if good >= 2 or go >= 2 and good: break
        if best is None: print('SILENT', j['t']); continue
        v, a, sc, heard = best; b = np.abs(a); a = a * min(.95 / b.max(), .13 / max(1e-4, float(np.sqrt(np.mean(a[b > .02] ** 2)))))
        mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(m.sr), '-ac', '1', '-i', 'pipe:0', '-af', f"atempo={j['s']}", '-ac', '1', '-b:a', '48k', '-f', 'mp3', '-write_xing', '0', 'pipe:1'], input=(np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes(), stdout=subprocess.PIPE, check=True).stdout
        done[j['p'], j['k']] = (mp3, round(sc, 3), round(len(a) / m.sr / j['s'], 2), heard); print(f"{i + 1}/{len(todo)} {time.time() - t0:.0f}s {go + 1} takes {sc:.2f} {j['p']} | {j['t']} | {heard}", flush=True)
        if i % 10 == 9 or i == len(todo) - 1: pickle.dump(done, open(f'part-{me}.pkl', 'wb'))
    pickle.dump(done, open(f'part-{me}.pkl', 'wb'))
else:
    got, P, rep, miss = {}, {}, [], 0
    for f in glob.glob('parts/**/*.pkl', recursive=True): got.update(pickle.load(open(f, 'rb')))
    for j in JOBS:
        c = got.get((j['p'], j['k']))
        if not c or c[1] < .45: miss += 1; rep.append([j['p'], j['w'], c and c[1], j['t'], c and c[3]]); continue
        p = P.setdefault(j['p'], [{}, b'']); p[0][j['k']] = [len(p[1]), len(c[0])]; p[1] += c[0]; rep.append([j['p'], j['w'], c[1], j['t'], c[3], c[2]])
    os.makedirs('voices', exist_ok=True)
    for n, (ix, body) in P.items():
        h = json.dumps(ix, separators=(',', ':')).encode(); open(f'voices/{n}.bin', 'wb').write(struct.pack('<I', len(h)) + h + body); print(n, len(ix), len(body) // 1024, 'kB')
    print('missing', miss, 'of', len(JOBS)); json.dump(rep, open('tools/voices-natural/scores.json', 'w'), ensure_ascii=False, indent=0)
# fetch
