#!/bin/bash
# Soundtrack for 005: Chatterbox voice from the cbvoice release (voice-release.txt), calmed with tools/pace_voice.py
# (tempo 0.94, 0.4 s beat gaps; reproduces the committed timeline.json), then sound.py (score, motifs, sfx, -14 LUFS).
set -e
EP="${1:-$(dirname "$0")}"; REPO="$(cd "$(dirname "$0")/../../../.." && pwd)"
if [ ! -f "$EP/voice.wav" ]; then
  TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]'); U="https://github.com/Haystax101/youtube-videos/releases/download/$TAG"
  curl -sSLf -o "$EP/voice.raw.wav" "$U/voice.wav"; curl -sSLf -o "$EP/timeline.real.json" "$U/timeline.json"
  python3 "$REPO/tools/pace_voice.py" "$EP" "$EP/voice.raw.wav" "$EP/timeline.real.json" --tempo 0.94 --gap 0.4
fi
python3 "$EP/sound.py" "$EP"
