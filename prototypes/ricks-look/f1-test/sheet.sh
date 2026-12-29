#!/bin/sh
# sheet.sh OUT.jpg t1 t2 ... : side-by-side contact sheet of stills/s_T.jpg
cd "$(dirname "$0")"; o=$1; shift; a=""; f=""; n=0; for t in "$@"; do a="$a -i stills/s_$t.jpg"; f="$f[$n:v]scale=720:-1[v$n];"; n=$((n+1)); done
l=""; i=0; while [ $i -lt $n ]; do l="$l[v$i]"; i=$((i+1)); done; ffmpeg -y -loglevel error $a -filter_complex "$f${l}hstack=inputs=$n" -q:v 3 "$o"
