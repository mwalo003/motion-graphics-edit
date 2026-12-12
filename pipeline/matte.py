#!/usr/bin/env python3
"""Person matte with Robust Video Matting (ONNX, CPU), in chunks that fit a 180 s call.

usage: matte.py VIDEO OUT_DIR START_FRAME N_FRAMES [--w 540 --h 960]
Writes OUT_DIR/matte_<start>.mp4 (grayscale as yuv420p, white = person) and keeps the
recurrent state in OUT_DIR/rvm_state.npz so the next chunk continues smoothly.
Run chunks in order from frame 0. Join with: ffmpeg -f concat -i list.txt -c copy matte.mp4
"""
import sys, os, subprocess, time, numpy as np, onnxruntime as ort

video, out, start, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
W = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 540
H = int(sys.argv[sys.argv.index('--h') + 1]) if '--h' in sys.argv else 960
here = os.path.dirname(os.path.abspath(__file__))
model = os.path.join(here, '..', 'models', 'rvm_mobilenetv3_fp32.onnx')
so = ort.SessionOptions(); so.intra_op_num_threads = os.cpu_count()
sess = ort.InferenceSession(model, so, providers=['CPUExecutionProvider'])
state = os.path.join(out, 'rvm_state.npz')
if start > 0 and os.path.exists(state):
    z = np.load(state); rec = [z[f'r{i}'] for i in range(4)]
else:
    rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4
ratio = np.array([0.5 if H <= 960 else 0.25], np.float32)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{start / 30:.4f}', '-i', video, '-frames:v', str(n),
                        '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', '30',
                        '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p',
                        os.path.join(out, f'matte_{start:06d}.mp4')], stdin=subprocess.PIPE)
t0 = time.time(); k = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    src = (np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32) / 255).transpose(2, 0, 1)[None]
    fgr, pha, *rec = sess.run(None, {'src': src, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': ratio})
    enc.stdin.write((np.clip(pha[0, 0], 0, 1) * 255).astype(np.uint8).tobytes()); k += 1
enc.stdin.close(); enc.wait(); dec.wait()
np.savez(state, **{f'r{i}': r for i, r in enumerate(rec)})
print(f'{k} frames from {start} in {time.time() - t0:.1f}s ({k / max(0.01, time.time() - t0):.1f} fps)')
