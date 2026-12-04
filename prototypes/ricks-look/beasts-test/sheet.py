# python3 sheet.py [OUT.jpg] [tile,tile,...]: contact sheet of out/*.jpg in TILE order
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out', 'contact.jpg')
order = ['mac_sit', 'mac_sit2', 'mac_walk', 'mac_threat', 'mac_threat_cu', 'mac_cu_front', 'mac_leap0', 'mac_leap1', 'mac_leap', 'mac_leap3', 'mac_flee',
         'dog_walk', 'dog_trot', 'dog_sit', 'dog_bark', 'dog_side', 'dog_front', 'dog_cu', 'dog_fight', 'dog_whine', 'fight', 'bite', 'bite_cu', 'hats', 'hats2', 'hats3']
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
tiles = [(n, os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg')) and (not only or n in only)]
cols = 6 if len(tiles) > 8 else max(1, len(tiles)); W = 1800 if cols >= 4 else 600 * cols; w = W // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (W, rows * (h + 22)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 22); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 3, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=88); print(out, im.size)
