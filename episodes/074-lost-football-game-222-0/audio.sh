#!/usr/bin/env bash
# Soundtrack for 074 "This football team lost a game 222-0, and it wasn't even a real team" (Georgia Tech 222, Cumberland 0, 7 Oct 1916; NO music):
# voice -> silent music stem -> recorded sfx + ambience mix (runner library, release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# 1916 open-air football: a period-neutral crowd (cheers, groans; no PA, no modern music), leather thumps, tackles, cleats, a pea whistle,
# the hand-hung wooden score boards clacking, a wordless megaphone shout bed; the campus office, the fraternity room, the steam train,
# half time, the reporter, a spring baseball game, a garden race and a modern awards stage.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 074 CC0 Freesound previews (folders f4_*: clothed body hits 629977/496187/540752 for tackles, a ball kick 536341, wooden planks
# 537755/478238 for the score boards, panting 682882/542078, a wood-bat softball hit 860786, a steam chuff 623817 and a steam train
# arriving 871187, crowd applause 480692; /tmp/sfx074/sources.txt) + 073 .. 047 (steam whistle 188240 + 1912 locomotive 199828,
# pocket watch 847217, typewriter 170548, a pen 173081, referee whistles 538422/218318, runs on grass, grunts 464486/547209, groans
# 619007/764106, a laugh 346682, a crowd bed 264377 + cheers 678541/480755/486202, chatter 651364 slowed and muffled, a lock 330635)
# On GitHub runners the local CC0 extras (/tmp/sfx074) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx074 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
