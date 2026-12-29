#!/usr/bin/env bash
# Soundtrack for 060 "He declared his own country on an old sea fort" (Sealand; NO music, george 28 Dec): voice -> silent music stem ->
# recorded sfx + ambience mix (runner library, release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated: 060 CC0 Freesound
# previews (folders f0_*: waves on concrete walls/piers, flag + mast cable, mooring rope / winch ratchet, footsteps on metal, vinyl
# crackle, console turntable, switches, small boat engine, bell buoy, small pistol, birds taking off, coins, paper
# slides, hammer, wood knock, mouse click, printer, gavel; /tmp/sfx060/sources.txt) + 058 (kitchen at night) + 057 (cardboard)
# + 056 (courtroom murmur, gavel) + 047 (room tone)
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
# Chatterbox narration (george 28 Nov): voice.wav + timeline.json come from the cbvoice-* release named in voice-release.txt.
# Until that file exists (or if the download fails while a voice.wav is already here), the local voice.wav is used:
# the Kokoro draft that matches the draft timeline.json.
if [ -f "$EP/voice-release.txt" ] && [ ! -f "$EP/voice.wav" ]; then TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]')
  curl -sSLf -o "$EP/voice.wav.part" "https://github.com/Haystax101/youtube-videos/releases/download/$TAG/voice.wav" \
    && mv "$EP/voice.wav.part" "$EP/voice.wav" || { rm -f "$EP/voice.wav.part"; echo "voice download from $TAG failed" >&2; }; fi
[ -f "$EP/voice.wav" ] || python3 "$REPO/pipeline/tts.py" "$EP"
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS, true peak -1.2 dBTP (QA: <= -1)
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
