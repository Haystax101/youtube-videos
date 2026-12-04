# 027 King monkey bite: redo shot plan (4 Dec)

george on v1: "this is bad. poor camera angles, lack of movement supporting the described actions. let's redo and make it better".
The script and voice stay exactly as they are (timeline.json is final). Only the pictures change.

## What was wrong in v1 (see qa/contact.jpg)
- Camera behind or beside characters: the back of the king's head at "dives in" (11.4 s), bedposts and canopy filling
  the foreground in the sickroom (22-25 s), the Athens setting shot is a wide of a building with tiny people at the bottom.
- Narrated actions never shown: nobody chases the monkeys off, no one washes or bandages the leg, the leg never swells,
  "nobody dares" is a man holding a saw, the mother is never shown, the death is a doorway, the election is people standing.
- Long shots of 4-5 s where nothing happens, and characters standing like statues.
- The king "in bed" sits upright with long shins and reads as standing behind the bed.

## Rules for every shot (Ricks Clips camera grammar)
1. **Show the narrated action on screen at its word.** Every verb in the narration (walk, picks a fight, dives, sinks its
   teeth, chase off, wash, bandage, swells, burns, cutting, dares, isn't allowed, arrives, dies, votes, loses, comes home,
   walk away, crushed, wrote) gets a shot where a character visibly DOES it, timed to the word (use WT(beat, 'word')).
2. **Front three-quarter angles.** Faces toward the lens (within ~45 deg). Never shoot a character's back unless it is a
   deliberate over-the-shoulder with the other face filling the frame. Sticky figures are flat: side views go paper-thin.
3. **Subjects big in frame.** The main character's head + torso or full figure fills 40-70 % of the frame height. Animals
   are small: frame them low (camera at 0.4-0.8 m) and close (w 1.2-2.2) so they read. Wides only for a place change,
   and even then people are at least 1/4 of the frame height.
4. **Clean foreground.** No bedposts, canopies, door frames, branches or other characters between the lens and the subject.
   Check every still for this.
5. **Shot length 1.2-2.5 s, cut on the word.** About 2 shots per sentence. Crossfade (xf: true) only for a place or time
   change; plain cuts between angles in one place. Held shots with a slow push plus a snap-zoom burst on the key word,
   smooth glides; NO whip pans, no shakes beyond the existing `kicks` on impacts.
6. **Everyone moves.** Characters walk, run, gesture, react; extras behind react too. Use place() accents, walkTo(), pose
   changes on words, expression changes on words. Animals always animate.
7. **Readable at phone size.** Props that carry the story (the bite, the bandage, the swollen leg, the saw, ballots, the
   retreat) are big and clear. Keep the caption zone (y 1250-1450 px of 1920) free of key action where possible and the
   top label zone (y 250-400) free of faces.
8. Same Ricks look: do not touch look/tone/ink/lens settings. Keep the sets; build what is missing.

## Shot list (times from timeline.json; beat index in brackets)

### Agent A: beats 0-3, 0 to 17.19 s, garden (shots_a.js)
- [0] 0.15 "He survived a world war as king, then lost a fight with a pet monkey."
  - A1 0-1.7: strangest image first. Full-figure front three-quarter of the king in uniform, proud, a macaque clamped
    on his shin (clearly visible, biting), Fritz snarling beside. The king's face goes from proud to pain.
  - A2 1.7-3.44 "lost a fight with a pet monkey": low close shot of the monkey biting the leg with the king's pained face
    above (or a snap zoom to his face on "monkey"), impact FX on "fight".
- [1] 3.44 "It's nineteen twenty. Alexander is the young king of Greece, just home with a secret wife."
  - A3: the king and Aspasia walk TOWARD the camera arm in arm down the palace path (camera tracks back, MS), servants
    bow as they pass. A4 "secret wife": two-shot closer: he glances around and puts a finger to his lips (shush, use
    o.hr), she smiles and shows her hand (ring sparkle FX).
- [2] 7.9 "On a walk in the palace gardens, his German shepherd, Fritz, picks a fight with a monkey."
  - A5: tracking front-three-quarter MS of the king strolling with Fritz trotting at his side, both big in frame.
  - A6 "Fritz": low close shot of the dog, ears up, it spots something and barks.
  - A7 "picks a fight with a monkey": low angle, the dog charges in and the first macaque rears up in threat; dust FX.
- [3] 12.14 "Alexander dives in to save his dog, and a second monkey sinks its teeth deep into his leg."
  - A8 "dives in": the king RUNS into frame toward the fight (side-front, MS), lunges and grabs at the dog (grab pose).
  - A9 "a second monkey": the second macaque on its perch/vines, low angle looking up, it leaps toward the lens/king.
  - A10 "sinks its teeth": close on the shin, monkey biting, impact + flash, kick.
  - A11 "into his leg": close-up of the king's face in pain, snap zoom.

