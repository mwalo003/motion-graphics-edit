"""Word-level transcription with faster-whisper.
Usage: python3 transcribe.py audio16k.wav OUT.json [--model medium] [--lang en] [--prompt prompt.txt]
                             [--from S --to E]   (re-run one stretch; times stay absolute)
Writes [{w, s, e, p}] (p = probability; flag anything under 0.6). Pass decoded samples, not a path.
Tips: pass the matching script (or a few key names) as --prompt; for Swahili/Sheng stretches re-run that
stretch with --lang sw and once without a prompt, because a prompt can bias the guess."""
import sys, json, wave, argparse
import numpy as np
from faster_whisper import WhisperModel
ap = argparse.ArgumentParser()
ap.add_argument('wav'); ap.add_argument('out')
ap.add_argument('--model', default='medium'); ap.add_argument('--lang', default='en')
ap.add_argument('--prompt'); ap.add_argument('--from', dest='f', type=float, default=0); ap.add_argument('--to', type=float)
ap.add_argument('--threads', type=int, default=2)
a = ap.parse_args()
w = wave.open(a.wav); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
x = x[int(a.f * 16000): int(a.to * 16000) if a.to else None]
m = WhisperModel(a.model, device='cpu', compute_type='int8', cpu_threads=a.threads)
prompt = open(a.prompt).read()[:800] if a.prompt else None
segs, info = m.transcribe(x, language=None if a.lang == 'auto' else a.lang, word_timestamps=True, beam_size=5,
                          initial_prompt=prompt, condition_on_previous_text=a.f == 0)
out = [dict(w=t.word.strip(), s=round(t.start + a.f, 3), e=round(t.end + a.f, 3), p=round(t.probability, 3))
       for s in segs for t in s.words]
json.dump(out, open(a.out, 'w'), indent=0)
print(' '.join(f"[{t['s']:.2f}]{t['w']}" + (f"?{t['p']}" if t['p'] < 0.6 else '') for t in out))
