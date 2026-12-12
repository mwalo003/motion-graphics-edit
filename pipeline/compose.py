#!/usr/bin/env python3
"""Final composite in ONE encode from the cut footage:
grade (light fix, clarity, look) -> behind-speaker text -> smooth eased zoom -> effect overlays -> captions.
Works on absolute times (-copyts), so it can render any time range as a chunk.

usage: compose.py edit.json --from F --to T OUT.mp4 [--stills t1,t2,...]   (--stills writes OUT_t.png frames instead)
edit.json: {
  "video": "cut.mp4", "matte": "matte.mp4", "ass": "captions.ass", "fontsdir": "fonts",
  "grade": "grade.json",                    # from grade.py measure (optional keys: look, clarity)
  "face": [550, 930],                       # zoom centre in px: the face stays put while zooming
  "zoom_events": [[start, end, peak, ease_in, ease_out], ...],   # smooth push-ins (smoothstep easing)
  "crf": 15, "preset": "slow",
  "beats": [{"id","type","start","durationInFrames","file","behind": bool, "opaque": bool}]
}
"""
import json, sys, subprocess

E = json.load(open(sys.argv[1]))
F = float(sys.argv[sys.argv.index('--from') + 1]); T = float(sys.argv[sys.argv.index('--to') + 1])
OUT = sys.argv[sys.argv.index('--stills') - 1] if '--stills' in sys.argv else sys.argv[-1]
fx, fy = E['face']
S = json.load(open(E['grade']))
beats = [b for b in E['beats'] if b['start'] < T and b['start'] + b['durationInFrames'] / 30 > F]
inputs = ['-copyts', '-ss', f'{F}', '-to', f'{T}', '-i', E['video'], '-ss', f'{F}', '-to', f'{T}', '-i', E['matte']]
for b in beats:
    inputs += ['-itsoffset', f"{b['start']}", '-i', b['file']]

def en(a, b):
    return f'between(t,{a:.3f},{b:.3f})'

# ---- smooth zoom curve z(t): 1 + sum of eased bumps; t = F + in/30 inside the perspective filter
tt = f'({F:.4f}+in/30)'
def sm(u):
    return f'({u}*{u}*(3-2*{u}))'
bumps = []
for s, e, peak, din, dout in E['zoom_events']:
    if e < F - 1 or s > T + 1: continue
    up = f'clip(({tt}-{s})/{max(din, 0.01)},0,1)'; dn = f'clip(({e}-{tt})/{max(dout, 0.01)},0,1)'
    drift = f'0.015*clip(({tt}-{s})/{e - s},0,1)'
    bumps.append(f'({peak - 1}+{drift})*{sm(up)}*{sm(dn)}*between({tt},{s},{e})')
Z = '(1+' + '+'.join(bumps) + ')' if bumps else '1'
L = f'({fx}-{fx}/{Z})'; R = f'({fx}+(W-{fx})/{Z})'; Tp = f'({fy}-{fy}/{Z})'; B = f'({fy}+(H-{fy})/{Z})'
zoom = (f"perspective=x0='{L}':y0='{Tp}':x1='{R}':y1='{Tp}':x2='{L}':y2='{B}':x3='{R}':y3='{B}'"
        f":interpolation=cubic:sense=source:eval=frame") if bumps else 'null'

# ---- grade: person lift, background dim/cool, then clarity + look on the whole frame
look = S.get('look', "vibrance=intensity=0.12,curves=master='0/0 0.06/0.045 0.5/0.5 0.94/0.955 1/1'")
clarity = S.get('clarity', 'unsharp=13:13:0.22:13:13:0,unsharp=5:5:0.4:5:5:0')
g = []
g.append("[1:v]scale=1080:1920,format=gray,tpad=stop_mode=clone:stop=3,split=2[mk1][mk2]")
g.append("[mk1]gblur=sigma=5[mkg]")
g.append(f"[0:v]format=yuv420p,{S['denoise']}split[ga][gb]")
g.append(f"[ga]eq=brightness={S['bg_bright']}:saturation={S['bg_sat']},colorbalance=rs=-{S['bg_cool'] / 2}:bs={S['bg_cool'] / 2}:rm=-{S['bg_cool'] / 2}:bm={S['bg_cool']}[gbg]")
g.append(f"[gb]eq=gamma={S['fg_gamma']}:contrast={S['fg_contrast']}:saturation=1.03[gfg]")
g.append(f"[gfg][mkg]alphamerge[gfa];[gbg][gfa]overlay=format=auto:shortest=1,{clarity},{look},format=yuv420p[graded]")
cur = 'graded'
for i, b in enumerate(beats):
    idx = 2 + i
    if b.get('opaque'):
        g.append(f"[{idx}:v]scale=in_range=full:out_range=tv,format=yuv420p[o{i}]")
    else:
        g.append(f"[{idx}:v]scale=in_color_matrix=bt601:out_color_matrix=bt709,format=yuva420p[o{i}]")
    b['_rng'] = (b['start'], b['start'] + b['durationInFrames'] / 30); b['_lab'] = f'o{i}'
behind = [b for b in beats if b.get('behind')]
if behind:
    g.append(f"[{cur}]split[gx][gp]"); cur = 'gx'
    g.append("[mk2]gblur=sigma=1.2[mks]")
    g.append("[gp][mks]alphamerge[person]")
    for k, b in enumerate(behind):
        s, e = b['_rng']
        g.append(f"[{cur}][{b['_lab']}]overlay=eof_action=pass:enable='{en(s, e)}'[bt{k}]")
        g.append(f"[bt{k}][person]overlay=shortest=1:enable='{en(s, e)}'[c{k}]"); cur = f'c{k}'
else:
    g.append("[mk2]nullsink")
g.append(f"[{cur}]{zoom}[z]"); cur = 'z'
for i, b in enumerate(beats):
    if b.get('behind'): continue
    g.append(f"[{cur}][{b['_lab']}]overlay=eof_action=pass:enable='{en(*b['_rng'])}'[q{i}]"); cur = f'q{i}'
g.append(f"[{cur}]ass={E['ass']}:fontsdir={E['fontsdir']},format=yuv420p,setpts=PTS-STARTPTS[out]")
open(OUT + '.filter.txt', 'w').write(';\n'.join(g))
if '--stills' in sys.argv:
    # one frame per requested time (absolute), for checking
    for t in sys.argv[sys.argv.index('--stills') + 1].split(','):
        sel = round((float(t) - F) * 30)
        open(OUT + '.still.txt', 'w').write(';\n'.join(g[:-1] + [g[-1].replace('[out]', '[pre]'), f'[pre]select=eq(n\\,{sel})[out]']))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex_script', OUT + '.still.txt', '-map', '[out]',
                        '-frames:v', '1', '-update', '1', f'{OUT}_{t}.png'], check=False)
    sys.exit()
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex_script', OUT + '.filter.txt', '-map', '[out]', '-an',
       '-frames:v', str(round(T * 30) - round(F * 30)),   # exact chunk length (padded streams must not add frames)
       '-c:v', 'libx264', '-profile:v', 'high', '-preset', E.get('preset', 'slow'), '-crf', str(E.get('crf', 15)), '-tune', 'film',
       '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', '30', OUT]
subprocess.run(cmd, check=True)
print('chunk', F, T, '->', OUT)
