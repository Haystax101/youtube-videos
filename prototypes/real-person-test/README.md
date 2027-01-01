# Realistic 3D people, rendered in Blender (test, 30 Dec)
george, 30 Dec: "i thought we were doing one with a 3d character instead of the 2d flat? ... choose the idea wisely so it works with the realistic looking human. ensure their face is animated correctly".
george on the clip, 30 Dec: "that looks solid, worth building a full clip". The full Short is `episodes/080-job-interview-live-on-the-news`: copy that folder for the next one. It is not the default look.

- **Why Blender and not the web page:** Cycles gives real skin (light goes in and comes out red), wet eyes, soft shadows and reflections. The same Rocketbox person looks far more real.
- `realpeople.py`: a person (`Person`), motion clips layered and blended, head turns, hands kept on a desk (`desk=`), faces as muscle groups (`FACES`, `acting`), lips from sounds (`speech`, using the model's 15 mouth shapes), blinks and gaze.
- `newsroom.py`: the studio, built in code. `clip.py`: the shots and acting, all a function of time and tied to words in `timeline.json`. `finish.py`: captions, strap, sound, mp4.
- **Smiles:** the lip-corner shape alone gives a flat, wide mouth. Run `MouthFrown` backwards and add a little `MouthPress` and the corners turn up. Keep `aa` around 0.45 or the mouth gapes.
- Setup: Python 3.13, `pip install bpy==5.3.1 pillow`, `bash people.sh` (fetches the models), `python3 tools/short_voice.py` for the voice, `retime.py` if pauses need moving.
- Look first: `bash st.sh OUT.jpg 35 12 0.9 3.7 8.3` (about 12 s a still). A rough version of everything: `STEP=2 python clip.py frames 0 400 DIR 25 4`, two at once, about 5 minutes. `python clip.py hands` must show nothing below 0 for hands and fingers.
- Full quality: change `blender-request.txt` and push; 12 runners leave `frames-N` artifacts. A 1080 x 1920 frame at 40 samples takes over 2 minutes on 4 cores, 75% size at 20 samples about 40 s.
- Result, 30 Dec: 331 frames in about 25 minutes on 12 runners, no flicker. Weak spot: the newsreader's shot (4.6-7.1 s) has too little movement; give her a hand gesture next time.
- Models: Microsoft Rocketbox (MIT). Description line for 3D people as in the rulebook.
- Story lead (true, not written yet): the wrong man interviewed live on BBC News 24, 8 May 2006 (Irish Times, 6 May 2026; Wikipedia "Guy Goma BBC interview"). The spoken lines in the test are dramatised.

## Added for the full Short (080)
- `film.py`: one function per shot, a `CUTS` list, each place in its own collection that is only on while filmed (`places.py`: reception, waiting room, classroom; furniture and surfaces from Poly Haven, CC0, fetched by `places.sh`).
- `Person.stand(x, y, yaw)` moves someone; `reach={'R': (point, weight, straight)}` sends a hand somewhere; clips named `xy:...` travel (runs), so feet do not slide; `p.at('R Finger1')` is where a bone is now (use it to put a phone in a hand).
- Rough render first: line 4 of `blender-request.txt` = 2, `30 6` on line 2, about 9 minutes for 52 s. Look at a sheet, run `tools/check_still.py`, then the full render.
- `finish.py` takes another narrator without a render: `NARR=voice.wav CAPS=timeline.json`. Characters' lines must keep their times.

## Holding, feet and seats (george, 1 Jan 2027: "characters not holding things properly, things floating")
- `python film.py hold` (about 8 minutes, no drawing; `hold 31,34.5` for a few moments) measures every prop, foot and seat the camera sees: 0 faults before the full render. It leaves `hold.json`, which
  `tools/qa.py` asks for and which goes out of date when `film.py` changes. Code: `hold.py`.
- `pose(feet=0.0)` puts both soles of someone sitting flat on the floor at that height. Without it, no shoe goes below `p.ground`. `p.up` raises the hips onto the seat (motion clips were filmed on other chairs).
- A phone in a hand: `grip_phone` in 080. Its place is fitted to the real hand, per person. A page on a lap: `lap_pose` there takes its place from the thighs, then the hand is sent to the page.
