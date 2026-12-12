#!/usr/bin/env python3
"""Word captions like the clean reference: 1-2 words, black bold text on a white rounded box.

usage: captions.py words.json out.ass [--y 1370] [--size 76] [--font Montserrat-ExtraBold.ttf] [--hide a-b,c-d]
words.json: [{"w": "word", "s": start, "e": end}, ...] on the final timeline (seconds).
--hide: time ranges (seconds) with no captions (e.g. a full-screen title that already says the words).
Burn with: ffmpeg ... -vf "ass=out.ass:fontsdir=<folder with the ttf>"
"""
import json, sys, os
from PIL import ImageFont

args = sys.argv
words = json.load(open(args[1])); out = args[2]
opt = lambda k, d: type(d)(args[args.index(k) + 1]) if k in args else d
Y, FS = opt('--y', 1370), opt('--size', 76)
here = os.path.dirname(os.path.abspath(__file__))
FONT = opt('--font', os.path.join(here, '..', 'fonts', 'Montserrat-ExtraBold.ttf'))
hide = [tuple(map(float, r.split('-'))) for r in opt('--hide', '').split(',') if r]

# ASS font size = ascent + descent in pixels; measure with the matching em size.
m = ImageFont.truetype(FONT, 100); asc, desc = m.getmetrics(); em = FS * 100 / (asc + desc)
font = ImageFont.truetype(FONT, round(em))
PADX, PADY, R = 22, 12, 14
H = round(FS * 0.86) + 2 * PADY

def clean(w):
    return w.strip().rstrip('.,;:!')  # keep ? and apostrophes

def ts(t):
    t = max(0, t); h = int(t // 3600); mnt = int(t % 3600 // 60); s = t % 60
    return f"{h}:{mnt:02d}:{s:05.2f}"

def rrect(w, h, r):
    return (f"m {r} 0 l {w - r} 0 b {w} 0 {w} 0 {w} {r} l {w} {h - r} b {w} {h} {w} {h} {w - r} {h} "
            f"l {r} {h} b 0 {h} 0 {h} 0 {h - r} l 0 {r} b 0 0 0 0 {r} 0")

# group into 1-2 word captions
caps = []; i = 0
while i < len(words):
    a = words[i]; txt = clean(a['w']); s, e = a['s'], a['e']
    if i + 1 < len(words):
        b = words[i + 1]
        both = txt + ' ' + clean(b['w'])
        if b['s'] - a['e'] < 0.35 and b['e'] - a['s'] < 0.9 and len(both) <= 15 and not a['w'].endswith(('.', '?', ',')):
            txt, e = both, b['e']; i += 1
    caps.append([s, e, txt]); i += 1
# merge captions too short to read (< 0.3 s) into the next one, up to 18 characters
k = 0
while k < len(caps) - 1:
    if caps[k + 1][0] - caps[k][0] < 0.3 and len(caps[k][2]) + len(caps[k + 1][2]) + 1 <= 18 and not caps[k][2].endswith('?'):
        caps[k] = [caps[k][0], caps[k + 1][1], caps[k][2] + ' ' + caps[k + 1][2]]; del caps[k + 1]
    else:
        k += 1
for k in range(len(caps)):
    nxt = caps[k + 1][0] if k + 1 < len(caps) else caps[k][1] + 0.6
    caps[k][1] = min(nxt, max(caps[k][1], caps[k][0] + 0.25) + 0.6) if nxt - caps[k][1] > 0.05 else nxt

hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat ExtraBold,{FS},&H002A170F,&H002A170F,&H00FFFFFF,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Box,Montserrat ExtraBold,{FS},&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,0,0,1,0,5,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
pop = r"\fscx94\fscy94\t(0,120,\fscx100\fscy100)"
for s, e, txt in caps:
    if any(a <= s < b for a, b in hide): continue
    l, t, r, b = font.getbbox(txt)
    w = (r - l) + 2 * PADX
    ev.append(f"Dialogue: 0,{ts(s)},{ts(e)},Box,,0,0,0,,{{\\an5\\pos(540,{Y})\\shad4\\4a&HC8&\\blur1{pop}\\p1}}{rrect(w, H, R)}{{\\p0}}")
    ev.append(f"Dialogue: 1,{ts(s)},{ts(e)},Cap,,0,0,0,,{{\\an5\\pos(540,{Y + 2}){pop}}}{txt}")
open(out, 'w').write(hdr + '\n'.join(ev) + '\n')
print(len(caps), 'captions')
