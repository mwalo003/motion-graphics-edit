# Motion-graphics library (Remotion)

Fixed, reusable graphics for the `motion-graphics-edit` skill, so every video uses the same look.

## Setup (each new session)
`bash "_setup/setup-node-tools.sh"` installs Remotion and Chromium, and copies this folder to `$HOME/tools/graphics`.

## Render
```
cd $HOME/tools/graphics
node render-beats.mjs beats.json OUT_DIR --stills   # 3 stills per beat, for checking (about 2 s each)
node render-beats.mjs beats.json OUT_DIR            # OUT_DIR/<id>.mp4, 1080x1920, 30 fps, exact length
node render-beats.mjs beats.json OUT_DIR --only=b03  # re-render one beat
```
See `beats.example.json` for one example of every graphic.

## Graphics and their props
Frame numbers in props count from the start of that beat.

| type | props |
|---|---|
| KeywordSlam | lines[], accent[] (line indexes in gradient), label, stagger |
| Counter | from, to, prefix, suffix, label, startFrame, countFrames, separators |
| Dial | values[] (e.g. [55,100]), stepAt[], stepFrames, suffix, label, max |
| Checklist | title, accentWord, items[] (2 to 4), tickAt[] |
| Clock | value, unit, label, ring |
| Lightbulb | title, accentWord, labels[] (up to 4), labelAt[], onAt |
| ListPop (clean) | items[{n,text,at}], active, y, size, align, x, header: numbered pills, earlier items dimmed |
| PhoneSignal | mode ("signal" or "noise"), title, accentWord, app, message |

## Rules
- Colours, fonts and the safe area live in `src/theme.js`. Change them there, never per graphic.
- Content stays inside x 80-1000, y 220-1400, so captions fit below at y 1400-1560.
- Montserrat is bundled in `public/fonts` (SIL Open Font License), so rendering needs no internet.
- Renders come out full-range (yuvj420p). Convert with `scale=in_range=full:out_range=tv,format=yuv420p` when compositing over camera footage.
- New graphic type: add a component in `src/components`, wrap it in `<Scene>`, register it in `src/index.jsx`, add an example to `beats.example.json`, and render stills to check it.
