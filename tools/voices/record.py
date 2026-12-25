"""Records the commentary. `record.py part 3 12` does the fourth of twelve shares, `record.py join` packs them for the game."""
import gzip, json, os, pickle, sys, time, glob
import packs
JOBS = json.load(gzip.open('tools/voices/jobs.json.gz', 'rt', encoding='utf-8'))
VOICE = {('en', 0): 'af_heart', ('en', 1): 'am_michael', ('hi', 0): 'hf_beta', ('hi', 1): 'hm_psi'}
FAST = {'six': 1.14, 'out': 1.12, 'bowled': 1.14, 'win': 1.12, 'mwin': 1.12, 'ton': 1.12, 'appeal': 1.14, 'drop': 1.12, 'close': 1.1, 'four': 1.1,
        'fifty': 1.08, 'roast': 1.08, 'roast2': 1.1, 'runs': 1.04, 'lose': .92, 'mlose': .92, 'chat': .97, 'live': .98}

def speed(j):
    s = FAST.get(j['e'], 1.0)
    return s * (.88 if 'boring' in j['id'] else .95 if 'romance' in j['id'] else 1.05 if 'argue' in j['id'] else 1.0)

if sys.argv[1] == 'part':
    import numpy as np, lameenc
    from kokoro import KPipeline
    me, n = int(sys.argv[2]), int(sys.argv[3])
    pipes = {l: KPipeline(lang_code=c, repo_id='hexgrad/Kokoro-82M') for l, c in (('en', 'a'), ('hi', 'h'))}
    todo = {}
    for j in JOBS:
        todo.setdefault((j['l'], j['who'], j['t'], round(speed(j), 2)), j)
    todo = [k for i, k in enumerate(sorted(todo)) if i % n == me]
    done, t0, bad = {}, time.time(), []
    for i, (l, who, text, sp) in enumerate(todo):
        out = [np.asarray(r.audio) for r in pipes[l](text, voice=VOICE[l, who], speed=sp) if r.audio is not None]
        w = np.concatenate(out) if out else np.zeros(0)
        loud = np.where(np.abs(w) > .012)[0]
        if not len(loud):
            bad.append(text)
            continue
        w = w[max(0, loud[0] - 240):loud[-1] + 960]
        a = np.abs(w)
        w = w * min(.95 / a.max(), .13 / max(1e-4, float(np.sqrt(np.mean(w[a > .02] ** 2)))))   # the same loudness for every line
        e = lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(3); e.silence()
        done[l, who, text, sp] = bytes(e.encode((w * 32767).astype(np.int16).tobytes()) + e.flush())
        if i % 200 == 0:
            print(f'{i}/{len(todo)} {time.time() - t0:.0f}s', flush=True)
    print('done', len(done), 'silent', bad)
    pickle.dump(done, open(f'part-{me}.pkl', 'wb'))
else:
    got = {}
    for f in glob.glob('parts/**/*.pkl', recursive=True):
        got.update(pickle.load(open(f, 'rb')))
    miss = [j['t'] for j in JOBS if (j['l'], j['who'], j['t'], round(speed(j), 2)) not in got]
    print('clips', len(got), 'missing', len(miss), miss[:20])
    packs.write(JOBS, lambda j: got.get((j['l'], j['who'], j['t'], round(speed(j), 2))), 'voices')
