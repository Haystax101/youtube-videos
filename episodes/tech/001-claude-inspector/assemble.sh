#!/bin/bash
# ./assemble.sh FRAMES_DIR(0000.png..) OVERLAY_DIR(o-0000.png..) SOUND.wav OUT.mp4   frames: anim.py robot 0-137, anim.py laptop 138-173, film.py 174-1158
set -e; D=$(python3 -c "import json;print(json.load(open('$(dirname "$0")/words.json'))['dur'])")
ffmpeg -y -v error -framerate 24 -i "$1/%04d.png" -framerate 24 -i "$2/o-%04d.png" -i "$3" -filter_complex "[0][1]overlay=format=auto,format=yuv420p" -c:v libx264 -preset slow -crf 16 -maxrate 20M -bufsize 40M -c:a aac -b:a 192k -movflags +faststart -t "$D" "$4"
