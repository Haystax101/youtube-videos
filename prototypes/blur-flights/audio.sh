#!/usr/bin/env bash
# Soundtrack: Chatterbox voice (voice-release.txt), the clip's
# sfx (mixep.py), two-pass loudnorm. Needs assets/sfx (sfx-v1) or SFX_ROOT.
set -euo pipefail
EP="$1"; REPO="$(cd "$(dirname "$0")/../.." && pwd)"
[ -f "$EP/voice.wav" ] || curl -sSLf -o "$EP/voice.wav" "https://github.com/Haystax101/youtube-videos/releases/download/$(head -n1 "$EP/voice-release.txt")/voice.wav"
# george, 28 Dec 2026: no music, sound effects only (mixep.py still reads a music track, so it gets silence)
ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t 12.62 "$EP/music.wav"
python3 "$EP/mixep.py" "$EP"
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
