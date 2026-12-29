# bash st.sh out.jpg t1 t2 ... : stills in three browsers, then a contact sheet
o=$1; shift; a=("$@"); n=${#a[@]}; k=$(( (n+2)/3 )); for i in 0 1 2; do p=("${a[@]:i*k:k}"); [ ${#p[@]} -gt 0 ] && (node rend.cjs stills $(IFS=,; echo "${p[*]}") 2>&1 | grep -v "404\|fx per\| ms") & done; wait; python3 sheet.py $o "$@"
