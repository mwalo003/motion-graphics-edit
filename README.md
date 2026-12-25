# motion-graphics-edit

A Claude skill plus the tools it runs, for editing raw talking-head phone clips into finished 9:16 shorts
for TikTok, Instagram and Facebook (built for the show *The Counter*).

One command ("Edit VIDEO 34", "Edit the next video") runs the whole edit with no review stops:
tight cuts, light and skin-texture fix, clean word-by-word captions, smooth zooms, and effects that sit
on and around the speaker (title boxes, tick and cross pills, numbered lists, step chains, big text behind
the speaker's head). It finishes with a viewer-style quality check and saves the file to `DONE`.

## Layout
| Path | What it is |
|---|---|
| `SKILL.md` | The skill: the full procedure Claude follows, style rules, limits and lessons |
| `pipeline/` | Python and shell tools, one per step (audio, transcribe, cut, matte, grade, captions, compose, render, check) |
| `graphics/` | Remotion effect library (React components), rendered by `render-beats.mjs` |
| `fonts/` | Montserrat ExtraBold and Black for the captions (SIL Open Font License) |
| `models/fetch_model.sh` | Downloads the Robust Video Matting model used for the person cut-out |
| `examples/video34/` | A complete worked example: cutlist, words, beats, edit.json and edit plan |
| `setup-node-tools.sh`, `package*.json` | Installs Remotion, HyperFrames and a headless Chromium |

Put these files in a folder called `_setup` inside your video folder (the repo root = `_setup`), next to `RAW`, `DONE`,
`REFERENCE` and `VIDEO IDEAS`.

The skill is written for one creator, Max, and the show *The Counter*. Before you use it, change the name, the folder paths and the style
rules in `SKILL.md` to your own.

## Pipeline
```
extract_audio.sh -> transcribe.py -> autocut.py -> cut.py -> map_words.py -> captions.py
                                                   |-> matte.py -> grade.py measure
beats.json -> graphics/render-beats.mjs (PNG -> ffv1 overlays)
edit.json  -> render_chunks.sh (compose.py per 10 s chunk) -> concat + voice.sh audio -> viewer_check.py
```

## Requirements
ffmpeg with libass, Python 3 with `faster-whisper opencv-python-headless onnxruntime numpy`, Node 20+.
No GPU and no paid services. `bash setup-node-tools.sh` installs the Node side; `bash models/fetch_model.sh`
gets the matting model (GPL-3.0, not stored here).

## License
MIT for the code in this repo. See [LICENSE](LICENSE). The Montserrat fonts are under the SIL Open Font License, and Remotion
and the matting model have licences of their own.
