from rembg import remove,new_session
from PIL import Image
import numpy as np
S=[new_session(n) for n in ['isnet-general-use','u2net']]
for f,o in [('d8d5aa06','lato'),('5d4694ae','a'),('a33cb317','b')]:
    im=Image.open(f'/tmp/{f}-image.jpg').convert('RGB'); a=np.max([np.asarray(remove(im,session=s,only_mask=True)) for s in S],0); r=Image.fromarray(np.dstack([np.asarray(im),a])); r.save(f'am_{o}.png'); print(o,Image.fromarray((a>128).astype('uint8')*255).getbbox())
    g=Image.new('RGBA',r.size,(255,0,255,255)); g.alpha_composite(r); g.thumbnail((1000,1000)); g.save(f'am_{o}_v.png')
W=Image.new('RGB',(2130,1000)); x=0
for o in 'lato','a','b': m=Image.open(f'am_{o}_v.png').convert('RGB'); W.paste(m,(x,0)); x+=m.width
W.save('/tmp/am.png')
