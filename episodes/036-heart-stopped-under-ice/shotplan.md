# 036 Her heart stopped under the ice for hours: shot plan

Story (true, told straight in the third person, noGary; SHE = Anna Bagenholm, 29, Swedish junior doctor, never named on
screen). 20 May 1999, late spring in the mountains outside Narvik, Norway: steep snowy slope above a gully, bright evening
sun (it's light late in northern Norway in May), dark-blue fjord and jagged white peaks behind, birch trees, a frozen stream
with a waterfall at the bottom of the gully. She skis with two doctor friends (a woman and a man, the man = HIM, Torvind,
who she later ends up with). She loses control, tumbles and slams headfirst onto the frozen stream; the ice cracks and her
head and body slide under into rushing icy water; only her skis and boots stick up out of the hole. Under the ice (cutaway
view, stylised blue-green, bubbles, light through the ice): she finds a small pocket of air between ice and water and keeps
breathing, eyes wide, for forty minutes. Then her heart stops (a heart-monitor style beep line goes flat on a label, or her
eyes close and the bubbles stop; keep it gentle, no gore). Rescuers (mountain rescue in red jackets, police) smash through
the ice with a pointed garden shovel (comic-ish but serious) and pull her out after eighty minutes; she is blue-white, eyes
closed. Her friends pump her chest (CPR) all the way to hospital in a red-and-white Sea King rescue helicopter flying over
fjords; a big thermometer reads 13.7 C (blue). Hospital (Tromso, 1999): more than a hundred doctors and nurses in teal
scrubs taking turns in shifts around her, a heart-lung bypass machine with tubes of warm red blood, a wall clock spinning
through nine hours. Mystery: how does a heart start again after two and a half hours? (a doctor stares at a flat monitor,
then BEEP: the line jumps). You see: the icy water cooled her brain before her heart stopped, so it barely needed oxygen
(a stylised glowing brain icon turning from warm orange to icy blue, with a tiny "O2" meter almost empty but fine).
Analogy: putting food in the fridge so it doesn't go off (a kitchen fridge opening, food with frost; a cartoon fresh
chicken/vegetables staying fresh while food left out turns green and stinks: comic). Ten days later she wakes up in an ICU
bed, paralysed from the neck down (only her eyes move); slowly it wears off (montage: fingers twitch, then she sits up,
then walks with a physio). Payoff: she now works at the hospital that thawed her out (SHE in a white coat as a radiologist
looking at an X-ray light box/screen in the same hospital, smiling) and she ended up with one of the friends who pulled her
out (HIM walks in with two coffees, they share a smile, maybe a little heart fx). CTA "Luckiest woman alive, or toughest?":
SHE in ski gear back on the slope in the sun, grinning at the lens, shrugging.

SHE look: young woman, blonde hair in a low ponytail, red ski jacket, black ski trousers, white helmet-less (1999: knitted hat
or headband), skis. HIM: tall man, brown hair, blue ski jacket. Friend: woman, dark hair, yellow jacket.

Page: ice.html (Ricks look, copied from 035 marathon.html with the update-after-camera fix; imports ./shots_a.js then
./shots_b.js). timeline.json is a Kokoro DRAFT (64 s); the Chatterbox voice replaces it (about 15-20 % shorter at this 1.28
pace), so key EVERY event to words with WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.6 s or more
on the draft. Keep fx to about 15 a minute total (about 8 each).

Reuse read-only: prototypes/ricks-look/arctic.js, polar.js, snowcruiser.js (snow, ice), hospital.js and clinic1939.js
(hospital rooms, beds, monitors), seaswim.js (water), nature.js (birches, rocks), modern.js, props.js, kit.js,
interiors.js (kitchen, fridge?), boston1966.js (look at how 035 hid body parts for peeks), war.js / ship.js (helicopter? build
one if none). Look at 035's shots_a.js / shots_b.js for how sets, cast and shots are written.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word**: heart stopped, under the ice, back to work, 1999, mountains of Norway, young
   Swedish doctor, skiing a steep slope, two doctor friends, loses control, slams headfirst onto a frozen stream, ice breaks,
   head and body slide under, freezing water, only skis stick out, tiny pocket of air, fights forty minutes, heart stops,
   smash through the ice with a garden shovel, eighty minutes, pump her chest, helicopter, thirteen point seven degrees,
   a hundred doctors and nurses taking turns, nine hours, heart starts again, icy water cooled her brain, barely needed
   oxygen, food in the fridge doesn't go off, ten days later wakes up, paralysed from the neck down, it wears off, works at
   the hospital, ended up with one of the friends, luckiest or toughest.
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg). Skiers: shoot from in front/below as they
   come down toward the camera.
3. **Subjects big** (40-70 % of frame height); wides only to open a place.
4. **Clean foreground**; no branches, people, poles or tubes in front of faces; no props or snow chunks flying at the lens.
5. **Shots 1.6-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots,
   slow push, snap zoom on the key word, smooth glides, NO whips; a small kick only on the real impact (hitting the ice).
