"""The running conversations: English with Kokoro, Hindi with Chatterbox, the same two voices as everything else. Quicker than normal speech, except the boring style, which is slow.
record.py en 0 2 | hi 3 10 | quick 0 4 (speeds up the lines recorded earlier, without changing the pitch) | join"""
import difflib, glob, json, os, pickle, re, struct, subprocess, sys, time
JOBS = json.load(open('tools/voices-story/jobs.json', encoding='utf-8')); mode = sys.argv[1]
def tempo(raw, k, fmt):
    a = ['ffmpeg', '-v', 'error'] + fmt + ['-i', 'pipe:0', '-af', f'atempo={k}', '-ac', '1', '-b:a', '48k', '-f', 'mp3', '-write_xing', '0', 'pipe:1']
    return subprocess.run(a, input=raw, stdout=subprocess.PIPE, check=True).stdout
def even(np, w, lead, tail):
    loud = np.where(np.abs(w) > .012)[0]
    if not len(loud): return None
    w = w[max(0, loud[0] - lead):loud[-1] + tail]; a = np.abs(w)
    return w * min(.95 / a.max(), .13 / max(1e-4, float(np.sqrt(np.mean(w[a > .02] ** 2)))))
E_ = {'romance': .6, 'argue': .85, 'funny': .65, 'cuss': .85, 'boring': .3}
if mode in ('en', 'hi'):
    import numpy as np
    me, n = int(sys.argv[2]), int(sys.argv[3]); todo = [j for j in JOBS if j['l'] == mode][me::n]; done, t0 = {}, time.time()
    if mode == 'en':
        from kokoro import KPipeline
        P = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
        for j in todo:
            sp = .84 if j['s'] == 'boring' else 1.18 if j['s'] == 'romance' else 1.28 if j['s'] in ('argue', 'cuss') else 1.24
            w = even(np, np.concatenate([np.asarray(r.audio) for r in P(j['t'], voice=['af_heart', 'am_michael'][j['w']], speed=sp)]), 200, 700)
            done[j['l'], j['s'], j['k']] = (tempo((w * 32767).astype(np.int16).tobytes(), 1.0, ['-f', 's16le', '-ar', '24000', '-ac', '1']), 1, round(len(w) / 24000, 2), '')
    else:
        import torch, perth, librosa
        load = torch.load; torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
        if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        from faster_whisper import WhisperModel
        try: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
        except TypeError: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
        ear = WhisperModel('small', device='cpu', compute_type='int8'); flat = lambda s: re.sub(r'[^\u0904-\u0939\u0958-\u0961]', '', s.replace('\u093c', '')); conds = {}
        for i, j in enumerate(todo):
            c = (j['w'], E_[j['s']])
            if c not in conds:
                m.prepare_conditionals('tools/voices-hindi/' + ['woman.wav', 'man.wav'][j['w']], exaggeration=c[1]); conds[c] = m.conds
            want, best = flat(j['t']), None
            for go in range(4):
                torch.manual_seed(1000 * go + i * 7 + me); m.conds = conds[c]
                w = even(np, m.generate(j['t'], language_id='hi', exaggeration=c[1], cfg_weight=.35, temperature=.8 - .1 * go).cpu().numpy().flatten(), 200, 900)
                if w is None: continue
                sec, usual = len(w) / m.sr, len(j['t']) / 13 + .5
                heard = ' '.join(s.text for s in ear.transcribe(librosa.resample(w, orig_sr=m.sr, target_sr=16000), language='hi', beam_size=1, condition_on_previous_text=False)[0])
                sc = difflib.SequenceMatcher(None, want, flat(heard)).ratio() - max(0, sec / usual - 1.8) * .5 - max(0, .5 - sec / usual)
                if best is None or sc > best[0]: best = (sc, w, heard)
                if sc > .72: break
            if best is None: print('SILENT', j['t']); continue
            sc, w, heard = best; k = .93 if j['s'] == 'boring' else 1.15 if j['s'] == 'romance' else 1.22
            done['hi', j['s'], j['k']] = (tempo((w * 32767).astype(np.int16).tobytes(), k, ['-f', 's16le', '-ar', str(m.sr), '-ac', '1']), round(sc, 3), round(len(w) / m.sr / k, 2), heard)
            print(f"{i + 1}/{len(todo)} {time.time() - t0:.0f}s {sc:.2f} {j['s']} {j['k']} | {heard}", flush=True)
    pickle.dump(done, open(f'part-{mode}{me}.pkl', 'wb'))
elif mode == 'quick':
    me, n = int(sys.argv[2]), int(sys.argv[3]); os.makedirs('quick', exist_ok=True); fs = sorted(f for f in glob.glob('voices/*.bin') if 'boring' not in f and '/sir-' not in f)[me::n]
    for f in fs:
        b = open(f, 'rb').read(); h = struct.unpack('<I', b[:4])[0]; ix = json.loads(b[4:4 + h]); o, body = {}, b''
        for k, (a, z) in ix.items():
            c = tempo(b[4 + h + a:4 + h + a + z], 1.15 if 'romance' in f else 1.2, ['-f', 'mp3']); o[k] = [len(body), len(c)]; body += c
        hd = json.dumps(o, separators=(',', ':')).encode(); open('quick/' + os.path.basename(f), 'wb').write(struct.pack('<I', len(hd)) + hd + body)
    print(len(fs), 'packs')
else:
    got, rep = {}, []
    for f in glob.glob('parts/**/*.pkl', recursive=True): got.update(pickle.load(open(f, 'rb')))
    for f in glob.glob('parts/**/*.bin', recursive=True): os.replace(f, 'voices/' + os.path.basename(f))
    P = {}
    for j in JOBS:
        c = got.get((j['l'], j['s'], j['k'])); P.setdefault((j['l'], j['s']), [{}, b''])
        if not c: print('MISSING', j); continue
        rep.append([j['l'], j['s'], j['k'], c[1], c[2], j['t'], c[3]]); p = P[j['l'], j['s']]; p[0][j['k']] = [len(p[1]), len(c[0])]; p[1] += c[0]
    for (l, s), (ix, body) in P.items():
        hd = json.dumps(ix, separators=(',', ':')).encode(); open(f'voices/story-{l}-{s}.bin', 'wb').write(struct.pack('<I', len(hd)) + hd + body); print(l, s, len(ix), len(body) // 1024, 'kB')
    json.dump(rep, open('tools/voices-story/scores.json', 'w'), ensure_ascii=False, indent=0)
