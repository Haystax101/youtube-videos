"""Check a Short against RULEBOOK.md: the rules a script, page, sound mix and upload note can break without anyone noticing.

  python3 tools/check_rules.py EP_DIR [EP_DIR ...]          script rules, plus page and sound rules once those files exist
  python3 tools/check_rules.py EP_DIR --notes UPLOAD.md     the upload note as well (title, sources, credits, disclaimers)

It runs by itself in two places: before any voice is made (tools/lint_voice.py, so pipeline/tts.py and the Chatterbox jobs) and in the
quality gate (tools/qa.py, check `rules`). A broken rule is a FAIL from episodes/065 and episodes/dark/031 on, the first Shorts started
after the rulebook (29 Dec 2026), and a WARN before that, so nothing already being built is held up. Long-forms, tests and prototypes are not checked.
When george changes a rule, change RULEBOOK.md and this file in the same commit."""
import json, re, sys
from pathlib import Path

# read, not imported: this check must run on machines without the sound packages
BANNED = set(re.findall(r'\d+', re.search(r'^BANNED = \{(.*?)\}', (Path(__file__).resolve().parent.parent / 'pipeline' / 'sfxlib.py').read_text(), re.M | re.S).group(1)))
MICHAEL = ('chatterbox', 'am_michael')
JETT = ('zonos', 'Jett')   # george's pick, 29 Dec: tools/short_voice.py
ACTORS = tuple(json.loads((Path(__file__).resolve().parent.parent / 'voices/characters/presets.json').read_text()))
CHANNELS = ('world_of_how', 'moss_films', 'sluth')
FROM = {'episodes': 65, 'dark': 31}
STUDIO_FROM = {'episodes': 70, 'dark': 31}   # studio finish on every new Short (george, 29 Dec 2026); 065 and 069 were already being built
HOLD_FROM = {'episodes': 82}   # holding, floating and voices that fit (george, 1 Jan 2027); every Moss Films Short, the others from 082; Sluth is told, not failed
THUMB_FROM = {'episodes': 78, 'dark': 32}   # a clean still as the thumbnail (30 Dec 2026)
MONTHS = 'january|february|march|april|june|july|august|september|october|november|december'
YEAR = r'\b(?:(?:sixteen|seventeen|eighteen|nineteen) (?:hundred|oh|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b|twenty (?:oh|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b|two thousand (?:and )?\w+)'
TRUE_CLAIM = re.compile(r'\b(?:true story|real story|really happened|actually happened|based on (?:a )?(?:true|real))\b', re.I)
def claims_true(t): return bool(TRUE_CLAIM.search(re.sub(r"(?:\b(?:not|none|never|nothing|no)\b|n't)[^.!?\n]*", ' ', t, flags=re.I)))   # 'none of this really happened' is fine

DATE = re.compile(rf'\b(?:{MONTHS})\b|{YEAR}|\b1[5-9]\d\d\b|\b20[0-3]\d\b', re.I)
GENERIC_CTA = re.compile(r"\b(?:follow|subscribe|shenanigans|(?:want|like) to (?:know|see|learn) next|try next|what should (?:we|i) )\b", re.I)
SOFT_HOOK = re.compile(r'^\s*(?:did you know|have you ever|imagine\b|little did)', re.I)
words = lambda t: re.findall(r"[\w'’-]+", t)


def where(ep):
    """('episodes' | 'dark', number) for a numbered Short, else None"""
    p = Path(ep).resolve(); m = re.match(r'(\d{3})-', p.name)
    if not m or p.parent.name not in FROM: return None
    if p.parent.name == 'dark' and p.parent.parent.name != 'episodes': return None
    return p.parent.name, int(m.group(1))


def enforced(ep):
    w = where(ep); return bool(w) and w[1] >= FROM[w[0]]


def strict(ep, s):
    """are holding, floating and voices FAILs for this Short, or only WARNs?"""
    w = where(ep); return s.get('channel') == 'moss_films' or bool(w) and w[1] >= HOLD_FROM.get(w[0], 10 ** 6)


