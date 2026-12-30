#!/bin/bash
# Fetch the people and motion clips this clip uses from Microsoft Rocketbox (MIT) into $ROCKETBOX
set -e
R=${ROCKETBOX:-/tmp/rb/RB}; [ -d "$R/.git" ] || git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/microsoft/microsoft-rocketbox "$R"
cd "$R"; A=Assets/Animations/all_animations_max_motextr_static
git checkout -q HEAD -- Assets/Avatars/Professions/Business_Male_05 Assets/Avatars/Professions/Business_Female_01 $A/m_sit_table_breathe_01.max.fbx $A/m_sit_table_idle_look_around.max.fbx $A/m_sit_table_gestic_shrug_02.max.fbx $A/f_sit_table_breathe_01.max.fbx
