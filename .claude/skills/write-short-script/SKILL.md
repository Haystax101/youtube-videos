---
name: write-short-script
description: Write or rewrite a Gary Tries It Short script (script.json) with a real story arc, a real surprising fact and a useful payoff. Use whenever a daily run picks an idea and writes episodes/NNN-slug/script.json, or when asked to improve a script.
---

# Writing a Gary Tries It Short

The script is the main lever (george). Style and render only carry what the script gives them.
Read `writing/competitors.md` once per run and pick the idea per CLAUDE.md step 3 (george 2026-12-28: strange
sports stories Americans already love; any source, not only the Fish list). A lead is never a source: research the original study yourself and write it in your own words. CLAUDE.md's format rules (hook beat, labels, `experiment` object, no counter, plain titles)
still apply; this skill is how to make the words good.

## 1. Research before writing (5 minutes, not optional)

Write these down in the `experiment.facts` array of script.json, each with a source:
- **The "wait, what?" fact**: one true thing most viewers don't know, ideally with a number
  ("the gasp drowns more people in icy water than the cold does").
- **The mechanism**: *how* the thing happens, in one plain sentence. This is the spine.
- **The turn**: a reversal, irony, survival, or the real-world twist (who else did it, what
  happened next, what it changed).
- **The useful bit** (if there is one): what the viewer should actually do.
If you can't find a "wait, what?" fact that is true, drop the idea. Don't pad with vague
lines like "your body starts to suffer".

## 2. Choose the ending first

Not every Short is a Gary/"you" story (george, 2026-11-25). If the best true fact is about an
animal, place, object or historical event rather than something "you" do, write it without Gary
(`"noGary": true`): same sticky look, new assets as needed, narrator tells it straight. Keep
the paradox hook and the viral arc (section 3); end on the payoff, then the CTA question.

Gary does **not** have to die. Pick the ending that the true facts support:
- **Dies**: only if death is the real, interesting outcome and the route there has a turn.
- **Survives**: most absurd events are survivable (90% of lightning strikes). Surviving with a
  weird consequence is often the better surprise.
- **Better off**: beneficial habits (ice baths, sauna, walking 10k steps, quitting sugar).
  Show the cost AND the pay-off honestly, including a myth or a catch.
The last line is the ironic payoff (section 3), not a stock "You died." line. The CTA is a short question about this
video's story that viewers answer in the comments (george 2026-12-08; arm `would_you` or `pick_side` from CLAUDE.md's
ending test); record the arm in `experiment.ending_cta`.

