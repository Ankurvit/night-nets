"""A listening sample of singing commentary. Words and tunes are original. A spoken take is cut into syllables, stretched to the beat and moved onto the tune (WORLD), over instruments made from scratch."""
import sys, re, difflib, subprocess, numpy as np, torch, perth, librosa, pyworld as pw, soundfile as sf
name = sys.argv[1]; SR = 24000; rng = np.random.default_rng(5)
load = torch.load; torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
# each line: who (0 Maya, 1 Raja), words cut into sung syllables, notes (semitones from the key note, None in rap), beats
S = {
'filmi': dict(bpm=84, key=60, feel='waltz', lines=[
 (0, 'गेंद च ली आस मान की ओर', [7,7,9,12,11,9,7], [1,1,1,1.5,.5,1,3]), (1, 'दिल भी च ला उस के साथ', [7,9,11,12,9,7,4], [1,1,1,1,1,1,3]),
 (0, 'छक् का ग या छक् का ग या', [12,11,9,7,9,7,5,4], [1,1,.5,1.5,1,1,.5,2.5]), (1, 'थाम लो अब मे रा हाथ', [4,5,7,5,2,0], [1.5,1.5,1,1,1,3])]),
'qawwali': dict(bpm=104, key=57, feel='qawwali', lines=[
 (1, 'च ले ग ए वो च ले ग ए', [7,8,10,8,12,10,8,10,7], [.5,1,.5,1.5,1,.5,1,.5,1.5]), (0, 'पैड प हन कर च ले ग ए', [12,12,14,15,14,12,10,12], [1,.5,1,1,.5,1.5,.5,2]),
 (1, 'ए क ही गेंद में च ले ग ए', [7,7,8,10,8,7,5,3,5], [.5,.5,1,1,1,.5,1,.5,2]), (0, 'हाय हाय हाय च ले ग ए', [15,14,12,10,8,7,7], [1.5,1.5,1,.5,1,.5,2])]),
'rap': dict(bpm=92, key=0, feel='rap', lines=[
 (0, 'गेंद आ ई तेज़ बल् ला बो ला चल', None, [.5,.25,.25,.5,.25,.25,.25,.25,1.5]), (1, 'क वर के बीच से नि कल ग ई नि कल', None, [.25,.25,.25,.5,.25,.25,.25,.25,.5,.25,1]),
 (0, 'फ़ील् डर बे चा रा दे खता रह ग या', None, [.25,.25,.25,.25,.25,.25,.5,.5,.25,1.25]), (1, 'चौ का मिल गया भाई खा ता खुल ग या', None, [.25,.25,.25,.5,.5,.25,.25,.5,.25,1])]),
'folk': dict(bpm=116, key=62, feel='folk', lines=[
 (0, 'अ रे छूट ग या रे कैच छूट ग या', [7,7,9,7,5,4,7,5,4,2], [.5,.5,1,.5,1,1,1,1,.5,1]), (1, 'हाथ में आ या फिर भी छूट ग या', [0,2,4,5,7,5,4,2,0], [1,.5,.5,1,1,.5,1,.5,2]),
 (0, 'माँ ने पू छा दाल में क्या है', [7,7,9,11,9,7,5,4], [1,.5,1,.5,1,1,1,2]), (1, 'बो ला न मक भी छूट ग या', [4,5,7,5,4,2,2,0], [.5,.5,.5,1,1,1.5,.5,2.5])])}[name]
WAV = ['tools/voices-hindi/woman.wav', 'tools/voices-hindi/man.wav']; HUM = [0, -12]
m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu')); ear = WhisperModel('small', device='cpu', compute_type='int8')
flat = lambda s: re.sub(r'[^\u0904-\u0939\u0958-\u0961]', '', s.replace('\u093c', '')); beat = 60 / S['bpm']
join = lambda s: {'गेंद च ली आस मान की ओर': 'गेंद चली आसमान की ओर'}.get(s)
def words(s): # put the cut syllables back into words for the voice
    for a, b in [('च ली','चली'),('आस मान','आसमान'),('च ला','चला'),('उस के','उसके'),('छक् का','छक्का'),('ग या','गया'),('मे रा','मेरा'),('च ले','चले'),('ग ए','गए'),('प हन कर','पहनकर'),('ए क','एक'),('आ ई','आई'),('बल् ला','बल्ला'),('बो ला','बोला'),('क वर','कवर'),('नि कल','निकल'),('ग ई','गई'),('फ़ील् डर','फ़ील्डर'),('बे चा रा','बेचारा'),('दे खता','देखता'),('चौ का','चौका'),('खा ता','खाता'),('अ रे','अरे'),('आ या','आया'),('पू छा','पूछा'),('न मक','नमक')]: s = s.replace(a, b)
    return s
