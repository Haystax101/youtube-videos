#!/usr/bin/env bash
# Soundtrack for 061 "The longest cricket match ever was ended by a boat" (the Timeless Test, 1939; NO music, george 28 Dec): voice -> silent music stem ->
# recorded sfx + ambience mix (runner library, release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated: 061 CC0 Freesound
# previews (folders f1_*: a willow bat and ball, cricket nets, golf-crowd applause, outdoor walla (slowed + muffled), ship horns, steam
# whistle / 1912 loco / station, pocket watches, padlock + chain, iron gate, rolling barrel / heavy trolley, rubber stamp; /tmp/sfx061/sources.txt)
# + 060 (waves on a pier, rope, paper) + 059 (crowd ambience, runs on grass, whistle, calendar, tearing, rain on a window) + 057 (applause, dice,
# crowd ooh, evening birds) + 047 (room tone)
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
