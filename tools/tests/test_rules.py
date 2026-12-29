"""python3 tools/tests/test_rules.py : every rule in tools/check_rules.py passes a good Short and catches a broken one."""
import copy, json, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import check_rules as R

GOOD = {'channel': 'world_of_how', 'narrator_engine': 'chatterbox', 'music': {'mood': 'none'}, 'voices': {'narrator': 'am_michael', 'coach': 'am_onyx'},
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
    'same voice': (lambda s: s['voices'].update(coach='am_michael'), "narrator's voice"), 'music': (lambda s: s.update(music={'mood': 'epic'}), 'music'),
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
sluth = {**GOOD, 'channel': 'sluth', 'music': {'mood': 'suspense'}}; ok('Sluth keeps music', not R.script_problems(sluth, dark=True), R.script_problems(sluth, dark=True))

# made-up stories (george 29 Dec): allowed on Moss Films, never acting as if they were true
FICT = copy.deepcopy(GOOD); FICT.update(channel='moss_films', fiction=True, title='He Sank 19 Boats'); FICT['experiment']['facts'] = []; FICT['experiment']['vars']['story_truth'] = 'fiction'
ok('made-up story', not R.script_problems(FICT), R.script_problems(FICT))
for name, change, want in (('fiction channel', lambda s: s.update(channel='world_of_how'), 'Moss Films only'), ('fiction tag', lambda s: s['experiment']['vars'].pop('story_truth'), 'story_truth'),
        ('fiction with facts', lambda s: s['experiment'].update(facts=[{'claim': 'x', 'source': 'y'}]), 'act as if'), ('fiction claims true', line(2, 'This is a true story.'), 'claim to be true'),
        ('fiction with a date', line(2, 'It was March in nineteen eighty two.'), 'claim to be true'), ('untold fiction', lambda s: s.pop('fiction'), 'does not say')):
    s = copy.deepcopy(FICT); change(s); got = fails(R.script_problems(s)); ok(name, any(want in t for t in got), got)
NOTE = 'Title: He Sank 19 Boats\nThis is a fictional story. None of it really happened. Lines are dramatised.'
ok('made-up note', not fails(R.notes_problems('/nonexistent', FICT, NOTE)), R.notes_problems('/nonexistent', FICT, NOTE))
for name, text, want in (('note hides fiction', 'Title: A\nLines are dramatised.', 'must say'), ('note claims true', NOTE + ' Based on a true story.', 'no claim'), ('note has sources', NOTE + '\nSources: x', 'no "Sources:"')):
    got = fails(R.notes_problems('/nonexistent', FICT, text)); ok(name, any(want in t for t in got), got)

with tempfile.TemporaryDirectory() as d:
    def ep(folder, js, mix):
        e = Path(d, folder); e.mkdir(parents=True); (e / 'script.json').write_text(json.dumps(GOOD)); (e / 'p.html').write_text(js); (e / 'mixep.py').write_text(mix); return e
    page = 'c.setTalk(x); QA = { inside: () => [] }; A.loadModel("car") // people3d.js'
    good = ep('episodes/065-a', page, '# never crowd:160423\nbed("crowd:264377")'); ok('good folder', R.check(good) == [], R.check(good))
    bad = ep('episodes/066-b', 'QA = {} // c.setTalk later', 'bed("crowd:160423")'); got = fails(R.check(bad))
    ok('banned sound', any('160423' in t for t in got), got); ok('still mouths', any('mouths' in t for t in got), got)
    old = ep('episodes/061-c', 'x', 'bed("crowd:160423")'); ok('older Shorts only warn', R.check(old) and not fails(R.check(old)))
    ok('long-forms skipped', R.check(ep('episodes/long/070-d', 'x', '')) is None)
    note = Path(d, 'n.md'); note.write_text('# Title\nThe Goalie #shorts\n\nHello'); got = fails(R.check(good, note))
    for want in ('Sources', 'dramatised', 'likenesses', 'hashtags'): ok('note ' + want, any(want in t for t in got), got)
    flat = json.loads(json.dumps(GOOD)); flat['experiment']['vars']['character'] = 'flat'; (good / 'script.json').write_text(json.dumps(flat))
    got = fails(R.check(good, note)); ok('flat cast needs no likeness line', not any('likenesses' in t for t in got), got); (good / 'script.json').write_text(json.dumps(GOOD))
    note.write_text("# Title\nThe Goalie\n\nLines are dramatised. The characters in this video are 3D illustrations and aren't accurate likenesses of the real people involved.\nSources: a.\nCar by B, CC BY 4.0"); ok('good note', R.check(good, note) == [], R.check(good, note))
print(f'{n} rule tests passed')
