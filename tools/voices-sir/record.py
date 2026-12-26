"""Records Sharma Sir in English and Hindi with Chatterbox (MIT), one voice for both. `record.py part 3 10` does one share, `record.py join` packs them.
Every take is checked by a speech recogniser and by its length, and done again if the words came out wrong."""
import difflib, glob, json, os, pickle, re, struct, sys, time
JOBS = json.load(open('tools/voices-sir/jobs.json', encoding='utf-8'))
if sys.argv[1] == 'part':
    import numpy as np, torch, lameenc, perth, librosa
    me, n = int(sys.argv[2]), int(sys.argv[3])
    load = torch.load
    torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
    if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    try: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
    except TypeError: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    ear = WhisperModel('small', device='cpu', compute_type='int8')
    flat = lambda s, l: re.sub(r'[^\u0904-\u0939\u0958-\u0961]' if l == 'hi' else r'[^a-z]', '', s.replace('\u093c', '').lower())
    conds, done, t0 = {}, {}, time.time()
    todo = JOBS[me::n]
    for i, j in enumerate(todo):
        ex, l, text = j['e'], j['l'], j['t']
        if ex not in conds:
            m.prepare_conditionals('tools/voices-hindi/man.wav', exaggeration=ex); conds[ex] = m.conds
        want, best = flat(text, l), None
        for go in range(4):
            torch.manual_seed(1000 * go + i * 7 + me); m.conds = conds[ex]
            w = m.generate(text, language_id=l, exaggeration=ex, cfg_weight=.35, temperature=.8 - .1 * go).cpu().numpy().flatten()
            loud = np.where(np.abs(w) > .012)[0]
            if not len(loud): continue
            w = w[max(0, loud[0] - 300):loud[-1] + 1400]
            sec, usual = len(w) / m.sr, len(text) / 13 + .5
            heard = ' '.join(s.text for s in ear.transcribe(librosa.resample(w, orig_sr=m.sr, target_sr=16000), language=l, beam_size=1, condition_on_previous_text=False)[0])
            score = difflib.SequenceMatcher(None, want, flat(heard, l)).ratio() - max(0, sec / usual - 1.8) * .5 - max(0, .5 - sec / usual)
            if best is None or score > best[0]: best = (score, w, heard)
            if score > (.72 if l == 'hi' else .88): break
        if best is None: print('SILENT', text); continue
        score, w, heard = best
        a = np.abs(w); w = w * min(.95 / a.max(), .13 / max(1e-4, float(np.sqrt(np.mean(w[a > .02] ** 2)))))
        e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(m.sr); e.set_channels(1); e.set_quality(3); e.silence()
        done[l, j['k']] = (bytes(e.encode((w * 32767).astype(np.int16).tobytes()) + e.flush()), round(score, 3), round(len(w) / m.sr, 2), heard)
        print(f"{i + 1}/{len(todo)} {time.time() - t0:.0f}s {score:.2f} {l} {j['k']} | {heard}", flush=True)
    pickle.dump(done, open(f'part-{me}.pkl', 'wb'))
else:
    got = {}
    for f in glob.glob('parts/**/*.pkl', recursive=True): got.update(pickle.load(open(f, 'rb')))
    os.makedirs('voices', exist_ok=True); rep = []
    for l in ('en', 'hi'):
        ix, body = {}, b''
        for j in JOBS:
            c = got.get((j['l'], j['k']))
            if j['l'] != l: continue
            if not c: print('MISSING', l, j['k']); continue
            rep.append([l, j['k'], c[1], c[2], j['t'], c[3]])
            if c[1] < (.5 if l == 'hi' else .7): print('POOR', l, j['k'], c[1], j['t'], '|', c[3]); continue
            ix[j['k']] = [len(body), len(c[0])]; body += c[0]
        h = json.dumps(ix, separators=(',', ':')).encode()
        open(f'voices/sir-{l}.bin', 'wb').write(struct.pack('<I', len(h)) + h + body); print(l, len(ix), 'clips', len(body) // 1024, 'kB')
    json.dump(rep, open('tools/voices-sir/scores.json', 'w'), ensure_ascii=False, indent=0)