def speak(who, text):
    best = None
    for go in range(4):
        torch.manual_seed(40 + go); a = m.generate(text, language_id='hi', audio_prompt_path=WAV[who], exaggeration=.6, cfg_weight=.5, temperature=.7).cpu().numpy().flatten()
        h = ''.join(s.text for s in ear.transcribe(librosa.resample(a, orig_sr=m.sr, target_sr=16000), language='hi', beam_size=3)[0]); r = difflib.SequenceMatcher(None, flat(text), flat(h)).ratio()
        if best is None or r > best[0]: best = (r, a, h)
        if r > .9: break
    a = best[1]; l = np.where(np.abs(a) > .012)[0]; print(f'{best[0]:.2f}', text, '|', best[2]); return librosa.resample(a[max(0, l[0] - 100):l[-1] + 200], orig_sr=m.sr, target_sr=SR).astype(np.float64)
def cuts(sp, f0, n, w): # n syllables: cut at the quietest places near where each should end
    e = np.log(sp.sum(1) + 1e-9); e = np.convolve(e, np.hanning(9) / np.hanning(9).sum(), 'same'); T = len(e); at = np.cumsum(w) / np.sum(w) * T; D = np.full((n, T + 1), 1e9); P = np.zeros((n, T + 1), int); mn = max(6, int(T / n * .35)); en = (e - e.min()) / (e.max() - e.min() + 1e-9)
    for t in range(mn, T): D[0, t] = en[t] + ((t - at[0]) / (T / n)) ** 2 * .5
    for k in range(1, n - 1):
        for t in range(mn * (k + 1), T):
            q = D[k - 1, :t - mn + 1]; j = int(np.argmin(q)); D[k, t] = q[j] + en[t] + ((t - at[k]) / (T / n)) ** 2 * .5; P[k, t] = j
    if n == 1: return [0, T]
    t = int(np.argmin(D[n - 2, :T - mn + 1])); o = [T, t]
    for k in range(n - 2, 0, -1): t = P[k, t]; o.append(t)
    return [0] + o[::-1][:-1] + [T] if o[-1] != 0 else o[::-1]
