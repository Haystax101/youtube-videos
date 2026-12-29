#!/bin/bash
# contact sheet of stills: ./sheet.sh 0,1,2.5
O=${OUT:-/tmp/w/fb}; rm -f $O/s*.jpg; node render.cjs stills $1 && montage $O/s*.jpg -tile 6x -geometry 330x587+4+4 $O/sheet.jpg
