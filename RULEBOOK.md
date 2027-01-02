# RULEBOOK: the current rules for every video

This is the only place the rules live. Read all of it before you write, build or deliver anything, for any channel. `CLAUDE.md` holds the
step-by-step runs, the skills and READMEs hold the how-to; where any of them, an old note or a scheduled prompt disagrees with this file, this
file wins. george's newer words in chat win over this file: then update it (last section).

*(check)* = `tools/check_rules.py` or `tools/qa.py` enforces it: FAIL from `episodes/065` and `episodes/dark/031` on, WARN before.
Numbers marked "ours" are Claude's working targets, not george's words.

## 1. The channels

| | World of How | Moss Films | Sluth |
|---|---|---|---|
| Script `channel` *(check)* | `world_of_how` | `moss_films` | `sluth` |
| Folder | `episodes/NNN-slug` | `episodes/NNN-slug` (same numbering) | `episodes/dark/NNN-slug` |
| A day | 3, for 12:00, 15:30 and 19:00 London | 1, any slot | 1, about 18:00 London; a second only if both pass the gate |
| Stories | **Sport first** (section 9): any sport or anything close to it, still one strange rule, trick, habit or loophole. Not all American | Something everyone knows, undone by one strange rule, trick or loophole. Mixed subjects, not all American | Darknet, hacking and cybercrime from any source, not only Darknet Diaries, and not only casinos |
| Music *(check)* | None: `"music": {"mood": "none"}` | None | Keeps its own score for now |
| Extra rules | Section 9 | Section 9; each Short goes on one account only, never both | Section 10 |

Everything else below is the same for all three. Moss Films is a test (george, 29 Dec): compare typical views with World of How after about two weeks.
World of How long-forms have been on hold since 28 Nov: make none until george says restart.

## 2. How we work
- **Quality over quantity, and keep building.** "crucially just keep building endlessly and iterating" (29 Dec). Build every day, whether or not
  earlier Shorts are posted; there is no backlog pause. Never ship a weak one to hit the count: fix it, or drop it and say why.
- **Stay grounded in videos that worked**, for scripts as well as style (28 Dec). Sections 3 and 4 come from measured hits; don't invent a new formula.
- **New look or technique: a 10-15 s test clip first.** A full version only after george has seen it. Small things (titles, pacing, wording) are
  Claude's to A/B test without asking. A change to the overall look is george's call.
- **When a Short takes off, make three follow-ups, each with its own twist** (29 Dec): same kind of story, a new subject or trick, never a remake.
  "Takes off" = 3 times the channel's normal (ours; about 3,600 views for World of How). Start them the same day and keep posting.
- **When a Short stalls near 1,000 views, leave it.** Keep the recipe, change the idea.
- **george should never be the one to spot a glitch.** Section 8 passes before he sees anything.
- Free tools only: no Veo, Higgsfield or paid services, no second GitHub account. george uploads by hand.

## 3. The opening
From 28 of the biggest and 30 of the weakest Shorts on four channels (28 Dec), plus george's verdicts:
- **First frame:** ONE person, close enough to read, already doing the strange thing to one clear object. It must make sense with the sound off.
  Never open on scenery, a crowd or a general fact.
- **The main action lands in the first half second**, and the act or its result has been seen by 3 s. Pick a trick you can SEE.
- **First line:** one sentence of about 8-17 words, the act plus its contradiction. No names, dates, places or jargon; a number only if a child
  gets it at once. A 10-year-old who knows nothing about the subject understands it first time. *(check: length, dates, "did you know")*
- **Second line raises the stakes.** It never restarts the story with a date or place. *(check: dates)*
- **Write three or more openings**, pick the one a person with no interest in the subject would stop for, and record them all in
  `experiment.openings_considered`. *(check)*
- Liked: "This man's job was getting hit in the face. And his boss wouldn't let him wear a mask." / "England had to ask the referee how to play
  rugby." / "This man bought twelve thousand puddings, but he didn't want the pudding." / "He got shot in the chest, then did a speech straight after."
- Rejected: "One goalie. No spare. And he won't play." (too abstract) / "Hockey goalies used to stop frozen pucks with their bare faces" (a general
  fact) / "Twenty kilometres an hour. Ride a bike that fast on Mars's smallest moon..." (too much to parse) / "Did Darwin invent the office chair?"
  (nothing at stake) / "Get shot in the chest, and you'd go to hospital. This man gave a speech." (who?)
