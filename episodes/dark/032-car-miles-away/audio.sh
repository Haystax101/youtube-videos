#!/usr/bin/env bash
# Soundtrack for 032: the final Chatterbox voice (voice.wav, already in the folder; never re-downloaded or re-voiced
# here) -> score (+ the original radio jingle) -> tone-built + recorded sfx mix -> two-pass loudness to -14 LUFS.
# The car/road recordings are not in the sfx-v1 tarball, so they are fetched here (Freesound CC0 previews, pages read
# 1 Jan 2027) into assets/sfx/<folder>/ when missing: FOLDER ID_USER.
set -euo pipefail
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; SFX="$HERE/../../../assets/sfx"
[ -f "$EP/voice.wav" ] || { echo "audio.sh: $EP/voice.wav is missing (the final spliced voice lives in the folder; audio.sh never re-downloads it)" >&2; exit 1; }
while read -r folder p; do
  [ -n "$folder" ] || continue; out="$SFX/$folder/${p}_hq.wav"; [ -s "$out" ] && continue
  mkdir -p "$SFX/$folder"; id="${p%%_*}"; tmp="$(mktemp --suffix=.mp3)"
  curl -sSL --retry 3 -o "$tmp" "https://cdn.freesound.org/previews/${id:0:${#id}-3}/${p}-hq.mp3" && ffmpeg -y -loglevel error -i "$tmp" -ac 1 -ar 48000 -t 90 "$out" || echo "audio.sh: could not fetch Freesound $id (that layer is skipped)" >&2
  rm -f "$tmp"
done <<'LIST'
car_interior 237374_1502374
car_interior 521766_3562198
highway 451149_612689
truck 583278_6667441
truck 663373_14540845
horn 174819_2994289
horn 406888_612689
wiper 874304_383523
vent 50901_179538
vent 431817_5340249
LIST
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
