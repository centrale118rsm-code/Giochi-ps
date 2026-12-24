import sys,json
from PIL import Image
o=sys.argv[1]; W,H=360,520; lim=json.load(open(o+'/limbs.json')); names=['base']+[f'{l}_{s}' for l in('armF','armB','legF','legB') for s in 'ul']
P={};ims=[];y=0;full=Image.new('RGBA',(W,H))
for n in names:
    im=Image.open(f'{o}/{n}.png').convert('RGBA'); b=im.getchannel('A').point(lambda a:255 if a>6 else 0).getbbox(); b=(max(0,b[0]-1),max(0,b[1]-1),min(W,b[2]+1),min(H,b[3]+1)); c=im.crop(b)
    P[n]=dict(sy=y,w=c.width,h=c.height,ox=b[0],oy=b[1]); ims.append((c,y)); y+=c.height+2
sh=Image.new('RGBA',(max(c.width for c,_ in ims),y))
for c,yy in ims: sh.paste(c,(0,yy))
sh.save(o+'.webp',quality=86,alpha_quality=92,method=6); json.dump(dict(W=W,H=H,limbs=lim,parts=P),open(o+'.json','w'))
for n in['legB_l','legB_u','legF_l','legF_u','base','armB_l','armB_u','armF_l','armF_u']: full.alpha_composite(Image.open(f'{o}/{n}.png').convert('RGBA'))
bg=Image.new('RGBA',(W,H),(120,126,132,255)); bg.alpha_composite(full); bg.save(o+'_v.png'); print(sh.size)
