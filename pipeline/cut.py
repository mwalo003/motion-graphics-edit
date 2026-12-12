#!/usr/bin/env python3
"""Apply a cutlist to a raw clip: constant 30 fps, 1080x1920, near-lossless intermediate.

usage: cut.py RAW.mp4 cutlist.json OUT_DIR [--crf 12]
writes OUT_DIR/cut.mp4 (video only, x264) and OUT_DIR/cut.wav (48 kHz stereo PCM)
cutlist.json: {"keep": [[start, end], ...]} in source seconds, joined in LIST ORDER (so lines can be re-ordered).

Each segment is cut to its own file first (exact frame count checked), then all are joined.
RESUMABLE: re-run the same command after a 180 s cut-off and it continues where it stopped.
Copy the raw file to local disk first: reads over the connected-folder link can drop mid-file.
(Lessons: phone footage drops frames (0.1 s gaps), so video is timed from the cut point (PTS-s, fps start_time=0)
 and padded, never from its first frame: STARTPTS shifts lip sync when a segment starts inside a gap.
 Older lessons: one big filtergraph with split/trim runs out of memory when segments are re-ordered, and
 input -t is not frame-exact on HEVC phone footage; per-segment -copyts + trim is.)
"""
import json, subprocess, sys, os, time

raw, cl, out = sys.argv[1:4]
CRF = sys.argv[sys.argv.index("--crf") + 1] if "--crf" in sys.argv else "14"
keep = json.load(open(cl))["keep"]
seg = os.path.join(out, "segs"); os.makedirs(seg, exist_ok=True)
t0 = time.time()

def frames(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets",
                        "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip()
    return int(r or 0)

for i, (s, e) in enumerate(keep):
    v, a = os.path.join(seg, f"{i:03d}.mp4"), os.path.join(seg, f"{i:03d}.wav")
    want = round(e * 30) - round(s * 30)
    if os.path.exists(v) and os.path.exists(a) and frames(v) == want:
        continue
    if time.time() - t0 > 150:
        print(f"stopped at segment {i}/{len(keep)}: run again to continue"); sys.exit(2)
    ss = max(0, s - 1)
    fc = (f"[0:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-{s:.4f}/TB,fps=30:start_time=0,scale=1080:1920:flags=lanczos,setsar=1,"
          f"tpad=stop_mode=clone:stop=6,trim=end_frame={want}[v];"
          f"[0:a]atrim=start={s:.3f}:end={e:.3f},asetpts=PTS-STARTPTS,aresample=48000,"
          f"afade=t=in:d=0.006,afade=t=out:st={max(0, e - s - 0.006):.3f}:d=0.006[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-copyts", *(["-ss", f"{ss:.3f}"] if ss > 0 else []), "-t", f"{e - s + 2:.3f}",
                    "-i", raw, "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", CRF,
                    "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", "30", v,
                    "-map", "[a]", "-c:a", "pcm_s16le", a], check=True)
    got = frames(v)
    if got != want:
        print(f"segment {i}: {got} frames, expected {want}")
# join
with open(os.path.join(seg, "v.txt"), "w") as f:
    f.writelines(f"file '{i:03d}.mp4'\n" for i in range(len(keep)))
with open(os.path.join(seg, "a.txt"), "w") as f:
    f.writelines(f"file '{i:03d}.wav'\n" for i in range(len(keep)))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(seg, "v.txt"), "-c", "copy",
                os.path.join(out, "cut.mp4")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(seg, "a.txt"), "-c", "copy",
                os.path.join(out, "cut.wav")], check=True)
print("done", round(sum(e - s for s, e in keep), 3), "s,", frames(os.path.join(out, "cut.mp4")), "frames")
