# python3 sheet.py 1.0,3.0 -> stills/m.jpg : frames on top, faces below
import sys
from PIL import Image
n=sys.argv[1].split(',');w=2400//len(n);h=w*16//9;m=Image.new('RGB',(w*len(n),h+w))
for i,x in enumerate(n):
  a=Image.open(f'stills/s_{x}.jpg').convert('RGB');m.paste(a.resize((w,h)),(w*i,0));m.paste(a.crop((270,480,810,1020)).resize((w,w)),(w*i,h))
m.save('stills/m.jpg')
