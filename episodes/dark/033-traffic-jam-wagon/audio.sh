#!/usr/bin/env bash
# Soundtrack for 033: the final Chatterbox voice (voice.wav, already in the folder; never re-downloaded or re-voiced
# here) -> score -> tone-built + recorded sfx mix -> two-pass loudness to -14 LUFS.
# The wagon, riverside, car, horn, office and classroom recordings are not in the sfx-v1 tarball, so they are fetched here
# (Freesound CC0 previews, pages read 2 Jan 2027) into assets/sfx/<folder>/ when missing: FOLDER ID_USER.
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
wagon 468517_5547533
wagon 849492_15095852
riverside 534223_1481531
riverside 553489_11519060
riverside 692105_4193974
riverside 583292_6667441
car_interior 237374_1502374
car_interior 521766_3562198
horn 684521_1661766
horn 329612_5735740
indicator 403934_2963623
glassdoor 369500_2827752
plaza 511770_6753194
classroom 410561_7122722
classroom 648659_10933546
notification 782969_71257
notification 638851_13707640
LIST
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS
J=$(ffmpeg -nostdin -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
