# python3 sheet.py [OUT.jpg] [REF1.jpg ...]: contact sheet of out/*.jpg in TILE order (reference frames, if given, go
# first; NEVER commit a sheet that contains them: refs are private).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out', 'contact.jpg')
order = ['pack_street', 'pack_shops', 'pack_cars', 'pack_tennis', 'pack_golf', 'pack_train', 'pack_sport', 'pack_props', 'pack_room', 'pack_diner', 'pack_sea', 'car_ours', 'car_raw', 'car_look', 'car_toon', 'car_look_side', 'ship_34', 'ship_ph_raw', 'ship_ph_look', 'ship_ph_close', 'ship_bow', 'ship_34', 'ship_close', 'ship_stern', 'ship_wreck', 'palace_wide', 'palace_throne', 'palace_window', 'court_wide', 'court_judges', 'court_book', 'flags', 'props', 'boat', 'road_wide', 'road_ms', 'road_gauge']
tiles = [('REF ' + os.path.basename(p), p) for p in sys.argv[2:]] + [(n, os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg'))]
cols = 6; w = 1800 // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (1800, rows * (h + 22)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 22); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 3, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=88); print(out, im.size)
