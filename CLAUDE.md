# Gary Tries It: daily episode run

This repo makes one vertical YouTube Short per day and one landscape long-form video per
week. See README.md for the pipeline. The scheduled runs follow these steps exactly.

## YouTube (both runs)

`pipeline/youtube.py` needs YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN in the
environment. If `python3 pipeline/youtube.py check` says they are missing, skip every
YouTube step and just deliver the file. Never print or commit these values.
- Before writing: `python3 pipeline/youtube.py stats` and `python3 pipeline/youtube.py comments 5`.
  Read `episodes/analytics.json` (views, averageViewPercentage, retention curve per video,
  joined to each script's `experiment`) and say in the LOG which knobs correlate with
  better retention. Add good viewer suggestions from `episodes/comments.json` to `ideas.md`.
  Commit analytics.json and comments.json.
- After rendering: only if `YT_UPLOAD_ENABLED=1`, upload. Shorts: `--publish-at` the same
  day at 17:00 Europe/London (as UTC ISO). Long-form: Saturday 16:00 Europe/London. Commit the
  episode's `youtube.json`. Otherwise george uploads the file by hand; `stats` then links
  his upload to the episode (and writes its `youtube.json`) by slug words in the title or,
  failing that, by video length. If two episodes are ambiguous, link by hand:
  `python3 pipeline/youtube.py link EP VIDEO_ID`.

## Daily episode procedure

**Quality over quantity (george, 2026-11-26 18:31):** "having a higher quality threshold is really
important ... I'm happy to reduce the number we put out". Every Short must clear the quality bar in
step 6 before it is delivered. If one doesn't, fix it or drop it and deliver fewer that day; say in
the post which concept was held back and why. Never ship a weak Short to hit the count.

**Look guard (george, 2026-12-02: "why don't the daily vids have the same quality upgrades from our research and work
on the pirate video? we should ensure this will happen going forward"):** every Short uses the RICKS LOOK
(`prototypes/ricks-look/`, README there; template `episodes/023-borrowed-ammo`): the pirate hats sticky look rebuilt
against measured Ricks Clips frames (sRGB colour chain, world line art, depth of field, two-tone light, Ricks characters,
held shots with snap zooms, glides and crossfades, effect sprites). `tools/qa.py` FAILs a Short from 026 on whose page
drops any of it. If `prototypes/ricks-look/look.js` or the 023 template is not on main, make no Shorts that run (do the
analytics steps only) and tell george. Never fall back to the plain sticky look (021/025 chain), the smol look or any
older look below.

**Shorts per day: enough to fill 3 posting slots a day, 12:00, 15:30 and 19:00 London (george, 2026-12-28: "a new era";
build every day whether or not earlier Shorts are posted; there is NO backlog pause any more, and Shorts from 045 and
earlier don't count). Quality still wins: a day with fewer good Shorts beats a weak one. Every Short uses the approved
idea (something everyone knows, undone by one strange rule, trick or loophole) and is checked against stories already
used or being built (episodes/, `writing/sports-shortlist.md`). Keep a researched queue of at least 6 stories ahead
of the builds in `writing/sports-shortlist.md`, with a mix of subjects (rugby, football, cricket, F1, everyday life, not
all American). A 20:00 London scheduled task nudges george when a slot was missed while a finished Short waited.

**Opening rules (george, 2026-12-28, after the goalie Short's opening "didn't hook at all"):**
- The first frame shows ONE person, close enough to read, already doing the strange thing to one clear object, taken
  from the story's peak. Never open on background or a general fact. By 3 s the picture shows the act or its result.
- The first line is one sentence of about 8-17 words (the measured Ricks hook is 8-14): the act plus its contradiction,
  no names, dates or places, in words a 10-year-old with no knowledge of the subject understands first time.
  Good: "This man's job was getting hit in the face. And his boss wouldn't let him wear a mask."
  Rejected: "One goalie. No spare. And he won't play." (too abstract).
- The second line raises the stakes. It never restarts the story with a date or place.
- Before building, write three or more openings and pick the one someone with no interest in the subject would stop
  scrolling for; record them in `experiment.openings_considered`.
- Explain any sport rule a non-fan needs, in one plain line with an on-screen graphic (george worries about UK viewers).
The "You see," spine is a baseline (it shows up in hits and flops alike), not what makes a winner.
**Spoken lines (george, 2026-12-28):** when someone in the story says something ("No mask, no game"), the character
says it on screen, with a moving mouth (sticky.js mouthTrack) and their own voice, separate from the narrator
(`voices` per speaker; see README "Speaking characters"). Write such lines as dialogue beats, not narration.
**Blurred camera flights (george, 2026-12-28: "looks really good, not dizzying. if careful, it can add dynamism"):**
use a few per Short (~0.6 s motion-blurred flights) where they carry the viewer between places, then hold still on the
action. Record `transitions: blur_flights`. Reusable code from thread "Try blurred camera flights clip".

Each run repeats
steps 2-7 once per Short: every one a different concept with its own episode number, its
own experiment knobs (vary them across the day's Shorts so each run tests several ideas),
then deliver them all in one post (step 8),
in the order george should upload them, with a suggested upload time for each, spread
in the 3 slots (12:00, 15:30, 19:00 London; the `post_time` arm picks which).

1. `./setup.sh` (idempotent; downloads the free Kokoro TTS model if missing).
2. Read `episodes/LOG.md` and `ideas.md`, then run the experiment loop (george, 2026-11-25:
   "everything should be experimented with until the data aligns on viral formats"):
   - `python3 pipeline/experiments.py report` (after `youtube.py stats`) writes
     `episodes/experiments-report.md`: every variable's arms scored on views, avg % viewed,
     subs and comments per 1k views, and early retention. Commit it.
   - Judge each active test in `writing/experiments.json` by its `rules` (enough videos, old
     enough, a clear margin). When one is decided, move it to `decided` with the winner, date
     and numbers, make the winner the default here or in the code, and start a new test from
     `backlog` (build what its `needs` says) or one you invent. Keep 3-6 tests active and keep
     adding ideas to the backlog: hooks, pacing, captions, music, sound, cameras, length,
     labels, titles, formats, camera moves, set density (not the overall look: locked to the Ricks look). Write one line in the LOG on what changed and why.
   - After a winner is set, about 1 Short in 5 still tries a non-default arm (explore_share).
   - **3D people test (george's yes, 2026-12-28):** when `character` is assigned `model3d`, the cast is rigged 3D people
     (`prototypes/ricks-look/people3d.js`, "3D people" in the README there); everything else stays the Ricks look. Pick a
     fact that suits them (modern people), or use the flat cast and record `flat_only`. A test, not a new default.
3. `python3 pipeline/experiments.py assign 3` gives each of today's Shorts its arms for every
   active test (balanced so the least-tested arms run first). Use them exactly; they vary
   several knobs at once on purpose, and the report compares each variable across many videos.
   Then pick the next idea. **Theme (george, 2026-12-28): the strangest things that ever happened in sports Americans
   already love** (baseball, football, basketball, hockey, golf, boxing), building on 040 baseball, our one Short that
   escaped ~1k views. Test every idea: a stranger gets it from the title alone. Hold one question the viewer needs
   answered until the end; show the impossible moment in the first 3 s and say it in under 10 words. **Sources
   (george, 2026-12-28): any source, not only the Fish list**, but every claim is still checked against original
   sources and credited. Shortlist: `writing/sports-shortlist.md`. The No Such Thing As A Fish fan fact list
   is still a good lead source: `/mnt/project-files/gary-tries-it/research/fish-master-fact-list.csv`
   (~1,890 one-line facts by episode; if the file is missing, read Google Sheet
   `1f8ITcZz8DfrTDVwY5f1gOphq4wjEu3VJvVqZ1SSjSWU` with the Google Drive connector). Start with the
   unused rows of the shortlist in `writing/fact-catalogue.md`, then scan the list for facts
   that become a "you" premise (body, animals, space, science, survival, a real experiment).
   Each row is only a lead: find the original study or report and source every claim yourself;
   drop it if it doesn't hold up. Never copy their wording, transcribe episodes or use their
   audio, and keep the list itself out of this public repo. Log every fact you use (or reject
   and why) in `writing/fish-used.md` so none repeats. Gary does NOT have to die:
   at least one Short per day ends with him surviving or better off. Never repeat a concept.
   No poo/toilet topics. Move the idea into the log.
4. Write `episodes/NNN-slug/script.json` (next number) with the `write-short-script` skill
   (`.claude/skills/write-short-script/SKILL.md`; read `writing/competitors.md` once per run):
   research sourced facts first, choose the ending, viral explainer arc, self-score.
   Rules from george:
   - **Viral script structure (george, 2026-11-29 23:16: "we should follow the same viral script structure with
     oxymoronic opening, payoffs etc."):** every Short follows the Ricks Clips spine in section 3 of the skill:
     paradox/oxymoron hook stated as fact, setting, escalation (story and stakes, explanation held back), a mystery
     question, the "You see," pivot to the mechanism, an everyday analogy, and an ironic payoff that ends the video
     on its last word. About 3.6 words/s, sentences of 11-15 words, no dead air.
   - Beat 1 is a hook beat (`"hook": true`): the paradox line in the first 2-4 seconds, e.g. "They
     buried a man alive with a bell tied to his finger." or, for a "you" premise, "Put two magnets in
     your mouth and a surgeon has to cut them out of you." On-screen label like `BURIED *ALIVE*` (`*word*` turns red).
     **Hooks must carry the content (george, 2026-11-26 20:20):** our facts are the edge, so the
     hook is a bold claim or challenge to "you" over the most striking image, never a soft yes/no
     question about a fact ("Did Darwin invent the office chair?" was too weak). Follow the rules
     under "Hook strength" in the `write-short-script` skill.
   - Narrate in second person ("you") throughout. Gary is the on-screen avatar of "you".
     **Exception (george, 2026-11-25): Shorts don't have to be the Gary/"you" format.** When a
     fact isn't about something "you" do (an animal, a place, a historical event, an object),
     tell it straight without Gary: set `"noGary": true` in script.json (or `"gary": {"hide": true}`
     on single beats), keep the same Ricks look (see below), and build the new people, animals,
     props and sets the story needs. Still a hook to the viewer in the first 2 s,
     a cold open, sourced facts and an escalating arc; the ending skips the ghost/"You died"
     line and closes on the payoff plus the assigned CTA. Record `format` (gary_you / no_gary)
     in `experiment.vars`. Use it where it fits the fact, not as a quota.
   - Time labels escalate where the story has time jumps: DAY 1, WEEK 1, MONTH 1, YEAR 1...
   - Facts must be real, with sources in `experiment.facts`; one myth-bust beat is good.
   - Every Short needs a real "wait, what?" fact and a real arc with a turn (see the skill).
   - Last beat: the ironic payoff line over the payoff image, then the CTA question (see Ending CTA below).
     The old lowpoly ghost/void scene is retired.
   - **Ending CTA: a question about THIS video (george, 2026-12-08: "the ctas are pretty lame. they should ask a
     question that gets people to engage with the video rather than finding out what they wanna know next").** The
     last line, after the payoff, is a short question about the story just told that anyone can answer in a comment:
     specific to the video, one sentence, no "follow"/"subscribe"/"what you want to know next". Never the old stock lines
     (shenanigans, follow, comment_next) and never no CTA. Two arms are tested (assigned by `experiments.py assign`):
     `would_you` puts the viewer in the story's choice ("Would you have drunk the brown water?", "Would you have
     jumped in to save your dog?") / `pick_side` asks for a verdict or a side ("Genius or reckless? Tell me in the
     comments.", "Hero or idiot?"). The voice lint still applies; keep it under about 3 s.
   - **Music**: none. george (2026-12-28): "i thought none of the videos had music... yes let's drop it". Shorts use
     sound effects and ambience only: set `"music": {"mood": "none"}` and mix the music stem at 0. With no music to
     fill gaps, keep an ambience bed under every beat (crowd, room tone, weather) so nothing sounds bare. The old
     music test (epic/hype/suspense/chiptune) is decided in `writing/experiments.json`.
     Narrator arms include female and softer voices (george, 2026-11-25): af_heart, af_bella,
     af_nicole (soft) and bf_emma alongside the male ones.
     **Narration is Chatterbox "michael" (george, 2026-11-28):** Chatterbox cloning a Kokoro am_michael clip
     at calm settings (his favourite from voice-tests), run on GitHub: put the episode folder in
     `chatterbox-request.txt` and push; `.github/workflows/chatterbox.yml` runs `tools/chatterbox_voice.py` and
     publishes voice.wav + timeline.json to the pre-release `cbvoice-<slug>-<run id>`. Download both into the
     episode, write that tag into `EP/voice-release.txt` (the template `audio.sh` fetches the voice from it on
     the render runners) and commit timeline.json. Character lines ("speaker") clone their own Kokoro voice from
     `voices` and get a moving mouth. Pacing: `cb_speed` (default 1.12). Kokoro (`pipeline/tts.py`) is only a
     quick local draft voice for building shots. Spell everything out as spoken (lint runs first). Likewise `voices.narrator`, `speed`, and the hook wording for `hook_form` (the hook still
     speaks to the viewer in the first 2 seconds).
   - Record `experiment.vars`: every assigned arm plus `ending` (dies / survives / better),
     `premise` (life_change / beneficial / absurd_event / true_history) and `style`, and fill
     the LOG's Ending / CTA column.
   - **Length: no target (george, 2026-12-28): "it should just be however long it needs to be in order to convey the
     story".** Don't pad to a minute and don't squeeze the story; cut any beat that doesn't move it. Record the length
     (seconds and words) in `experiment.vars.length_s` and the LOG.
   - Cold open: beat 1 shows the strangest moment while the paradox is said; then the story runs forwards.
   - Mix in single absurd-event premises ("What happens if you're bitten by 10,000 snakes",
     "you swallow a magnet") alongside life-change ones; at least one of each per day. For
     an absurd event, time labels run SECOND 1, MINUTE 1, HOUR 1, DAY 2. Hook label can name
     the premise (e.g. `1,000 BEE STINGS. *THEN WHAT?*`) instead of HOW LONG UNTIL YOU DIE.
     Episode 006-bee-stings is the template.
   - Suggested YouTube titles must name the premise in plain words ("What happens if you sit
     down all day?"), never vague ones like "would you actually survive this long?". No "times died" counter on screen (george: clutter); it is off
     by default, so don't set `hud.counter`.
   - The `"experiment"` object also notes anything else deliberately different (setting,
     camera style, a one-off idea) and the hypothesis behind it.
   - **The Shorts look is the RICKS LOOK (george, 2026-12-02; it carries everything from the pirate hats sticky look,
     2026-11-29, plus the measured Ricks Clips research of 29-30 Nov; long-forms keep their own styles).**
     Template: `episodes/023-borrowed-ammo` (`ammo.html` sets and shots, `rend.cjs`, `score.py` + `mixep.py` +
     `audio.sh`, `sheet.py`). Shared modules and the full must-keep list in `prototypes/ricks-look/README.md`:
     `look.js` (srgb, ink, lens, grade neutral, sat 1.08), `tone.js` two-tone light with a per-shot sun cheat,
     `sticky.js` Ricks characters (big pure-white flat head, small eyes, faces slide toward the turn, bean torso,
     long thin limbs, hats over hair), `cam.js` camera grammar, `fx.js` effect sprites (10-20 a minute), `kit.js`,
     `props.js`, `interiors.js`, `nature.js`, `modern.js`, `ship.js`, `flags.js`, `assets.js` (CC0 models).
     **Detailed models (george, 2026-12-28: "models for storefronts, vehicles, props, literally ANYTHING would help improve our
     fidelity"; "if it's overly high fidelity that's still ok"):** before building a vehicle, building, street or prop by hand, look in
     `prototypes/ricks-look/models/catalog.js` (166 models, `A.loadModel(name)`, "Model pack" in the README there) and use it where it
     fits the story. Paste `A.creditLines()` into the video description (CC-BY credits are a licence condition). Missing something?
     Add it with `tools/model-pack/README.md`.
     **Anything worn on the head (mask, helmet, glasses, hat; george, 2026-12-28: "the masks just don't fit the face"):** fit it with
     `prototypes/ricks-look/fit.js`, never by hand, and check it at every head turn with `fit-test.js` ("Things people wear" in the README there).
     **Characters speak their own lines (george, 2026-12-28: "if someone is saying something, we can have them actually say it"):** on screen, own voice,
     moving mouth; the narrator only sets it up. How-to: "Characters who speak their own lines" in `prototypes/ricks-look/README.md`.
     **Blender-baked sets (george liked the first ones, 2026-12-28):** ready sets and how to use or build one are in `prototypes/blender-sets/README.md`; copy
     `episodes/045-goalie-mask`. Models baked into a set need their credit lines added to the description by hand.
     Rules george set while iterating it:
     - Characters MOVE ABOUT all the time: never stand like statues. Use `c.place()` (weight shift and look-around
       turn on standing poses) and `c.walkTo()` for walks and runs in most shots.
     - Camera: held shots with a slow push and snap-zoom bursts on key words, smooth glides between subjects and
       5-frame crossfades on place or time changes. NO whip cuts (george 2026-11-30: dizzying; `CAM.limitWhips(S, 0)`).
       **Motion-blurred camera flights** between places in one connected set are approved (george 2026-12-28: "looks really good, not
       dizzying. if careful, it can add dynamism to the vids"): use `prototypes/ricks-look/flights.js` within the limits under "Camera
       flights" in the README there. An option where the story moves through connected places, not a quota.
     - Sound is rich, not bare: ambient life under everything (crowd, birds, creaks, bells, diegetic
       singing or tunes where they fit) with effects only a little under the narration. Template levels:
       effects `0.24*tanh(fx*0.15/0.24)`, beds x0.55, no music; voice about 8.5 LU on top.
     - Ending lines must read naturally (a list of titles like "Pirate, hat thief, pirate hunter" sounded wrong).
     Copy the template folder to `episodes/NNN-slug/` and build new sets, characters and shots; follow the
     `make-set-video` skill. Record `"look": "ricks"` in `experiment.vars`. Do NOT use the plain sticky-look chain
     (`prototypes/sticky-look/sticky.js` characters, the 021/025 renderer), the smol look, `web/lowpoly.js`,
     storybook, paper, cartoon, noir or news for Shorts any more.
   - **Build fast with parallel agents (george, 2026-11-30: "if building is the bottleneck let's parallelise through
     agent deployment"):** push the script for the Chatterbox voice first and build while it runs; split the build
     across Opus agents (never Fable), one owner per file: new reusable sets/props in `prototypes/ricks-look/`, shot
     builders for parts of the page, and one for `score.py` + `mixep.py` + `audio.sh`. Review their stills as they land.
   - Gary is optional in this look: "you" is the viewer, played by a big-head character when the
     story is about something you do; history and animal facts are told straight. Keep the strong
     "you" cold-open hook (bold claim over the most striking image), escalating labels, sourced
     facts and the assigned CTA. Length is whatever the story needs; don't pad.
   - **Faces and sets (george, 2026-11-26):** keep the pearly-white faces we already use, and make
     scenes super detailed with angular environments (strong shapes and hard edges, layered detail
     at every distance). See the `make-set-video` skill.
   - **Effort goes to quality (george, 2026-11-26):** one excellent Short beats three average ones.
     Start with the strongest idea and finish it through the quality gate before starting a second;
     deliver a second or third only if each also clears the bar.
5. Build the sets, characters, props and shots the story needs in the episode's own page (copied
   from the 023 Ricks-look template). Add any new reusable pose or character feature to
   `prototypes/ricks-look/sticky.js` (props to `props.js`, hats to `hats.js`, sets to a module there) so later Shorts get it too. Render stills with the page's
   `rend.cjs stills t1,t2,...` and a contact sheet with `sheet.py` (one still every 1-2 s), and run
   `node tools/check_overlap.cjs EP/page.html` (the template already sets `window.QA` and
   `window.NODRAW`): 0 overlaps before the full render. Big heads need about 1 m between people.
   Also run `node tools/check_contact.cjs EP/page.html`: 0 contact faults (george, 2026-12-28: legs through bedsheets, chairs or
   walls, and objects that stick out of the container they were put into). List everything the story puts into something in
   `window.QA.inside` (`[{ item, container }]`), or the check can only guess.
6. Narration must spell out exactly what is spoken (george, 2026-11-26: "Mt. Gox" was read as a
   sentence end): no abbreviations with periods, digits, symbols or bare acronyms, and phonetic
   `pronounce` entries for names. `tts.py` runs `tools/lint_voice.py` first and stops on errors.
   Voice and soundtrack with the template's `audio.sh EP` (Chatterbox voice from `voice-release.txt`, score,
   recorded sfx, loudness), then render stills across the whole Short and look at them. Fix anything broken (overlaps, missing props, text off screen) before the
   full render. **Quality bar** (george, 2026-11-26): the successful channels look high
   fidelity and vibrant and NEVER show an asset that looks unrealistic, only stylised. Check
   every still: colours rich and saturated, lighting that shapes forms, detailed sets, every
   prop and creature clearly readable as what it is in one consistent stylised look (no blobs,
   placeholder boxes, mismatched photoreal pieces, broken proportions). If anything fails,
   improve it or drop the Short. Then the
   full render on 8 GitHub runners via `render-set-request.txt` (see "Set videos" below and the
   `make-set-video` skill); render locally only if Actions fails.
   Then the **quality gate** (`qa-video` skill): `python3 tools/qa.py EP --fix` must have no FAIL, and
   you review its contact sheet (`EP/qa/contact.jpg`) and the leg and fault close-ups (`EP/qa/legs.jpg`, `EP/qa/faults.jpg`)
   against this bar before delivery.
7. Append a row to `episodes/LOG.md`, commit the script and any code changes to `main`
   (never commit .mp4/.wav), push.
8. Deliver (only after the quality gate passed): copy the video to `/mnt/project-files/gary-tries-it/NNN-slug.mp4` and post it
   to george with a suggested YouTube title, description and 3-5 hashtags (and the
   YouTube link plus publish time if it was uploaded). The description ends with the credit
   line "Sources: ..." with the sources from `experiment.facts`; when the idea came from the Fish list, put
   "Fact rabbit-hole inspired by No Such Thing As A Fish (episode #N)." before it. Never put the podcast's name in the title.

## Set videos (one-camera 3D sets)

For a video told inside one big three.js set (approved template: `prototypes/archimedes-claw`,
george 2026-11-25), follow the `make-set-video` skill (`.claude/skills/make-set-video/SKILL.md`).
Full renders go to 8 GitHub runners at once via `render-set-request.txt` (free on this public repo).

## Weekly long-form procedure

Format (from the long-form research doc https://claude.ai/artifact/JfZqN3nrHeE5yjaG4FtqZX):
landscape 16:9, more educational. Alternate weekly between:
- "What would happen if...": a big scenario told to "you" (e.g. we discover life on another
  planet) in time-jump chapters (DAY 1 ... YEAR 100), real science, Gary as you.
- Ranked countdown, "How fast would you die...": 8-12 entries ranked slowest to fastest,
  each a mini-scenario with its own label (`#10`, ... `#1`). No death counter on screen.
Length is flexible, roughly 6-12 minutes; stop when the idea runs out, don't pad.

1. Same setup and YouTube stats as the daily run. Read `episodes/long/LOG.md` and `ideas-long.md`.
2. Create `episodes/long/NNN-slug/script.json` with `"format": "landscape"`. Rules:
   - First 15 seconds: hook beat (`"hook": true`) asking the viewer the big question and
     promising the payoff; then a quick preview of the craziest moment.
   - Chapter beats use `"card": {"title": "CHAPTER 2", "subtitle": "..."}` (a short beat that
     just reads the chapter name), then several beats with time labels.
   - Second person throughout; facts real; vary scenes and cameras every 2-3 beats
     (push, face, table, pan, wide, orbit, low).
   - End with a payoff, then "Subscribe, and comment what Gary should try next."
   - Add new rooms/props in `web/scene.js` as needed (expect 2-4 per video).
   - `experiment` object as for Shorts.
3. Voice locally (`tts.py`), render stills across the whole video and check them.
4. Render on GitHub Actions: write `episodes/long/NNN-slug` into `render-request.txt`,
   commit with the script and push; that push starts `.github/workflows/render.yml`.
   Find the run with `gh api repos/Haystax101/youtube-videos/actions/runs --jq '.workflow_runs[0]'`,
   wait for it in a background command (a 10-minute video takes roughly 2-3 hours), then
   download the video from the pre-release it creates (tag `render-NNN-slug-RUN_ID`):
   `curl -sSL -o EP/video.mp4 https://github.com/Haystax101/youtube-videos/releases/download/TAG/video.mp4`
   (`gh release download` uses GraphQL and fails here). The workflows prune render pre-releases
   but always keep the 12 newest and anything under 24 hours old, so download within a day;
   Claude sessions cannot delete releases.
   Measured speed on Actions: about 16 s of render per second of 1080p video.
   (`gh workflow run` and GraphQL are not available from Claude sessions.)
   If Actions fails, render locally with `--workers 4` instead.
5. Run the quality gate (`qa-video` skill) on the downloaded video. Log a row in `episodes/long/LOG.md`, deliver to `/mnt/project-files/gary-tries-it/long/`
   and post to george with title, description (with chapter timestamps from
   `timeline.json` card beats) and tags; upload if enabled.

## Sluth daily dark Short

Sluth (YouTube channel UCJZDiv9Ym9TY-hrdy9yzTXg) is george's darknet true-story channel. Daily since
george's go-ahead on 2026-12-02: **one Short a day, a second only if both clear the quality gate**; george uploads
by hand. Quality over quantity: if the day's Short fails the bar, fix it or deliver nothing and say why. None of the
World of How rules above apply here (Fish facts, experiments.json, Gary, CTA arms) except the new style below.

**New style (george, 2026-12-28: "can we work on this new style but for sluth? with same adjustments of improved hooks
and stuff. so basically same videos, just darknet related. needn't be limited to darknet diaries"):** every Sluth Short
is built like World of How 045 goalie: template `episodes/dark/026-cheese-photo` (page copied from
`episodes/045-goalie-mask/mask.html`, `shots.js` with `build(X)`, Sluth `score.py` + `mixep.py` + `audio.sh`); sets
baked in Blender (`prototypes/blender-sets/`, bpy runs in the cloud; commit the baked `sets/<name>/`; reuse flat2020,
copsroom, crowncourt, nycloft, uscourt, countyjail, hackerden); characters speak their own short lines in their own
Chatterbox voices with moving mouths (dramatised, never presented as real quotes: say so in the description); the
World of How opening rules apply (first frame ONE person close up already doing the strange thing, first line one
plain sentence of about 8-17 words with no names, dates or jargon, the act on screen by 3 s); lots of motion, careful
blurred flights allowed. Sluth keeps its music (george: leave it as it is for now). Stories: darknet and cybercrime
from any source, mixed (not only casinos). Length is whatever the story needs. Never use the CC0 crowd recording
160423 (a political rally) or 691975 (stadium music). The steps below still hold where they don't conflict.

**A/B tests (george, 2026-12-27: "i expect you to a/b test going forward. sluth vids might need to switch to our
enhanced graphical style from woh"):** every Sluth Short takes one arm of each active test in
`writing/sluth-experiments.json` (least-tested arm first, ties alternate), including `look`: `sticky_007` (step 4
below) or `woh_ricks` (the World of How Ricks look, `prototypes/ricks-look/` + template `episodes/023-borrowed-ammo`,
keeping Sluth's calm camera, bright staging and hero trick screen). Record the arms in script.json `experiment.vars`
and the LOG row, name them in each stats line, and judge tests by that file's rules (move a decided test to
`decided`, start one from `backlog`). Where an arm conflicts with steps 3-4 (length, hook, look), the arm wins.

1. Stats: our YT_* token is World of How's, so read Sluth's PUBLIC numbers (views, likes, comments, age) with the Data
   API (`pipeline/youtube.py` `token()` + `get(API+'/channels'|'/playlistItems'|'/videos', ...)`, channel id above) and
   append one dated line per video to `episodes/dark/stats.md`. Say in the post which Short is ahead and why you think so
   (label guesses as guesses). Match uploads to episodes by title. When Claude in Chrome is available (george is
   signed in to Sluth's YouTube Studio), also read each Short's stayed-to-watch, average view duration, % viewed and
   "still watching at 0:30" from `studio.youtube.com/video/ID/analytics/hub_engagement` and add them to the line.
   **Read `writing/sluth-formula.md` before writing** (why the jackpot Short won; its rules bind steps 2-4).
2. Pick the story from `writing/dark-ideas.md` (top of the queue first; move it to Used). Leads: Darknet Diaries
   episodes (darknetdiaries.com transcripts, leads only) and recent cases. Source every claim yourself from court
   records, DOJ press releases and serious reporting; never copy DD wording or audio. Allegations stay "allegedly".
   Big, plain topics beat niche ones (dark web, hackers, heists, casinos, scams). Prefer one protagonist the viewer
   roots for against a big system, with a trick anyone can follow (sluth-formula.md); skip jargon-heavy stories.
3. Script `episodes/dark/NNN-slug/script.json` (next free number): 1:50-2:10, cold open on the most dramatic
   moment with a paradox hook of at most 2 sentences (no numbers, places or jargon), the trick on screen by 0:20 (no
   admin or backstory first), chronological story with a turn, at most 3 big numbers, a small security
   takeaway only where it fits, ironic last line, then a CTA that is a short question about this story that
   viewers can answer in the comments (e.g. "Would you have trusted the banker?"); never "what do you want to know
   next" or "follow for more" (george, 2026-12-08: those CTAs are "pretty lame"). Spell everything as spoken (lint). Narration is Chatterbox
   "michael" (`"narrator_engine": "chatterbox"`, `cb_speed` 1.12) via `chatterbox-request.txt`, as in 007-courthouse.
   Check names by ear with sherpa ASR. Push the script for the voice first and build while it runs.
4. Look: george prefers the fidelity of `episodes/dark/007-courthouse` (thinner-bodied characters, better thought-out
   scenery; 2 Dec), so that is the template (court.html sets and shots, sets.js, rend.cjs, score.py + mixep.py +
   audio.sh, sheet.py). Stage it the way `002-video-poker` (best Short, 3.5k views) was staged: bright saturated
   lighting (no dim rooms), big faces filling the frame at emotional beats, chunky readable captions and screens.
   The older noir-toon family (`004-stuxnet`, `002-video-poker`: src/ parts + `build.sh`, `chars2d.js`) stays
   available; if you use it keep the overlay canvas `willReadFrequently` + pixel-fill fix (or label cards flash). Characters must act, not stand still;
   bustling scenes (george on 007). One home set plus at most 3 other places, and a hero prop or screen that shows
   the trick, the score and the stakes (the poker screen). Camera calmer (george, 2 Dec: the latest Short felt "too
   fast paced" and disorientating): held shots with slow pushes, glides, crossfades only for place or time changes,
   no whips or shakes, shots of 1.5 s or more except deliberate bursts. Sound: 2-3 signature sounds from the
   story's world used as escalating motifs, a place bed under every scene, a themed cue per scene, near-silence
   before the turn (george agreed the SFX were "not intriguing"). Tone-built or recorded SFX, never filtered noise.
5. Render on 8 GitHub runners via `render-set-request.txt` (make-set-video skill), or locally with `RENDER_GL=swiftshader node pipeline/render_set.cjs EP --workers 4` when runners are scarce (~27 min per minute of video; to fix shots, delete only those 2 s chunks and rerun). Quality gate: `qa-video` skill,
   `python3 tools/qa.py EP --page EP/page.html --fix` with no FAIL (it includes the contact check: legs through seats, sheets or walls, and contents sticking out of
   containers; list those pairs in `window.QA.inside`), plus your review of `EP/qa/contact.jpg`, `legs.jpg` and `faults.jpg` against the
   bar (high fidelity, vibrant, nothing that looks unrealistic or cheap, readable maps and screens).
6. Append a row to `episodes/dark/LOG.md`, commit script, timeline and code to `main` (never .mp4/.wav), push.
7. Deliver: re-encode (`-crf 20 -maxrate 16M -bufsize 32M`) to `/mnt/project-files/dark-stories/NNN-slug.mp4` plus
   `NNN-slug-upload.md` (title, description with sources and "Further listening: Darknet Diaries, episode N", 3-5
   hashtags in the description only, never in the title; 3 layout-only thumbnail prompts, no generated thumbnails),
   then post both to george with a suggested upload time (about 18:00 London).
