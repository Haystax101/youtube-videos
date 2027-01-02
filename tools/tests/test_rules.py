"""python3 tools/tests/test_rules.py : every rule in tools/check_rules.py passes a good Short and catches a broken one."""
import copy, json, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import check_rules as R

GOOD = {'channel': 'world_of_how', 'narrator_engine': 'zonos', 'music': {'mood': 'none'}, 'voices': {'narrator': 'Jett', 'coach': 'furious_coach'},
        'beats': [{'lines': [{'text': "This man's job was getting hit in the face."}]}, {'lines': [{'text': "And his boss wouldn't let him wear a mask."}]},
                  {'lines': [{'text': 'So he told him.'}, {'speaker': 'coach', 'text': 'No mask, no game!'}]}, {'lines': [{'text': 'Would you have gone back out there?'}]}],
        'experiment': {'vars': {'ending_cta': 'would_you'}, 'openings_considered': ['a', 'b', 'c'], 'facts': [{'claim': 'x', 'source': 'y'}, {'claim': 'z', 'source': 'w'}]}}
def line(i, text): return lambda s: s['beats'][i]['lines'][0].update(text=text)
BROKEN = {   # what is changed -> words the FAIL must contain
    'channel': (lambda s: s.pop('channel'), '"channel"'), 'folder': (lambda s: s.update(channel='sluth'), 'folder'),
    'long hook': (line(0, 'This man who was once a very well known professional hockey player had a job that involved getting hit in the face all day.'), 'first sentence'),
    'date in hook': (line(0, 'In nineteen fifty nine a man got hit in the face.'), 'date in the first line'),
    'soft hook': (line(0, 'Did you know this man got hit in the face?'), 'soft opening'),
    'date restart': (line(1, "It's nineteen twenty. A batter is hit."), 'restarts'), 'month restart': (line(1, 'One day in August, a batter is hit.'), 'restarts'),
    'openings': (lambda s: s['experiment'].pop('openings_considered'), '3 openings'), 'source': (lambda s: s['experiment']['facts'][0].update(source=''), 'source'),
    'no question': (line(3, 'And that was that.'), 'ask a question'), 'generic cta': (line(3, 'What do you want to know next?'), 'generic'),
    'narrator': (lambda s: s['voices'].update(narrator='af_nicole'), 'narrator'), 'no voice': (lambda s: s['voices'].pop('coach'), 'no voice'),
    'same voice': (lambda s: s['voices'].update(coach='Jett'), 'acted voice'), 'old character voice': (lambda s: s['voices'].update(coach='am_onyx'), 'acted voice'), 'dropped narrator': (lambda s: s['voices'].update(narrator='Wyatt'), 'Jett'), 'music': (lambda s: s.update(music={'mood': 'epic'}), 'music'),
    'counter': (lambda s: s.update(hud={'counter': True}), 'counter')}
fails = lambda out: [t for l, t in out if l == 'FAIL']
n = 0
def ok(name, cond, got=''):
    global n; n += 1
    if not cond: print(f'NOT OK {name}: {got}'); sys.exit(1)

ok('good script', not R.script_problems(GOOD), R.script_problems(GOOD))
for name, (change, want) in BROKEN.items():
    s = copy.deepcopy(GOOD); change(s); got = fails(R.script_problems(s)); ok(name, any(want in t for t in got), got)
for hook in ("He's about to score against his own team. On purpose.", 'England had to ask the referee how to play rugby.', 'This man bought twelve thousand puddings, but he didn\'t want the pudding.', 'May I borrow your boat?'):
    s = copy.deepcopy(GOOD); line(0, hook)(s); ok(hook, not fails(R.script_problems(s)), R.script_problems(s))   # openings george liked must pass
MICHAEL = {'narrator_engine': 'chatterbox', 'voices': {'narrator': 'am_michael', 'coach': 'am_onyx'}}
drop = {**GOOD, **MICHAEL}; ok('already voiced by Michael only warns', R.script_problems(drop) and not fails(R.script_problems(drop)), R.script_problems(drop))
same = {**drop, 'voices': {'narrator': 'am_michael', 'coach': 'am_michael'}}; ok('same voice', any("narrator's voice" in t for t in fails(R.script_problems(same))))
ok('invented voice', not R.script_problems({**GOOD, 'voices': {'narrator': 'Jett', 'coach': {'design': 'A furious old man'}}}))
ok('Sluth keeps Michael', any('Sluth is narrated' in t for t in fails(R.script_problems({**GOOD, 'channel': 'sluth'}, dark=True))))
sluth = {**GOOD, **MICHAEL, 'channel': 'sluth', 'music': {'mood': 'suspense'}}; ok('Sluth keeps music', not R.script_problems(sluth, dark=True), R.script_problems(sluth, dark=True))

