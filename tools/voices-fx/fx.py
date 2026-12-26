"""Laughs, gasps, sighs and other sounds people make, in the two commentators' voices. Several takes of each; the clean ones are kept."""
import sys, os, json, struct, subprocess, re, numpy as np, torch, perth, librosa, traceback
load = torch.load; torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
from faster_whisper import WhisperModel
me = int(sys.argv[1]); WAV = ['tools/voices-hindi/woman.wav', 'tools/voices-hindi/man.wav'][me]; ear = WhisperModel('small', device='cpu', compute_type='int8'); os.makedirs('fx', exist_ok=True)
# kind: (what to ask for, words in it to cut away, seconds allowed)
K = {'laugh': (['[laugh]', 'Ha ha! [laugh]', '[laugh] [laugh]', '[laugh] Oh dear.'], .5, 3.2), 'chuckle': (['[chuckle]', '[chuckle] Hm.', 'Mm. [chuckle]'], .25, 1.8), 'gasp': (['[gasp]', '[gasp] Oh!', '[gasp] Ah!'], .15, 1.3), 'sigh': (['[sigh]', '[sigh] Oh.', 'Ah. [sigh]'], .4, 2.2), 'groan': (['[groan]', '[groan] Oh no.', 'Ugh. [groan]'], .3, 2.0), 'cough': (['[cough]', '[clear throat]', '[cough] Mm.'], .2, 1.5)}
M = None
try:
    from huggingface_hub import snapshot_download
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    p = snapshot_download('ResembleAI/chatterbox-turbo', token=False, allow_patterns=['*.safetensors', '*.json', '*.txt', '*.pt', '*.model']); M = ChatterboxTurboTTS.from_local(p, 'cpu'); print('TURBO READY')
except Exception: traceback.print_exc(); sys.exit(1)
out = []
for k, (asks, lo, hi) in K.items():
    for i in range(12):
        torch.manual_seed(100 * i + me); ask = asks[i % len(asks)]
        try: a = M.generate(ask, audio_prompt_path=WAV, temperature=.8 + .05 * (i % 3)).cpu().numpy().flatten()
        except Exception as e: print(k, i, 'FAILED', str(e)[:200]); continue
        z = np.where(np.abs(a) > .015)[0]
        if not len(z): print(k, i, 'silent'); continue
        a = a[max(0, z[0] - 300):z[-1] + 900]; s = len(a) / M.sr; q = librosa.resample(a, orig_sr=M.sr, target_sr=16000); segs, _ = ear.transcribe(q, language='en', word_timestamps=True, condition_on_previous_text=False); W = [(w.word.strip(), w.start, w.end, w.probability) for g in segs for w in (g.words or [])]
        f = librosa.pyin(q, fmin=70, fmax=600, sr=16000)[0]; v = float(np.mean(~np.isnan(f))); e = librosa.feature.rms(y=q, frame_length=400, hop_length=160)[0]; e = e / (e.max() + 1e-9); pk = librosa.util.peak_pick(e, pre_max=6, post_max=6, pre_avg=12, post_avg=12, delta=.08, wait=8); fl = float(np.mean(librosa.feature.spectral_flatness(y=q)))
        n = f'{"MR"[me]}-{k}-{i}'; ok = lo <= s <= hi; print(n, f'{s:.2f}s voiced {v:.2f} bursts {len(pk)} noise {fl:.3f}', 'OK' if ok else 'length', ask, '|', W, flush=True)
        b = np.abs(a).max(); wav = (a / b * .85 * 32767).astype(np.int16).tobytes(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(M.sr), '-ac', '1', '-i', 'pipe:0', '-b:a', '64k', f'fx/{n}.mp3'], input=wav, check=True); out.append(dict(n=n, k=k, w=me, i=i, s=round(s, 2), voiced=round(v, 2), bursts=len(pk), noise=round(fl, 3), ask=ask, words=[w[0] for w in W], ok=bool(ok)))
json.dump(out, open(f'fx/list-{me}.json', 'w'), indent=0)
