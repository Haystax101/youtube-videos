#!/bin/bash
# ./build.sh SFX_ROOT : render + sound -> $OUT/clip.mp4  (words.json comes from words.py after the voice)
set -e; cd "$(dirname "$0")"; export OUT=${OUT:-/tmp/w/fb}; mkdir -p "$OUT"
node render.cjs video & P=$!; python3 mix.py "$1" "$OUT"; wait $P
ffmpeg -y -v error -i "$OUT/silent.mp4" -i "$OUT/audio.wav" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT/clip.mp4"
