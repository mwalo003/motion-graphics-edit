# VIDEO 34 - edit plan

Source: `RAW\VIDEO 34.mp4` (1080x1920 HEVC, variable frame rate around 29.3 fps with dropped frames, 112.3 s, AAC 48 kHz).
Script match: closest is **R3 "Mko sawa: the remote workers I wasn't talking about"** in `The Counter - Remote Work Truth Reply Videos R1 to R4.docx`. You riffed rather than read it, so captions follow what you actually said.
Final length: **97.5 s** (14.8 s of dead air, a repeated phrase and one unclear stretch removed).

## Cuts
- Dead air over 0.35 s trimmed to about 0.2 s, cut on word edges with 0.09-0.12 s padding. The pause before "very few of them have you in their heart" kept a little longer (about 0.3 s).
- 71.85-72.97 s (raw): repeated "And this is | this is where" -> kept the second take only ("This is where most people are...").
- 81.2-83.7 s (raw): about 2 s of speech between "they're not online." and "They'll come online" that neither transcription model could make out (possibly a restart or a Swahili aside). Removed. **Check this one.**
- No "Welcome to The Counter" line in this take (the R3 script says go straight in), so none was moved.
- Ends on your Swahili sign-off, held 0.45 s.

## Beats (final timeline)
| Time | Line | Effect | On-screen text |
|---|---|---|---|
| 0.0-3.1 | "My previous three or four videos were about remote work" | Title box + slow push-in to 106% | Remote work: / **3 kinds of people** |
| 5.1-9.6 | "painting everybody black ... that is not what I'm doing" | Red-cross pill, struck through on "not" | PAINTING EVERYBODY BLACK |
| 11.5-13.4 | "three kinds of people" | Text behind your head (cut-out) | 3 KINDS |
| 16.1-21.6 | "Number one ... doing it quietly" | Numbered list pop | 1 DOING IT QUIETLY |
| 22.0-31.8 | writers, professional remote work for years | Smooth push-in 109% | (captions only) |
| 32.1-37.9 | "Number two ... also teaching remote work" | Numbered list (1 dimmed, 2 lit) | 2 DOING IT + TEACHING |
| 38.0-42.0 | "one of the best category to fall in" | Push-in 110% | (captions only) |
| 42.3-48.5 | "understand what they're teaching ... how to get client" | Tick pills | KNOW THE WORK / KNOW HOW TO GET CLIENTS |
| 48.9-53.5 | "the third part is the people who teach what they don't know" | Numbered list (3 lit) | 3 TEACH WHAT THEY DON'T KNOW |
| 53.5-58.0 | "it doesn't mean they don't know what they're teaching" | Push-in 108% | (captions only) |
| 58.2-64.3 | theory knowledge vs practical knowledge | Tick pill + cross pill struck through | THEORY KNOWLEDGE / PRACTICAL KNOWLEDGE |
| 64.4-71.3 | "this is where most people are ... making ridiculous money" | Push-in 109% | (captions only) |
| 71.6-73.4 | "they're not online" | Text behind your head | OFFLINE |
| 74.9-78.9 | "scroll scroll, comment on one two three, go back to their work" | Step chain | SCROLL -> COMMENT -> BACK TO WORK |
| 79.0-83.6 | "everybody coming online to teach you something" | Push-in 110% | (captions only) |
| 83.8-87.3 | "very few of them have you in their heart" | Text behind your head | VERY FEW |
| 87.4-93.7 | "how to monetize what you're working on" | Push-in 108% | (captions only) |
| 93.9-97.5 | Swahili sign-off | End title (comment prompt, added by me, you don't say it) | Which one are you? / **1, 2 or 3?** |

Effect use: list pop x3, pills x3, text-behind x3, title box x2, step chain x1. No effect repeats back to back.

## Light and texture
Measured: face luma 0.45 against a brighter wall (0.48), slight warm cast on the wall, low noise (0.31), 0.7% of face pixels near clipping (glasses glare).
Applied: person-only lift gamma 1.207, contrast 1.04, saturation 1.03; wall -0.006 brightness; no denoise needed; local contrast `unsharp=13:13:0.22`, detail `unsharp=5:5:0.4`, vibrance 0.12, gentle S-curve. Skin stays warm, shirt highlights hold.

## Audio
High-pass 70 Hz, compressor (-28 dB, 3:1), two-pass loudnorm to -14 LUFS, limiter at 0.70. No music, no effects.

## Transcript fixes and low-confidence words
- "And this is, this is where" -> captioned "This is where" (first take cut).
- Ending heard as Swahili: **"So yeah, mimi sina issue na mtu. Msinikujie."** Low confidence: the English model heard it as "this is not an issue for anyone". Please confirm the wording.
- "videos **were** about" and "Those who are doing **writing**": low confidence, kept as heard.
- Kept your own wording: "best category to fall in", "get client of what they're teaching", "theory knowledge".

## Fact-check
No statistics or claims in the effects. "3 kinds of people" is your framing. Nothing left out.
