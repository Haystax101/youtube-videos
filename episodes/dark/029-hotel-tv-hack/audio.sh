#!/usr/bin/env bash
# Soundtrack for 029: the final Chatterbox voice (voice.wav, already in the folder; never re-downloaded or re-voiced
# here) -> score -> tone-built + recorded sfx mix -> two-pass loudness to -14 LUFS.
set -euo pipefail
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"
[ -f "$EP/voice.wav" ] || { echo "audio.sh: $EP/voice.wav is missing (the final spliced voice lives in the folder; audio.sh never re-downloads it)" >&2; exit 1; }
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
