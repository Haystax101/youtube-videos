#!/usr/bin/env bash
# Soundtrack for 077 "The worst pizza deal ever: free pizza for life for a tattoo" (Russia 2018: a pizza chain offers up to 100 free pizzas a
# year for 100 years for its logo tattooed; queues at tattoo studios, photos flood its page, it shuts the offer after five days at 350 people;
# people keep getting the tattoo; free cake for clowns and the whole circus arrives; NO music): voice -> silent music stem -> recorded sfx +
# ambience mix (runner library, release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# The hero sound is the TATTOO MACHINE buzzing (from frame 1, always well under the narration); around it a street queue murmur (no clear
# words), the shop door bell, pizza box thuds and a stack wobble, the oven and steam, phone camera shutters, notification pings multiplying,
# calendar page flips, an office with a frantic keyboard and a racing counter tick, the big STOP button slam and a short alarm buzz, a cash
# register, a bakery bell, a clown horn and squeaky shoes, a circus arriving (elephant trumpet, crowd, one bass drum hit; no music), a final ding.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 077 CC0 Freesound previews (folders f7x_*: tattoo machines 714971/430066, pizza boxes, an oven door, a pizzeria, phone shutters, pings, a big
# button, clown horns, squeaky shoes, an elephant, a bass drum, a circus tent crowd, queues ... see /tmp/sfx077/sources.txt) + 076 .. 047
# (cardboard 334216/364932, shop bell 479988, register 108278, calendar flip 459657, rubber stamp 470710, coins 709261, pc fans, room tone)
# On GitHub runners the local CC0 extras (/tmp/sfx077) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx077 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
