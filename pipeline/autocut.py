"""Build cutlist.json: trim dead air, apply manual cuts, snap to the 30 fps grid.
Usage: python3 autocut.py RAW.mp4 audio16k.wav cutlist.json --start S --end E [--manual "71.85-72.97,81.2-83.7"]
       [--keep-long "95-96.2"]   (pauses inside these ranges keep a little more air, e.g. before a punchline)
- Silences come from ffmpeg silencedetect on RAW (media time) at -35 dB / 0.3 s; each one over 0.36 s is cut
  to about 0.2 s. Edges are placed from the wav's own energy (10 ms frames, -42 dB), 0.12 s after the last
  sound and 0.09 s before the next, so word endings and soft onsets survive.
- --manual removes spoken stretches (restarts, repeats, unclear asides). Check their edges on the energy
  printout; whisper word times are only a guide.
- Every cut point is rounded to 1/30 s so video frames and audio samples stay in step across all segments.
- The wav MUST be on media time (use extract_audio.sh)."""
import sys, json, wave, re, argparse, subprocess
import numpy as np
ap = argparse.ArgumentParser()
ap.add_argument('raw'); ap.add_argument('wav'); ap.add_argument('out')
ap.add_argument('--start', type=float, required=True); ap.add_argument('--end', type=float, required=True)
ap.add_argument('--manual', default=''); ap.add_argument('--keep-long', default='')
a = ap.parse_args()
rng = lambda s: [tuple(map(float, p.split('-'))) for p in s.split(',') if p.strip()]
MAN, LONG = rng(a.manual), rng(a.keep_long)
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.raw, '-af', 'silencedetect=n=-35dB:d=0.3', '-vn', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([0-9.]+)', log)]; en = [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', log)]
sil = []
for s, e in zip(st, en):
    if sil and s - sil[-1][1] < 0.05: sil[-1] = (sil[-1][0], e)
    else: sil.append((s, e))
w = wave.open(a.wav); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
fr = 0.01
db = np.array([20 * np.log10(np.sqrt((x[int(t * 16000):int((t + fr) * 16000)] ** 2).mean()) + 1e-9) for t in np.arange(0, len(x) / 16000, fr)])
L = lambda t: db[min(len(db) - 1, max(0, int(round(t / fr))))]
TH = -42
cuts = []
for s, e in sil:
    if e - s <= 0.36 or e < a.start + 0.3 or e > a.end - 0.05: continue   # trailing pause = the end hold, keep it
    if any(ma - 0.2 < s < mb for ma, mb in MAN): continue
    mid = (s + e) / 2
    off = max([t + fr for t in np.arange(s - 0.3, mid, fr) if L(t) > TH] or [s - 0.3])
    on = min([t for t in np.arange(mid, e + 0.4, fr) if L(t) > TH] or [e + 0.4])
    pl, pr = (0.17, 0.14) if any(la < s < lb for la, lb in LONG) else (0.12, 0.09)
    if on - pr - (off + pl) > 0.08: cuts.append([off + pl, on - pr])
cuts = sorted(cuts + [list(m) for m in MAN])
keep, t = [], a.start
for s, e in cuts:
    if s > t: keep.append([t, s])
    t = max(t, e)
if a.end > t: keep.append([t, a.end])
g = lambda v: round(round(v * 30) / 30, 4)
keep = [[g(s), g(e)] for s, e in keep if g(e) > g(s)]
json.dump({'keep': keep}, open(a.out, 'w'))
print(f"{len(keep)} segments, {sum(e - s for s, e in keep):.2f} s kept")
for s, e in cuts: print(f"cut {s:.2f}-{e:.2f}  edge dB {int(L(s - 0.06))}/{int(L(s))} | {int(L(e))}/{int(L(e + 0.06))}")
