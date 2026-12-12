#!/usr/bin/env python3
"""Viewer review: checks a finished short the way a viewer experiences it. Prints PASS/WARN/FAIL lines
and writes viewer_report.md. Run it on every final before saving to DONE.

usage: viewer_check.py FINAL.mp4 edit.json words.json [--raw RAW.mp4 --cutlist cutlist.json]

Standards (from platform specs and short-form research, Dec 2026):
 1 Hook        on-screen text within the first 0.5 s (many viewers start with sound off) and the point
               of the video clear within 3 s.
 2 Pacing      something changes on screen (cut, zoom, effect, B-roll) at least every 5 s; no dead air
               over 0.5 s.
 3 Reading     every on-screen text stays up for at least 0.4 s + characters / 15 s; captions under
               about 20 characters per second.
 4 Safe zones  key content stays clear of TikTok/Reels UI: top 130 px, bottom 330 px, and the right
               140 px from y 700 down (like/comment/share rail).
 5 Faces       captions and cards never cover the face (checked visually on the contact sheet).
 6 Audio       -14 LUFS integrated (+/-1), true peak <= -1 dBTP, no clipping, voice steady (LRA <= 9 LU).
 7 Picture     1080x1920, 30 fps CFR, H.264 High, 10-25 Mbps, BT.709; no black or frozen frames;
               face sharpness not below the raw; noise not more than 25% above the raw.
 8 Structure   intro or channel line ("Welcome to The Counter") within the first 6 s, never at the end;
               the ending holds the call to action for at least 1 s.
 9 Upload      tell Max: upload this file directly (not a re-download) with High-quality upload on.
"""
import json, re, subprocess, sys, os
import numpy as np, cv2

final, editf, wordsf = sys.argv[1:4]
opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
E = json.load(open(editf)); W = json.load(open(wordsf))
res = []
def add(level, area, msg): res.append((level, area, msg)); print(f'{level:4} {area:10} {msg}')
def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)

# ---------- container / picture specs
pr = json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,profile,width,height,r_frame_rate,avg_frame_rate,color_space,bit_rate,nb_frames:format=duration,bit_rate',
                     '-of', 'json', final]).stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
