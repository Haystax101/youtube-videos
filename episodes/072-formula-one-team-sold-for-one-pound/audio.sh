#!/usr/bin/env bash
# Soundtrack for 072 "A Formula One team sold for one pound won the world title with a hole in its car" (Brawn GP 2009; NO music): voice -> silent
# music stem -> recorded sfx + ambience mix (runner library, release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 072 CC0 Freesound previews (folders f2_*: F1 V8 pass-bys at the 2012 Australian GP 150337, a pit air wrench 33191 and impact gun
# 466716, a champagne cork 708201 and fizz 579105, a confetti-cannon pop 458398, an airport hall 535074 (walla muffled), wheeled
# suitcases 843826/539954, factory ambiences 455816/450126, a large empty room tone 427851, a coin flipped onto a wooden table 587022,
# a coin flick 709261, coins on a table 563264, a big breaker switch 451933;
# /tmp/sfx072/sources.txt) + 071 .. 047 (crowd roars 486202/480765, ovation 752053, industrial fans 319415/696180 (the tunnel air), a book slam 824382/707336,
# page turns 215743/442857, cardboard 334216/364932, courtroom 675168, gavel 618138, room tones 405052/329550, studio applause 455580)
# On GitHub runners the local CC0 extras (/tmp/sfx072) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx072 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
