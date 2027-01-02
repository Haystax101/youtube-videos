---
name: write-short-script
description: Write or rewrite a Short's script (script.json) for World of How, Moss Films or Sluth, with a checked fact, an opening that stops the scroll and a real story arc. Use whenever a run picks an idea and writes an episode's script.json, or when asked to improve a script.
---

# Writing a Short

The rules are in `RULEBOOK.md` (sections 1 and 3-5; 9 or 10 for the channel). Read them first; this skill is only the method. The script is the main lever: style
and render carry what it gives them.

## 1. Research before writing
A lead is never a source. Put these in `experiment.facts`, each as `{ "claim", "source" }`:
- **The "wait, what?" fact**: one true thing most people don't know.
- **The mechanism**: how it works, in one plain sentence. This is what "You see," will say.
- **The turn**: a reversal, irony or twist (who else did it, what happened next, what rule changed).
If there is no true "wait, what?" fact, drop the idea.

## 2. Find the opening
1. Name the strangest moment you can SHOW: one person, one act, one object.
2. Write three or more openings from it: the act plus its contradiction in one plain sentence, then a line that raises the stakes.
3. Read each as someone with no interest in the subject, then as a 10-year-old. Pick the one that stops both. Record all of them, with the pick marked.
4. Follow the assigned `hook_form` (question, statement, dare, he_statement), but the opening rules win over the arm.

## 3. The spine
Measured on 20 Ricks Clips Shorts (10-35M views each); 14 of them turn on "You see,".

| # | Beat | Words | Job |
|---|---|---|---|
| 1 | Opening | 8-17 | The act and its contradiction, stated as fact, over the peak moment |
| 2 | Stakes, then setting | 12-25 | Why it matters now; then who and where. Years and long numbers go on a label, not in the narration |
| 3-5 | Escalation | 3-4 beats of 12-20 | People laugh, doubt, copy or panic. Someone says a short line on screen. The explanation stays hidden |
| 6 | Mystery | 5-10 | The question the viewer is asking: "So why couldn't anyone stop it?" |
| 7 | "You see," | 20-35 | The real mechanism in plain words |
| 8 | Analogy | 10-20 | "It's like a quiz where the last question is worth double." |
| 9 | Payoff | 8-16 | Turns the opening around |
| 10 | Question | 4-12 | `would_you` or `pick_side`, about this story |

- **World of How sport Shorts** follow "Pacing for sport Shorts" in RULEBOOK.md section 9 instead of the order above: act, stakes, three tries with a countdown and a laugh after each, a 7-second
  explanation beside the result, then the question and out. Write the tries and the countdown first; if the true story has only one try, keep the result back as long as it honestly can be.
- Present tense, forwards in time after the opening. "But", "Then" and "So" chain the lines; one idea a line.
- At most two sentences under 6 words, as punchlines. No verbless fragments: each sentence is voiced on its own.
- Labels never give away the held question. Banned filler: "things get worse", "little did you know".
- True stories: give the hero a goal and something to lose. Use a real quote where one exists, else a short paraphrase.

## 4. script.json
Copy the shape of `episodes/051-own-goal-on-purpose/script.json` and set `channel`. It needs `noGary: true`, `narrator_engine` and `voices` (one per speaker, as in RULEBOOK.md section 5 and the docstring of `tools/short_voice.py`, not as in 051), `cb_speed`
(the `speed` arm), `music`, `pronounce`, `beats[].lines[]` (with `speaker`; for characters add `style`, how they say it) and `experiment` (`vars`,
`openings_considered`, `facts`, `scores`, `hypothesis`).

## 5. Before saving
Score 1-5 and rewrite anything under 4, then record in `experiment.scores`:
1. **fact**: would a stranger repeat it to a friend? 2. **arc**: is there a turn after the middle? 3. **hook**: is the first frame the strangest image, clear on mute?
4. **pace**: does every beat change something on screen? 5. **craft**: every spine beat there, nothing padded, every claim sourced?
Then `python3 tools/lint_voice.py EP` (spoken text and rulebook check) must pass.
