#!/usr/bin/env bash
# Soundtrack for 073 "He hid a golf club in his sock and took it to the moon" (Apollo 14, 1971; NO music): voice -> silent
# music stem -> recorded sfx + ambience mix (runner library, release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# On the moon there is no air: no wind or outdoor beds there, only the suit (fan, breathing, radio squelch, sine Quindar tones, body-conducted thuds).
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 073 CC0 Freesound previews (folders f3_*: an oxygen concentrator as the suit fan 378147, masked breathing 788056/426297, walkie-talkie
# squelch 524205/760245, quiet workshops 675162/667765, a control-room hum 144046, old office machines 482758, computer fans
# 146951/181995, a vise 395882/420111, ratchets 717429/551497, lockers 204485/350626, zips 688589/877270, sand steps 383490,
# a museum gallery 563379, mouse clicks 678248/334998; /tmp/sfx073/sources.txt) + 072 .. 047 (golf swings 638884/707022, ball hits
# 622415, a putt 119451, a match crowd 206003, a kick 555042, a crowd groan 619007, museum 580538 + gallery footsteps 382321,
# room tones 405052/329550, a hardcover slam 824382, metal clinks 682155/738634, pebbles 523388, a pen 173081)
# On GitHub runners the local CC0 extras (/tmp/sfx073) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx073 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
