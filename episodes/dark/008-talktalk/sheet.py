# usage: python3 sheet.py STILLS_DIR OUT.jpg  (all s_*.jpg sorted by time, 6 per row, 270x480)
import sys,glob,os
from PIL import Image,ImageDraw
fs=sorted(glob.glob(os.path.join(sys.argv[1],'s_*.jpg')),key=lambda f:float(os.path.basename(f)[2:-4]))
n=len(fs);cols=6;rows=(n+cols-1)//cols;o=Image.new('RGB',(cols*270,rows*500),'white');d=ImageDraw.Draw(o)
for i,f in enumerate(fs):
  im=Image.open(f).resize((270,480));x,y=(i%cols)*270,(i//cols)*500;o.paste(im,(x,y));d.text((x+4,y+482),os.path.basename(f)[2:-4],fill='black')
o.save(sys.argv[2],quality=85)
