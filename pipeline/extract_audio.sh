#!/bin/bash
# Usage: extract_audio.sh RAW.mp4 OUT.wav
# 16 kHz mono wav on the FILE'S OWN CLOCK (media time). Phone files can start their audio
# later than the picture (VIDEO 33: audio start_time 0.83 s). A plain extract would put the
# first sample at 0 and shift every word time; first_pts=0 pads the gap with silence instead.
set -e
ffmpeg -v error -y -i "$1" -vn -af "aresample=async=1:first_pts=0" -ac 1 -ar 16000 "$2"
ffprobe -v error -select_streams a -show_entries stream=start_time -of csv=p=0 "$1" | awk '{ if ($1+0 > 0.01) print "note: audio starts at " $1 " s; wav is padded to media time" }'
