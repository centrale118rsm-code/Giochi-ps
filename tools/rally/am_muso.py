# Toglie la scritta AUTOMEDICA dal muso (c'è già sul cofano visto da sopra, altrimenti si legge due volte).
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
f='/home/user/giochi-ps/derby/rally/am-davanti.webp'; a=np.asarray(Image.open(f).convert('RGB')).astype(float); v,u=np.mgrid[0:a.shape[0],0:a.shape[1]]
z=(v>251)&(v<np.interp(u,[90,150,330,520,600],[292,298,309,301,290]))&(u>100)&(u<612); m=G(z.astype(float),1.5)[...,None]; b=a[256:296,540:600].reshape(-1,3); c=np.median(b[b.min(1)>120],0); s=np.interp(v,[250,310],[1.03,.90])[...,None]
Image.fromarray((a*(1-m)+c*s*m).clip(0,255).astype('uint8')).save(f,quality=88)