def cast_problems(s):
    """every speaking character is a man, woman, boy or girl on screen, so their voice can be checked against it"""
    who = sorted({ln['speaker'] for b in s.get('beats', []) for ln in b.get('lines', []) if ln.get('speaker') and ln['speaker'] != 'narrator'}); cast = s.get('cast') or {}
    return [f'say who "{w}" is on screen: "cast": {{"{w}": "man"}} (man, woman, boy or girl), so tools/check_voices.py can test the voice' for w in who if cast.get(w) not in ('man', 'woman', 'boy', 'girl')]


def script_problems(s, dark=False):
    """[(level, text)] for one script.json; level is 'FAIL' or 'WARN'"""
    out = []; bad = lambda t: out.append(('FAIL', t)); look = lambda t: out.append(('WARN', t))
    x = s.get('experiment') or {}; v = x.get('vars') or {}
    channel = s.get('channel')
    if channel not in CHANNELS: bad(f'script.json "channel" must be one of {", ".join(CHANNELS)} (is {channel!r})')
    elif (channel == 'sluth') != dark: bad(f'channel "{channel}" does not match the folder (Sluth Shorts live in episodes/dark/, the others in episodes/)')
    lines = [(b, ln) for b in s.get('beats', []) for ln in b.get('lines', []) if (ln.get('text') or '').strip()]
    if not lines: return out + [('FAIL', 'the script has no spoken lines')]

    # opening
    first = lines[0][1]['text'].strip(); sent = re.split(r'(?<=[.!?])\s+', first)[0]; n = len(words(sent))
    if n > 20: bad(f'first sentence is {n} words; aim for 8-17: "{sent}"')
    elif not 6 <= n <= 17 and len(words(first)) not in range(6, 18): look(f'first sentence is {n} words; aim for 8-17: "{sent}"')
    if DATE.search(first): bad(f'date in the first line: "{first}"')
    if SOFT_HOOK.search(first): bad(f'soft opening ("did you know", "imagine"...): state the act and its contradiction: "{first}"')
    if len(lines) > 1:
        second = lines[1][1]['text'].strip(); head = ' '.join(words(second)[:6])
        if DATE.search(head): bad(f'the second line restarts the story with a date; raise the stakes instead: "{second}"')
    if len(x.get('openings_considered') or []) < 3: bad('write at least 3 openings in experiment.openings_considered and mark the pick')

    # sources
    facts = x.get('facts') or []
    if s.get('fiction'):   # made-up stories (george 29 Dec): never claim to be true or act as if they are
        if channel != 'moss_films': bad('made-up stories are a test on Moss Films only: "channel": "moss_films"')
        if v.get('story_truth') != 'fiction': bad('a made-up story needs experiment.vars.story_truth "fiction", so its views can be compared')
        if facts: bad('a made-up story has no experiment.facts: it must not act as if it were true')
        said = ' '.join([str(s.get('title') or '')] + [ln['text'] for _, ln in lines])
        if claims_true(said) or DATE.search(said): bad('a made-up story must not claim to be true or give real dates')
    elif v.get('story_truth') == 'fiction': bad('story_truth is "fiction" but the script does not say "fiction": true')
    elif len(facts) < 2 or any(not (isinstance(f, dict) and str(f.get('source') or '').strip()) for f in facts):
        bad('experiment.facts needs at least 2 claims, each with its source')

    # ending: a question about this story
    if v.get('ending_form') != 'loop_to_open':
        last = [ln for b, ln in lines if b is lines[-1][0]]; end = ' '.join(ln['text'] for ln in last)
        if '?' not in end: bad(f'the last beat must ask a question about this story: "{end}"')
        if GENERIC_CTA.search(end): bad(f'generic call to action (follow, subscribe, what next): "{end}"')
        if (v.get('ending_cta') or v.get('cta')) not in ('would_you', 'pick_side'): look('experiment.vars.ending_cta should be would_you or pick_side')

    # voices
    voices = s.get('voices') or {}
    who_reads = (s.get('narrator_engine'), voices.get('narrator')); acted = who_reads == JETT
    if dark and who_reads != MICHAEL: bad('Sluth is narrated by Chatterbox "michael": "narrator_engine": "chatterbox", voices.narrator "am_michael"')
    elif not dark and (s.get('experiment', {}).get('vars', {}).get('narrator_ab') == 'Michael' and s.get('channel') == 'world_of_how'):
        if who_reads != MICHAEL: bad('this Short is in the Michael arm of the narrator test: "narrator_engine": "chatterbox", voices.narrator "am_michael"')
    elif not dark and who_reads == MICHAEL: look('narrated by Michael but not marked experiment.vars.narrator_ab "Michael" (World of How narrator test; Moss Films is Jett)')
    elif not dark and not acted: bad('the narrator is Jett (or Michael in the World of How narrator test): "narrator_engine": "zonos", voices.narrator "Jett"')
    who = {ln['speaker'] for _, ln in lines if ln.get('speaker') and ln['speaker'] != 'narrator'}
    for w in sorted(who):
        if not voices.get(w): bad(f'speaker "{w}" has no voice in "voices"')
        elif acted and not (isinstance(voices[w], dict) and voices[w].get('design')) and voices[w] not in ACTORS: bad(f'speaker "{w}" needs an acted voice: {{"design": "who they are and how they sound"}} or one of {", ".join(ACTORS)}')
        elif voices[w] == voices.get('narrator'): bad(f'speaker "{w}" has the narrator\'s voice; give them their own')
    if any(re.search(r'["“”]', ln['text']) for _, ln in lines if ln.get('speaker') in (None, 'narrator')): look('the narrator reads a quote: let the character say it on screen in their own voice')

    # music
    if not dark and (s.get('music') or {}).get('mood') != 'none': bad('World of How and Moss Films Shorts have no music: "music": {"mood": "none"}')
    if (s.get('hud') or {}).get('counter'): bad('no "times died" counter on screen')
    return out


