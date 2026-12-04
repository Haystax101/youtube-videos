# python3 sheet.py [OUT.jpg]: contact sheet of out/*.jpg in TILE order
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'out', 'contact.jpg')
order = ['garden_wide', 'garden_path', 'garden_fight', 'garden_perch', 'garden_palace', 'garden_vines', 'garden_bench', 'sick_wide', 'sick_bed', 'sick_door', 'sick_table', 'germ_wide', 'germ_bite', 'germ_late', 'athens_wide', 'athens_crowd', 'athens_table', 'athens_acropolis', 'anatolia_wide', 'anatolia_road', 'anatolia_aerial', 'study_wide', 'study_desk', 'study_page']
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
tiles = [(n, os.path.join(D, 'out', n + '.jpg')) for n in order if os.path.exists(os.path.join(D, 'out', n + '.jpg')) and (not only or n in only)]
cols = 6; w = 1800 // cols; h = w * 16 // 9; rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (1800, rows * (h + 22)), '#111'); d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
except Exception: f = ImageFont.load_default()
for i, (lab, p) in enumerate(tiles):
    x, y = (i % cols) * w, (i // cols) * (h + 22); im.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22)); d.text((x + 3, y + 3), lab, fill='#fff', font=f)
im.save(out, quality=88); print(out, im.size)
