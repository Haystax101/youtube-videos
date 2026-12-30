#!/bin/bash
# Fetch the people and motion clips (Microsoft Rocketbox, MIT) into $ROCKETBOX, and the furniture into $PH
set -e
cd "$(dirname "$0")"; bash places.sh
R=${ROCKETBOX:-/tmp/rb/RB}; [ -d "$R/.git" ] || git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/microsoft/microsoft-rocketbox "$R"
V=Assets/Avatars; S=Assets/Animations/all_animations_max_motextr_static; X=Assets/Animations/all_animations_max_motextr_xy; P=()
for p in Professions/Business_Male_05 Professions/Business_Female_01 Professions/Business_Female_03 Adults/Male_Adult_03 Adults/Male_Adult_08 Adults/Male_Adult_06 Adults/Female_Adult_01 Children/Female_Child_01 Children/Female_Child_02 Children/Male_Child_01 Children/Male_Child_02; do P+=("$V/$p"); done
for m in $(grep -ohE "'(xy:)?[mf]_[a-zA-Z0-9_-]+'" film.py | tr -d "'" | sort -u) m_cell_phone_textmessage f_cell_phone_textmessage; do case $m in xy:*) P+=("$X/${m#xy:}.max.fbx") ;; *) P+=("$S/$m.max.fbx") ;; esac; done
cd "$R"; git config gc.auto 0; git checkout -q HEAD -- "${P[@]}"
