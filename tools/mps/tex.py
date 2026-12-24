from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; f=lambda s:ImageFont.truetype(F,s); r=random.Random(5)
def road(d,p,c,w): d.line(p,fill=c,width=w,joint='curve')
im=Image.new('RGB',(1024,560),(20,30,40)); d=ImageDraw.Draw(im)
for i in range(26): x,y=r.random()*1024,r.random()*560; d.ellipse([x-90,y-60,x+90,y+60],fill=(22+r.randint(0,8),36+r.randint(0,12),44))
def wig(x,y,a,n,s):
    P=[(x,y)]
    for _ in range(n): a+=r.uniform(-.45,.45); x+=math.cos(a)*s; y+=math.sin(a)*s; P.append((x,y))
    return P
for i in range(46): road(d,wig(r.random()*1024,r.random()*560,r.random()*6.3,12,26),(62,82,96),3)
for i in range(9): road(d,wig(r.random()*1024,r.choice([0,560]),r.uniform(1,5),26,34),(120,140,150),6)
P=wig(60,470,-.4,30,34); road(d,P,(240,180,60),10)
for (x,y),c in zip([P[5],P[14],P[22],(500,200)],[(240,60,50),(60,200,110),(60,200,110),(70,150,250)]): d.ellipse([x-26,y-26,x+26,y+26],outline=c,width=3); d.ellipse([x-12,y-12,x+12,y+12],fill=c)
d.rectangle([0,0,1024,44],fill=(12,20,30)); d.text((16,8),'MEZZI IN SERVIZIO',font=f(24),fill=(210,225,235)); im.save('x_map.png')
im=Image.new('RGB',(1024,560),(14,20,30)); d=ImageDraw.Draw(im); d.rectangle([0,0,1024,56],fill=(30,62,104)); d.text((18,12),'INTERVENTI',font=f(28),fill='white')
for i in range(9): y=70+i*53; d.rectangle([12,y,1012,y+45],fill=(22,31,44)); d.rectangle([12,y,30,y+45],fill=[(220,50,45),(235,180,40),(60,180,90),(60,180,90)][r.randint(0,3)]); [d.rectangle([50+k*190,y+15,50+k*190+r.randint(70,160),y+29],fill=(130,150,170)) for k in range(5)]
im.save('x_lst.png')
im=Image.new('RGB',(1024,560),(8,10,12)); d=ImageDraw.Draw(im)
for q in range(4):
    x,y=(q%2)*512,(q//2)*280; b=60+q*14; d.rectangle([x+4,y+4,x+508,y+276],fill=(b,b+4,b+2)); d.polygon([(x+4,y+276),(x+200,y+130),(x+330,y+130),(x+508,y+276)],fill=(b+36,b+38,b+36)); d.rectangle([x+60+q*60,y+120,x+190+q*60,y+190],fill=(180,184,180)); d.text((x+14,y+12),'CAM %d'%(q+1),font=f(18),fill=(230,230,230))
im=im.filter(ImageFilter.GaussianBlur(1.2)); im.save('x_cam.png')
im=Image.new('RGB',(1024,560),(4,8,10)); d=ImageDraw.Draw(im)
for k,(c,y) in enumerate([((60,230,110),130),((240,210,60),290),((80,190,250),440)]):
    pts=[]
    for x in range(0,760,3):
        t=(x%150)/150; v=0
        if k==0: v= -90*math.exp(-((t-.4)/.02)**2)+22*math.exp(-((t-.45)/.02)**2)-14*math.exp(-((t-.65)/.05)**2)
        else: v=-50*math.sin(t*math.pi)**2*(1-.4*t)
        pts.append((x+10,y+v))
    d.line(pts,fill=c,width=5); d.text((800,y-80),['78','98','16'][k],font=f(90),fill=c)
im.save('x_vit.png')
im=Image.new('RGB',(1024,560),(30,90,46)); d=ImageDraw.Draw(im)
for i in range(8): d.polygon([(i*128,150),(i*128+64,150),(i*150-80,560),(i*150-160,560)],fill=(36,104,54))
d.rectangle([0,0,1024,150],fill=(60,64,80)); [d.ellipse([x,y,x+8,y+9],fill=(r.randint(90,220),r.randint(80,200),r.randint(80,200))) for x in range(0,1024,11) for y in range(10,140,13)]
d.line([(0,300),(1024,300)],fill=(230,240,230),width=5); d.ellipse([400,230,640,380],outline=(230,240,230),width=5)
for i in range(13): x,y=r.randint(60,960),r.randint(190,500); c=(210,40,40) if i%2 else (240,240,245); d.rectangle([x,y,x+16,y+26],fill=c); d.ellipse([x+2,y-13,x+14,y],fill=(200,160,130)); d.rectangle([x+1,y+26,x+15,y+42],fill=(30,30,50))
d.rectangle([24,20,300,60],fill=(10,14,24)); d.text((34,24),'SMR 1-1 ITA',font=f(28),fill='white'); im.filter(ImageFilter.GaussianBlur(1)).save('x_tv.png')
im=Image.new('RGB',(1024,696),(244,244,240)); d=ImageDraw.Draw(im); d.rectangle([0,0,1024,110],fill=(24,70,150)); d.text((40,30),'2026',font=f(56),fill='white')
for m in range(12):
    x,y=30+(m%4)*250,130+(m//4)*188
    for a in range(31): d.rectangle([x+a%7*31,y+a//7*30,x+a%7*31+26,y+a//7*30+24],fill=[(150,190,235),(60,110,200),(240,205,90),(235,235,235)][r.randint(0,3)])
im.save('x_cal.png')
