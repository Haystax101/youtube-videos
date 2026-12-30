#!/bin/bash
# bash st.sh OUT.jpg SCALE% SAMPLES t1 t2 ...   a sheet of stills
O=$1; S=$2; N=$3; shift 3; D=$(mktemp -d); PY=${BPY:-/tmp/bl/v/bin/python}; $PY clip.py stills $(echo $* | tr ' ' ,) $D $S $N 2>&1 | grep -i "error\|Traceback\|line "
$PY - "$D" "$O" $* <<'P'
import sys; from PIL import Image, ImageDraw
D, O, *T = sys.argv[1:]; I = [Image.open(f'{D}/s_{float(t)}.png').convert('RGB') for t in T]; w, h = I[0].size; W = Image.new('RGB', (w * len(I), h))
for i, (q, t) in enumerate(zip(I, T)): W.paste(q, (i * w, 0)); ImageDraw.Draw(W).text((i * w + 6, 4), t, fill='yellow')
W.save(O, quality=92)
P
