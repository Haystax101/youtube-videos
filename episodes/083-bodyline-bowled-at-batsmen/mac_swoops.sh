#!/bin/bash
# Renders the swoops version on the Mac in 2 s chunks, in order, up to the second marked "ready" in swoops.json (pulled before each chunk).
# mac_swoops.sh OUTDIR [workers] [first chunk] [last chunk]
cd "$(dirname "$0")/../.."; EP=episodes/083-bodyline-bowled-at-batsmen; OUT=$1; N=${2:-3}; mkdir -p "$OUT"
for c in $(seq ${3:-0} ${4:-18}); do f="$OUT/c$(printf %03d $c).mp4"; [ -s "$f" ] && continue; w=0
  while :; do git pull -q --ff-only || true; r=$(node -p "require('./$EP/swoops.json').ready"); [ "$r" -ge $((c*2+2)) ] && break; w=$((w+1)); [ $w -gt 60 ] && { echo "waited 30 min for chunk $c"; exit 0; }; sleep 30; done
  s=$(date +%s); METAL=1 TMIN=$((c*2)) TMAX=$((c*2+2)) node $EP/rend.cjs video "$f.tmp.mp4" $N > "$OUT/log.txt" 2>&1 && mv "$f.tmp.mp4" "$f"; echo "chunk $c: $(( $(date +%s)-s )) s, $(ls -la "$f" 2>&1 | awk '{print $5}') bytes"; done