def code_of(path):
    """source without Python or JavaScript comment text (enough to ignore "never use 160423" notes)"""
    t = path.read_text(errors='ignore')
    if path.suffix == '.py': return re.sub(r'"""[\s\S]*?"""|#.*', '', t)
    return re.sub(r'/\*[\s\S]*?\*/|(?<!:)//.*', '', t)


def file_problems(ep, s):
    """[(level, text)] for the page and the mix, once they exist"""
    ep = Path(ep); out = []
    for f in sorted(ep.glob('*.py')):
        hit = sorted(b for b in BANNED if b in code_of(f))
        if hit: out.append(('FAIL', f'{f.name} uses banned recording(s) {", ".join(hit)} (list in RULEBOOK.md)'))
    pages = sorted(ep.glob('*.html')); src = '\n'.join(code_of(f) for f in [*pages, *sorted(ep.glob('*.js'))])
    if pages:
        if any(ln.get('speaker') not in (None, 'narrator') for b in s.get('beats', []) for ln in b.get('lines', [])) and not re.search(r'setTalk|\.talk\(|mouth\.json', src):
            out.append(('FAIL', 'characters speak but nothing on the page moves their mouths (c.setTalk, see "Characters who speak their own lines")'))
        if 'makeSticky(' in src and not re.search(r'castLight\(|sceneLight\(', src):
            out.append(('FAIL', 'flat characters are not lit by their scene: use castLight from prototypes/ricks-look/scenelight.js (RULEBOOK.md section 6)'))
        if 'makeSticky(' in src:
            w = where(ep); lvl = 'FAIL' if w and w[1] >= STUDIO_FROM[w[0]] else 'WARN'
            if not re.search(r'makeStudio\(', src): out.append((lvl, 'the sets have no studio finish (textures, shaped light, air): use makeStudio from prototypes/ricks-look/studio.js (RULEBOOK.md section 6)'))
            if 'drawRichFace' not in src and 'people3d.js' not in src: out.append((lvl, 'plain faces: give makeSticky rich: drawRichFace from prototypes/ricks-look/face2.js (RULEBOOK.md section 6)'))
        if s.get('channel') == 'world_of_how' and (re.search(r'people3d', src) or s.get('experiment', {}).get('vars', {}).get('character') == 'model3d'):
            out.append(('FAIL', 'World of How uses the stick-figure cast only: no realistic 3D people (people3d.js / character model3d). RULEBOOK.md section 6'))
        if 'inside' not in src: out.append(('WARN', 'window.QA.inside is missing: list everything the story puts into something, so the contact check can test it'))
    return out


