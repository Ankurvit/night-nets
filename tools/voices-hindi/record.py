"""Records the Hindi commentary with Chatterbox (MIT), whole lines at a time. `record.py part 3 20` does one share, `record.py join` packs them.
Every take is checked by a speech recogniser and by its length, and done again if the words came out wrong."""
import difflib, glob, gzip, json, os, pickle, re, sys, time
sys.path.insert(0, 'tools/voices-hindi')
import packs
JOBS = json.load(gzip.open('tools/voices-hindi/jobs.json.gz', 'rt', encoding='utf-8'))
BIG = {'six', 'four', 'out', 'bowled', 'drop', 'close', 'appeal', 'notout', 'win', 'mwin', 'mtie', 'fifty', 'ton', 'air', 'pout', 'roast', 'roast2'}

def feel(j):
    if 'boring' in j['id']: return .35
    if j['e'] in BIG: return .9
    return .65

if sys.argv[1] == 'part':
    import numpy as np, torch, lameenc, perth
    me, n = int(sys.argv[2]), int(sys.argv[3])
    load = torch.load
    torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
    if getattr(perth, 'PerthImplicitWatermarker', None) is None:
        perth.PerthImplicitWatermarker = perth.DummyWatermarker
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    import librosa
    try:
        m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
    except TypeError:
        m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    ear = WhisperModel('small', device='cpu', compute_type='int8')
    flat = lambda s: re.sub(r'[^\u0904-\u0939\u0958-\u0961]', '', s.replace('\u093c', ''))
    conds = {}
    todo = {(j['who'], j['t']): j for j in JOBS}
    todo = [todo[k] for i, k in enumerate(sorted(todo)) if i % n == me]
    done, t0, tries, poor = {}, time.time(), 0, []
    for i, j in enumerate(todo):
        who, text, ex = j['who'], j['t'], feel(j)
        if (who, ex) not in conds:
            m.prepare_conditionals(f"tools/voices-hindi/{'man' if who else 'woman'}.wav", exaggeration=ex)
            conds[who, ex] = m.conds
        want, best = flat(text), None
        for go in range(4):
            tries += 1
            torch.manual_seed(1000 * go + i * 7 + me)
            m.conds = conds[who, ex]
            w = m.generate(text, language_id='hi', exaggeration=ex, cfg_weight=.3, temperature=.85 - .1 * go).cpu().numpy().flatten()
            loud = np.where(np.abs(w) > .012)[0]
            if not len(loud): continue
            w = w[max(0, loud[0] - 300):loud[-1] + 1400]
            sec, usual = len(w) / m.sr, len(text) / 13 + .5
            heard = ' '.join(s.text for s in ear.transcribe(librosa.resample(w, orig_sr=m.sr, target_sr=16000), language='hi', beam_size=1, condition_on_previous_text=False)[0])
            score = difflib.SequenceMatcher(None, want, flat(heard)).ratio() - max(0, sec / usual - 1.7) * .5 - max(0, .5 - sec / usual)
            if best is None or score > best[0]: best = (score, w, heard)
            if score > .72: break
        if best is None:
            poor.append((0, text, 'silent')); continue
        score, w, heard = best
        if score < .55: poor.append((round(score, 2), text, heard))
        a = np.abs(w)
        w = w * min(.95 / a.max(), .13 / max(1e-4, float(np.sqrt(np.mean(w[a > .02] ** 2)))))
        e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(m.sr); e.set_channels(1); e.set_quality(3); e.silence()
        done[who, text] = (bytes(e.encode((w * 32767).astype(np.int16).tobytes()) + e.flush()), round(score, 3), len(w) / m.sr)
        if i % 10 == 0: print(f'{i}/{len(todo)} {time.time() - t0:.0f}s, {tries} takes', flush=True)
    print('done', len(done), 'takes', tries)
    for p in poor: print('POOR', *p, sep=' | ')
    pickle.dump(done, open(f'part-{me}.pkl', 'wb'))
else:
    got = {}
    for f in glob.glob('parts/**/*.pkl', recursive=True): got.update(pickle.load(open(f, 'rb')))
    miss = [j['t'] for j in JOBS if (j['who'], j['t']) not in got]
    print('clips', len(got), 'missing', len(miss), miss[:10])
    packs.write(JOBS, lambda j: got.get((j['who'], j['t']), (None,))[0], 'voices-hindi')
    json.dump([[k[0], k[1], v[1], round(v[2], 2)] for k, v in got.items()], open('voices-hindi/scores.json', 'w'), ensure_ascii=False)
