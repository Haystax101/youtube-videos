#!/usr/bin/env bash
# Soundtrack for the made-up driving test Short: Chatterbox voice + recorded sfx and place ambience (NO MUSIC, george 28 Dec)
# (library: release sfx-v1 via EP/assets.txt; SFX_ROOT overrides assets/sfx) -> two-pass loudnorm -> EP/audio.norm.wav.
set -euo pipefail
EP="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
# macOS here has the packages in the repo's .venv; the GitHub runner has them on its own python3
PY="${PYTHON:-python3}"; if [ -z "${PYTHON:-}" ] && [ -x "$REPO/.venv/bin/python" ]; then PY="$REPO/.venv/bin/python"; fi
# voice.wav comes from the cbvoice-* release named in voice-release.txt; an existing voice.wav is kept
if [ -f "$EP/voice-release.txt" ] && [ ! -f "$EP/voice.wav" ]; then TAG=$(head -n1 "$EP/voice-release.txt" | tr -d '[:space:]')
  curl -sSLf --retry 3 -o "$EP/voice.wav.part" "https://github.com/Haystax101/youtube-videos/releases/download/$TAG/voice.wav" \
    && mv "$EP/voice.wav.part" "$EP/voice.wav" || { rm -f "$EP/voice.wav.part"; echo "voice download from $TAG failed" >&2; exit 1; }; fi
[ -f "$EP/voice.wav" ] || "$PY" "$REPO/pipeline/tts.py" "$EP"
# timeline.json has a silence the released voice does not ("gap": room for the jump). Put it in once: only while voice.wav is
# still that much shorter than the timeline, so running this again (or on a voice.wav that has it) changes nothing.
"$PY" - "$EP" <<'PYEOF'
import json, os, sys, numpy as np, soundfile as sf
ep = sys.argv[1]; tl = json.load(open(f'{ep}/timeline.json')); g = tl.get('gap'); p = f'{ep}/voice.wav'
if g:
    info = sf.info(p); sr = info.samplerate; x, _ = sf.read(p, dtype='float32' if info.subtype == 'FLOAT' else 'int16', always_2d=True); short = tl['duration'] - len(x) / sr
    if abs(short - g['s']) < 0.1:
        i = round(g['at'] * sr); x = np.concatenate([x[:i], np.zeros((round(g['s'] * sr), x.shape[1]), x.dtype), x[i:]])
        sf.write(p + '.part', x, sr, subtype=info.subtype, format='WAV'); os.replace(p + '.part', p); print(f"voice.wav: put in {g['s']} s of silence at {g['at']:.2f} s")
    elif abs(short) < 0.1: print('voice.wav already has the timeline gap')
    else: sys.exit(f"voice.wav is {len(x) / sr:.2f} s but timeline.json says {tl['duration']:.2f} s: they do not belong together")
PYEOF
"$PY" "$HERE/mixep.py" "$EP"
# two-pass loudnorm to -14.1 LUFS (mixep.py has already limited the peaks with no latency, so this is one linear gain)
J=$(ffmpeg -hide_banner -nostdin -i "$EP/audio.mix.wav" -af loudnorm=I=-14.1:TP=-1.2:LRA=20:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | "$PY" -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -nostdin -hide_banner -i "$EP/audio.mix.wav" -af "loudnorm=I=-14.1:TP=-1.2:LRA=20:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true:print_format=summary" -ar 48000 "$EP/audio.norm.wav" 2>&1 | grep -E 'Output|Normalization' || true