### Agent B: beats 4-7, 17.19 to 33.31 s (shots_b.js; owns sticky.js and greece.js changes)
- [4] 17.19 "Servants chase the monkeys off, and doctors wash and bandage the bites. It looks like nothing."
  - B1 "Servants chase the monkeys off": garden, two servants RUN after the monkeys waving brooms (broom prop in hand),
    both macaques flee (pose 'flee') across frame. Camera low, following.
  - B2 "doctors wash": sickroom, the king sits on the edge of the bed (or a chair) with his bare leg up on a stool; a
    doctor kneels and washes it with a cloth from a basin (splash FX). Front three-quarter MS, nothing in the foreground.
  - B3 "bandage the bites": the nurse wraps the bandage round the leg (bandage grows as she wraps).
  - B4 "It looks like nothing": the king laughs, waves it off / thumbs-up, doctors nod; MS of his face.
- [5] 21.98 "Then the leg swells and he burns with fever. Surgeons talk about cutting it off, but nobody dares."
  - B5 "the leg swells": insert of the bandaged leg on the bed swelling and reddening (scale the leg/bandage, red tint).
  - B6 "burns with fever": the king LYING in bed (add a 'lie' option: root rotated flat, head on the pillow, sheet over
    him), face red and sweating (pain/sad), steam FX; camera high over the bed or a close shot from the bedside, no posts.
  - B7 "Surgeons talk about cutting it off": two surgeons at the bedside, one lifts the saw and gestures at the leg,
    the other looks at him.
  - B8 "but nobody dares": they look at each other, the saw lowers, heads shake (wag), the nurse covers her mouth.
- [6] 26.99 "His mother isn't allowed into the country. His grandmother arrives, twelve hours after he dies."
  - B9 "His mother isn't allowed into the country": a border post or harbour gangway: Queen Sophia (dark coat, hat,
    suitcase) tries to walk on; a soldier steps in front with his hand up (wag/stop) and a barrier drops. Build a small
    border post (barrier pole, sentry box, Greek flag) in greece.js, or stage it at the Athens street.
  - B10 "His grandmother arrives": Queen Olga hurries in through the sickroom door toward camera.
  - B11 "twelve hours after he dies": the bed is empty, the king's kepi on the pillow, a candle smoking out; Olga stops
    and clutches her chest; doctors bow heads. Slow push. (Keep it gentle: no body.)
- [7] 31.34 "So how does one little bite kill a king?"
  - B12: the guilty monkey on its perch eating a grape, turns its head to the camera; the king's kepi lies on the
    ground below. Slow push, then a snap zoom on "king".

### Agent C: beats 8-13, 33.31 s to the end (shots_c.js; new props only in props.js or flags.js)
- [8] 33.31 "You see, a monkey's mouth is full of germs. They got into his blood, and in nineteen twenty there were no antibiotics."
  - C1 "a monkey's mouth is full of germs": close-up of the macaque's open mouth (threat pose), green germ sprites
    swarming its teeth.
  - C2 "They got into his blood": the existing germ cut-away (germDiagram): germs pour in and stream along the vessel.
  - C3 "no antibiotics": 1920 doctor opens a medicine cabinet: empty shelves, he shrugs; or the cut-away with the
    'antibiotics' impact.
- [9] 39.24 "It's like a cut that turns red and hot, except nothing could cool it down."
  - C4: the kid on the bench looks at his finger; insert of the finger glowing red (glow FX). C5 "nothing could cool it
    down": he blows on it (hand to mouth), then dunks it in a bucket (steam), pained face.
- [10] 42.65 "With no king, Greece votes, the prime minister loses his own seat, and the old exiled king comes home."
  - C6 "Greece votes": a line of voters drops ballots in the box one after another (MS, front).
  - C7 "the prime minister loses his own seat": Venizelos at the count, a clerk holds up the result, he slumps, CU.
  - C8 "the old exiled king comes home": Constantine arrives (walks out to the balcony or steps off a carriage) and the
    crowd cheers and waves flags.
- [11] 47.88 "Greece's allies walk away, and two years later its army is crushed in Turkey."
  - C9 "allies walk away": a British and a French diplomat (top hats, small flags) turn their backs on a Greek officer
    and walk off; he reaches after them.
  - C10 "crushed in Turkey": the Anatolia set: Greek soldiers RUN back toward camera past smoke and explosions (impact on
    "crushed").
- [12] 51.8 "Winston Churchill later wrote that a quarter of a million people died of this monkey's bite."
  - C11: Churchill at his desk WRITING (pen moving, cigar), front three-quarter MS; C12 "quarter of a million": the page
    insert; C13 "monkey's bite": cut to the monkey on its perch, baring its teeth at the camera.
- [13] 55.81 "Comment what you want to know next." Hold on the monkey (it grins, scratches), slow push. Ends 0.3 s after.
