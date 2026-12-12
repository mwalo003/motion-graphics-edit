#!/bin/bash
P="$HOME/mnt/AI VIdeo Editor/_setup/pipeline"; START=$(date +%s)
B=(0 15 25 35 45 55 65 75 85 90.533)
for i in $(seq 0 8); do
  F=${B[$i]}; T=${B[$((i+1))]}; f=part$i.mp4
  want=$(python3 -c "print(round(($T-$F)*30))")
  if [ -f $f ]; then got=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $f); d=$(( got - want )); [ $d -ge -1 ] && [ $d -le 1 ] && continue; fi
  [ $(( $(date +%s) - START )) -gt 50 ] && { echo "stop before chunk $i"; exit 2; }
  python3 "$P/compose.py" edit_v2.json --from $F --to $T $f >/dev/null && echo "chunk $i done at $(( $(date +%s) - START ))s"
done
echo ALL-DONE
