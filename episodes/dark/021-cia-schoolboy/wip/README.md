# 021 CIA schoolboy: paused build (george, 15 Dec 2026: pause until fewer than 3 Shorts wait to be posted)

Done: script.json (389 words, lint clean, sourced from the R v Gamble sentencing remarks 2018), Chatterbox voice
(release tag in ../voice-release.txt once downloaded; ASR not yet run), page parts in this folder (top, sets, cam,
cast, head, setenv, tail copied from 020 and partly adapted: sets ROOM/LOUNGE from sets_room.js, CALL from
sets_tech.js buildTech, FBI from sets_fbi.js; cast KANE, AGT1, AGT2, DAD, MUM, AG1, AG2, COP1, COP2; TOWER prop).
To do: reskin sets_room.js (English teen bedroom + American living room with U.headset/U.router) and sets_tech.js
(US customer-care call centre with headsets, agentSeats, call-queue board), write screens.part and shots.part
(build.sh concatenates head top sets setenv screens cast cam shots tail -> cia.html; tail still has 020's
ambient/NUMS/reset/QA-seat lines to adapt), score.py + mixep.py, then the usual render and QA.
Planned places: bedroom (home), call centre (the trick), US living room (TV "I OWN YOU"), FBI office (portal, case
board, news TV for court).
