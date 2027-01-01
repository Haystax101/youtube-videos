#!/usr/bin/env bash
# Soundtrack for 079 "The strangest name change ever: a town renamed after a website" (Oregon 1999: a start-up pays the tiny farming town of
# Halfway to call itself Half.com for a year; signs repainted, twenty computers for the school, TV and papers everywhere say the name, the
# start-up is sold for $300m+, the name never legally changed; NO music): voice -> silent music stem -> recorded sfx + ambience mix
# (runner library, release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# The hero sound is the SIGN REPAINT: paint brush strokes on wood and a creaking wooden ladder (frame 1 and the painter back on his ladder
# at the end), always well under the narration; around it a rural valley bed (wind, birds,
# distant cows), a pickup and a tractor, a 1999 office (CRT hum, a short dial-up screech, keyboard), a map pin, a town hall murmur (no clear
# words), hands-up rustle and cheers, boxes of computers thudding, a school bell and kids cheering, the new sign clunking onto its posts,
# TV studio stings (non-musical: whoosh, hit, CRT switch-on) and newspaper presses, a street murmur, a huge glass-tower lobby, a cheque and a
# SOLD stamp, a law book set down hard in the records room.
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx079:/tmp/sfx078:/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 079 CC0 Freesound previews (folders f9x_*: paint brush 332572/415518/86112, attic ladder 693245/693244, cows 437948/117795/163727,
# countryside 514550/665159, dial-up 546450/881764, CRT TV 616850/784207, globe 830191, school bells 378394/461158, students cheering 736924,
# printing presses, hall murmur, office lobby ... see /tmp/sfx079/sources.txt) + 078 (if present) + 077 .. 047
# (cardboard 334216/364932, shop bell 479988, register 108278, calendar flip 459657, rubber stamp 470710, coins 709261, pc fans, room tone)
# On GitHub runners the local CC0 extras (/tmp/sfx079) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx079 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
