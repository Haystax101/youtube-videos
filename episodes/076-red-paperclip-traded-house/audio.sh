#!/usr/bin/env bash
# Soundtrack for 076 "He traded one red paperclip for a house" (Canada 2005-06: Kyle MacDonald swaps one red paperclip up through 14 trades to a
# house in Kipling, Saskatchewan; NO music): voice -> silent music stem -> recorded sfx + ambience mix (runner library, release sfx-v1;
# SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# The hero sound is the SWAP: every trade lands with a satisfying whoosh-pop-clunk that grows bigger swap by swap (paperclip tink -> house
# key). Around it: laptop typing and a post ding, the cafe door's bell, a squeaky doorknob, a neighbour shovelling snow, a camping stove lighting, a generator chugging,
# a snowmobile, keys jangling, one short electric guitar strum (a CC0 chord, not music under the voice), a snow globe shaken and tinkling,
# prairie wind and birds, a small-town crowd cheering under flapping bunting, buses and camera shutters, sandwich paper, cafe bustle (no
# words) and a coffee pour.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 076 CC0 Freesound previews (folders f6x_*: a paperclip drop, snowmobiles, a generator, a camping stove, keys, a guitar chord, a shaken
# bottle (the snow globe), a glass tinkle, a squeaky doorknob, coffee pours, a bus ... see /tmp/sfx076/sources.txt) + 075 .. 047 (cardboard 364932/334216, a doorbell 151893, registers 108278, coins 336481/709261, airport 535074,
# office machines 482758, a hardcover book 824382, rubber stamp 470710, keyboards, a plane cabin, trucks)
# On GitHub runners the local CC0 extras (/tmp/sfx076) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx076 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
# Chatterbox narration: voice.wav + timeline.json come from the cbvoice-* release named in voice-release.txt.
# Until that file exists (or if the download fails while a voice.wav is already here), the local voice.wav is used.
if [ -f "$EP/voice-release.txt" ] && [ ! -f "$EP/voice.wav" ]; then TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]')
  curl -sSLf -o "$EP/voice.wav.part" "https://github.com/Haystax101/youtube-videos/releases/download/$TAG/voice.wav" \
    && mv "$EP/voice.wav.part" "$EP/voice.wav" || { rm -f "$EP/voice.wav.part"; echo "voice download from $TAG failed" >&2; }; fi
[ -f "$EP/voice.wav" ] || python3 "$REPO/pipeline/tts.py" "$EP"
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"   # keeps an existing mouth.json (MOUTH_WRITE=1 rewrites it)
# two-pass loudnorm to -14 LUFS, true peak -1.2 dBTP (QA: <= -1)
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
