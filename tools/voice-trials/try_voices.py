"""Records the same short scene with two expressive open voice models, to compare them by ear."""
import os, sys, time, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, 'tools/voice-trials')
from lines import EN, HI
which = sys.argv[1]
os.makedirs('trials', exist_ok=True)
SR = 24000

def save(name, parts, took):
    out, sec = [], 0
    for w in parts:
        w = np.asarray(w, dtype=np.float32).flatten()
        loud = np.where(np.abs(w) > .01)[0]
        if len(loud):
            w = w[max(0, loud[0] - 400):loud[-1] + 1800]
        sec += len(w) / SR
        w = w * min(.95 / max(1e-4, np.abs(w).max()), .12 / max(1e-4, float(np.sqrt(np.mean(w ** 2)))))
        out += [w, np.zeros(int(SR * .25), np.float32)]
    sf.write('/tmp/o.wav', np.concatenate(out), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/o.wav', '-b:a', '96k', f'trials/{name}.mp3'], check=True)
    print(f'RESULT {name}: {sec:.1f}s of speech in {took:.0f}s, {took / sec:.1f} times real time', flush=True)

if which == 'chatterbox':
    import torch, perth
    if getattr(perth, 'PerthImplicitWatermarker', None) is None:
        perth.PerthImplicitWatermarker = perth.DummyWatermarker
    load = torch.load
    torch.load = lambda *a, **k: load(*a, **{**k, 'map_location': 'cpu'})
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    try:
        m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'), t3_model='v3')
    except TypeError:
        m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    for lang, lines in (('hi', HI), ('en', EN)):
        t, parts = time.time(), []
        for who, text, feel in lines:
            big = feel in ('happy', 'fear')
            parts.append(m.generate(text, language_id=lang, audio_prompt_path=f"tools/voice-trials/{'woman' if who == 'K' else 'man'}.wav",
                                    exaggeration=.9 if big else .6, cfg_weight=.3, temperature=.85).cpu().numpy())
            print(lang, who, text, f'{time.time() - t:.0f}s', flush=True)
        save(f'{lang}-chatterbox', parts, time.time() - t)
else:
    import torch
    from snac import SNAC
    from transformers import AutoTokenizer
    from optimum.intel import OVModelForCausalLM
    rid = 'kenpath/svara-tts-v1-openvino-int4'
    tok, m = AutoTokenizer.from_pretrained(rid), OVModelForCausalLM.from_pretrained(rid, device='CPU')
    snac = SNAC.from_pretrained('hubertsiuzdak/snac_24khz').eval()
    OFF = [128266 + 4096 * i for i in range(7)]
    for lang, lines in (('hi', HI), ('en', EN)):
        t, parts = time.time(), []
        for who, text, feel in lines:
            who_ = f"{lang}_{'female' if who == 'K' else 'male'}"
            ids = [128000, 128259, 156939] + tok(f'{who_}: {text}' + (f' <{feel}>' if feel else ''), add_special_tokens=False).input_ids + [128260, 128009, 128261, 128257]
            x = torch.tensor([ids])
            g = m.generate(input_ids=x, attention_mask=torch.ones_like(x), max_new_tokens=900, do_sample=True, temperature=.7, top_p=.95, repetition_penalty=1.1, eos_token_id=128258)
            c = [v for v in g[0, x.shape[1]:].tolist() if v >= 128266]
            c = c[:len(c) // 7 * 7]
            F = [[max(0, min(4095, c[i + j] - OFF[j])) for j in range(7)] for i in range(0, len(c), 7)]
            L = [[f[0] for f in F], [f[p] for f in F for p in (1, 4)], [f[p] for f in F for p in (2, 3, 5, 6)]]
            with torch.inference_mode():
                parts.append(snac.decode([torch.tensor(l)[None] for l in L]).numpy())
            print(lang, who, text, f'{time.time() - t:.0f}s', flush=True)
        save(f'{lang}-svara', parts, time.time() - t)
