# python3 sheet.py [OUT.jpg] [all]: contact sheet of out/*.jpg: the six views 3 x 2 (default) or every tile with 'all'
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != 'all' else os.path.join(D, 'out', 'contact.jpg')
order = ['f34', 'side', 'r34', 'wheel', 'top', 'chains'] + (['night', 'plane', 'retract', 'nose'] if 'all' in sys.argv[1:] else [])
tiles = [(n, os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg'))]
cols = 3 if len(tiles) <= 6 else 5; w = 1800 // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (1800, rows * (h + 22)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 22); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 4, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=88); print(out, im.size)