def sing(who, syl, notes, beats):
    n = len(beats); parts = syl.split(); assert len(parts) == n, (syl, len(parts), n); a = speak(who, words(syl)); f0, t = pw.harvest(a, SR, f0_floor=70, f0_ceil=420); sp = pw.cheaptrick(a, f0, t, SR); ap = pw.d4c(a, f0, t, SR)
    c = cuts(sp, f0, n, [len(flat(p)) + 1.2 for p in parts]); F, idx, nt = [], [], []; dt = .005
    for k in range(n):
        i0, i1 = c[k], c[k + 1]; want = int(beats[k] * beat / dt); have = i1 - i0; v = f0[i0:i1] > 0
        # consonants keep their length, the vowel in the middle is held
        head = min(int(have * .3), 14, want // 3); tail = min(int(have * .22), 10, want // 4); mid = np.linspace(i0 + head, i1 - tail - 1, max(1, want - head - tail)); ix = np.r_[np.arange(i0, i0 + head), mid, np.arange(i1 - tail, i1)][:want]; idx += list(ix)
        nt += [k] * len(ix)
    idx = np.array(idx); nt = np.array(nt); lo = np.floor(idx).astype(int).clip(0, len(f0) - 1); hi = (lo + 1).clip(0, len(f0) - 1); fr = (idx - lo)[:, None]; SP = np.exp(np.log(sp[lo] + 1e-16) * (1 - fr) + np.log(sp[hi] + 1e-16) * fr); AP = ap[lo] * (1 - fr) + ap[hi] * fr; V = f0[lo] > 0
    if notes is None: g = f0[lo].copy(); f = np.where(V, np.exp((np.log(g + 1e-9) - np.log(np.median(f0[f0 > 0]))) * 1.25) * np.median(f0[f0 > 0]), 0)
    else:
        hz = 440 * 2 ** ((S['key'] + np.array(notes) + HUM[who] - 69) / 12); f = hz[nt].astype(float); lg = np.log2(f); k = np.exp(-np.arange(40) / 9); lg = np.convolve(np.r_[np.full(39, lg[0]), lg], k / k.sum(), 'valid') # a small glide between notes
        for q in range(n): # a singer's wobble that grows on long notes
            z = np.where(nt == q)[0]; 
            if len(z) > 60: u = np.arange(len(z)) * dt; lg[z] += np.sin(2 * np.pi * 5.4 * u) * .028 * np.clip((u - .22) / .35, 0, 1)
        f = np.where(V, 2 ** lg, 0)
    y = pw.synthesize(f, SP.copy(order='C'), np.clip(AP, 0, 1).copy(order='C'), SR); f2, _ = pw.harvest(y, SR, f0_floor=70, f0_ceil=900); return y / (np.abs(y).max() + 1e-9) * .8
# ---------- the band
N = lambda s: int(s * SR); tt = lambda s: np.arange(N(s)) / SR
def dhol(lowf, s=.35, a=1): t = tt(s); return a * np.sin(2 * np.pi * (lowf * t + lowf * .06 * (1 - np.exp(-t * 28)))) * np.exp(-t * 11) + a * .25 * rng.normal(size=len(t)) * np.exp(-t * 160)
def tak(a=.6): t = tt(.12); return a * (np.sin(2 * np.pi * 420 * t) * .5 + np.sin(2 * np.pi * 705 * t) * .4 + rng.normal(size=len(t)) * .35) * np.exp(-t * 48)
def clap(a=.5): t = tt(.16); x = rng.normal(size=len(t)); x = x - np.convolve(x, np.ones(9) / 9, 'same'); return a * x * (np.exp(-t * 55) + .8 * np.exp(-np.maximum(0, t - .018) * 60) * (t > .018))
def hat(a=.18): t = tt(.05); x = rng.normal(size=len(t)); return a * np.diff(np.r_[0, x]) * np.exp(-t * 90)
def reed(note, s, a=.09): t = tt(s); f = 440 * 2 ** ((note - 69) / 12); x = sum(np.sin(2 * np.pi * f * h * t * d + h) / h ** 1.1 for h in range(1, 9) for d in (1, 1.004)); e = np.minimum(1, t / .06) * np.minimum(1, (s - t) / .08); return a * x * e * (1 + .06 * np.sin(2 * np.pi * 4.5 * t))
def pluck(note, s, a=.16): t = tt(s); f = 440 * 2 ** ((note - 69) / 12); return a * sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + 1.6 * h)) / h for h in range(1, 8))
voice = [sing(*l) for l in S['lines']]; lens = [sum(l[3]) for l in S['lines']]; bar = {'waltz': 3, 'qawwali': 4, 'rap': 4, 'folk': 4}[S['feel']]; intro = bar * (2 if bar == 3 else 1); starts, p = [], intro
for L in lens: starts.append(p); p += int(np.ceil(L / bar) * bar)
total = p + bar; out = np.zeros(N(total * beat + 1.2)); band = np.zeros_like(out)
def put(b, at, x): i = N(at * beat); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x
for st, y in zip(starts, voice): put(out, st, y)
K = S['key']; fe = S['feel']
for b in np.arange(0, total, .5):
    q = b % bar
    if fe == 'waltz':
        if q == 0: put(band, b, dhol(85, .4, .5)); r = [0, 5, 7, 0][int(b // 6) % 4]; [put(band, b, reed(K - 12 + r + x, bar * beat * 1.02, .035)) for x in (0, 4, 7)]
        if q in (1, 2): put(band, b, tak(.22)); r = [0, 5, 7, 0][int(b // 6) % 4]; put(band, b, pluck(K + r + (4 if q == 1 else 7), .5))
    if fe == 'qawwali':
        if q in (0, 1.5, 2.5): put(band, b, dhol(92 if q == 0 else 118, .3, .55))
        if q in (.5, 1, 2, 3, 3.5): put(band, b, tak(.3))
        if q in (1, 3): put(band, b, clap(.35))
        if q == 0: r = [0, -2, -4, 0][int(b // 4) % 4]; [put(band, b, reed(K - 12 + r + x, bar * beat * 1.02, .04)) for x in (0, 7, 12)]
    if fe == 'rap':
        if q in (0, 2.5): put(band, b, dhol(58, .45, .9))
        if q in (1, 3): put(band, b, clap(.55))
        put(band, b, hat(.2)); put(band, b + .25, hat(.09))
        if q == 0: r = [0, 0, 3, -2][int(b // 4) % 4]; put(band, b, pluck(38 + r, 1.2, .3)); put(band, b + 1.5, pluck(50 + r, .5, .12))
    if fe == 'folk':
        if q in (0, 1.5, 2): put(band, b, dhol(80 if q == 0 else 110, .3, .7))
        if q in (.5, 1, 2.5, 3, 3.5): put(band, b, tak(.4))
        if q in (1, 3): put(band, b, clap(.28))
        r = [0, 0, 5, 7][int(b // 4) % 4]
        if q % 1 == 0: put(band, b, pluck(K + r + [0, 7, 4, 7][int(q)], .4, .13))
for d, g in ((.031, .16), (.053, .12), (.089, .09)): i = N(d); out[i:] += out[:-i] * g # a small room
lift = np.convolve(np.abs(out), np.ones(2400) / 2400, 'same'); band *= 1 - .35 * np.clip(lift / .12, 0, 1); mix = out + band * .75; mix *= .93 / np.abs(mix).max(); mix[-N(.8):] *= np.linspace(1, 0, N(.8))
sf.write('x.wav', mix, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'x.wav', '-af', 'loudnorm=I=-15', '-ar', '44100', '-b:a', '128k', f'sing-{name}.mp3'], check=True)
h = ''.join(s.text for s in ear.transcribe(f'sing-{name}.mp3', language='hi')[0]); print('HEARD AS A SONG:', h); print('LENGTH', len(mix) / SR)
if S['lines'][0][2] is not None: # is it on the tune?
    for (w, s, no, be), y in zip(S['lines'], voice):
        f, _ = pw.harvest(y, SR, f0_floor=70, f0_ceil=900); e = np.cumsum([0] + be) * beat / .005; o = []
        for k in range(len(no)): z = f[int(e[k] + (e[k + 1] - e[k]) * .4):int(e[k + 1])]; z = z[z > 0]; o.append(round(float(12 * np.log2(np.median(z) / 440) + 69 - (S['key'] + no[k] + HUM[w])), 1) if len(z) else None)
        print('off by semitones', o)
