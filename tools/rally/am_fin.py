from PIL import Image, ImageDraw
import numpy as np
from scipy.ndimage import gaussian_filter as G
out='/home/user/giochi-ps/derby/rally/'
a=np.asarray(Image.open('lato_b.png').convert('RGB')).astype(float).copy(); H,W,_=a.shape
def fill(x0,x1,y0,y1):
    for y in range(y0,y1):
        l=a[y,x0-4:x0].mean(0); r=a[y,x1:x1+4].mean(0); t=np.linspace(0,1,x1-x0)[:,None]; a[y,x0:x1]=l*(1-t)+r*t
fill(556,612,40,186)
# brancardo sotto le porte nero, come nella foto
yy=np.arange(H); y0=np.interp(np.arange(W),[498,560,905,1112],[470,474,474,470]).astype(int)
for x in range(505,1112): a[y0[x]:,x]=[24,25,28]+np.random.normal(0,2,3)
L=Image.fromarray(a.clip(0,255).astype('uint8')); R=L.transpose(Image.FLIP_LEFT_RIGHT)
for x0,y0,x1,y1 in [(694,282,1094,331),(622,336,846,438),(494,219,538,264),(487,285,541,313)]:
    c=L.crop((x0,y0,x1,y1)); m=Image.new('L',c.size,0); ImageDraw.Draw(m).rectangle((4,4,c.width-5,c.height-5),fill=255); m=Image.fromarray(G(np.asarray(m).astype(float),2).astype('uint8')); R.paste(c,(W-x1,y0),m)
for n,i in(('sx',L),('dx',R)): i.resize((1536,round(H*1536/W)),Image.LANCZOS).save(out+f'am-{n}.webp',quality=86)
def rim(im,cx,cy,r,n):
    c=im.convert('RGB').crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((256,256),Image.LANCZOS); c.save(out+n+'.webp',quality=86); return c
c1=rim(Image.open('lato_r.png'),1236,501,113,'am-ruota'); A=Image.open('/home/user/giochi-ps/derby/amb/left.webp'); c2=rim(A,1575,815,128,'amb-ruota')
V=Image.new('RGB',(1576,900)); V.paste(R,(0,0)); V.paste(c1,(0,620)); V.paste(c2,(300,620)); V.save('/tmp/am3.png')
