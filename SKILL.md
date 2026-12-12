---
name: "motion-graphics-edit"
description: "Edit Max's raw talking-head clips into polished 9:16 shorts end to end with no review stops: light and texture fix, clean word captions, smooth zooms, natural effects, and a viewer review before saving."
---

# Talking-head edit: light fix, captions, natural effects

Turns Max's raw direct-to-camera clips into finished 9:16 shorts for TikTok, Instagram and Facebook. Every edit gets tight cuts, corrected light and colour, clean skin texture, word-by-word captions, and effects only where they help the point.

**Main style reference:** `REFERENCE\18_video_effects_reference.mp4`. A clean, light look: effects sit on and around the speaker instead of replacing him, white UI cards with soft shadows, one blue accent, and small white caption boxes with black words. Study its frames when unsure how something should look. Copy the techniques, never the creator's name, branding, URL or the Claude chat UI.

**Second style (only on request):** the dark navy/purple full-screen cutaways from the "Raw footage vs Edited" clip in `REFERENCE` (or `CLAUDE EDITED THIS`). See "Dark style" below.

No paid tools. Higgsfield and other paid generators are not used. Everything runs locally with ffmpeg, Remotion, HyperFrames and open-source models.

## Super command (no reviews)

Max runs everything with one command and does not review plans. Never stop for approval. Make every call yourself, write it in the edit-plan file, and report it at the end.

> **Edit all new videos in RAW.**

Variants: "Edit [clip name]" (one clip); "... no effects" (cuts, light, captions only); "... dark style" (navy/purple full-screen graphics); "... split showcase" (raw on top, edit below).