with tempfile.TemporaryDirectory() as d:
    def ep(folder, js, mix):
        e = Path(d, folder); e.mkdir(parents=True); (e / 'script.json').write_text(json.dumps(GOOD)); (e / 'p.html').write_text(js); (e / 'mixep.py').write_text(mix); return e
    page = 'import { carry } from "weight.js"; carry(c, t, at); makeSticky(THREE, { rich: drawRichFace }); makeStudio(THREE, {}); castLight(THREE); c.setTalk(x); QA = { inside: () => [] }; A.loadModel("car") // people3d.js'
    good = ep('episodes/065-a', page, '# never crowd:160423\nbed("crowd:264377")'); ok('good folder', R.check(good) == [], R.check(good))
    bad = ep('episodes/066-b', 'makeSticky(THREE, {}); QA = {} // c.setTalk later, castLight(THREE) later', 'bed("crowd:160423")'); got = fails(R.check(bad))
    ok('banned sound', any('160423' in t for t in got), got); ok('still mouths', any('mouths' in t for t in got), got); ok('scene light', any('lit by their scene' in t for t in got), got)
    plain = 'makeSticky(THREE, {}); castLight(THREE); c.setTalk(x); QA = { inside: () => [] }'
    got = fails(R.check(ep('episodes/070-e', plain, 'x'))); ok('studio finish', any('studio finish' in t for t in got) and any('plain faces' in t for t in got), got)
    got = R.check(ep('episodes/069-f', plain, 'x')); ok('studio finish only warns before 070', got and not fails(got), got)
    light = lambda out: any('no weight' in t for t in out); ok('weight only warns before 082', light([t for _, t in got]) and not light(fails(got)), got)
    got = fails(R.check(ep('episodes/082-h', plain, 'x'))); ok('weight', light(got), got); got = R.check(ep('episodes/082-i', page, 'x')); ok('weight used', not light([t for _, t in got]), got)
    old = ep('episodes/061-c', 'x', 'bed("crowd:160423")'); ok('older Shorts only warn', R.check(old) and not fails(R.check(old)))
    sport = ep('episodes/085-j', page, 'x'); got = fails(R.check(sport)); ok('subject and story kind', any('vars.subject' in t for t in got) and any('vars.story_kind' in t for t in got), got)
    made = copy.deepcopy(GOOD); made['experiment']['vars'].update(subject='sport', story_kind='odd_habit', story_truth='made_up_match'); (sport / 'script.json').write_text(json.dumps(made)); ok('subject recorded', not fails(R.check(sport)), R.check(sport))
    made['beats'][2]['lines'][0]['text'] = 'The trouble started seventeen laps ago.'; ok('step back', any('steps back' in t for _, t in R.subject_problems(made))); made['beats'][2]['lines'][0]['text'] = 'So he told him.'; ok('no step back', not R.subject_problems(made), R.subject_problems(made))
    mm = Path(d, 'm.md'); mm.write_text('Sources: a.'); ok('made-up match said', any('match is made up' in t for t in fails(R.check(sport, mm)))); mm.write_text('The match is made up, the trick is real. Sources: a.'); ok('made-up match note', not any('match is made up' in t for t in fails(R.check(sport, mm))))
    ok('long-forms skipped', R.check(ep('episodes/long/070-d', 'x', '')) is None)
    note = Path(d, 'n.md'); note.write_text('# Title\nThe Goalie #shorts\n\nHello'); got = fails(R.check(good, note))
    for want in ('Sources', 'dramatised', 'likenesses', 'hashtags'): ok('note ' + want, any(want in t for t in got), got)
    note.write_text("# Title\nThe Goalie\n\nLines are dramatised. The characters in this video are 3D illustrations and aren't accurate likenesses of the real people involved.\nSources: a.\nCar by B, CC BY 4.0\n**Thumbnail:** 065-a-thumbnail.jpg"); rv = Path(good, 'review.md'); verd = lambda v: 'Reference: x.mp4\n' + ''.join(f'{k}: {v} because\n' for k in R.SIDE); rv.write_text(verd('level')); ok('good note', R.check(good, note) == [], R.check(good, note))
    note.write_text(note.read_text().split('**Thumbnail')[0]); late = ep('episodes/078-g', page, 'x'); thumb = lambda out: any('Thumbnail:' in t for t in out)
    ok('thumbnail line', thumb(fails(R.check(late, note))), R.check(late, note)); got = R.check(good, note); ok('thumbnail only warns before 078', thumb([t for _, t in got]) and not fails(got), got)
    side = lambda out: any('review.md' in t for t in out); far = ep('episodes/085-j', page, 'x'); ok('side by side needed from 085', side(fails(R.check(far, note))))
    Path(far, 'review.md').write_text(verd('theirs')); ok('side by side lost', side(fails(R.check(far, note)))); Path(far, 'review.md').write_text(verd('ours')); ok('side by side done', not side([t for _, t in R.check(far, note)])); ok('side by side only warns before 085', not side(fails(R.check(late, note))))
print(f'{n} rule tests passed')