def notes_problems(ep, s, text, dark=False):
    """[(level, text)] for the upload note that goes to george with the file"""
    out = []; ep = Path(ep); src = '\n'.join(f.read_text(errors='ignore') for f in [*ep.glob('*.html'), *ep.glob('*.js')])
    if s.get('fiction'):
        if not re.search(r'fictional story|made-up story|story is (?:fictional|made up)', text, re.I): out.append(('FAIL', 'made-up story: the description must say it is a fictional story'))
        if re.search(r'\bSources?:', text) or claims_true(text): out.append(('FAIL', 'made-up story: no "Sources:" line and no claim that it is true'))
    elif not re.search(r'\bSources?:', text): out.append(('FAIL', 'the description has no "Sources:" line'))
    speaks = any(ln.get('speaker') not in (None, 'narrator') for b in s.get('beats', []) for ln in b.get('lines', []))
    if speaks and not re.search(r'dramati[sz]ed|paraphras|not (?:real|exact) quot', text, re.I): out.append(('FAIL', 'characters speak: say in the description that their lines are dramatised, not real quotes'))
    # a flat-cast page may import people3d.js just for its motion smoothing: then nobody is a 3D person
    if 'people3d.js' in src and (s.get('experiment') or {}).get('vars', {}).get('character') != 'flat' and not re.search(r"accurate likeness", text, re.I): out.append(('FAIL', '3D people: the description needs the "aren\'t accurate likenesses" line (RULEBOOK.md)'))
    if 'loadModel(' in src and not re.search(r'CC.?BY|Creative Commons', text, re.I): out.append(('WARN', 'the page loads models: paste A.creditLines() into the description unless every one is CC0'))
    m = re.search(r'^#+\s*(?:Suggested )?title[^\n]*\n+([^\n]+)', text, re.I | re.M) or re.search(r'^\W*(?:Suggested )?title\W*[:：]\W*([^\n]+)', text, re.I | re.M)
    w = where(ep)
    if not re.search(r'^\W*Thumbnail\W*[:：]\W*\S', text, re.I | re.M): out.append(('FAIL' if w and w[1] >= THUMB_FROM[w[0]] else 'WARN', 'the note has no "Thumbnail:" line: make the still with tools/thumb_still.cjs (RULEBOOK.md section 8)'))
    if not m: out.append(('WARN', 'no title found in the note'))
    elif '#' in m.group(1): out.append(('FAIL', f'no hashtags in the title: "{m.group(1).strip()}"'))
    if re.search(r'^#+\s*title', text, re.I | re.M) and m and re.search(r'No Such Thing As A Fish|Darknet Diaries', m.group(1), re.I): out.append(('FAIL', 'never name a podcast in the title'))
    return out


def check(ep, notes=None, files=True):
    """[(level, text)] for an episode folder; FAILs become WARNs for Shorts from before the rulebook; None if it is not a numbered Short"""
    w = where(ep); f = Path(ep) / 'script.json'
    if not w or not f.exists(): return None
    s = json.loads(f.read_text()); dark = w[0] == 'dark'
    out = script_problems(s, dark) + [('FAIL' if strict(ep, s) else 'WARN', t) for t in cast_problems(s)] + (file_problems(ep, s) if files else [])
    if notes: out += notes_problems(ep, s, Path(notes).read_text(), dark)
    return out if enforced(ep) else [('WARN', t) for _, t in out]


def report(ep, notes=None, files=True):
    """print the problems, return how many are FAILs"""
    out = check(ep, notes, files)
    for level, t in out or []: print(f'{ep} rule {level}: {t}')
    return sum(level == 'FAIL' for level, _ in out or [])


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'): print(__doc__); sys.exit(0)
    note = a[a.index('--notes') + 1] if '--notes' in a else None
    eps = [e.rstrip('/') for e in a if e not in ('--notes', note)]
    for e in eps:
        if not (Path(e) / 'script.json').exists(): print(f'{e}: no script.json'); sys.exit(2)
        if not where(e): print(f'{e}: not a numbered Short, nothing checked')
    n = sum(report(e, note) for e in eps)
    print(f'{n} broken rule(s) that must be fixed'); sys.exit(1 if n else 0)