**Openings (george + reference study, 28 Dec; also in CLAUDE.md "Opening rules"):** 28 big vs 30 weak Shorts on four
reference channels: the first frame shows one person, close enough to read, already doing the strange thing to one
clear object; the first line is ONE sentence of about 8-17 words, act plus contradiction, usually no names, dates or
places; by 3 s the picture has shown the act or its result. A 10-year-old who knows nothing about the subject must get
it first time ("This man's job was getting hit in the face. And his boss wouldn't let him wear a mask." works; "One
goalie. No spare. And he won't play." was too abstract). Line 2 raises the stakes, never restarts with a date or place.
Write 3+ openings and pick the one a person with no interest in the subject would stop for. The "You see," structure
appears in hits and flops alike: keep it as the baseline, but it doesn't make a winner on its own.

**Hook strength (george, 26 Nov 20:20): our facts are the edge, so the hook must be strong enough to carry them.**

**Paradox first (george, 29 Nov):** the hook is an oxymoron or paradox stated as plain fact (section 3, beat 1).
**Short and plain (george, 27 Nov):** a scroller must get the hook instantly. One sentence (8-14 words, under 4 s),
no units, place names or jargon: those go in beat 2. Good: "What if you rode a bike into space?", "He got shot
in the chest, then did a speech straight after." (RicksClips-style "He..." opener for told-straight stories). Rejected:
"Twenty kilometres an hour. Ride a bike that fast on Mars's smallest moon, and you fly into space." (too much to parse) and
"Get shot in the chest, and you'd go to hospital. This man gave a speech." (who is "this man"? the contrast doesn't land).
"Did Darwin invent the office chair?" was too weak. A soft yes/no question about a fact gives the
viewer nothing at stake. Instead:
- Open on the most striking image in the video, together with a bold claim aimed at the viewer
  ("you"): what happens to you, what you have been getting wrong, or what is in your house right now.
  Examples: "You're sitting on Charles Darwin's laziest invention." or "Get lost in a forest and you
  WILL walk in circles."
- The claim states the surprising fact or its stakes in under 2 s and 12 words, with a number,
  a danger or a contradiction where possible. Never a vague "did you know" or "what if".
- If a question is used, it challenges the viewer ("How long until YOU die?"), and it is never a
  soft yes/no about a historical person or object.
- Test: would a stranger scrolling past feel they must know the answer? If not, rewrite it.

**Write exactly what is spoken (george, 26 Nov 20:46):** "Mt. Gox" was read as the end of a sentence.
Narration text is TTS input, not prose: no abbreviations with periods ("Mount Gox", "Doctor"), no
digits ("nineteen sixty-six", "three point five percent"), no symbols, acronyms either spelled as
spoken or given a phonetic entry in script.json `pronounce` ({"Gox": "gocks"}), and phonetic spellings
for every unusual name. `python3 tools/lint_voice.py EP` checks this, and `pipeline/tts.py` refuses to
voice a script that fails it. Captions show the same text, so pick wording that reads well too.

## 3. Arc: the viral explainer structure (george, 29 Nov 2026: "follow the same viral script structure with oxymoronic opening, payoffs etc.")

Measured on 20 Ricks Clips Shorts (10-35M views each) and checked against our last 10 scripts, none of which had
it. Every Ricks Short follows this spine; 14 of 20 flip into the explanation with the words "You see,".

| # | Beat | Words | Job |
|---|---|---|---|
| 1 | **Paradox hook** | 8-14 | One sentence stated as fact, no setup: someone did something that sounds stupid or impossible, or two things that can't both be true. "They buried a man alive with a bell tied to his finger." "A knight paid a priest to forgive a crime he hadn't committed yet." "Seventy-four soldiers knocked down an iron bridge just by walking across it." Over the strangest image. |
| 2 | Setting | 12-25 | Present tense, concrete: time, place, a named everyman, one number. |
| 3-5 | **Escalation** | 3-4 beats x 12-20 | Stakes climb. Other people laugh, doubt, copy or panic (one 3-6 word line of dialogue). One exaggeration joke (claim vs reality, a deadpan "Luckily... Unluckily..." pair). Keep the mechanism HIDDEN here: escalate the story, not the explanation. |
| 6 | **Mystery** | 5-10 | Say the question the viewer is now asking: "So why didn't he just move the car?" / "So how does this keep happening?" |
| 7 | **"You see,"** | 20-35 | The pivot. Open with "You see," (or "Well, it's called...") and give the real mechanism in plain words. |
| 8 | Everyday analogy | 10-20 | Make the mechanism obvious: "It's like pushing a kid on a swing..." / "Ever noticed...?" |
| 9 | **Ironic payoff** | 8-16 | One or two short lines that turn the hook around, land the twist, or call back to it. The video ends on the last word (0.3 s tail). |

Delivery rules:
- About **3.6 words per second** with no dead air: no pause over 0.25 s, under 0.5 s of pauses in total. Prefer short
  words (at most ~1.3 syllables per word): put years and long numbers in the on-screen label, not the narration.
- Sentences run **11-15 words** (median of the references); at most two under 6 words, and those are punchlines.
- The story runs forwards. The hook shows the strangest moment; the setting then starts at the beginning
  (a cold open that rewinds is fine for "you" premises, but the beats after it are chronological).
- Escalation is about people and stakes; the explanation is held back until the mystery question. Our old scripts
  explained as they went, which kills the reason to keep watching.
- **Length:** no target (george, 28 Dec): as long as the story needs. Don't drag it out, don't squeeze it; never cut
  the mystery, pivot or payoff, cut beats that don't move the story. Count words and record them.
- The ending CTA is a story-specific question (CLAUDE.md): `would_you` ("Would you have drunk it?") or `pick_side` ("Genius or reckless?"), never a generic follow / know-next line.
- "You" premises use the same spine in second person ("Put a magnet in your mouth and..."); told-straight stories use
  "he/she/they" with a named everyman, present tense.

## 4. Line rules

- Present tense, sentences of 11-15 words (section 3). Concrete nouns, numbers, body parts.
- Every line opens a loop or answers the last one. Use "But", "Then", "So" to chain.
- One idea per line; the label carries the time (DAY 1, MINUTE 2, 8:22 AM, PARIS 1911).
- Dialogue (2-4 words) only when it's a joke or a turn ("I am the dummy.").
- Ban: "your body starts to suffer", "things get worse", "little did you know", rhetorical filler,
  any fact you couldn't source. No poo/toilet/gross-scatological topics.
- Titles: the plain premise ("What happens if you take an ice bath every day?").
- Loop: when it fits, make the last image or line echo the hook.

## 5. Self-check before saving (score honestly; rewrite anything under 4/5)

1. Would a stranger learn one true thing they'd repeat to a friend? (fact)
2. Is there a turn after the midpoint, or is it a straight line to the obvious end? (arc)
3. Is the first frame the strangest image in the video? (hook)
4. Does every beat change something on screen and in the story? (pace)
5. Paradox hook, mystery question, "You see," pivot, analogy and ironic payoff all present; no padding and nothing squeezed; every fact sourced in `experiment.facts`? (craft)
Record the five scores in `experiment.scores`. Log them so we can later check whether high
scores predict retention.

## 6. True-history extras

- Real people, real dates, real quotes where they exist. Give the hero a goal and a stake
  (a prize, a rival, a deadline), not just an accident.
- One funny dialogue exchange in the escalation, then the mystery, the "You see," and the payoff:
  what history did next (who succeeded, what it changed, what survives today).
