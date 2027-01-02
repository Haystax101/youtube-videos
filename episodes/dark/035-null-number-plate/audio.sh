#!/usr/bin/env bash
# Soundtrack for 035: the final Chatterbox voice (voice.wav, already in the folder; never re-downloaded or re-voiced
# here) -> score -> tone-built + recorded sfx mix -> two-pass loudness to -14 LUFS.
# The suburb, sprinkler, garage, screwdriver, street-sign, ticket-printer, paper-tear, mail-slot, parking-meter, city-street,
# kitchen, house-interior, dog and plate recordings are not in the sfx-v1 tarball, so they are fetched here (Freesound CC0
# previews, pages read 2 Jan 2027) into assets/sfx/<folder>/ when missing: FOLDER ID_USER.
# ffmpeg runs with -nostdin: without it, it reads the list below from stdin and skips entries (032's copy did).
set -euo pipefail
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; SFX="$HERE/../../../assets/sfx"
[ -f "$EP/voice.wav" ] || { echo "audio.sh: $EP/voice.wav is missing (the final voice lives in the folder; audio.sh never re-downloads it)" >&2; exit 1; }
while read -r folder p; do
  [ -n "$folder" ] || continue; out="$SFX/$folder/${p}_hq.wav"; [ -s "$out" ] && continue
  mkdir -p "$SFX/$folder"; id="${p%%_*}"; tmp="$(mktemp --suffix=.mp3)"
  curl -sSL --retry 3 --max-time 300 -o "$tmp" "https://cdn.freesound.org/previews/${id:0:${#id}-3}/${p}-hq.mp3" && ffmpeg -nostdin -y -loglevel error -i "$tmp" -ac 1 -ar 48000 -t 90 "$out" || echo "audio.sh: could not fetch Freesound $id (that layer is skipped)" >&2
  rm -f "$tmp"
done <<'LIST'
suburb 614273_2679905
suburb 268134_5040344
resstreet 637362_612689
sprinkler 339509_5850099
sprinkler 675573_2524442
garage 503662_9619518
screwdriver 707529_14747739
metal 581596_5487341
metal 711881_14988552
printer 476011_9945386
printer 772976_14221471
printer 163593_1038806
printer 16942_57789
paper 877174_1501590
paper 487206_334103
letterbox 365503_5407590
letterbox 398403_5407590
letterbox 368120_252519
letterbox 217485_3599933
mail 557557_2397507
meter 170241_3147538
citystreet 260569_515450
kitchen 473723_9961300
interior 479355_6652872
dog 495658_7932944
plates 565642_12718478
mouse 678248_7806746
notification 815288_12779756
LIST
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS
J=$(ffmpeg -nostdin -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