- **When the story counts one repeated act** (365 thefts, seven lightning strikes), act it out: at least three repeats with the count on screen by 4 s
  (george's yes, 29 Dec). Don't force a number into any other story: numbers in titles made no difference over 4,800 Shorts.
- A headline label over the opening is optional, and it must not give away the held question.

## 4. The story
- **Spine:** paradox hook, setting, escalation with the explanation held back, the question the viewer is asking, "You see," and the plain
  mechanism, an everyday analogy, an ironic payoff, then the closing question. It is a baseline (hits and flops both have it), not what makes a winner.
- **No target length** (28 Dec): "however long it needs to be in order to convey the story". Don't pad, don't squeeze.
- About 3.6 words a second, sentences of 11-15 words, no dead air, chronological after the hook. One question held to the end.
- **Keep the promise coming back:** the main act or object returns or changes at least every 10 s (ours). Weak films lose it for a minute.
- **Explain any rule a non-fan needs** in one plain line with a graphic. "Struck out" lost george.
- **Every claim is checked at an original or serious source** and listed with it in `experiment.facts` *(check)*. Any source may give the lead; never
  copy wording or audio. Unproven accusations stay "allegedly".
- **Ending:** a short question about THIS story that anyone can answer: `would_you` ("Would you have bitten the capsule?") or `pick_side`
  ("Genius, or cheating?"). Never follow, subscribe or "what do you want to know next". *(check)*
- No toilet topics, no "times died" counter, never repeat a story. Say "Gary" only if he is in the video.

## 5. Voices
- **Narrator on World of How: A/B test, Jett v Michael** *(check)* (george, 1 Jan 2027: "lets A/B jett and michael as jett is kinda annoying i
  cant lie so let's see if there's any measurable difference"). Each Short records `experiment.vars.narrator_ab` ("Jett" or "Michael") and is voiced
  that way: Jett = `"narrator_engine": "zonos"`, `voices.narrator` `"Jett"`; Michael = `"narrator_engine": "chatterbox"`, `voices.narrator` `"am_michael"`.
  New Shorts take the arm `pipeline/experiments.py assign` gives; finished ones go up with the file named in writing/experiments.json
  (`narrator_ab.queued`). **Moss Films stays on Jett.** Any new voice has to have energy and varied pitch.
- **Narrator on Sluth: Chatterbox "michael"** *(check)*: `"narrator_engine": "chatterbox"`, `voices.narrator` `"am_michael"`. Kokoro is only a draft voice.
- **Characters contrast with the narrator and each other** (george, 29 Dec: "contrasting voices for characters are nice"): big, acted, different in age and
  tone. He liked `furious_coach` and `angry_goalie`; the mildly baffled cashier was "a bit lame". Describe a strong emotion, never a mild one. With Jett, use a saved voice or `{"design": "..."}` *(check)*. Never copy a real person's voice.
- **When someone in the story says something, they say it**, on screen, in their own voice, with a moving mouth; the narrator only sets it up.
  *(check: own voice, moving mouth)* The description says those lines are dramatised, not real quotes. *(check)*
- **Write exactly what is spoken** *(check)*: no digits, symbols or dotted abbreviations. Try a name's plain spelling first and respell it only if
  it comes out wrong (a respelling can make it worse). Transcribe every finished voice before building on it: one-word shouts often garble.

## 6. The picture
- **The Ricks look, built the way 045 (goalie mask) is, on every channel** *(check)*. Copy the newest template: `episodes/067-struck-by-lightning-seven-times`
  (`storm.html`: flat cast, studio finish, nine kinds of light). For a Sluth page, start from it too and take what is missing from
  `episodes/dark/027-jail-hack`. Not 023 or dark/026, which are old.
- **Sets as detailed as Ricks Clips:** baked in Blender (`prototypes/blender-sets/`), or built from the 166-model pack; reuse before you build.
  Dense, angular, bright, layered at every distance. Very detailed models are fine; anything that looks wrong or unfinished is not. No real car
  brands or company logos.
- **Something visibly happens in every shot.** "clearly it's the lack of motion which is holding us back" (28 Dec). The check
  counts "characters and [props], not just camera" (29 Dec): quiet time, when no person or prop moves and the camera only drifts, aims for
  under 20% and is never over 30%, and a quiet stretch over 3 s needs a reason (ours) *(check)*. Parts of the frame may stand still. Holds still get a slow arc, push or
  track, about 5 degrees a second, but a drifting camera alone doesn't count: someone has to do something.
- **The studio finish, on all new Shorts, every channel** (george, 29 Dec, after 067) *(check: FAIL from `episodes/070` and `episodes/dark/031`)*: "feel genuinely
  like a studio made it". Real textures on floors, walls and ground; one shaped light with hard shadows and darker corners; air that fits the place (rain, mist, dust
  only inside a sunbeam you can see), and none at all where it has no source; small set dressing. Faces are the richer ones: real eyelids, brows, teeth, and a new expression every 0.3-0.5 s in a
  reaction, then a hold. How: "Studio finish" in `prototypes/ricks-look/README.md`. It doubles render time. A Short already being built may finish without it.
- **The cinematic bar** (george, 2 Jan 2027: "the very top shorts are more cinematic, less blocky, better lit, better sfx and vfx (gunshot bangs, scuffed turf, etc)").
  Measured against three top Shorts, ours were too bright (middle brightness 150 against 102-112) with about half the detail. So: a low sun or one strong lamp, long shadows and real
  darks; ground with real texture, never a flat colour; a background that is full and nearly sharp, with a crowd or passers-by that react; people in real clothes with
  full-width trousers and sleeves, not bare beans on sticks; cameras from ankle to chest height that move in on the hit; and every hit, step and fall throws something
  up (turf, dust, sweat, splinters), shakes the picture and sounds big. george on the 083 test clip, same day: "amazing".
  **Particles need a real source you can see** (george, 2 Jan 2027: "be careful on floating particles - only employ them when they realistically make sense, they
  aren't always needed"): clods where a ball or boot tears the ground, dust from that spot, rain, snow, smoke from a fire. No specks drifting in open air, none off a desk or a book. How: "Cinematic bar" in `prototypes/ricks-look/README.md`. Example: `episodes/083`.
- **Characters are lit by their scene** (george chose it for all new Shorts, 29 Dec) *(check)*: tinted by the place, one darker side, a thin bright edge on
  the light's side only, a real cast shadow, never pure white. Replace the template's `setLight` line with `castLight` ("Scene light" in
  `prototypes/ricks-look/README.md`). A Short already being built keeps its light.
- **Camera height:** between knee and head by default, below the knee for moving vehicles. In seats and vehicles, part of the set passes in front of the body.
- **Every narrated action gets its own shot of it happening**, face toward the camera, nothing in the way, people big in frame (4 Dec).
- **One shot is built as the thumbnail** (30 Dec): one big face with a strong expression, the story's odd object beside it, both clear at phone size, nothing blurred
  or half off the frame, and the picture and title tell the story together. Hold it still enough for a sharp frame. Mark it in the shot plan before building.
- **Characters move all the time** and act; they never stand like statues.
- **Camera:** glides between subjects, 5-frame crossfades for a new time or place, snap zooms on key words. No whip cuts, ever *(check)*. **Blurred
  flights** between connected places are approved "if careful": a few per Short, at least 0.5 s, under 30 degrees of turn, then hold on the action.
- **Swoops between shots, for now** (george asked for a test on 083, 2 Jan 2027: "smooth camera swoops between shots rather than cuts"; the same day, before he had watched it: "if you need that
  decision, go with what feels right"). Default on new Shorts is the mix: a smooth blurred swoop of 0.5 s or more at each join, a plain cut where the camera would spin more than 120 degrees. One word
  in `swoops.json` switches a Short back (`mix`, `all`, `off`). Provisional until george has compared the versions. The "few per Short" and 30 degree limits above are for blurred flights, not these.
- **Not too bright** *(check)*: no shot lit so brightly that it looks faded (george, 1 Jan 2027, on 074's college and pitch shots: "too
  bright makes stuff look faded"). Keep real darks in every frame and strong colour; tame white walls, skies and glowing boards. `tools/check_bright.py`
  (run by qa.py) FAILs from episodes/082, WARNs before.
- **Everything has weight, on every channel** (george, 1 Jan 2027, on the chest clip `cartoon-cast-studio/weight-timing-before-after.mp4`: "that's way better. let's set this
  quality of heavy animation as standard from now on") *(check: FAIL from `episodes/082` and `episodes/dark/033`)*. People wind up before a big move and settle after it, never ease to a
  dead stop. Loads strain before they lift, lag behind the body and swing. Planted feet stay put. Dropped things fall with gravity. A hit gets a short frozen beat, then the reaction.
  Head, body and arms never all start and stop together. How: `weight.js`, "Movement with weight" in `prototypes/ricks-look/README.md`. 3D people follow the same rule, by eye.
- **Faces:** pearly, taking the scene's colour, never dazzling, never blurred. Hats over hair. Masks, glasses and helmets are fitted with `fit.js`, never by hand.
- **World of How uses the stick-figure cast only** (sticky.js, flat cast) *(check)*. Never realistic 3D people (people3d.js) on World of How. george,
  1 Jan 2027: "it's meant to be stick figures, not realistic 3D characters, we keep making this error. If we're having good success with the stick
  figures, we should stick with it." The 3D-people test is over. If another channel ever uses 3D people, its description must say: "The characters
  in this video are 3D illustrations and aren't accurate likenesses of the real people involved."

## 7. Sound
- Rich, never bare: a place bed under every beat, recorded effects on every action. No filtered noise and no ticking-clock beds.
- Voice at least 8 LU above everything else, whole mix at -14 LUFS. *(check)*
- **Never use these recordings** *(check)*: Freesound 160423 (a political rally), 691975 (copyrighted music in it), 178525 (pub with music), 400589 (a
  chanted word). Poor as cheering: 563011 (battle screams), 866009 (AI war cry), 727877 (festival). Good: 264377, 678541, 480755; 651364 for chatter,
  slowed and muffled. Read a recording's Freesound page before using it as a bed.

## 8. Before george sees it
- `python3 tools/check_rules.py EP` before the voice is made, overlap and contact checks at 0 before the full render, `python3 tools/qa.py EP --fix` with no
  FAIL after it, then look at `contact.jpg`, `legs.jpg` and `faults.jpg` yourself (`qa-video` skill). List everything put into something in `window.QA.inside`.
- **Side by side with a top Short** (george, 2 Jan 2027: "you must view, during the review process, each short as if directly comparing to a top ricks clips (or
  other creator we've examined) video. facial expressions, camera movements, scene detail, it's all super important") *(check: FAIL from `episodes/085` and
  `episodes/dark/034`)*. Run `python3 tools/side_by_side.py VIDEO.mp4`, open every sheet, and write `EP/review.md`: a `Reference:` line, then FACES, CAMERA, SET, LIGHT,
  IMPACT and BODIES, each `ours`, `level` or `theirs` and why. Be harsh. Every "theirs" is fixed first if it can be; more than two and it doesn't go out.
- **Upload note:** title, description, 3-5 hashtags in the description only (never in the title), suggested slot. Description: the closing question,
  "Sources:", the disclaimers above, and the credits from `A.creditLines()` plus, by hand, those of models baked into a set.
  `python3 tools/check_rules.py EP --notes NOTE.md` checks it.
- **Title:** a stranger gets the story from it alone, in plain words, and it holds every slug word so the upload links itself. Never name a podcast in it.
  Keep it short, about 5-9 words, and where the story allows put two things together that don't belong ("He Paid For Planes With Puddings", george's own, 30 Dec).
- **Thumbnail: a clean still from the video, with every Short** (george, 30 Dec: "thumbnail and title is important as on the main feed shorts appear and people
  have to choose to watch them or not") *(check: FAIL from `episodes/078` and `episodes/dark/032`)*. Left alone, YouTube picks a frame with half a caption on it.
  Render it with `tools/thumb_still.cjs` (no caption word), save it as `/mnt/project-files/gary-tries-it/thumbnails/NNN-slug-thumbnail.jpg` (`sluth-NNN-...` for
  Sluth), and put a `**Thumbnail:**` line in the note. george uploads it in YouTube Studio: Content, the Short, Edit, Thumbnail, Upload. It can be changed later.
- **Never generate thumbnails** with an image model or as a separate design. For a long-form, give three layout-only prompts based on real winners in the niche.
- **Storage:** after delivering, delete the oldest video of that channel that is already POSTED (check the channel), and keep its note. Never delete an unposted one.

## 9. World of How and Moss Films
- **World of How leans into sport** (george, 2 Jan 2027: "since sports shorts are doing well for us, let's lean in. anything vaguely sports adjacent"; "i don't think we have to
  own a specific sport"). New builds come from the SPORT FIRST table in `writing/sports-shortlist.md`, moving between sports. Finished non-sport Shorts still go up, after the sport ones.
  Going fully sport and renaming the channel wait for george. Follow-ups to a non-sport hit are still allowed.
- **Two kinds of sport story, compared as a test** *(check, from `episodes/085`)*: `experiment.vars.story_kind` is `odd_habit` (a strange thing players really do, shown in one tense moment, laughed at, then
  explained) or `true_story`; `experiment.vars.subject` is `sport` or `other`. Build about half of each until 8 of each have been up 72 hours, then compare middle views. An odd habit may
  sit in a made-up match, if the trick is real, nobody in it is a real person, `story_truth` is `made_up_match` and the description says the match is made up *(check)*.
- **Pacing for sport Shorts** (ours, 2 Jan 2027: six Stick Wicket Shorts timed, plus our own viewer curves; george: "it's more to do with ideas and potentially cadence of the story").
  It applies to both kinds and wins over the section 4 spine where they differ. Patterns from a small sample, so judge them with the `story_kind` test:
  1. **Strange act in the first line and frame, stakes by about 0:10.** Then only forwards: no date, place or "minutes earlier" after the opening *(check: WARN)*. Ours that stepped back kept 63-67% of
     viewers at 20 s (046, 049, 053); 040 and 055 kept 83%.
  2. **About three tries under a shrinking countdown** ("six off three", "two to go"): it fails, fails worse, then works, with the score back on screen after each. Pick true stories that already hold
     repeated tries; never add one that didn't happen. Only a made-up match may invent them.
  3. **Somebody laughs or doubts after each try**, 2-4 s, and is then proved wrong.
  4. **The result waits until about 85-95% of the way through.** In his weakest it was known by 68%.
  5. **The explanation takes about 7 s**, just before or after the result. Ours has started 17-29 s from the end.
  6. **Stop within about 6 s of the result**, closing question included.
  7. Linked sentences of 11-17 words ("so", "but", "and") at 3.5-4.1 words a second. Call people "the captain" or "the keeper" unless the name matters.
- Title test: would a stranger get it, and want it, from the title alone? One impossible moment, one held question.
- Keep at least 6 checked stories ahead in `writing/sports-shortlist.md`; check `episodes/` and `writing/fish-used.md` so nothing repeats.
- Take the arms from `python3 pipeline/experiments.py assign N` and record them in `experiment.vars` with `channel`, `length_s`, `quiet_pct` and the
  content variables in `writing/experiments.json`. 3-6 tests at once.
- The Fish fact list is private: never in this public repo. A story from it says "Fact rabbit-hole inspired by No Such Thing As A Fish (episode #N)."
- The batch 046-055 is judged at 3,600 views by day 7; if none passes, change the idea, not the look.

## 10. Sluth
- One person or small crew to root for or be shocked by, against a big system, with a trick a 12-year-old can follow. Skip jargon-heavy stories.
- The trick is on screen by 0:20, with no admin or backstory before it. At most 3 big numbers. One home set, at most 3 other places, and a hero prop or
  screen that shows the trick, the score and the stakes.
- Bright and saturated, big faces at emotional beats. Calm camera: slow arcs and glides, shots of 1.5 s or more, never shakes. Calm is not still:
  the motion rule applies, and in 026-029 nothing happened for 37-48% of the time.
- Two or three signature sounds from the story's own world, growing as it goes, and near-silence before the turn.
- "Further listening: Darknet Diaries, episode N" in the description when it gave the lead. A security tip only where it fits.
- Its own tests are in `writing/sluth-experiments.json`. The `look` and `length` tests there are over (george chose the goalie style on 28 Dec; no target length).

## 11. What we know about getting past 1,000 views (research, 28-29 Dec; patterns, not proof)
- None of 400+ Shorts stuck near 1k reached 5k after two weeks. 39 of 45 channels that broke out had a Short at 3 times their normal shortly before.
- After a first hit, about 1 Short in 4 passed 10k, against 1 in 14 before. 11 of 23 channels that kept posting had another 50k+ Short within a
  month, against 4 of 22 that slowed down.
- So judge the new style after 20-30 Shorts by how often one does well, not by the average, and don't start a new channel over one flop.
- Our one escape, 040 (longest baseball game, 7.5k), had a simple idea everyone knows, a record in the title and a mostly American first audience.

## 12. Retired: don't bring these back
Second person and Gary as the default; "at least one survives" and "one absurd, one life change a day"; HOW LONG UNTIL YOU DIE hooks; rewinds; "You
survived / You died"; length targets of 25-31 s, 55-60 s or 1:50-2:10; music on World of How; Kokoro or Qwen narration; Thaddeus and Wyatt as narrators, and Michael on new Moss Films Shorts; the lowpoly, cel, storybook, paper,
noir, news, smol, vivid-card, plain sticky and noir-toon looks for Shorts; the Fish list as the only source; US-mainstream sport first; the pause at 5 (or 3)
unposted; "up to 3 a day"; evenly lit characters; flat untextured sets and plain faces (since 29 Dec); generic calls to action; generated thumbnails; realistic 3D people on World of How (1 Jan 2027).

## 13. Changing a rule
1. george says something new: change the rule HERE, in place, with the date and his words if they are short. Delete what it replaces and add it to section 12.
2. If it can be checked, change `tools/check_rules.py` or `tools/qa.py` and its test in `tools/tests/` in the same commit.
3. Say the rule once. Other files point here. Scheduled prompts hold no copies of rules, and project memory only the headlines.
4. Unsure which of two instructions is current? The newest one from george wins. If you can't tell, ask him.