6. **Everyone moves** (skiers, rescuers digging, doctors swapping shifts, helicopter rotor, water rushing, birds, snow sparkle).
7. **Readable at phone size**: the skis sticking up, the air pocket, the garden shovel, the thermometer 13.7, the heart
   monitor line, the clock, the brain icon, the fridge, the X-ray. Caption band (y 1250-1450 of 1920) clear of key action;
   top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in ice.html. Bright, saturated, high fidelity: sunny snow with
   blue shadows, not grey; hospital bright and clean, not dim. Nothing gory or scary: she is pale/blue-tinted at worst.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera. Set update() already runs after the
   camera is placed; keep it that way. Big heads need ~1 m between people (crowded surgery: spread the team in rings, many
   as card crowd in the back). If you hide body parts for a shot, restore them at the end of that shot's act (in 035 a
   hideBody leak gave a character no legs in the other agent's shots).

## Shot list (beat [n], Kokoro draft start)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/narvik1999.js)
- [0] 0.15 hook (FROZEN, THEN *BACK*): A1 under-ice view: her face behind a sheet of blue ice, eyes closed, a flat heart
  line in the label/fx, bubbles; A2 "back to work": SHE in a white coat strides down a bright hospital corridor toward the
  lens (A builds this bright corridor in narvik1999.js and exposes it as sets.corridor; B may reuse it for B11).
- [1] 4.01 (1999): A3 (xf) wide: sunny Norwegian mountains above a fjord, three skiers on a steep slope; A4 SHE close,
  grinning, pulling down goggles, the two friends behind her.
- [2] 10.78: A5 she skis fast toward the lens, wobbles, loses control (arms flailing); A6 she tumbles and slams headfirst
  onto the frozen stream (kick), the ice cracks (crack lines spread, white shards).
- [3] 15.66: A7 cutaway: she slides head-first under the ice into blue rushing water; A8 above: only her skis and boots
  stick out of the hole, the friends skid to a stop in shock.
- [4] 20.34 (MINUTE 40): A9 under the ice: her face pressed up into a small silver air pocket, breathing, eyes wide,
  hands on the ice; a clock-ish time label.
- [5] 23.75: A10 her eyes close; the bubbles stop; a heart line goes flat (sprite/label), quiet.
- [6] 25.13 (MINUTE 80): A11 red-jacket rescuers and the friends smash at the ice with a pointed garden shovel (chunks fly
  sideways, not at the lens); A12 they haul her out onto the snow, pale blue, eyes closed.
### Agent B: beats 7-14 (shots_b.js; reusable sets/props in prototypes/ricks-look/tromso1999.js)
- [7] 29.82 (13.7°C): B1 inside the rescue helicopter: the two friends pumping her chest; B2 exterior: red-and-white
  helicopter flying over a fjord (rotor turning); B3 a big blue thermometer reading 13.7 C next to her.
- [8] 35.61 (HOUR 9): B4 operating theatre: a ring of doctors and nurses around her, a bypass machine with red tubes, a
  wall clock spinning; new shifts swap in.
- [9] 40.06: B5 a doctor stares at a flat monitor; on "again" the line jumps into a heartbeat (BEEP), the team cheers.
- [10] 43.24: B6 stylised brain icon going from warm to icy blue as the cold water level rises around it; B7 a little
  oxygen meter almost empty but the brain sleeps calmly (snowflake on it).
- [11] 48.51: B8 a kitchen fridge: fresh food inside stays fresh with frost, while food left out on the counter turns green
  with stink lines (comic).
- [12] 51.3 (DAY 10): B9 ICU bed: SHE opens her eyes, only her eyes move (paralysed); B10 montage: her fingers twitch, then
  she walks with a physio holding her arm, smiling.
- [13] 56.09: B11 (xf) SHE in a white coat in a bright radiology room looking at an X-ray on a light box, smiling; B12 HIM
  walks in with two coffees, they share a smile (small heart fx).
- [14] 61.14: B13 (xf) back on the sunny slope: SHE in ski gear grinning at the lens and shrugging. Hold to the end.

## Interfaces
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P036 = { SHE, HIM, FRIEND, RESCUERS[], sets:
  { slope, ... }, props (SKIS, SHOVEL...), dressSHE(t, look) where look is 'ski' | 'coat' | 'gown' }. B uses SHE, HIM, FRIEND
  and the slope for B1, B13 and the payoff; if missing, B builds stand-ins in its own file and switches automatically when
  X.P036 exists.
- Owner per file: A = shots_a.js + prototypes/ricks-look/narvik1999.js; B = shots_b.js + prototypes/ricks-look/tromso1999.js;
  audio = score.py + mixep.py. Do not edit ice.html.
