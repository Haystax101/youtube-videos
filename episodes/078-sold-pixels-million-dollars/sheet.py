# python3 sheet.py out.jpg 1.0 2.0 ...  : contact sheet of stills/s_T.jpg (STILLS=/tmp/dir to read elsewhere)
import sys, os
D=os.environ.get('STILLS','stills')
from PIL import Image, ImageDraw
ts=sys.argv[2:]; n=min(6,len(ts)); w,h=330,587
im=Image.new('RGB',(n*w,-(-len(ts)//n)*h))
for i,t in enumerate(ts):
    a=Image.open(f'{D}/s_{t}.jpg').resize((w,h)); ImageDraw.Draw(a).text((8,8),t,fill='yellow'); im.paste(a,(i%n*w,i//n*h))
im.save(sys.argv[1],quality=88)
