#!/usr/bin/env bash
# Sound for the scene-light clip: voice (voice-release.txt) + mix.py -> audio.norm.wav. Needs assets/sfx (sfx-v1).
set -euo pipefail
EP="$1"
[ -f "$EP/voice.wav" ] || curl -sSLf -o "$EP/voice.wav" "https://github.com/Haystax101/youtube-videos/releases/download/$(head -n1 "$EP/voice-release.txt")/voice.wav"
python3 -c "import librosa, pyloudnorm, soundfile, scipy" 2>/dev/null || pip install -q librosa pyloudnorm soundfile scipy
python3 "$EP/mix.py" "$EP/audio.norm.wav"
