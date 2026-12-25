"""Records short samples of the two commentators, so the voices can be chosen before everything is recorded."""
import os, subprocess
import numpy as np, soundfile as sf
from kokoro import KPipeline

RATE = 24000
# who, line, speed, loudness
EN = [('K', 'Good evening, everyone! The lights are on, and Nainy Gill is on strike.', 1.0, .85),
      ('R', 'Four seconds on air, Kiran, and I have already forgotten my notes.', 1.0, .85),
      ('K', 'Oh, Nainy! Six! She hit that like it owed her money!', 1.12, 1.0),
      ('R', 'With interest! That ball is now paying rent in the second tier!', 1.1, 1.0),
      ('K', 'You have brought two cups of tea again.', .95, .75),
      ('R', 'One is for the producer.', .92, .75),
      ('K', 'We do not have a producer, Robin.', .95, .75)]
HI = [('K', 'नमस्कार और स्वागत है! स्ट्राइक पर हैं नैनी गिल।', 1.0, .85),
      ('R', 'चार सेकंड हुए हैं किरण, और नोट्स अभी से खो गए।', 1.0, .85),
      ('K', 'अरे वाह नैनी! छक्का! ऐसे मारा जैसे गेंद ने उधार लिया हो!', 1.12, 1.0),
      ('R', 'ब्याज समेत वसूल लिया! गेंद अब ऊपर वाले स्टैंड में किराए पर रहेगी!', 1.1, 1.0),
      ('K', 'आज फिर दो कप चाय?', .95, .75),
      ('R', 'एक प्रोड्यूसर के लिए है।', .92, .75),
      ('K', 'हमारा तो कोई प्रोड्यूसर ही नहीं है, रॉबिन।', .95, .75)]
# file, language, Kiran, Robin
CASTS = [('english-1-british', 'b', 'bf_emma', 'bm_george', EN),
         ('english-2-american', 'a', 'af_heart', 'am_michael', EN),
         ('hindi-1', 'h', 'hf_alpha', 'hm_omega', HI),
         ('hindi-2', 'h', 'hf_beta', 'hm_psi', HI)]

out = 'voices/samples'
os.makedirs(out, exist_ok=True)
pipes = {}
for name, lang, kiran, robin, lines in CASTS:
    pipe = pipes.setdefault(lang, KPipeline(lang_code=lang, repo_id='hexgrad/Kokoro-82M'))
    parts = []
    for who, text, speed, loud in lines:
        wav = np.concatenate([np.asarray(r.audio) for r in pipe(text, voice=kiran if who == 'K' else robin, speed=speed)])
        wav = wav / max(1e-6, np.abs(wav).max()) * .9 * loud
        parts += [wav, np.zeros(int(RATE * .32))]
        print(name, who, f'{len(wav) / RATE:.1f}s', text)
    sf.write('/tmp/s.wav', np.concatenate(parts), RATE)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/s.wav', '-b:a', '64k', f'{out}/{name}.mp3'], check=True)
