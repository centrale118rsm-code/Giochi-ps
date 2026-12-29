from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates as mc, distance_transform_edt as E, gaussian_filter as G
def rd(f): return np.asarray(Image.open(f)).astype(float)
def samp(a,X,Y): return np.dstack([mc(a[...,c],[Y,X],order=1,mode='nearest') for c in range(4)])
def bleed(r,t=150):
    m=r[...,3]>t; m2=E(m)>4; i=E(~m2,return_distances=False,return_indices=True); return np.where(m2[...,None],r[...,:3],r[...,:3][i[0],i[1]]),m
def H(src,dst):
    A=[];b=[]
    for (x,y),(u,v) in zip(src,dst): A+= [[u,v,1,0,0,0,-x*u,-x*v],[0,0,0,u,v,1,-y*u,-y*v]]; b+=[x,y]
    return np.append(np.linalg.solve(np.array(A,float),np.array(b,float)),1).reshape(3,3)
out='/home/user/giochi-ps/derby/rally/'
# fianco: 4,64 m x 1,76 m, 340 px/m
P=340;Wd,Hg=int(4.64*P),int(1.76*P); h=H([(645,1228),(2070,1120),(645,748),(2065,672)],[(-1.31,0),(1.31,0),(-1.31,.93),(1.31,.93)])
v,u=np.mgrid[0:Hg,0:Wd]; z=u/P-2.32; y=1.76-v/P; q=np.einsum('ij,jkl->ikl',h,np.array([z,y,np.ones_like(z)])); L=samp(rd('am_lato.png'),q[0]/q[2],q[1]/q[2])
rgb,m=bleed(L); Image.fromarray(np.dstack([L[...,:3],L[...,3]]).clip(0,255).astype('uint8')).save('lato_r.png')
# profilo: per ogni z il bordo alto e basso
cols=np.arange(0,Wd,17); print('W,H',Wd,Hg); print([(round(c/P-2.32,2),round(1.76-np.argmax(m[:,c])/P,2),round((Hg-1-np.argmax(m[::-1,c])-Hg)/-P,2)) for c in cols if m[:,c].any()])
np.save('lato_rgb.npy',rgb)
# davanti: righe sagomate
S=360; fw,fh=int(1.92*S),int(1.76*S); v,u=np.mgrid[0:fh,0:fw]; x=u/S-.96; yy=1.76-v[:,0]/S
Yr=[0,.30,.55,.78,.92,1.06,1.50,1.62,1.76]; sr=[1700,1640,1495,1270,1215,995,738,690,655]; hr=[.85,.86,.88,.89,.87,.78,.62,.56,.54]; hp=[590,585,588,590,560,462,300,268,262]; cx=[690,680,675,690,695,722,765,765,765]
ks=np.interp(yy,Yr,np.array(hp)/np.array(hr)); X=np.interp(yy,Yr,cx)[:,None]+x*ks[:,None]; Y=np.interp(yy,Yr,sr)[:,None]*np.ones_like(X)
F=samp(rd('am_a.png'),X,Y); f,_=bleed(F); Image.fromarray(f.clip(0,255).astype('uint8')).save(out+'am-davanti.webp',quality=86)
# cofano visto da sopra
v,u=np.mgrid[0:256,0:512]; t=1-v[:,0]/255.; X=(np.interp(t,[0,1],[715,695]))[:,None]+(u/511-.5)*2*np.interp(t,[0,1],[470,540])[:,None]; C=samp(rd('am_a.png'),X,(1005+(v/255.)*215)); Image.fromarray(C[...,:3].clip(0,255).astype('uint8')).save(out+'am-cofano.webp',quality=86)
# dietro: tre fasce
v,u=np.mgrid[0:fh,0:fw]; R=[(1.76,.56,(520,880),(1140,860)),(1.60,.58,(497,962),(1163,938)),(1.08,.80,(318,1262),(1292,1312)),(.42,.84,(330,1610),(1272,1800)),(.22,.80,(415,1690),(1225,1862)),(0,.8,(480,1790),(1180,1960))]; X=np.zeros((fh,fw));Y=X.copy(); x=u/S-.96; ya=1.76-v/S
for a,b in zip(R,R[1:]):
    k=(ya<=a[0])&(ya>=b[0]-1e-6); t=(a[0]-ya)/(a[0]-b[0]); hw=a[1]+(b[1]-a[1])*t; s=(x/hw+1)/2
    for arr,i in((X,0),(Y,1)): l=a[2][i]+(b[2][i]-a[2][i])*t; r=a[3][i]+(b[3][i]-a[3][i])*t; arr[k]=(l+(r-l)*s)[k]
B=samp(rd('am_b.png'),X,Y); b_,_=bleed(B); Image.fromarray(b_.clip(0,255).astype('uint8')).save(out+'am-dietro.webp',quality=86)
Image.fromarray(rgb.clip(0,255).astype('uint8')).save('lato_b.png')
W=Image.new('RGB',(1600,1900)); W.paste(Image.open('lato_b.png'),(0,0)); W.paste(Image.open(out+'am-davanti.webp'),(0,620)); W.paste(Image.open(out+'am-dietro.webp'),(720,620)); W.paste(Image.open(out+'am-cofano.webp'),(0,1280)); g=Image.new('RGBA',(Wd,Hg),(255,0,255,255)); g.alpha_composite(Image.open('lato_r.png')); W.paste(g.convert('RGB').resize((789,299)),(720,1280)); W.save('/tmp/am2.png')
