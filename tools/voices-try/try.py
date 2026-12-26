"""A short listening sample: whole lines, more feeling, hardly any pause between the two commentators."""
import difflib, re, subprocess, sys, numpy as np, torch, perth, librosa, soundfile as sf
D = {
 'en-argue': (.95, 1.27, -.06, [(0, "Oh, that is massive! Nainy has launched it into the second tier!"), (1, "Launched it? She closed her eyes and hoped! I saw her!"), (0, "She did not close her eyes! She was looking straight at you, Raja!"), (1, "Well, that explains the anger, then!"), (0, "Just say it was a good shot. Go on. Four words."), (1, "It. Was. A. Fluke!")]),
 'en-funny': (.8, 1.25, .04, [(0, "And that is safely defended. Nothing doing there."), (1, "My uncle bats like that. He is also a very careful driver."), (0, "Is he the one who parked on the pitch?"), (1, "He says the pitch was parked under him!"), (0, "Oh, she is gone! Clean bowled!"), (1, "Ha! Even my uncle would have moved for that one!")]),
 'hi-funny': (.85, 1.25, .04, [(0, "अरे वाह! ये तो सीधा स्टैंड में गया! छक्का!"), (1, "छक्का नहीं, हवाई जहाज़ है वो! अभी तक नीचे नहीं आया!"), (0, "राजा, तुम्हारी चाय गिर गई।"), (1, "छोड़ो चाय को! शॉट देखा तुमने? शॉट!"), (0, "देखा। पर चाय मेरे ऊपर गिरी है।"), (1, "अच्छा? तो रीप्ले देख लेते हैं, चाय का भी!")]),
 'hi-argue': (.95, 1.27, -.06, [(0, "आउट! साफ़ बोल्ड! मैंने कहा था ना!"), (1, "आपने कुछ नहीं कहा था! आप तो समोसा खा रही थीं!"), (0, "समोसा खाते हुए भी मुझे पता था!"), (1, "तो पहले बतातीं! बल्लेबाज़ का भला हो जाता!"), (0, "मैं कमेंट्री करती हूँ, कोचिंग नहीं!"), (1, "वो तो सबको सुनाई दे रहा है, माया जी!")]),
 'hi-romance': (.65, 1.12, .12, [(0, "कितना प्यारा शॉट था। बिल्कुल गैप में।"), (1, "हाँ। कुछ चीज़ें बस ठीक जगह पहुँच जाती हैं।"), (0, "जैसे?"), (1, "जैसे ये गेंद। और जैसे आप, इस कुर्सी पर।"), (0, "राजा, माइक चालू है।"), (1, "मुझे पता है। पहली बार मुझे फ़र्क़ नहीं पड़ रहा।")]),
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
