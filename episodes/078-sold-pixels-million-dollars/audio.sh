#!/usr/bin/env bash
# Soundtrack for 078 "The easiest million dollars ever made: he sold pixels" (England 2005: a student sells a million pixels at $1 each in
# blocks of 100; friends and family, then the press, then companies pile in; the last 1,000 pixels auctioned for $38,100; hackers knock the
# page offline, he refuses and it comes back; just over a million dollars, then he quits university; NO music): voice -> silent music stem ->
# recorded sfx + ambience mix (runner library, release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# The hero sound is the PIXEL BLIP: a mouse click and a soft digital blip as each pixel / block fills (from frame 1), growing into a cascade;
# around it keyboard typing, a cash counter ticking up, an envelope tear and paper, a kitchen's room tone, a printing press and newspaper
# rustle, office bustle and a desk slam, world-map whooshes and click sparks, a playground bed (no clear words), auction gavel bangs, a dark
# room's computer hum, a power-down thunk and a reboot chime, doors opening onto outdoor birds.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx078:/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 078 CC0 Freesound previews (folders f8x_*: pixel blips, mouse clicks, a printing press, a startup chime, a shutdown, a door, birds, an
# envelope tear, a tally counter ... see /tmp/sfx078/sources.txt) + 077 .. 047 (keyboard 546167, pings, gavels 618138, newspaper, kitchen,
# office, playground 238549, pc fans 181995 / 146951, breaker 451933, shop bell 479988, register 108278, coins 709261, room tone)
# On GitHub runners the local CC0 extras (/tmp/sfx078) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx078 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
