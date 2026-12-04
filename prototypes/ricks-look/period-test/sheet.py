# python3 sheet.py [OUT.jpg]: contact sheet of out/*.jpg in tile order (period.js sets).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out', 'contact.jpg')
order = ['yard_wide', 'yard_crowd', 'yard_press', 'yard_vehicle', 'yard_tower', 'yard_door', 'bridge_wide', 'bridge_crash', 'bridge_water', 'bridge_bridge', 'bridge_road', 'bridge_farm',
         'ship_wide', 'ship_side', 'ship_ramp', 'ship_bridge', 'ship_deck', 'ship_bow', 'hill_side', 'hill_bottom', 'hill_top', 'hill_wide', 'hill_feet']
tiles = [(n, os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg'))]
cols = 6; w = 1800 // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (1800, rows * (h + 22)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 22); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 3, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=88); print(out, im.size)
