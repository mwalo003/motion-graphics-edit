"""Map source-time words onto the cut timeline for captions.
Usage: python3 map_words.py words.json cutlist.json OUT.json [--fixes fixes.json]
fixes.json (all optional):
  {"drop": [[a, b], ...],                      # remove words that start inside these source ranges (cut takes)
   "replace": [{"from": a, "to": b, "words": [["mimi", 108.24, 108.5], ...]}],   # e.g. Swahili lines
   "rename": {"Brita": "Britam"}}              # fix a mishearing (never 'correct' his wording)
Words whose start falls just inside a removed pause (whisper starts are loose) snap to the next kept segment
if it is under 0.8 s away; anything else is dropped and printed. Print the result and read it."""
import json, sys, argparse
ap = argparse.ArgumentParser(); ap.add_argument('words'); ap.add_argument('cutlist'); ap.add_argument('out'); ap.add_argument('--fixes')
a = ap.parse_args()
W = json.load(open(a.words)); keep = json.load(open(a.cutlist))['keep']
fx = json.load(open(a.fixes)) if a.fixes else {}
for s, e in fx.get('drop', []): W = [w for w in W if not (s <= w['s'] < e)]
for r in fx.get('replace', []):
    W = [w for w in W if not (r['from'] <= w['s'] < r['to'])] + [dict(w=t, s=s, e=e, p=0.3) for t, s, e in r['words']]
for w in W:
    if w['w'] in fx.get('rename', {}): w['w'] = fx['rename'][w['w']]; w['p'] = min(w['p'], 0.4)
W.sort(key=lambda w: w['s'])
segs, off = [], 0
for s, e in keep: segs.append((s, e, off)); off += e - s
def m(t):
    for s, e, o in segs:
        if s - 0.05 <= t <= e + 0.05: return round(min(max(t, s), e) - s + o, 3)
out = []
for w in W:
    s, e = m(w['s']), m(w['e'])
    if s is None:
        nxt = min([a0 for a0, b0, o in segs if a0 > w['s']], default=None)
        if nxt is None or nxt - w['s'] > 0.8: print('dropped', w); continue
        s = m(nxt + 0.03)
    if e is None or e < s: e = s + 0.25
    out.append(dict(w=w['w'], s=s, e=e, p=w['p']))
json.dump(out, open(a.out, 'w'), indent=0)
print(' '.join(f"[{w['s']:.1f}]{w['w']}" for w in out)); print('total', round(off, 3))
