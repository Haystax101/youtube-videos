#!/usr/bin/env bash
# Soundtrack for 065 "This man won the lottery 14 times, by buying every ticket" (Stefan Mandel; NO music): voice -> voicefix ->
# silent music stem -> recorded sfx + ambience mix (runner library, release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx)
# -> two-pass loudnorm.
set -euo pipefail
export SFX_ROOT="${SFX_ROOT:-/tmp/sfxrun/assets/sfx}"   # the runners' CC0 library copy
export SFX_EXTRA="${SFX_EXTRA:-/tmp/sfx065:/tmp/sfx061:/tmp/sfx060:/tmp/sfx059:/tmp/sfx058:/tmp/sfx057:/tmp/sfx056:/tmp/sfx047}"   # extras, colon-separated:
# 065 CC0 Freesound previews (folders f5_*: an old dot-matrix printer 181420, bingo balls rolling 878755, a typewriter 170548, a shop-door
# bell 479988, a children's playground 238549; /tmp/sfx065/sources.txt) + 061 (stamp) + 060 (paper, coins, flag) + 059 (tearing, TV studio
# room tone, groans, laughs) + 058 (page turns) + 057 (cardboard) + 056 (cash register, kitchen with the street outside) + 047 (pencils,
# room tone, light studio applause)
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
# Chatterbox narration: voice.wav + timeline.json come from the cbvoice-* release named in voice-release.txt.
# Until that file exists (or if the download fails while a voice.wav is already here), the local voice.wav is used.
if [ -f "$EP/voice-release.txt" ] && [ ! -f "$EP/voice.wav" ]; then TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]')
  curl -sSLf -o "$EP/voice.wav.part" "https://github.com/Haystax101/youtube-videos/releases/download/$TAG/voice.wav" \
    && mv "$EP/voice.wav.part" "$EP/voice.wav" || { rm -f "$EP/voice.wav.part"; echo "voice download from $TAG failed" >&2; }; fi
[ -f "$EP/voice.wav" ] || python3 "$REPO/pipeline/tts.py" "$EP"
# 065: silence Chatterbox's stray 'Ma'am' before the clerk's line and re-time her words (idempotent: safe on every run, and needed
# after any re-download of voice.wav / timeline.json)
python3 - "$EP" <<'PY' || python3 "$HERE/voicefix.py" "$EP"   # skip it once applied (re-running it re-fades the 10 ms edges each time)
import sys, json, soundfile as sf
v, sr = sf.read(sys.argv[1] + '/voice.wav'); v = v if v.ndim == 1 else v.mean(1)
t = json.load(open(sys.argv[1] + '/timeline.json')); w = [x for b in t['beats'] for x in b['words'] if x.get('speaker') == 'clerk']
done = abs(v[int(49.16 * sr):int(49.74 * sr)]).max() == 0 and bool(w) and abs(w[0]['s'] - 49.85) < 1e-6
print('voicefix: already applied' if done else 'voicefix: needed'); sys.exit(0 if done else 1)
PY
python3 "$HERE/score.py" "$EP"
python3 "$HERE/mixep.py" "$EP"   # keeps an existing mouth.json (MOUTH_WRITE=1 rewrites it)
# two-pass loudnorm to -14 LUFS, true peak -1.2 dBTP (QA: <= -1)
J=$(ffmpeg -hide_banner -i "$EP/audio.mix.wav" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$EP/audio.mix.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$EP/audio.norm.wav"
