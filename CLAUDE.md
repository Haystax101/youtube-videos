# How the videos get made

**The rules are in RULEBOOK.md, and only there. It is loaded here:**

@RULEBOOK.md

If you can't see its text above ("RULEBOOK: the current rules for every video"), open `RULEBOOK.md` and read all of it now. This file is only the
step-by-step: which commands to run, in which order. Where the two seem to differ, the rulebook wins.

A run that starts from a scheduled prompt first does `git fetch origin main` and works from the newest `main`, so it never builds from an old rulebook.
A Short that is already being built finishes under the rules it started with; the next one takes the current rules.

## Daily Shorts: World of How and Moss Films

1. **Set up:** `./setup.sh` (safe to repeat).
2. **Numbers:** `python3 pipeline/youtube.py stats`, `python3 pipeline/youtube.py comments 5`, then `python3 pipeline/experiments.py report`.
   - They need YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN. If `youtube.py check` says they are missing, skip the YouTube steps.
     Never print or commit these values.
   - `stats` links an upload to its episode by slug words in the title, else by length. Check the channel's newest uploads by hand and link misses:
     `python3 pipeline/youtube.py link EP VIDEO_ID`. The keys are World of How's: Moss Films only has public numbers.
   - Judge each active test in `writing/experiments.json` by its `rules`. When one is decided, move it to `decided` with the numbers, make the winner
     the default, and start one from `backlog`. After a win, about 1 Short in 5 still tries the other arm.
   - **Has a Short taken off** (3 times normal)? Put three follow-ups at the top of the queue.
   - Say in `episodes/LOG.md` what the numbers show, and commit `analytics.json`, `comments.json` and the report. Add good viewer ideas to `ideas.md`.
3. **Pick stories** from the queue in `writing/sports-shortlist.md`, top first, and refill it to 6. Take arms with `python3 pipeline/experiments.py assign N`.
   Leads: anything, including `/mnt/project-files/gary-tries-it/research/fish-master-fact-list.csv` (private; log what you use or reject in `writing/fish-used.md`).
4. **Script:** `episodes/NNN-slug/script.json` with the `write-short-script` skill. `python3 tools/lint_voice.py EP` must pass; it also runs the rule check.
5. **Voice first, build while it runs.** World of How and Moss Films: `python3 tools/short_voice.py EP` here (about 3 minutes; the first run on a machine also
   downloads the tools; its docstring shows how to cast characters). It checks every take itself and prints LISTEN for any it doubts: reword that line. For Sluth's
   Michael, or if this container is busy, write the episode folder into `chatterbox-request.txt` and push (`chatterbox.yml` picks the right tool and publishes `voice.wav` and
   `timeline.json` to the pre-release `cbvoice-<slug>-<run id>`: put that tag in `EP/voice-release.txt`), or run `python3 tools/chatterbox_voice.py EP` here for Michael
   (Python 3.11, `pip install chatterbox-tts "setuptools<81"`, about 13 s a sentence). Commit `timeline.json`. Transcribe the voice before building on it, and run `python3 tools/check_voices.py EP`: every voice has to fit the person (`cast` in the script).
6. **Build:** copy the template named in the rulebook and follow `prototypes/ricks-look/README.md`, `prototypes/blender-sets/README.md` and the
   `make-set-video` skill. Parallel Opus agents are fine (never Fable), one owner per file; give each the rulebook's sections 5-8 and ask up front for
   "people or props move in every hold, quiet time under 20%". New reusable pieces go in `prototypes/`, not in the episode.
7. **Check stills** across the whole Short, then `node tools/check_overlap.cjs EP/page.html`, `node tools/check_contact.cjs EP/page.html` and
   `node tools/check_hold.cjs EP/page.html` (floating or badly held props): 0 faults each. A Blender Short runs `python film.py hold` instead.
8. **Render:** the episode folder in `render-set-request.txt`, pushed, renders on 8 GitHub runners (`gh api repos/Haystax101/youtube-videos/actions/runs --jq
   '.workflow_runs[0]'`; `gh release download` fails here, so use `curl -sSL -o EP/video.mp4
   https://github.com/Haystax101/youtube-videos/releases/download/TAG/video.mp4`, within a day). Or locally:
   `RENDER_GL=swiftshader node pipeline/render_set.cjs EP --workers 3`; `--redo A-B` re-renders only those seconds.
9. **Quality gate:** `qa-video` skill. Fix every FAIL, look at every WARN.
10. **Log and push:** a row in `episodes/LOG.md`; commit script, timeline and code to `main`, never .mp4 or .wav. Push often: unpushed work dies with the machine.
11. **Deliver:** `/mnt/project-files/gary-tries-it/NNN-slug.mp4` plus `NNN-slug-upload.md` and the thumbnail (`node tools/thumb_still.cjs EP SECONDS --save FILE.jpg`),
    checked with `python3 tools/check_rules.py EP --notes NOTE.md`. Post them
    to george in upload order, each with its account and slot. Then the storage rule. Upload by API only if `YT_UPLOAD_ENABLED=1`.

## Daily Short: Sluth (channel id UCJZDiv9Ym9TY-hrdy9yzTXg)

The same steps, except:
- **Branch:** Sluth from 022 on (its Shorts, baked sets, 027 template and `writing/sluth-experiments.json`) is on `claude/project-thread-248w73` until PR 39 merges.
  Work there, and merge `origin/main` into it first, keeping main's CLAUDE.md. Delete this line once PR 39 is in.
- **Numbers:** public only (`pipeline/youtube.py` `token()` + `get(API+'/channels'|'/playlistItems'|'/videos', ...)`). Append one dated line per video to
  `episodes/dark/stats.md`. When Claude in Chrome is available, add stayed-to-watch, average view, % viewed and still-watching at 0:30 from
  `studio.youtube.com/video/ID/analytics/hub_engagement`. Label guesses as guesses.
- **Stories** from `writing/dark-ideas.md` (top first, move it to Used), sourced from court records, Department of Justice releases and serious reporting.
  Darknet Diaries transcripts are leads only. `writing/sluth-formula.md` has the evidence behind section 10. Tests: `writing/sluth-experiments.json`.
- **Sound:** its own `score.py` + `mixep.py` + `audio.sh` (true-peak cap raised so the voice sits about 9 LU up).
- **Log** in `episodes/dark/LOG.md`. **Deliver** to `/mnt/project-files/dark-stories/NNN-slug.mp4` (`-crf 20 -maxrate 16M -bufsize 32M`) plus `NNN-slug-upload.md`.

## Sharing the machines
- GitHub runs 20 jobs at once for everyone: at most 4 per thread when others are building. Pushing any change to a `*-request.txt` file starts a job, so
  put `[skip ci]` in a commit that only restores one, and restore main's copies before merging a branch.
- This container has 15 GB: one heavy job at a time (a render OR a voice), `--workers 3` while agents render stills. george's Mac: one heavy job at a time.
- If GitHub refuses a push: `git bundle create /mnt/project-files/repo-backup/main.bundle origin/main..main`.

## Long-form
World of How long-form is ON HOLD (george, 28 Nov): a Saturday run does nothing until george says restart. Sluth long-forms are made only when george asks.
When one is made: landscape, first minute with a new setup every 3-4 s and an action in every shot, chapters with time labels, characters doing things rather
than standing, no thumbnails, and it must be picture-perfect. Script in `episodes/long/NNN-slug` or `episodes/dark/long/NNN-slug`; `render-request.txt` renders a
`web/` style episode, `render-set-request.txt` a set page; log in that folder's LOG, deliver with chapter timestamps. README.md lists the older styles' script vocabulary.
