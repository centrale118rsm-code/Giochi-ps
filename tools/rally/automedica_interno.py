import cv2,numpy as np
im=cv2.imread('/tmp/n/foto.png').astype(np.uint8);H,W=im.shape[:2];C=(590,537);S=2
def poly(pts,sh=(H,W)):
  m=np.zeros((sh[0]*4,sh[1]*4),np.uint8);cv2.fillPoly(m,[(np.array(pts,float)*4).astype(np.int32)],255);return cv2.resize(m,(sh[1],sh[0]),interpolation=cv2.INTER_AREA)
def arc(r,a,b,n=60): return [(C[0]+r*np.cos(t),C[1]-r*np.sin(t)) for t in np.radians(np.linspace(a,b,n))]
est=poly([(590+375*np.cos(t),537.5+371*np.sin(t)) for t in np.linspace(0,6.283,240)])
su=poly(arc(303,20,165,80)+[(298,488),(345,468),(385,462),(428,458),(450,436),(490,416),(540,405),(590,401),(650,405),(700,418),(738,442),(765,452),(820,466),(860,486)])
sx=poly([(288,606),(330,612),(410,612),(428,606),(450,640),(478,690),(498,745),(508,795),(497,824),(470,826)]+arc(303,247,196,40))
dx=poly([(892,628),(830,628),(756,620),(738,640),(712,690),(690,740),(672,790),(680,826),(700,832)]+arc(303,292,343,40))
al=np.clip(est.astype(int)-su-sx-dx,0,255).astype(np.uint8)
v=np.dstack([im,al]);r=380;t=np.zeros((2*r,2*r,4),np.uint8);y0=C[1]-r;src=v[y0:min(H,C[1]+r),C[0]-r:C[0]+r];t[:src.shape[0],:src.shape[1]]=src
# sotto la foto finisce: la corona si chiude
cv2.imwrite('/tmp/n/vol2.png',t)
m=cv2.dilate((al>0).astype(np.uint8)*255,np.ones((9,9)))
bg=im.copy();bg=cv2.inpaint(bg,m,7,cv2.INPAINT_TELEA)
hub=np.maximum(poly([(292,470),(440,440),(760,440),(905,470),(905,660),(292,660)]),poly([(430,452),(520,398),(660,398),(760,445),(780,912),(400,912)]));h=cv2.GaussianBlur(hub,(0,0),14)[...,None]/255.
bg=(bg*(1-h)+np.array([16,15,15])*h)
rng=np.random.default_rng(1);bg=np.where((m>0)[...,None],bg+rng.normal(0,1.6,(H,W,1)),bg).clip(0,255).astype(np.uint8)
T=300;big=np.zeros((H+T,W,3),np.uint8);big[T:]=bg
for y in range(0,64):   # montante che prosegue in alto
  pass
for Y in range(-T,66):
  d=(66-Y)*40/54;xs=np.arange(W)+d;big[Y+T]=np.stack([np.interp(xs,np.arange(W),bg[66:69].mean(0)[:,c],right=255) for c in range(3)],1)
a=np.full((H+T,W),255,np.uint8);o=lambda p:[(x,y+T) for x,y in p]
win=poly(o([(W+5,-T-5),(W+5,147),(1300,142),(1200,139),(1000,135.5),(800,137),(600,141),(450,149),(360,154),(290,156),(262,152),(238,142),(220,128),(205,108),(188,84),(171,59),(171-400,59-540)]),a.shape)
por=poly(o([(-5,128),(8,150),(20,185),(30,225),(36,262),(-5,272)]),a.shape)
fuo=poly(o([(-5,64),(-5,-T-5),(-5,-T-5)]),a.shape)
a=np.clip(a.astype(int)-win-por,0,255).astype(np.uint8)
# via l'alone bianco sul bordo
e=(a<250);k=cv2.erode((a>250).astype(np.uint8),np.ones((5,5)));big=np.where(((a>0)&(k==0))[...,None],cv2.inpaint(big,((a>0)&(k==0)).astype(np.uint8)*255|(a==0).astype(np.uint8)*0,3,cv2.INPAINT_TELEA),big)
L=160;nb=np.zeros((H+T,W+2*L,3),np.uint8);na=np.zeros((H+T,W+2*L),np.uint8);nb[:,L:L+W]=big;na[:,L:L+W]=a
nb[:,L+W:]=big[:,W-L:][:,::-1];na[:,L+W:]=a[:,W-L:][:,::-1]
for Y in range(-T,H):
  if Y<66:
    d=(66-Y)*40/54; xs=np.arange(-L,0)+d; nb[Y+T,:L]=np.stack([np.interp(xs,np.arange(W),bg[66:69].mean(0)[:,c]) for c in range(3)],1); na[Y+T,:L]=np.clip((171-d-np.arange(-L,0))*255,0,255)
  else: nb[Y+T,:L]=big[Y+T,1:L+1][::-1]*.8; na[Y+T,:L]=a[Y+T,1:L+1][::-1]
yy,xx=np.mgrid[-T:H,-L:0];win2=(yy>136+xx*1.35)&(yy<274-xx*.10);nb[:,:L][win2]=(20,18,18);na[:,:L][win2]=0
fr=(yy<=136+xx*1.35)&(yy>=66);nb[:,:L][fr]=(22,20,20);na[:,:L][fr]=255
sot=(yy>=274-xx*.10)&(yy<286-xx*.10);nb[:,:L][sot]=(70,68,68)
q_=nb[T+20:T+112,:L+46].copy();nb[T+20:T+112,:L+46]=cv2.blur(q_,(1,61));na=np.where(True,cv2.GaussianBlur(na,(0,0),.8),na)
big,a=nb,na
out=np.dstack([big,a]);cv2.imwrite('/tmp/n/cab2.png',out)
from PIL import Image
D='/home/user/giochi-ps/derby/rally/';Image.open('/tmp/n/cab2.png').save(D+'abitacolo2.webp',quality=86,method=6);Image.open('/tmp/n/vol2.png').save(D+'volante2.webp',quality=88,method=6)
W+=2*L;b=Image.new('RGB',(W,H+T+0),(90,150,90));i=Image.open('/tmp/n/cab2.png');b.paste(i,(0,0),i);b2=b.copy();w=Image.open('/tmp/n/vol2.png').rotate(35,resample=Image.BICUBIC);b2.paste(w,(C[0]-r+L,C[1]-r+T),w);o=Image.new('RGB',(W*2,H+T));o.paste(b,(0,0));o.paste(b2,(W,0));o.resize((W*2*6//10,(H+T)*6//10)).save('/tmp/n/cabp.png')
