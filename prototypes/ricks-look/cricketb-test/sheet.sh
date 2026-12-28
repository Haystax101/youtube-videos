#!/bin/bash
# sheet.sh out.jpg 0.5 1.5 ... : side-by-side of stills
out=$1; shift; in=(); n=0; for t in "$@"; do in+=(-i "$(dirname "$0")/stills/s_$t.jpg"); n=$((n+1)); done
ffmpeg -y -loglevel error "${in[@]}" -filter_complex "hstack=inputs=$n,scale=-1:${H:-1400}" -q:v 3 "$out"
