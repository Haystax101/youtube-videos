#!/usr/bin/env bash
# Soundtrack for 075 "He bought thousands of dollar coins for free flights" (USA 2007-2011: frequent fliers buy US Mint $1 coins on air-mile
# credit cards and pay them straight back in at the bank; NO music): voice -> silent music stem -> recorded sfx + ambience mix (runner library,
# release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# The hero sound is the COINS: a river of dollar coins pouring into a bank coin-counting machine that whirrs and clatters, growing through the
# Short; heavy cardboard coin boxes thudding, packing tape, a doorbell, a delivery van, keyboard clicks and an order ding, card reader beeps, a
# cash register, a busy bank branch (no speech words), the Mint's coin press stamping, a 2011 office with a rubber stamp slam and a law book,
# an airport hall and a plane cabin hum with a chime, a sandwich shop, and a huge warehouse with a forklift beeping.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 075 CC0 Freesound previews (folders f5x_*: coins poured, a vintage coin-counting machine, packing tape, a van, a card reader ... see
# /tmp/sfx075/sources.txt) + 074 .. 047 (cardboard 364932/334216, a doorbell 151893, registers 108278, coins 336481/709261, airport 535074,
# office machines 482758, a hardcover book 824382, rubber stamp 470710, keyboards, a plane cabin, trucks)
# On GitHub runners the local CC0 extras (/tmp/sfx075) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx075 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
