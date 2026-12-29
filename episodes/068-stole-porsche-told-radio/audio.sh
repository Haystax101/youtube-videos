#!/usr/bin/env bash
# Soundtrack for the Porsche chase clip: Chatterbox voice.wav + mixep.py (effects only, no music), two-pass loudnorm. Needs assets/sfx (sfx-v1) or SFX_ROOT.
set -euo pipefail
EP="$1"; REPO="$(cd "$(dirname "$0")/../.." && pwd)"; export SFX_ROOT="${SFX_ROOT:-$REPO/assets/sfx}"
D=$(python3 -c "import json;print(json.load(open('$EP/timeline.json'))['duration'])")
ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$EP/music.wav"
python3 "$EP/mixep.py" "$EP"
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
