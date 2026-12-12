#!/bin/bash
# Usage: render_chunks.sh edit.json DURATION_SECONDS [chunk=10]   (run in the clip's work folder)
# Renders parts/partNN.mp4 with compose.py, skipping parts that already have the right frame count, so it is
# resumable (the 180 s device_bash limit, or a crash). Then joins them and muxes voice.wav:
#   ls parts/part*.mp4 | sed "s#parts/#file '#; s#\$#'#" > parts/list.txt
#   ffmpeg -f concat -safe 0 -i parts/list.txt -i voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4
# Speed: about 80-95 s per 10 s chunk on 2 cores (CRF 15, slow).
P="$(cd "$(dirname "$0")" && pwd)"; EDIT=$1; DUR=$2; CH=${3:-10}; mkdir -p parts; START=$(date +%s)
N=$(python3 -c "import math; print(math.ceil($DUR/$CH - 1e-6))")
for i in $(seq 0 $((N-1))); do
  F=$(python3 -c "print($i*$CH)"); T=$(python3 -c "print(min(($i+1)*$CH, $DUR))"); f=parts/part$(printf %02d $i).mp4
  want=$(python3 -c "print(round($T*30)-round($F*30))")
  if [ -f $f ]; then got=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $f); [ "$got" = "$want" ] && continue; fi
  [ -n "$MAX_SECONDS" ] && [ $(( $(date +%s) - START )) -gt $MAX_SECONDS ] && { echo "stopped before chunk $i, run again"; exit 2; }
  s=$(date +%s); python3 "$P/compose.py" "$EDIT" --from $F --to $T $f >/dev/null && echo "chunk $i $F-$T done in $(( $(date +%s)-s ))s"
done
echo RENDERDONE