What the command does:
1. Run setup (step 0) once. Set up a task list so Max can see progress if he checks in.
2. Find new clips: every video in `RAW` with no file in `DONE` whose name starts with `<clip name> - ` (Max's naming, e.g. `VIDEO 32 - The Counter.mp4`) or `<clip name>_`. Oldest first. If none, say so and stop.
3. For each clip run steps 1 to 9 without stopping. If a clip fails twice at the same step, note why, skip it, and go on.
4. Match each clip to its script in `VIDEO IDEAS` to fix transcript words and check claims.
5. Finish with one report for the whole run: a line per clip (output file, length, effects used), one combined contact sheet, and one timestamped list of what Max should check.

## Folders

- Raw clips: `C:\Users\Admin\Desktop\Claude files\AI VIdeo Editor\RAW`
- Finished edits: `...\AI VIdeo Editor\DONE`
- References: `...\AI VIdeo Editor\REFERENCE`
- Scripts and ideas: `...\AI VIdeo Editor\VIDEO IDEAS`
- Tools: `...\AI VIdeo Editor\_setup`: `setup-node-tools.sh`, the Remotion `graphics` library (read its README), `pipeline` scripts, and `models\rvm_mobilenetv3_fp32.onnx` (person cut-out).

Request folder access to `AI VIdeo Editor` if it isn't connected. Never edit the original. Work in device_bash on Max's computer (or in the cloud workspace when the device disk is low, see below) and keep work files in `$HOME/work/<clip>`, not in `RAW`. Commit only outputs to `DONE`. Never overwrite anything in `DONE`; add `_v2` and so on.

**If a script or component named in this skill is missing from `_setup`, build it first to the spec here, test it on stills, save it to `_setup`, then continue.** Build it once; never rebuild per clip.

**Built so far** (first used on VIDEO 32, extended on VIDEO 33-36): `_setup/pipeline/` has
- `extract_audio.sh` (16 kHz mono wav on the file's own clock, see "Audio offset" below), `transcribe.py` (faster-whisper words with `--prompt`, `--lang`, `--from/--to` for re-running one stretch),
- `autocut.py` (silencedetect + energy edges + `--manual` cuts, snapped to the 30 fps grid -> `cutlist.json`), `map_words.py` (source words -> cut timeline, with a `fixes.json` for drops, Swahili replacements and renames),
- `cut.py` (cutlist to 30 fps intermediate + wav), `matte.py` (RVM with saved state), `grade.py` (`measure`, `stills`, `render`), `captions.py` (rounded-box ASS), `compose.py` (grade, behind-text, zooms, overlays and captions on absolute times; renders any range as a chunk; `--stills t1,t2` for checks), `voice.sh` (two-pass loudnorm chain), `render_chunks.sh` (resumable chunked render), `viewer_check.py`.
`_setup/fonts/` has Montserrat ExtraBold and Black TTFs for libass. The library has the clean effects TitleBox, PhotoCards, PhotoFull, ScriptCard, PillCompare (rows can have their own `strikeAt`), BehindText, FlowChain (word labels, `scale`), PollCard, ListPop (numbered pills, `header`, `follow` lights the latest item). `examples/video34/` in the GitHub copy holds a full worked example (`edit.json`, `beats.json`, `cutlist.json`, `words_cut.json`, edit plan).

Transcribe in the cloud workspace (faster-whisper with its model cache there) to keep the local disk free. In faster-whisper pass decoded samples (numpy), not a file path. Use `medium` (small mangles names and Sheng); whisper drops fillers and its word starts are loose by up to 0.3 s, so place cut edges from audio energy, never from word times.

**Where to run.** If the device has under about 1 GB free (check `df -h $HOME` first; the disk is shared and was down to 370 MB on 12 Dec), do the whole edit in the cloud workspace instead: stage the raw clip and `_setup`, `npm ci` there, set `REMOTION_BROWSER` to the Chromium path that `@sparticuz/chromium` prints, and run everything with no 180 s limit (render in the background, poll the log). It has 2 cores: matte runs at 5-7 fps, the final render at about 85 s per 10 s chunk.

**Getting files back to DONE.** `device_commit_files` reads a `stagedPath` only up to 25 MB. For a finished video, send it with SendUserFile and commit its `fileUuid` (up to 400 MB). Over 400 MB, `split -b 24000000` it into `/mnt/user-data/outputs/<clip>parts/`, commit the parts to `_work/<clip>/`, `cat` them into `DONE` with device_bash, and decode-check the result. The transfer adds about 5.9 KB of metadata to the first part, so the md5 changes; frame count and a decode of the last seconds are the real check. Tell Max the parts can be deleted.

### Lessons (VIDEO 33-36)
- **Audio offset.** Some phone files start their audio later than the picture (VIDEO 33: `start_time` 0.83 s). A plain `ffmpeg -i raw -vn out.wav` puts the first sample at 0 and every word time is then 0.83 s off from silencedetect and `cut.py`, which work on media time. Always extract with `extract_audio.sh`.
- **Dropped frames.** Phone footage has 0.1 s frame gaps. `cut.py` now times video from the cut point (`setpts=PTS-s`, `fps=30:start_time=0`, padded) instead of the segment's first frame, and needs exact frame counts. Before this fix a segment starting inside a gap pushed the video 2 frames ahead of the voice for the rest of the clip.
- **Frame grid.** Round every cut point to 1/30 s (`autocut.py` does), or audio (exact seconds) and video (whole frames) drift apart over 20-40 segments.
- **Restarts.** Find them in the transcript (repeated phrase), confirm the gap on the energy printout, cut the first take. If the two takes run together with no dip, leave both and say so.
- **Unclear stretches.** Re-run them alone with `--lang sw` and with no prompt (a prompt can talk the model into the words it contains). If still unclear and not needed, cut it; if needed, caption the best guess and list it for Max.
- **Effect text width.** PillCompare and ListPop labels over about 26 characters at 44 px run past x 80-1000; shorten the wording. BehindText: about 7 characters at 215 px, 10 at 150, 12 at 125.
- **Pacing check.** viewer_check counts an effect only at its start, so a list or chain whose items pop in later shows as a static WARN; add a gentle zoom (1.05-1.06) under long cards, or give the reason in the report.

## Machine limits

- Each device_bash call is cut off after 180 s and kills anything it started in the background, nohup included. Split long work across calls (process frame ranges, render beats with `--only=`, encode in parts and concat).
- The local disk has about 1 GB free. Delete a clip's `$HOME/work/<clip>` once its output is in `DONE`. HyperFrames refuses to render under 1 GB free.
- Never point TMPDIR or Chromium temp files at the connected folder: rendering becomes 20x slower.
- Copy the raw clip to `$HOME/work/<clip>` before cutting: reads over the connected-folder link can drop mid-file. Delete the copy right after the cut.
- Each Remotion bundle leaves about 47 MB in `$HOME/tmp/remotion-webpack-bundle-*`. render-beats now deletes its own, but clear any left over before rendering. When Chrome says it ran out of memory or disk, it's the disk.
- Final render speed (CRF 15, slow preset, effects and zoom): about 90-140 s per 10 s of video. Render in 10 s chunks (see `_setup/pipeline/chunks_example.sh`, which is resumable); a 90 s clip takes about 9 calls.
- No GPU and no WebGL. 3D means CSS 3D (perspective, rotateX/Y, parallax layers) in Remotion. Don't use three.js or 3D model files.
- HyperFrames (`$HOME/tools/node_modules/.bin/hyperframes`, with `HYPERFRAMES_BROWSER_PATH=$HOME/tmp/chromium`) is available for an HTML composition the Remotion library can't do. Render into `$HOME`, then copy the result.

## Pipeline

### 0. Setup (once per run)
- `bash "$HOME/mnt/AI VIdeo Editor/_setup/setup-node-tools.sh"` installs Remotion, HyperFrames and Chromium and copies the graphics library to `$HOME/tools/graphics`. Check it ends by printing the Chromium path.
- Python: `python3 -m pip install --user --break-system-packages -q --no-cache-dir opencv-python-headless onnxruntime faster-whisper`. Don't install mediapipe (it needs libEGL, which is missing, and fills the disk).
- If setup fails twice, edit without effects (cuts, light, captions) and say so in the report.

### 1. Inspect
`ffprobe` the clip: resolution, fps, duration, rotation, audio. Normalise to 1080x1920, constant 30 fps, AAC 48 kHz. Landscape source: reframe 9:16 on the face and note it. If the source is under 1080p or heavily compressed (for example a re-downloaded TikTok), say so in the report: quality can't be added back.

### 2. Transcribe
- `extract_audio.sh` first, then `transcribe.py` (faster-whisper `medium`, `word_timestamps=True`), language `en`. Pass the matching script from `VIDEO IDEAS` (or a few key names) as `--prompt` so names and terms come out right. Re-run Swahili or Sheng stretches alone with `--lang sw --from --to`, once with and once without a prompt.
- Save `transcript.json` (words with start and end times) and `transcript.txt`. Run `silencedetect=n=-35dB:d=0.35` and flag fillers (um, uh, eh, "you know", restarts).
- Captions show what he actually says. Fix mishearings against the script, but never "correct" his wording: if he says "GPT", the caption says GPT, not ChatGPT. List every fix and every low-confidence word in the report.

### 3. Tighten the cut
- Remove dead air over 0.35 s, filler words, false starts and bad takes (keep the last good take). Keep meaningful pauses and the breath before a punchline.
- Keep 0.08 to 0.12 s of padding and snap every cut to word boundaries. Never cut mid-word. Never speed up his voice.
- `autocut.py RAW wav cutlist.json --start --end --manual "a-b,..."` builds the cutlist; `map_words.py` maps the words onto it (`fixes.json` for dropped takes, Swahili lines and misheard names). All later timing uses the tightened timeline.
- Reply videos (answering a comment) have no channel line: they go straight in. Name the comment to reply to in the report.
- **Order:** the channel line ("Welcome to The Counter" or similar) must land within the first 6 s, right after the hook. If he says it at the end ("But before you go, welcome to The Counter"), move that segment to after the hook and drop the lead-in words. The cutlist is joined in list order, so moving a line just means re-ordering `keep`. End on the call to action and hold it at least 0.4 s.
- `cut.py` cuts each segment to its own file with an exact frame check, then joins them (resumable). Use `--crf 12` for the intermediate.

### 4. Light and texture fix (every clip)
Script: `_setup/pipeline/grade.py`. It measures, picks the correction, and writes before/after stills.
1. **Measure** on 5 frames across the clip: face box (OpenCV face detector), face mean luma, highlight clipping (% of face pixels above 250), shadow level, white balance (average a/b of the face and of neutral areas in Lab), noise (std-dev of a flat background patch), sharpness (Laplacian variance on the face).
2. **Correct**, mildly and the same through the whole clip (no flicker):
   - Exposure: gamma and levels so the face's mean luma lands near 0.55 to 0.62 without clipping highlights.
   - White balance: neutralise colour casts (yellow bulbs, green walls) with `colorbalance` or `colortemperature`, keeping skin warm and natural. Never push skin orange or grey.
   - Contrast: gentle S-curve; lift blacks by no more than 3%.
   - Subject light: using the person cut-out mask (step 6 method, run at low resolution and blurred), brighten the person 5 to 12% and darken the background 5 to 10%. This fakes a key light and separates him from the wall. Use only when the face is darker than the background.
   - Texture: light denoise (`hqdn3d=1.5:1.5:4:4`, stronger only if noise is high), then mild sharpening (`unsharp=5:5:0.5`). Don't smooth skin into plastic: keep pores and beard detail.
3. **Check**: a before/after still pair at 3 points. If the after looks worse in any way (orange skin, halos, crushed shadows, plastic skin), back off that step. Record the settings in the edit plan.
4. **Honest limits**: blown highlights, very dark noisy footage and motion blur can't be fixed. Flag them in the report with a one-line recording tip (face a window or light, lock exposure, record at 1080p or 4K, wipe the lens).

### 5. Edit plan (no approval stop)
Write `<clip name>_edit_plan.md` with a beat table: time, spoken line, effect, on-screen text. Then build straight away.
- **Effects only where they help.** About one every 4 to 7 seconds. Many lines need nothing but captions. The hook (first 3 s) gets a punch-in plus a short title box, or one strong effect if the hook is a number.
- **Natural first.** Prefer effects that sit on and around him (pills, cards, lens, zooms, cut-out with text behind him) over full-screen cutaways. Use a full-screen card only for a big number or chart that needs the whole screen.
- **Never repeat** the same effect twice in a row, and use any one effect at most 3 times per video.
- Each effect starts 2 to 4 frames before its trigger word and lasts as long as the phrase it illustrates.
- **Reading time:** any on-screen text must stay up at least 0.4 s + characters / 15 s, unless he says the same words at the same time. Hook text especially: keep it under about 30 characters so it can be read in 2.5 s with the sound off.
- Keep right-side cards at x 940 or less so they never reach TikTok's button rail.
- **Fact-check** every number or claim that goes in an effect. If it's wrong or unverifiable, leave it out of the effect (captions only) and list it in the report.

### 6. Build the effects
Effects live in the Remotion library (`$HOME/tools/graphics`) as components. Clean effects are transparent overlays: give the beat `"format": "png"`; render-beats writes PNG frames, then convert each beat to `ffv1` `yuva420p` (.mkv) and delete the PNGs (disk). `compose.py` lays them over the graded footage and converts their BT.601 matrix to BT.709. Full-screen beats (PhotoFull) render as mp4. Behind-the-speaker effects use the matte inside `compose.py`. Put clip photos in `$HOME/tools/graphics/public/photos` (resized to 1600 px) and delete them after the clip. Keep effects in the wall space above his head (y 220 to about 700) unless an effect is meant to sit behind him. Write `beats.json` (`id`, `type`, `durationInFrames`, `props`, trigger times as frames from the beat start), render `node render-beats.mjs beats.json <work>/gfx --stills` first, look at one contact sheet, fix, then render the clips (re-render single beats with `--only=`).

**Person cut-out (matte):** script `_setup/pipeline/matte.py` runs Robust Video Matting (`models/rvm_mobilenetv3_fp32.onnx`, onnxruntime CPU, recurrent state carried frame to frame, `downsample_ratio` 0.25 at 1080x1920) for the beat's time range only, plus 10 frames before it for stable edges. It writes a grayscale matte video. Speed is about 5 to 9 fps, so matte only the beats that need it. Feather edges by 1 to 2 px.

**Effect menu** (from the reference; build each once, in the clean style):

| Effect | When to use | Needs matte |
|---|---|---|
| Title box | Hook: 1 to 2 lines in white boxes, top third | no |
| Snap zoom | Emphasis word: blur, then snap to 115-130% on the face | no |
| Checklist pop | Steps or a list: pills with ticks pop in beside him, one per word | no |
| Headline storm | "Everyone is saying...": tilted news labels stack around him | no |
| Orbit icons | Tools or ideas around him: small icon tiles orbit his head | no |
| Zoom portal | Before/after or "look closer": face in a small circle that grows to full frame | no |
| Liquid glass lens | Detail or "look at this": magnifying lens over part of the frame | no |
| Digital zoom HUD | Drama or scrutiny: camera HUD frame, REC dot, zoom readout, slow push-in | no |
| Phone mockup | Social or app topics: his video shrinks into a generic phone (no brand) | no |
| UI card | A message, app screen or chat: white card slides in beside or below him | no |
| Counter or tally | A number or score: big number card, counting up | no |
| Growth curve | Growth, decline, comparison: background turns clean white, a line chart draws behind him, number card top right | yes |
| Text behind head | A big statement word: huge word behind him, in front of the background (magazine-cover look) | yes |
| Paper cutout | Fun or bold point: white sticker outline around him, flat shapes behind | yes |
| Background swap | Change of place or topic: background becomes a clean colour, image or blur | yes |
| Frame escape | Breaking out, freedom: footage becomes a photo card and he pops out of it | yes |
| Frame break | Breaking a rule or myth: background shatters behind him | yes |

Motion rules so effects feel natural: ease in and out (`easeOutBack` for pops, `easeInOutCubic` for moves), 6 to 10 frame entries, everything driven by frame number (never wall-clock time), soft shadows, slight parallax drift. Follow his gestures: if he points or raises a hand, place the effect there. Effects never cover his face or mouth.

New effect type: add it to the library as a component, register it in `src/index.jsx`, add an example to `beats.example.json`, check it on stills, save it in `_setup\graphics`, and mention it in the report. Fallback only if Remotion fails twice: HTML scenes in HyperFrames, or Python with Pillow.

### 7. Composite
- One pass, one encode: `compose.py` takes the near-lossless cut and does the grade (light fix, clarity, look), behind-the-speaker text, the zoom, effect overlays and captions together, on absolute times, so it renders any 10 s chunk. Fewer encodes = sharper result.
- **Zooms are smooth, never jumps.** `zoom_events` in edit.json: [start, end, peak, ease_in, ease_out]. Push-ins to 108-110% with a 0.5 s smoothstep ease in and out and a slow +1.5% drift while held, on stretches without effects, about every 8-12 s. The hook slowly pushes to about 106% over its whole length. No zoom on a shot where he's already close to the lens. Implemented with ffmpeg `perspective` (cubic, eval=frame), with the face as the fixed point.
- Clarity and look (on top of the light fix): `unsharp=13:13:0.22` local contrast + `unsharp=5:5:0.4` fine detail, `vibrance=0.12`, gentle S-curve. Check a full-size face crop: detailed, no halos, not crunchy.
- Final encode: H.264 High, CRF 15, preset slow, tune film, 1080x1920, 30 fps, BT.709 (about 20-25 Mbps). Pass `-frames:v` with the exact chunk length so padded streams can't add frames.
- Cuts between segments are hard cuts; the effects carry their own motion. No wipes, spins or stock transitions.
- Remotion output is full-range (yuvj420p): pass it through `scale=in_range=full:out_range=tv,format=yuv420p` before joining, so colours match.
- Audio: his original voice: `highpass=70`, light compression (`acompressor` threshold -28 dB, ratio 3), two-pass `loudnorm` to -14 LUFS, then `alimiter=limit=0.70` because AAC raises peaks. Check the ENCODED file: -14 LUFS (plus or minus 1) and true peak -1 dB or lower. `afftdn` only if the noise floor is high. Mux without `-shortest`. No music or sound effects unless Max supplies them; never download any.

### 8. Captions
Script: `_setup/pipeline/captions.py` writes an ASS file and ffmpeg burns it in last, over everything.
- Style (like the reference): 1 to 2 words at a time; black bold sans (Montserrat ExtraBold, from `graphics/public/fonts`) at about 62 px on a white box with 12 px rounded corners and 14 to 18 px padding. Draw the box with ASS `\p` vector drawing sized from the measured text width (Pillow `ImageFont.getbbox`), on a lower layer than the text.
- Position: on his chest, below the chin, inside x 80 to 1000. Max sits low in frame (head top about y 720, mouth about y 1150, lower when he leans in), so the default is y 1490. Check frames where he leans towards the camera and make sure the caption never reaches his mouth. Keep the bottom 320 px and right 140 px clear for TikTok buttons.
- Timing: each word appears at its start time; group 2 words only when they're under 0.35 s apart. Hold the last word until the next starts, up to 0.6 s.
- A small 4-frame scale pop (95% to 100%) on each new box.
- Text matches the corrected transcript exactly. Numbers as he says them ("18", "KSh 2,000").

### 9. Viewer review, quality gate, then hand back
Watch it as a viewer would, not as the editor. Run `_setup/pipeline/viewer_check.py FINAL edit.json words.json --cutlist cutlist.json --raw RAW` and fix every FAIL. Each WARN gets either a fix or a one-line reason in the report. The standards it checks:
1. **Hook:** text on screen within 0.5 s (many start with sound off); the point is clear within 3 s.
2. **Pacing:** something changes on screen at least every 5 s (cut, zoom, effect, B-roll); no dead air over 0.5 s (also confirm with `silencedetect` on the final audio).
3. **Reading:** each text is on screen long enough (0.4 s + characters / 15); captions under about 20 characters per second.
4. **Safe zones:** nothing important in the top 130 px, the bottom 330 px, or the right 140 px below y 700.
5. **Faces:** captions and cards never cover his face or mouth (check the contact sheet, including when he leans in).
6. **Audio:** -14 LUFS, true peak -1 dB or lower, steady voice.
7. **Picture:** specs, no black or frozen frames, face sharpness at least the raw, noise no more than 1.25x the raw (or visually checked at full size), and lip sync (final frames match the cut at 0 offset).
8. **Structure:** channel intro within 6 s, never at the end; the CTA holds at the end.
9. **Upload note:** tell Max to upload this exact file with High-quality upload on.

Then the quality gate:
- Export: H.264 High, CRF 17, `-preset veryfast`, yuv420p, BT.709, 1080x1920, 30 fps, AAC 192k, `+faststart`.
- Picture: contact sheet (1 frame per second) plus a frame at each effect entry and exit, and the before/after grade pairs. Look at them. Check: face exposure and skin colour natural, no clipped highlights on the face, no halos or plastic skin, cut-out edges clean (hair, fingers, mic), no black or frozen frames, effects never covering his face, no typos in captions or effects, effects in sync with their trigger words, nothing in the TikTok UI zones.
- Numbers: face sharpness not lower than the source (Laplacian variance), noise not higher, audio within 1 frame of video length, loudness -14 LUFS (plus or minus 1).
- Fix and re-check anything that fails. After two failed fixes, ship the version without that effect and note it.
- Save `<clip name> - The Counter.mp4` and `<clip name> - edit plan.md` (beat table, grade settings, transcript fixes, fact-check notes) to `DONE` (copy from device_bash), then delete the clip's work files in `$HOME/work`.
- In the report, say what you could not check: you can't hear playback, so lip sync, clipped word endings and pacing need one watch from Max.

## Design system: clean style (default)
- Cards and pills: white `#FFFFFF` at 94%, 1 px border `rgba(15,23,42,0.08)`, radius 18 to 28 px, shadow `0 12px 32px rgba(15,23,42,0.18)`.
- Text: `#0F172A`, Montserrat Bold/ExtraBold. Labels 28 to 32 px; numbers 120 to 220 px.
- Accent: blue `#2563EB` for ticks, lines, highlights and the number in a stat. One accent only.
- Clean backgrounds (when the matte replaces the wall): `#F4F6F8` to `#FFFFFF` with a very soft grey vignette.
- Safe area: x 80 to 1000, y 220 to 1560.
- Put these values in the library as a `clean` theme in `src/theme.js`, next to the dark theme, so every effect follows them. Change colours there, never inside one effect.

## Dark style (only when the command says "dark style")
Full-screen cutaways from the existing library: KeywordSlam, Counter, Dial, Checklist, Clock, Lightbulb, PhoneSignal (props in `_setup\graphics\README.md`). Cut back to his face between graphics so it's on screen 40 to 60% of the time, never more than 2 graphics in a row.
- Background: radial gradient `#1B1F4A` to `#07081A`, one off-centre purple glow (`#6B3FD6` at 35%). `<Scene>` adds a soft vignette and 3% grain; keep both in any new dark component.
- Text: white Montserrat ExtraBold/Black, tight letter-spacing, all caps for keywords. Accent: gradient `#8B5CF6` to `#EC4899`. Labels 28 to 32 px, uppercase, 60% white. Cards `#141833` at 85%, 1 px white border at 12%, radius 20 to 28 px.
- Split showcase layout: pale teal-grey background (`#9FB8B5` with a soft diagonal light), top panel labelled "RAW FOOTAGE", bottom panel labelled with Max's chosen line, 36 px rounded corners.

## Guardrails
- Only Max's own footage. Someone else's clip as B-roll: leave it out and flag the copyright risk.
- No real brand logos or brand UIs (no OPPO, Claude or app logos); use generic icons and cards. Never write "Edited with Claude", "Edited with Opus" or any Anthropic branding unless he asks.
- Never put an unverified statistic in an effect.
- Swahili or Sheng lines: transcribe what's said; list low-confidence lines in the report rather than guessing.
- Keep the raw file untouched. Never overwrite anything in `DONE`.
- If a step fails twice (a renderer or install is blocked), switch to the fallback and keep going; note it in the report.