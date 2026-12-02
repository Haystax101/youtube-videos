import sys; sys.path.insert(0,'pipeline')
from backgrounds import generate
from pathlib import Path
R=("cinematic photorealistic digital painting, dramatic moody lighting, high detail, sharp focus, rich contrast, "
   "YouTube thumbnail composition, clean and simple, no text, no letters, no logos, no watermark")
P={
 'l': "a laptop on a desk in a pitch dark room, its screen glowing deep red with a sinister dark website, a hooded figure in a black hoodie sitting behind it with face hidden in shadow, red light on the hoodie. "+R,
 'h': "a quiet suburban American house at night, flashing red and blue police lights reflecting on the walls, yellow police tape across the front lawn, eerie atmosphere. "+R,
 'b': "a pile of shiny gold bitcoin coins on a dark table next to an old instant photo face down and a burner phone, red rim light, noir mood. "+R,
}
out=Path(sys.argv[1])
for k,p in P.items():
    for v in (1,2):
        try: generate(p+f" variation {v}",1344,768,out/f'{k}{v}.jpg'); print(k,v,flush=True)
        except Exception as e: print(k,v,'ERR',str(e)[:120],flush=True)
