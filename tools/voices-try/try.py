"""A short listening sample: whole lines, more feeling, hardly any pause between the two commentators."""
import difflib, re, subprocess, sys, numpy as np, torch, perth, librosa, soundfile as sf
D = {
 'hi-bhojpuri': (.85, 1.25, .04, [(0, "अरे बाप रे बाप! का मरले बा हो! गेंद त सीधे आसमान में चल गइल!"), (1, "छक्का! ई गेंद अब वापस ना आई! केहू के खेत में गिरल होई!"), (0, "राजा जी, चाय पियब कि मैच देखब?"), (1, "दूनो करब हो! एक हाथ में चाय, एक हाथ में माइक!"), (0, "अरे! आउट हो गइल! ई का कइलस हो!"), (1, "बेचारा! अब घरे जा के का मुँह देखाई!")]),
 'hi-punjabi': (.85, 1.25, .04, [(0, "ओए होए! की शॉट मारेया ऐ! गेंद ते सिद्धी बाहर गई!"), (1, "छक्का! बल्ले बल्ले! स्वाद आ गया जी!"), (0, "राजा जी, तुसी चा पीणी ऐ कि मैच वेखणा ऐ?"), (1, "दोवें कम्म करांगे जी! चा वी, ते मैच वी!"), (0, "ओ तेरी! आउट हो गया! ए की कीता?"), (1, "चलो कोई गल नी। अगला बंदा आवेगा, ओ वेखेगा!")]),
 'hi-haryanvi': (.85, 1.25, .04, [(0, "अरे बाप रै! के शॉट मारया सै! गेंद तो सीधी बाहर गई!"), (1, "छक्का! धाकड़! इसा शॉट तो मन्नै कदे ना देख्या!"), (0, "राजा, चा पीवैगा के मैच देखैगा?"), (1, "दोनूँ काम करूँगा! चा भी पीऊँगा, अर मैच भी देखूँगा!"), (0, "अरे! आउट हो गया! यो के कर दिया इसनै?"), (1, "कोए बात ना। इब अगला आवैगा, वो देखैगा!")]),
}
load = torch.load; torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
try: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
except TypeError: m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
ear = WhisperModel('small', device='cpu', compute_type='int8'); flat = lambda s: re.sub(r'[^\u0904-\u0939\u0958-\u0961a-z]', '', s.lower().replace('\u093c', ''))
name = sys.argv[1]; ex, k, gap, L = D[name]; lang = name[:2]; out = []; conds = {}
for i, (w, t) in enumerate(L):
    if w not in conds: m.prepare_conditionals('tools/voices-hindi/' + ['woman.wav', 'man.wav'][w], exaggeration=ex); conds[w] = m.conds
    best = None
    for go in range(4):
        torch.manual_seed(31 * go + i); m.conds = conds[w]
        a = m.generate(t, language_id=lang, exaggeration=ex, cfg_weight=.3, temperature=.85).cpu().numpy().flatten(); loud = np.where(np.abs(a) > .012)[0]
        if not len(loud): continue
        a = a[max(0, loud[0] - 200):loud[-1] + 500]; heard = ' '.join(s.text for s in ear.transcribe(librosa.resample(a, orig_sr=m.sr, target_sr=16000), language=lang, beam_size=1)[0])
        # of the takes that are clear enough, keep the one whose pitch moves most: that is the lively one
        f = librosa.yin(a, fmin=70, fmax=420, sr=m.sr); lively = float(np.std(np.log2(f[(f > 75) & (f < 410)])))
        sc = difflib.SequenceMatcher(None, flat(t), flat(heard)).ratio(); v = min(sc, .85) * 2 + lively
        print(name, i, go, round(sc, 2), round(lively, 2), heard, flush=True)
        if best is None or v > best[0]: best = (v, a)
    a = best[1]; out.append(a * min(.95 / np.abs(a).max(), .13 / max(1e-4, float(np.sqrt(np.mean(a[np.abs(a) > .02] ** 2))))))
G = int(abs(gap) * k * m.sr); mix = out[0]
for a in out[1:]:
    if gap < 0: mix = np.concatenate([mix, np.zeros(len(a) - G)]); mix[len(mix) - len(a):] += a
    else: mix = np.concatenate([mix, np.zeros(G), a])
sf.write('x.wav', np.clip(mix, -1, 1), m.sr); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'x.wav', '-af', f'atempo={k}', '-b:a', '96k', f'{name}.mp3'], check=True)
