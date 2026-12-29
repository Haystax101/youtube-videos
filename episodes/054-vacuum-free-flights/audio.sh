#!/usr/bin/env bash
# Soundtrack for the free flights vacuum Short (054): Chatterbox voice + recorded sfx and place ambience (NO MUSIC, george 28 Dec)
# (library: release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm -> EP/audio.norm.wav.
set -euo pipefail
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
# macOS here has the packages in the repo's .venv; the GitHub runner has them on its own python3
PY="${PYTHON:-python3}"; if [ -z "${PYTHON:-}" ] && [ -x "$REPO/.venv/bin/python" ]; then PY="$REPO/.venv/bin/python"; fi
# voice.wav + timeline.json come from the cbvoice-* release named in voice-release.txt; an existing voice.wav is kept
if [ -f "$EP/voice-release.txt" ] && [ ! -f "$EP/voice.wav" ]; then TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]')
  curl -sSLf --retry 3 -o "$EP/voice.wav.part" "https://github.com/Haystax101/youtube-videos/releases/download/$TAG/voice.wav" \
    && mv "$EP/voice.wav.part" "$EP/voice.wav" || { rm -f "$EP/voice.wav.part"; echo "voice download from $TAG failed" >&2; exit 1; }; fi
[ -f "$EP/voice.wav" ] || "$PY" "$REPO/pipeline/tts.py" "$EP"
"$PY" "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14.5 LUFS (inside YouTube's -14 +/- 1.5; half a dB of headroom keeps the limiter light on the voice; mixep.py has already limited the peaks with no latency, so this is one linear gain)
J=$(ffmpeg -hide_banner -nostdin -i "$EP/audio.mix.wav" -af loudnorm=I=-14.5:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | "$PY" -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -nostdin -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14.5:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
