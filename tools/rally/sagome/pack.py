from PIL import Image
import numpy as np
from scipy.ndimage import distance_transform_edt as E
def bleed(im):
    a=np.asarray(im).copy(); m=a[...,3]>90; i=E(~m,return_distances=False,return_indices=True); rgb=a[...,:3][i[0],i[1]]; return Image.fromarray(np.dstack([rgb,a[...,3]]).astype('uint8'))
T=['quercia','frassino','pioppo','pino','cipresso','cespuglio','cesp2','quercia2']
W=Image.new('RGBA',(2048,1024))
for i,n in enumerate(T): W.paste(Image.open(n+'.png').convert('RGBA'),((i%4)*512,(i//4)*512))
bleed(W).save('/home/user/giochi-ps/derby/rally/alberi.webp',quality=80,alpha_quality=80,method=6,exact=True)
P=Image.new('RGBA',(1024,256))
for i in range(8): P.paste(Image.open(f'p{i}.png').convert('RGBA'),(i*128,0))
bleed(P).save('/home/user/giochi-ps/derby/rally/gente.webp',quality=84,method=6,exact=True)
B=Image.new('RGBA',(2048,1300),(120,150,190,255)); B.alpha_composite(W); B.alpha_composite(P,(0,1040)); B.resize((1536,975)).save('/tmp/imp.png')