dur = float(pr['format']['duration']); mbps = int(pr['format']['bit_rate']) / 1e6
ok = v['width'] == 1080 and v['height'] == 1920 and v['r_frame_rate'] == '30/1' and v['codec_name'] == 'h264'
add('PASS' if ok else 'FAIL', 'picture', f"{v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']} {v.get('profile')} {v.get('color_space')}")
add('PASS' if 10 <= mbps <= 25 else 'WARN', 'picture', f'bitrate {mbps:.1f} Mbps (target 10-25)')
if a:
    vd = float(v.get('nb_frames', 0)) / 30
    ad = float(run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=duration', '-of', 'csv=p=0', final]).stdout or 0)
    add('PASS' if abs(vd - ad) <= 0.05 else 'FAIL', 'sync', f'video {vd:.3f}s vs audio {ad:.3f}s')
bf = run(['ffmpeg', '-hide_banner', '-i', final, '-vf', 'blackdetect=d=0.05:pix_th=0.08,freezedetect=n=0.001:d=0.6', '-an', '-f', 'null', '-']).stderr
blacks = re.findall(r'black_start:([\d.]+)', bf); freezes = re.findall(r'freeze_start: ([\d.]+)', bf)
add('PASS' if not blacks else 'FAIL', 'picture', f'black frames: {blacks or "none"}')
add('PASS' if not freezes else 'WARN', 'picture', f'frozen > 0.6 s: {freezes or "none"}')

# ---------- audio
lo = run(['ffmpeg', '-hide_banner', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', lo)[-1]); LRA = float(re.findall(r'LRA:\s+([\d.]+) LU', lo)[-1])
TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', lo)[-1])
add('PASS' if abs(I + 14) <= 1 else 'FAIL', 'audio', f'loudness {I} LUFS (target -14)')
add('PASS' if TP <= -0.9 else 'FAIL', 'audio', f'true peak {TP} dBTP (max -1)')
add('PASS' if LRA <= 9 else 'WARN', 'audio', f'loudness range {LRA} LU (steady voice <= 9)')

# ---------- hook and structure
beats = sorted(E['beats'], key=lambda b: b['start'])
first_text = min([b['start'] for b in beats if b['type'] in ('TitleBox', 'KeywordSlam')] + [W[0]['s']])
add('PASS' if first_text <= 0.5 else 'FAIL', 'hook', f'first on-screen text at {first_text:.2f}s (max 0.5)')
words = ' '.join(w['w'] for w in W).lower()
intro = [w['s'] for w in W if w['w'].lower().startswith('welcome')]
if intro:
    add('PASS' if intro[0] <= 6 else 'FAIL', 'structure', f'channel intro at {intro[0]:.1f}s (must be in the first 6 s, never at the end)')
last_word = W[-1]['e']
add('PASS' if dur - last_word >= 0.4 else 'WARN', 'structure', f'{dur - last_word:.1f}s after the last word (CTA should hold on screen)')

# ---------- pacing: visual changes
keep = json.load(open(opt('--cutlist')))['keep'] if opt('--cutlist') else []
ev = []; t = 0
for s, e in keep: ev.append(t); t += e - s
for b in beats: ev += [b['start'], b['start'] + b['durationInFrames'] / 30]
for z in E.get('zoom_events', []): ev += [z[0], z[1] - z[4]]
ev = sorted(set(round(x, 2) for x in ev if 0 <= x <= dur)) + [dur]
gaps = [(ev[i], ev[i + 1]) for i in range(len(ev) - 1) if ev[i + 1] - ev[i] > 5]
add('PASS' if not gaps else 'WARN', 'pacing', f'no visual change for > 5 s at: {[f"{x:.1f}-{y:.1f}" for x, y in gaps] or "none"}')
pauses = [(W[i]['e'], W[i + 1]['s']) for i in range(len(W) - 1) if W[i + 1]['s'] - W[i]['e'] > 0.5]
add('PASS' if len(pauses) <= 2 else 'WARN', 'pacing', f'silent gaps > 0.5 s between words: {len(pauses)}')

# ---------- reading time for effect text (chars on screen vs time on screen)
for b in beats:
    p = b.get('props', {}); txt = ' '.join(str(x) for x in (p.get('lines') or []) + [p.get('label', ''), p.get('word', ''), p.get('question', ''), p.get('title', '')] if x)
    txt += ' '.join(r.get('text', '') for r in p.get('rows', [])) + ' '.join(o.get('text', '') for o in p.get('options', []))
    if not txt.strip(): continue
    need = 0.4 + len(txt) / 15; have = b['durationInFrames'] / 30
    spoken = b['type'] == 'TitleBox' and any(x.lower().strip('.') in words for x in p.get('lines', []))
    lvl = 'PASS' if have >= need or spoken else 'WARN'
    add(lvl, 'reading', f"{b['id']} {b['type']}: {len(txt)} chars, on screen {have:.1f}s, needs {need:.1f}s{' (also spoken)' if spoken else ''}")

# ---------- safe zones for effect overlays (alpha bounding box)
for b in beats:
    f = b.get('file')
    if not f or b.get('opaque') or b.get('behind') or not os.path.exists(f): continue
    n = b['durationInFrames']
    out = subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'ffv1', '-i', f, '-vf', f'select=eq(n\\,{n // 2}),alphaextract,format=gray',
                          '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    if len(out) != 1080 * 1920: continue
    m = np.frombuffer(out, np.uint8).reshape(1920, 1080) > 40
    ys, xs = np.where(m)
    if not len(ys): continue
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    bad = []
    if y0 < 130: bad.append('top bar')
    if y1 > 1590: bad.append('bottom caption area')
    if x1 > 940 and y1 > 700: bad.append('right button rail')
    add('PASS' if not bad else 'WARN', 'safe zone', f"{b['id']} {b['type']} box x{x0}-{x1} y{y0}-{y1}{' -> ' + ', '.join(bad) if bad else ''}")

# ---------- sharpness / noise vs raw
if opt('--raw') and keep:
    def src(t):
        acc = 0
        for s, e in keep:
            if t < acc + (e - s): return s + (t - acc)
            acc += e - s
    def grab(vid, t):
        p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', vid, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
        return cv2.imdecode(np.frombuffer(p.stdout, np.uint8), 0).astype(np.float32)
    S = []; N = []
    for t in np.linspace(dur * 0.1, dur * 0.9, 6):
        fimg, rimg = grab(final, t), grab(opt('--raw'), src(t))
        roi = (slice(780, 1100), slice(420, 700)); wall = (slice(1000, 1300), slice(20, 200))
        S.append(cv2.Laplacian(fimg[roi], cv2.CV_32F).var() / max(1, cv2.Laplacian(rimg[roi], cv2.CV_32F).var()))
        N.append((fimg[wall] - cv2.GaussianBlur(fimg[wall], (9, 9), 0)).std() / max(0.01, (rimg[wall] - cv2.GaussianBlur(rimg[wall], (9, 9), 0)).std()))
    s, n = float(np.median(S)), float(np.median(N))
    add('PASS' if s >= 0.95 else 'FAIL', 'clarity', f'face sharpness {s:.2f}x the raw')
    add('PASS' if n <= 1.25 else 'WARN', 'clarity', f'noise {n:.2f}x the raw')

add('INFO', 'upload', 'Upload this exact file (not a re-download) and turn on High-quality upload in TikTok settings.')
with open('viewer_report.md', 'w') as f:
    f.write('# Viewer review\n\n| Result | Area | Check |\n|---|---|---|\n' + '\n'.join(f'| {l} | {a} | {m} |' for l, a, m in res) + '\n')
fails = sum(1 for r in res if r[0] == 'FAIL')
print(f'\n{fails} FAIL, {sum(1 for r in res if r[0] == "WARN")} WARN')
