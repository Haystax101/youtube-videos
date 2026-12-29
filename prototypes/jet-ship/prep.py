"""One-off prep for the jet clip. 1: paints the real shipping-line logos out of the container ship's texture (safe to repeat).
2: `prep.py voice` puts 0.65 s of air before the pilot's line, so the crash gets its moment (run once on a fresh voice.wav + timeline.json)."""
import sys, os, json
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..')
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
P = f'{R}/assets/ext/v_ship/textures/Containers_baseColor.png'; im = Image.open(P).convert('RGB'); d = ImageDraw.Draw(im); k = 4096 / 500
for x0, y0, x1, y1 in [(4, 95, 104, 150), (321, 82, 424, 162), (456, 404, 476, 426), (416, 466, 428, 487)]:
    d.rectangle([x0 * k, y0 * k, x1 * k, y1 * k], fill=im.getpixel((int((x0 - 1) * k), int((y0 - 1) * k))))
im.save(P)
if sys.argv[1:] == ['voice']:
    import soundfile as sf, numpy as np
    G = 0.65; tl = json.load(open(f'{H}/timeline.json')); assert not tl.get('gapped')
    b = tl['beats'][-1]; x, sr = sf.read(f'{H}/voice.wav'); c = int((tl['beats'][-2]['words'][-1]['e'] + b['start']) / 2 * sr)
    sf.write(f'{H}/voice.wav', np.concatenate([x[:c], np.zeros((int(G * sr),) + x.shape[1:]), x[c:]]), sr)
    b['start'] += G; b['end'] += G
    for w in b['words']: w['s'] += G; w['e'] += G
    tl['duration'] += G; tl['gapped'] = G; json.dump(tl, open(f'{H}/timeline.json', 'w'), indent=1)
