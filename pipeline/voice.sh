#!/bin/bash
# Usage: voice.sh cut.wav voice.wav   -> high-pass, compressor, two-pass loudnorm to -14 LUFS, limiter 0.70.
# Check the ENCODED file afterwards: -14 LUFS (+-1), true peak -1 dB or lower.
set -e
CH="highpass=f=70,acompressor=threshold=-28dB:ratio=3:attack=5:release=120:makeup=2"
read I TP LRA TH OFF < <(ffmpeg -hide_banner -i "$1" -af "$CH,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | tail -12 |
  python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
ffmpeg -v error -y -i "$1" -af "$CH,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true,alimiter=limit=0.70:level=false,aresample=48000" -c:a pcm_s24le "$2"
ffmpeg -hide_banner -i "$2" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
