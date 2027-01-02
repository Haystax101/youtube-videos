#!/usr/bin/env bash
# Soundtrack for 034: the final Chatterbox voice (voice.wav, already in the folder; never re-downloaded or re-voiced
# here) -> score -> tone-built + recorded sfx mix -> two-pass loudness to -14 LUFS.
# The bedroom, office, mouse, mug, letterbox and residential-street recordings are not in the sfx-v1 tarball, so they are
# fetched here (Freesound CC0 previews, pages read 2 Jan 2027) into assets/sfx/<folder>/ when missing: FOLDER ID_USER.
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
roomtone 466123_5547533
riverside 553489_11519060
office 725718_12565192
office 636861_2309965
office 534123_7724198
mouse 678248_7806746
mouse 213004_3610778
notification 782969_71257
notification 638851_13707640
notification 815288_12779756
cash 209578_2558531
alarm 874698_16682330
mug 368613_3302499
mug 368614_3302499
letterbox 365503_5407590
letterbox 398403_5407590
resstreet 135074_658546
resstreet 513512_2282212
LIST
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14 LUFS
J=$(ffmpeg -nostdin -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
