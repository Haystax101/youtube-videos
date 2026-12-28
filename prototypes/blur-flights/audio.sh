#!/usr/bin/env bash
# Soundtrack: Chatterbox voice (voice-release.txt), 043's own score cut to this stretch (so before and after share the music),
# the clip's sfx (mixep.py), two-pass loudnorm. Needs assets/sfx (sfx-v1) or SFX_ROOT.
set -euo pipefail
EP="$1"; REPO="$(cd "$(dirname "$0")/../.." && pwd)"; O="$REPO/episodes/043-baseball-secret-mud"
[ -f "$EP/voice.wav" ] || curl -sSLf -o "$EP/voice.wav" "https://github.com/Haystax101/youtube-videos/releases/download/$(head -n1 "$EP/voice-release.txt")/voice.wav"
W=$(mktemp -d); cp "$O/timeline.json" "$W/"; python3 "$O/score.py" "$W"
ffmpeg -y -loglevel error -ss 28.39 -t 12.62 -i "$W/music.wav" -af "afade=t=in:d=0.15,afade=t=out:st=12.2:d=0.4" "$EP/music.wav"
python3 "$EP/mixep.py" "$EP"
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
