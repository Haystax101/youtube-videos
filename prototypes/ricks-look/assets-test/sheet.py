# python3 sheet.py [OUT.jpg] [REF1.jpg REF2.jpg ...]: 1080 px wide contact sheet of out/*.jpg (reference frames, if given,
# go first; never commit a sheet that contains them).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out', 'contact.jpg')
order = ['helm', 'helm_noext1', 'anchor', 'anchor_noext1', 'q_nature', 'q_nature_fs104', 'ours_nature', 'sky_kit', 'sky_fs09', 'sky_fs104']
tiles = [('REF ' + os.path.basename(p), p) for p in sys.argv[2:]] + [(n.replace('_noext1', ' (fallback)'), os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg'))]
cols = 6; w = 1080 // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (1080, rows * (h + 20)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 20); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 20)); d.text((x + 3, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=90); print(out, im.size)
