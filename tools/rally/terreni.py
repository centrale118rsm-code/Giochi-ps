# Terreni di PSRally, disegnati al computer (nessuna foto): ghiaia, sabbia, fango, roccia. 512x512 ripetibili
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G
S=512; R=np.random.default_rng(7); out=sys.argv[1]
def fb(o,seed,p=.5,b=4):
    r=np.random.default_rng(seed); a=np.zeros((S,S)); amp=1
    for i in range(o):
        n=b*2**i
        if n>S: break
        g=r.normal(size=(n,n)); z=np.fft.fft2(g); 
        # interpolazione periodica via zero padding morbido
        f=np.zeros((S,S),complex); h=n//2; f[:h,:h]=z[:h,:h]; f[:h,-h:]=z[:h,-h:]; f[-h:,:h]=z[-h:,:h]; f[-h:,-h:]=z[-h:,-h:]
        q=np.real(np.fft.ifft2(f))*(S/n)**2; a+=amp*q/q.std(); amp*=p
    return a/a.std()
def light(h,k=1.,ao=6):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.sqrt(gx**2+gy**2+1); l=(-gx*.45-gy*.55+.8)/n/1.07
    return np.clip(l,.12,1.5)*np.clip(1+(h-G(h,ao,mode='wrap'))*.10,.45,1.3)
def stones(h,col,cnt,r0,r1,pal,seed):
    r=np.random.default_rng(seed); yy,xx=np.mgrid[-24:25,-24:25]
    for _ in range(cnt):
        rad=min(r1,r0*(1-r.random())**(-1/2.3)); cx,cy=r.integers(0,S,2); a=r.random()*np.pi; e=.62+.38*r.random(); m=int(rad*1.5)+2
        if m>24: m=24
        X=xx[24-m:25+m,24-m:25+m]; Y=yy[24-m:25+m,24-m:25+m]; u=(X*np.cos(a)+Y*np.sin(a))/rad; v=(-X*np.sin(a)+Y*np.cos(a))/rad/e
        th=np.arctan2(v,u); wob=1+.13*np.sin(3*th+r.random()*6)+.08*np.sin(5*th+r.random()*6); d=(np.abs(u)**2.5+np.abs(v)**2.5)**(1/2.5)/wob
        top=np.clip(1-d**3,0,None)**.5*rad*.62; ix=(cx+X)%S; iy=(cy+Y)%S; base=h[iy,ix]; nh=h[cy,cx]*.6+top+(u*r.normal()+v*r.normal())*rad*.09; w=(d<1)&(nh>base)
        h[iy[w],ix[w]]=nh[w]; c=pal[r.integers(len(pal))]*(.8+.4*r.random()); col[iy[w],ix[w]]=c
def save(n,rgb): Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save(f'{out}/{n}.webp',quality=82,method=6)
P=lambda *a:[np.array(x,float) for x in a]
# ghiaia chiara calcarea delle strade bianche
h=fb(6,1)*1.2; col=np.ones((S,S,3))*np.array([158,140,112])+fb(5,2)[...,None]*np.array([10,9,8])
stones(h,col,9000,1.1,3.2,P([188,178,158],[170,156,132],[150,138,120],[200,192,176],[140,122,98]),3)
stones(h,col,900,3.0,9,P([196,188,170],[176,166,148],[156,148,136],[206,200,186]),4)
h+=fb(8,5,.75,64)*.25; save('ghiaia',col*(light(h,.42)[...,None])*1.12+fb(7,9,.8,64)[...,None]*4)
# sabbia: grana fine, piccole onde del vento
yy,xx=np.mgrid[0:S,0:S]/S; w=fb(3,11)*.35; rip=np.sin(2*np.pi*(9*yy+2*xx+w*.55)); h=rip*1.5+fb(6,12)*1.0; g=R.normal(size=(S,S)); h+=g*.22
col=np.ones((S,S,3))*np.array([214,184,134])+fb(4,13)[...,None]*np.array([8,8,9])+(R.random((S,S,1))>.985)*(-46)+g[...,None]*7
stones(h,col,130,1.2,3.4,P([170,150,120],[222,206,178],[130,112,90]),14); save('sabbia',col*light(h,.36)[...,None]*1.13)
# fango: solchi morbidi, zolle, parti bagnate più scure e lucide
h=fb(7,21,.62,3)*3.4+np.abs(fb(5,22,.6,6))*-1.9; h=G(h,1.1,mode='wrap'); wet=1/(1+np.exp((h-(-2.2))*1.4)); l=light(h,.55)
col=np.array([112,82,54])*(1-wet[...,None])+np.array([62,45,31])*wet[...,None]; col=col+fb(6,23)[...,None]*np.array([8,6,5]); c2=col*l[...,None]
gx=(np.roll(h,-1,1)-np.roll(h,1,1)); gy=(np.roll(h,-1,0)-np.roll(h,1,0)); sp=np.exp(-((gx+.7)**2+(gy+.8)**2)*2.2)*(.25+wet); save('fango',c2*1.12+sp[...,None]*np.array([96,100,108]))
# roccia calcarea del Titano: strati e fratture
h=fb(7,31,.62,3)*3; st=np.sin(2*np.pi*(7*yy+fb(3,32)*.10+.3*np.sin(2*np.pi*xx))); h+=np.sign(st)*np.abs(st)**.4*2.4+np.abs(fb(5,33,.6,5))*2.2
col=np.array([176,166,146])+fb(5,34)[...,None]*np.array([13,12,11])-np.clip(fb(4,35),0,3)[...,None]*np.array([10,10,11]); save('roccia',col*light(h,.42)[...,None]*1.1)
# nuvole (solo grigio, ripetibile in orizzontale) e rumore generico
c=fb(7,41,.56,3); save('nuvole',np.repeat((np.clip(c*.24+.42,0,1)*255)[...,None],3,2))
