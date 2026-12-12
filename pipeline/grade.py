#!/usr/bin/env python3
"""Light and texture fix for talking-head footage, using the person matte.

usage:
  grade.py measure VIDEO MATTE                  -> prints measurements and the chosen settings (grade.json)
  grade.py stills  VIDEO MATTE OUT.jpg t1 t2 t3 -> before/after pairs for checking
  grade.py render  VIDEO MATTE OUT.mp4 [--start S --dur D]  -> graded video (x264 CRF 14), chunkable

How it works: the person (matte, blurred) gets an exposure lift; the background is dimmed slightly and
its colour cast neutralised. Skin keeps its warmth. Mild sharpening; denoise only if the footage is noisy.
Targets: face luma about 0.50-0.55 for dark skin, 0.55-0.62 for light skin; background 0.08-0.12 below the face
is fine, never brighter than the face.
"""
import sys, json, subprocess, os, numpy as np, cv2

def grab(video, t, scale=None):
    vf = ['-vf', f'scale={scale}'] if scale else []
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', video, '-frames:v', '1', *vf, '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
    return cv2.imdecode(np.frombuffer(p.stdout, np.uint8), cv2.IMREAD_UNCHANGED)

def duration(v):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout)

def measure(video, matte):
    d = duration(video); rows = []
    for t in np.linspace(d * 0.08, d * 0.92, 6):
        im = grab(video, t); m = grab(matte, t, '1080:1920')
        m = (m if m.ndim == 2 else cv2.cvtColor(m, cv2.COLOR_BGR2GRAY)) / 255.0
        ys = np.where(m > 0.5)[0]
        if len(ys) == 0: continue
        top = ys.min(); rr = np.arange(im.shape[0])[:, None]
        head = (m > 0.6) & (rr >= top + 40) & (rr < top + 420); bg = m < 0.05
        Y = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) / 255.0
        lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32) - [0, 128, 128]
        hp = Y[100:400, 200:800]
        rows.append(dict(t=round(t, 1), face=Y[head].mean(), bg=Y[bg].mean(), face_b=lab[..., 2][head].mean(), bg_a=lab[..., 1][bg].mean(),
                         bg_b=lab[..., 2][bg].mean(), clip=(Y[head] > 0.98).mean() * 100, noise=(hp - cv2.GaussianBlur(hp, (9, 9), 0)).std() * 255))
    M = {k: float(np.median([r[k] for r in rows])) for k in rows[0] if k != 't'}
    target = 0.52
    gamma = float(np.clip(np.log(M['face']) / np.log(target) if M['face'] < target else 1.0, 1.0, 1.35))
    s = dict(
        fg_gamma=round(1 / gamma if False else gamma, 3),
        fg_contrast=1.04,
        bg_bright=round(-min(0.05, max(0.0, (M['bg'] - M['face']) * 0.25)), 3),
        bg_cool=round(min(0.08, max(0.0, (M['bg_b'] - 8) * 0.006)), 3),   # blue push on the background only
        bg_sat=0.95 if M['bg_b'] > 12 else 1.0,
        denoise='hqdn3d=2:2:5:5,' if M['noise'] > 1.5 else '',
        sharpen='unsharp=5:5:0.45:5:5:0',
        measured={k: round(v, 3) for k, v in M.items()},
    )
    return s

def filt(s, mask_in='[1:v]'):
    return (f"{mask_in}scale=1080:1920,format=gray,gblur=sigma=5,tpad=stop_mode=clone:stop=3[mk];"
            f"[0:v]{s['denoise']}split[a][b];"
            f"[a]eq=brightness={s['bg_bright']}:saturation={s['bg_sat']},colorbalance=rs=-{s['bg_cool'] / 2}:bs={s['bg_cool'] / 2}:rm=-{s['bg_cool'] / 2}:bm={s['bg_cool']}[bg];"
            f"[b]eq=gamma={s['fg_gamma']}:contrast={s['fg_contrast']}:saturation=1.03[fg];"
            f"[fg][mk]alphamerge[fga];[bg][fga]overlay=format=auto:shortest=1,{s['sharpen']},format=yuv420p[out]")

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'measure':
        s = measure(sys.argv[2], sys.argv[3]); json.dump(s, open('grade.json', 'w'), indent=1); print(json.dumps(s, indent=1))
    elif mode == 'stills':
        video, matte, out, ts = sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]
        s = json.load(open('grade.json')); pairs = []
        for t in ts:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', t, '-i', video, '-ss', t, '-i', matte, '-frames:v', '1', '-filter_complex',
                                filt(s), '-map', '[out]', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True)
            after = cv2.imdecode(np.frombuffer(r.stdout, np.uint8), 1); before = grab(video, t)
            pairs.append(np.hstack([before, after]))
        sheet = cv2.resize(np.vstack(pairs) if len(pairs) < 3 else np.hstack(pairs), None, fx=0.4, fy=0.4, interpolation=cv2.INTER_AREA)
        cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    elif mode == 'render':
        video, matte, out = sys.argv[2:5]
        ss = ['-ss', sys.argv[sys.argv.index('--start') + 1]] if '--start' in sys.argv else []
        tt = ['-t', sys.argv[sys.argv.index('--dur') + 1]] if '--dur' in sys.argv else []
        s = json.load(open('grade.json'))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *ss, '-i', video, *ss, '-i', matte, *tt, '-filter_complex', filt(s), '-map', '[out]',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                        '-colorspace', 'bt709', out], check=True)
