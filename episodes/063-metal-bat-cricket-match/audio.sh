#!/usr/bin/env bash
# voice-only stand-in while the picture renders; replaced by the full sound mix
set -euo pipefail
EP="$1"; [ -f "$EP/voice.wav" ] || curl -sSLf --retry 3 -o "$EP/voice.wav" "https://github.com/Haystax101/youtube-videos/releases/download/$(head -n1 "$EP/voice-release.txt")/voice.wav"
ffmpeg -y -loglevel error -i "$EP/voice.wav" -af apad=pad_dur=2 -ar 48000 "$EP/audio.norm.wav"
