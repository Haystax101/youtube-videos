#!/usr/bin/env bash
# Soundtrack for 083 "Bodyline: The Cricket Team That Bowled At The Batsmen" (the 1932-33 Ashes in Australia; NO music):
# voice -> silent music stem -> recorded sfx + ambience mix (runner library, release sfx-v1; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm.
# A 1930s ground (walla 834339 + crowd 324757 muffled, the big crowd 264377, birds, a breeze), golf-crowd claps 479967 / 116769 for runs,
# run-ups on turf (813372), bat on ball (594342 / 141249), the keeper's gloves (94647 / 514989), cartoon body thuds (629977 / 540752 + a
# male grunt 464486 / 547209), the crowd gasping (480774) and groaning (619007), the riot (booing 637443, 333406 muffled, yelling 612131),
# the committee and board rooms (room tone 405052, old office machines 482758), pencil on the telegram, desk slams (718357 / 832636),
# telephones (406233) with chatter 651364 band-limited down the line (no words), page turns 442857, the UNFAIR stamp 470710, tennis hits.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx081:/tmp/sfx079:/tmp/sfx078:/tmp/sfx077:/tmp/sfx076:/tmp/sfx075:/tmp/sfx074:/tmp/sfx073:/tmp/sfx072:/tmp/sfx071:/tmp/sfx069:/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 081 CC0 Freesound previews (folders f81_*: cymbal crashes 104220 / 614389, a snare hit 614402 (+ 809832 one-shots), a bass drum 614398,
# ONE trombone note 722898 (sliced as a honk), a tuba staccato 374248, metal clatter 165310 / 344421 / 181994 for the brass, ball catches
# 94647 / 514989 / 445673, a hand slap 771247, helmet clashes 816987 / 813397, tape rewind 423874 / 754845, desk slams 718357 / 832636;
# /tmp/sfx081/sources.txt) + 079 .. 047 (missing folders are skipped): body hits 629977/496187/540752, kicks 536341/555042, runs on grass
# 879242/816995, group running 508410, whistles 538422/218318, grunts 464486/547209, groans 619007/764106, roars 486202, a buzzer 828060,
# a crowd bed 264377 + cheers 678541/480755, chatter 651364 slowed and muffled, room tone 405052, a bass drum 235453
# On GitHub runners the local CC0 extras (/tmp/sfx061, /tmp/sfx081) are missing: write a silent track so the video still publishes;
# the session muxes its own audio.norm.wav afterwards.
if [ "${GITHUB_ACTIONS:-}" = "true" ] && [ ! -d /tmp/sfx061 ]; then D=$(python3 -c "import json;t=json.load(open('$1/timeline.json'));b=t.get('beats',t);print(b[-1]['end']+1)"); ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t "$D" "$1/audio.norm.wav"; echo "runner: silent placeholder audio"; exit 0; fi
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
