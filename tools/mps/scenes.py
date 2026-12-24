import bpy, math, random, sys
from mathutils import Vector
argv=sys.argv[1:]; NAME=argv[0]; DMG=argv[1]=='1'; SPP=int(argv[2]); SCALE=float(argv[3]); OUT=argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; rnd=random.Random(7)
COL=bpy.context.collection
def mat(name,col,rough=.5,metal=0,bump=0,bscale=40,var=0,vscale=3,emit=None,es=0,glass=False,coat=0):
    k=name; m=bpy.data.materials.get(k)
    if m: return m
    m=bpy.data.materials.new(k); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    c=(*[((x/255)**2.2) for x in col],1); b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if var:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=vscale; n.inputs['Detail'].default_value=8; nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['A'].default_value=tuple([v*(1-var) for v in c[:3]])+(1,); mx.inputs['B'].default_value=tuple([min(1,v*(1+var*.6)) for v in c[:3]])+(1,)
        nt.links.new(n.outputs['Fac'],mx.inputs['Factor']); nt.links.new(mx.outputs['Result'],b.inputs['Base Color'])
        mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(.02,rough-.14); mr.inputs['To Max'].default_value=min(1,rough+.14); nt.links.new(n.outputs['Fac'],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],b.inputs['Roughness'])
    if bump:
        n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=bscale; n2.inputs['Detail'].default_value=6; nt.links.new(tc.outputs['Object'],n2.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.01; nt.links.new(n2.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    if emit: b.inputs['Emission Color'].default_value=(*[((x/255)**2.2) for x in emit],1); b.inputs['Emission Strength'].default_value=es
    if glass: b.inputs['Transmission Weight'].default_value=1; b.inputs['Roughness'].default_value=.02
    return m
def tiles(name,c1,c2,grout,w,h,rough=.3,gap=.004,var=.25,offset=0,wall=False,crack=False,bump=.35):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new; N=nt.nodes.new
    tc=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); L(tc.outputs['Object'],mp.inputs['Vector'])
    if wall: mp.inputs['Rotation'].default_value=(math.pi/2,0,0)
    br=N('ShaderNodeTexBrick'); br.offset=offset; br.squash=1; C=lambda c:(*[((x/255)**2.2) for x in c],1)
    br.inputs['Color1'].default_value=C(c1); br.inputs['Color2'].default_value=C(c2); br.inputs['Mortar'].default_value=C(grout); br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=gap; br.inputs['Mortar Smooth'].default_value=.1; br.inputs['Brick Width'].default_value=w; br.inputs['Row Height'].default_value=h
    L(mp.outputs['Vector'],br.inputs['Vector'])
    n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; n.inputs['Detail'].default_value=10; n.inputs['Roughness'].default_value=.65; L(tc.outputs['Object'],n.inputs['Vector'])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1; L(br.outputs['Color'],mx.inputs['A'])
    mr0=N('ShaderNodeMapRange'); mr0.inputs['From Min'].default_value=.3; mr0.inputs['From Max'].default_value=.7; mr0.inputs['To Min'].default_value=1-var*1.6; mr0.inputs['To Max'].default_value=1; L(n.outputs['Fac'],mr0.inputs['Value']); L(mr0.outputs['Result'],mx.inputs['B'])
    col=mx.outputs['Result']; hgt=br.outputs['Fac']; inv=N('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; L(hgt,inv.inputs[1]); hout=inv.outputs[0]
    if crack:
        v=N('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=2.6; nn=N('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=5; L(tc.outputs['Object'],nn.inputs['Vector'])
        ad=N('ShaderNodeMix'); ad.data_type='RGBA'; ad.inputs['Factor'].default_value=.12; L(tc.outputs['Object'],ad.inputs['A']); L(nn.outputs['Color'],ad.inputs['B']); L(ad.outputs['Result'],v.inputs['Vector'])
        cr=N('ShaderNodeMapRange'); cr.inputs['From Min'].default_value=0; cr.inputs['From Max'].default_value=.022; L(v.outputs['Distance'],cr.inputs['Value'])
        # zone senza piastrella (sottofondo)
        n3=N('ShaderNodeTexVoronoi'); n3.inputs['Scale'].default_value=2.6; L(ad.outputs['Result'],n3.inputs['Vector']); sp=N('ShaderNodeSeparateColor'); L(n3.outputs['Color'],sp.inputs['Color'])
        ms=N('ShaderNodeMath'); ms.operation='GREATER_THAN'; ms.inputs[1].default_value=.62; L(sp.outputs[0],ms.inputs[0])
        nz=N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=28; nz.inputs['Detail'].default_value=8; L(tc.outputs['Object'],nz.inputs['Vector'])
        rp=N('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.035,.032,.03,1); rp.color_ramp.elements[1].color=(.2,.18,.16,1); L(nz.outputs['Fac'],rp.inputs['Fac'])
        m1=N('ShaderNodeMix'); m1.data_type='RGBA'; L(ms.outputs[0],m1.inputs['Factor']); L(col,m1.inputs['A']); L(rp.outputs['Color'],m1.inputs['B'])
        m2=N('ShaderNodeMix'); m2.data_type='RGBA'; m2.blend_type='MULTIPLY'; m2.inputs['Factor'].default_value=.95; L(m1.outputs['Result'],m2.inputs['A']); L(cr.outputs['Result'],m2.inputs['B']); col=m2.outputs['Result']
        sb=N('ShaderNodeMath'); sb.operation='MULTIPLY_ADD'; sb.inputs[1].default_value=-3; L(ms.outputs[0],sb.inputs[0]); a2=N('ShaderNodeMath'); a2.operation='ADD'; L(hout,a2.inputs[0]); L(cr.outputs['Result'],a2.inputs[1]); L(a2.outputs[0],sb.inputs[2]); hout=sb.outputs[0]; bump=1
    L(col,b.inputs['Base Color'])
    mr=N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(.03,rough-.12); mr.inputs['To Max'].default_value=min(1,rough+.2); L(n.outputs['Fac'],mr.inputs['Value']); L(mr.outputs['Result'],b.inputs['Roughness'])
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004 if not crack else .02; L(hout,bp.inputs['Height']); L(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def add(me,name,m,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,me); COL.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    return o
def box(loc,size,m,bev=.008,rot=(0,0,0),par=None):
    x,y,z=[s/2 for s in size]; v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('b'); me.from_pydata(v,[],f); o=add(me,'b',m,loc,rot)
    if bev: d=o.modifiers.new('v','BEVEL'); d.width=min(bev,min(size)*.45); d.segments=3; d.limit_method='NONE'
    if par: o.parent=par
    return o
def cyl(loc,r,h,m,rot=(0,0,0),seg=32,bev=.004,par=None,r2=None):
    r2=r if r2 is None else r2; v=[];f=[]
    for i in range(seg): a=i/seg*math.tau; v+= [(math.cos(a)*r,math.sin(a)*r,-h/2),(math.cos(a)*r2,math.sin(a)*r2,h/2)]
    for i in range(seg): j=(i+1)%seg; f.append((2*i,2*j,2*j+1,2*i+1))
    f.append([2*i for i in range(seg)][::-1]); f.append([2*i+1 for i in range(seg)])
    me=bpy.data.meshes.new('c'); me.from_pydata(v,[],f); 
    for p in me.polygons[:seg]: p.use_smooth=True
    o=add(me,'c',m,loc,rot)
    if par: o.parent=par
    return o
def prism(pts,w,m,loc=(0,0,0),rot=(0,0,0),bev=.05,par=None,seg=4):   # profilo X-Z estruso in Y
    n=len(pts); v=[(x,-w/2,z) for x,z in pts]+[(x,w/2,z) for x,z in pts]; f=[list(range(n)),list(range(n,2*n))[::-1]]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); me.validate(); o=add(me,'p',m,loc,rot)
    if bev: d=o.modifiers.new('v','BEVEL'); d.width=bev; d.segments=seg; d.limit_method='ANGLE'; o.modifiers.new('n','WEIGHTED_NORMAL'); [setattr(p,'use_smooth',True) for p in me.polygons]
    if par: o.parent=par
    return o
def text(t,loc,size,m,rot=(math.pi/2,0,0),par=None,ex=.004):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ex; o=bpy.data.objects.new('t',c); COL.objects.link(o); o.location=loc; o.rotation_euler=rot; c.materials.append(m)
    if par: o.parent=par
    return o
def area(loc,size,pw,col=(255,244,230),rot=(0,0,0),spread=math.pi,cam=False):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=pw; l.color=[(x/255)**2.2 for x in col]; l.spread=spread; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=loc; o.rotation_euler=rot; o.visible_camera=cam; return o
def panel(loc,size,es,col=(255,246,235)):  # pannello luminoso a soffitto
    box(loc,(size[0]+.06,size[1]+.06,.05),WH,.01); box((loc[0],loc[1],loc[2]-.03),(size[0],size[1],.012),mat('em%s'%es,(255,255,255),emit=col,es=es),0); area((loc[0],loc[1],loc[2]-.06),size,es*18*size[0]*size[1]/.36*.5,col)
WH=mat('white',(232,232,228),.45,bump=.05); GR=mat('grey',(120,122,126),.5); DK=mat('dark',(22,23,26),.45); ST=mat('steel',(190,192,196),.22,1,var=.1); BK=mat('blk',(9,9,11),.35); RED=mat('red',(176,24,22),.55,bump=.2,bscale=60); ORG=mat('org',(232,92,16),.5); BLU=mat('blu',(24,58,140),.45); YEL=mat('yel',(236,178,28),.5); WOOD=mat('wood',(156,112,68),.45,var=.35,vscale=6); PLA=mat('pla',(222,221,214),.85,bump=.25,bscale=90,var=.06,vscale=1.2)
def lamps(on,z,col,es):
    for x in(-6,-2,2,6):
        for y in(-2.4,.6,3.4):
            if (x,y) in on: panel((x,y,z),(.58,.58),es,col)
            else: box((x,y,z-.005),(.6,.6,.03),mat('spento',(196,198,200),.3),.004)
def debris(n,x0,x1,y0,y1,ms,smin=.02,smax=.11):
    for i in range(n):
        s=smin+(smax-smin)*rnd.random()**3; v=[(rnd.uniform(-1,1)*s,rnd.uniform(-1,1)*s,rnd.uniform(-.5,.6)*s) for _ in range(9)]
        import bmesh; bm=bmesh.new(); [bm.verts.new(p) for p in v]; bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('d'); bm.to_mesh(me); bm.free(); add(me,'d',ms[i%len(ms)],(rnd.uniform(x0,x1),rnd.uniform(y0,y1),s*.3),(rnd.random()*6,rnd.random()*6,rnd.random()*6))
BR=mat('brick',(120,66,46),.9,bump=.6,bscale=30,var=.4,vscale=8); CON=mat('conc',(120,117,110),.9,bump=.5,bscale=25,var=.3,vscale=2)
def wallhole(x,y,z,r,rot=0):   # intonaco saltato: mattoni a vista con bordo irregolare
    n=26; pts=[(x+math.cos(i/n*math.tau)*r*rnd.uniform(.62,1.1),z+math.sin(i/n*math.tau)*r*rnd.uniform(.6,1.05)) for i in range(n)]
    me=bpy.data.meshes.new('h'); me.from_pydata([(a,y,b) for a,b in pts],[],[list(range(n))[::-1]]); add(me,'h',BRW)
    pts2=[(x+(a-x)*1.13+rnd.uniform(-.02,.02),z+(b-z)*1.13) for a,b in pts]; me=bpy.data.meshes.new('h2'); me.from_pydata([(a,y+.003,b) for a,b in pts2],[],[list(range(n))[::-1]]); add(me,'h2',CON)
    for k in range(7):   # crepe
        a=rnd.random()*math.tau; px,pz=x+math.cos(a)*r*.95,z+math.sin(a)*r*.95
        for j in range(5):
            l=r*rnd.uniform(.25,.5); a+=rnd.uniform(-.6,.6); qx,qz=px+math.cos(a)*l,pz+math.sin(a)*l; w=.013*(1-j*.17); nx,nz=-math.sin(a)*w,math.cos(a)*w
            me=bpy.data.meshes.new('k'); me.from_pydata([(px-nx,y+.001,pz-nz),(qx-nx*.7,y+.001,qz-nz*.7),(qx+nx*.7,y+.001,qz+nz*.7),(px+nx,y+.001,pz+nz)],[],[(0,1,2,3)]); add(me,'k',DK); px,pz=qx,qz
BRW=tiles('brw',(128,64,42),(96,48,34),(120,112,100),.24,.075,.9,.012,.5,.5,True)
def pane(x,y,z,w,h,m,thick=.012):   # vetro intero o rotto
    if not DMG: return box((x,y,z),(w,thick,h),m,.001)
    # schegge rimaste ai bordi
    N=16; per=[]
    for i in range(N):
        t=i/N*4; s=int(t); u=t-s; per.append([(-1+2*u,-1),(1,-1+2*u),(1-2*u,1),(-1,1-2*u)][s])
    for i in range(N):
        a,b=per[i],per[(i+1)%N]; k=rnd.uniform(.12,.55); cx=(a[0]+b[0])/2*(1-k); cz=(a[1]+b[1])/2*(1-k)
        me=bpy.data.meshes.new('s'); me.from_pydata([(x+a[0]*w/2,y,z+a[1]*h/2),(x+b[0]*w/2,y,z+b[1]*h/2),(x+cx*w/2,y,z+cz*h/2)],[],[(0,1,2)]); o=add(me,'s',m); o.modifiers.new('q','SOLIDIFY').thickness=.006
def room(wx,by,h,fl,wl,ceil=True,wl2=None,front=-9):
    box((0,(by+front)/2,-.05),(2*wx+2,by-front+2,.1),fl,0); box((0,by+.05,h/2),(2*wx+2,.1,h),wl,0)
    box((-wx-.05,(by+front)/2,h/2),(.1,by-front,h),wl2 or wl,0); box((wx+.05,(by+front)/2,h/2),(.1,by-front,h),wl2 or wl,0)
    if ceil:
        c=tiles('ceil',(226,226,220),(218,218,212),(150,150,146),.6,.6,.9,.012,.06,0,False,False,.2); box((0,(by+front)/2,h+.05),(2*wx+2,by-front,.1),c,0)
        if DMG:
            for i in range(5): box((rnd.uniform(-wx*.8,wx*.8),rnd.uniform(1,by-.8),h-.12),(.6,.6,.02),WH,.002,(rnd.uniform(.3,.7),rnd.uniform(-.4,.4),0))
def ambulance(loc,rz,lights=True):
    e=bpy.data.objects.new('amb',None); COL.objects.link(e); e.location=loc; e.rotation_euler=(0,0,rz)
    W=mat('awhite',(236,236,232),.22,coat=1); G=mat('aglass',(14,18,24),.06,coat=1); TY=mat('tyre',(16,16,17),.85,bump=.4)
    P=[(-2.95,.42),(-2.95,2.45),(-2.8,2.62),(1.0,2.62),(1.35,2.5),(2.12,1.42),(2.82,1.18),(2.98,.95),(3.0,.42)]
    prism(P,2.02,W,bev=.07,par=e)
    for s in(-1,1):
        y=s*1.013
        def sp(pts,m,o=0): n=len(pts); me=bpy.data.meshes.new('q'); me.from_pydata([(a,y+s*(.003+o),b) for a,b in pts],[],[list(range(n)) if s<0 else list(range(n))[::-1]]); q=add(me,'q',m); q.parent=e
        sp([(.98,1.45),(1.98,1.45),(1.38,2.28),(.98,2.28)],G); sp([(-1.0,1.55),(.55,1.55),(.55,2.2),(-1.0,2.2)],G)
        sp([(-2.93,1.02),(2.86,1.02),(2.7,1.22),(-2.93,1.22)],ORG,.001); sp([(-2.93,.9),(2.9,.9),(2.88,.97),(-2.93,.97)],BLU,.001)
        for xx in(.75,-1.15): sp([(xx,.5),(xx+.012,.5),(xx+.012,2.4),(xx,2.4)],DK,.001)
        text('AMBULANZA',(-1.95,y+s*.006,1.42),.26,ORG,(math.pi/2,0,0 if s<0 else math.pi),e); text('118',(-2.1,y+s*.006,1.88),.42,BLU,(math.pi/2,0,0 if s<0 else math.pi),e)
        for wx in(-1.95,2.0):
            cyl((wx,s*.93,.36),.43,.12,DK,(math.pi/2,0,0),par=e); cyl((wx,s*.95,.35),.35,.24,TY,(math.pi/2,0,0),par=e); cyl((wx,s*1.075,.35),.2,.012,ST,(math.pi/2,0,0),par=e); cyl((wx,s*1.085,.35),.06,.012,DK,(math.pi/2,0,0),par=e)
        box((1.45,s*1.13,1.5),(.12,.2,.3),BK,.03,par=e)
        box((2.93,s*.72,.98),(.12,.36,.2),mat('hl',(240,240,240),.1,coat=1,emit=(255,244,220),es=3 if lights else .1),.03,par=e); box((-2.955,s*.9,1.1),(.03,.12,.5),mat('tl',(150,8,8),.2,coat=1,emit=(255,20,10),es=.6),.01,par=e)
    # parabrezza
    me=bpy.data.meshes.new('w'); me.from_pydata([(1.42,-.9,2.44),(1.42,.9,2.44),(2.13,.94,1.45),(2.13,-.94,1.45)],[],[(0,3,2,1)]); o=add(me,'w',G,(.022,0,.02)); o.parent=e
    box((2.99,0,.62),(.06,1.8,.3),DK,.03,par=e); box((3.0,0,.86),(.03,1.1,.12),BK,.01,par=e)
    box((.75,0,2.72),(.42,1.5,.16),mat('lb',(20,60,220),.1,coat=1,emit=(30,90,255),es=14 if lights else .4),.05,par=e); box((-2.6,0,2.7),(.2,1.3,.13),mat('lb',(20,60,220)),.04,par=e)
    return e
def chair(x,y,rz,c=BLU,office=False):
    e=bpy.data.objects.new('ch',None); COL.objects.link(e); e.location=(x,y,0); e.rotation_euler=(0,0,rz)
    if DMG and rnd.random()<.6: e.rotation_euler=(math.pi/2*rnd.choice([1,-1]),0,rz); e.location.z=.3
    box((0,0,.46),(.46,.46,.06),c,.03,par=e); box((0,.22,.82),(.44,.05,.42),c,.03,(-.12,0,0),par=e)
    if office:
        cyl((0,0,.27),.03,.34,ST,par=e)
        for i in range(5): a=i/5*math.tau; box((math.cos(a)*.15,math.sin(a)*.15,.09),(.3,.04,.03),BK,.008,(0,0,a),par=e); cyl((math.cos(a)*.29,math.sin(a)*.29,.04),.035,.05,BK,(math.pi/2,0,a),par=e)
    else:
        for a in(-.2,.2):
            for b in(-.2,.2): cyl((a,b,.23),.014,.46,ST,par=e)
def cabinet(x,y,z,w,d,h,m,doors=2,handle=ST,drawers=0,front=-1):
    box((x,y,z+h/2),(w,d,h),m,.006)
    if drawers:
        for i in range(drawers): hh=h/drawers; box((x,y-d/2-.012,z+hh*(i+.5)),(w-.03,.022,hh-.02),m,.006,(0,rnd.uniform(-.05,.05) if DMG else 0,0)); box((x,y-d/2-.04,z+hh*(i+.5)+hh*.2),(.14,.02,.014),handle,.004)
    else:
        for i in range(doors):
            dw=w/doors; cx=x-w/2+dw*(i+.5); a=(rnd.uniform(-1.2,0) if DMG and rnd.random()<.45 else 0); hx=cx-dw/2
            box((hx+math.cos(a)*dw/2,y-d/2-.012+math.sin(a)*dw/2,z+h/2),(dw-.015,.022,h-.02),m,.005,(0,0,a))
            if not a: box((cx+dw*.36*(1 if i%2==0 else -1),y-d/2-.04,z+h*.5),(.014,.022,.16),handle,.004)
def monitor(x,y,z,w,h,emc,es=2.4,rz=0,txt=None):
    box((x,y,z),(w,.04,h),BK,.01,(0,0,rz))
    if not DMG:
        o=box((x+math.sin(rz)*.024,y-math.cos(rz)*.024,z),(w-.03,.004,h-.03),emc,0,(0,0,rz))
def screenmat(name,c1,c2,sc=6,es=2.2):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; tc=N('ShaderNodeTexCoord'); v=N('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=sc; nt.links.new(tc.outputs['Object'],v.inputs['Vector']); r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*[(x/255)**2.2 for x in c2],1); r.color_ramp.elements[1].color=(*[(x/255)**2.2 for x in c1],1); r.color_ramp.elements[1].position=.06; nt.links.new(v.outputs['Distance'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=es; b.inputs['Base Color'].default_value=(0,0,0,1); return m
def imgmat(n,es=1.6):
    m=bpy.data.materials.get('i'+n)
    if m: return m
    m=bpy.data.materials.new('i'+n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    tc=N('ShaderNodeTexCoord'); sp=N('ShaderNodeSeparateXYZ'); cb=N('ShaderNodeCombineXYZ'); L(tc.outputs['Generated'],sp.inputs[0]); L(sp.outputs['X'],cb.inputs['X']); L(sp.outputs['Z'],cb.inputs['Y'])
    im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load('/home/claude/work/bg/x_%s.png'%n); L(cb.outputs[0],im.inputs['Vector']); L(im.outputs['Color'],b.inputs['Base Color'])
    if es: L(im.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=es; b.inputs['Base Color'].default_value=(0,0,0,1)
    b.inputs['Roughness'].default_value=.25 if es else .7
    return m
def world(c,s):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*[(x/255)**2.2 for x in c],1); w.node_tree.nodes['Background'].inputs[1].default_value=s
EXPO=0; FSTOP=1.6
# ───────────────────────────── scene ─────────────────────────────
if NAME=='garage':
    fl=tiles('fl',(138,130,118),(122,115,104),(74,70,64),.30,.15,.34,.006,.32,.5,crack=DMG); wl=mat('gw',(168,166,160),.85,bump=.3,var=.12,vscale=1)
    room(10,7,3.5,fl,wl)
    met=mat('shut',(46,60,62),.38,.5,var=.25,vscale=2)
    for k,cx in enumerate((-7.4,-2.45,2.45,7.4)):
        W=4.1
        for i in range(int(W/.17)):
            xx=cx-W/2+.085+i*.17; bent=DMG and rnd.random()<.35
            box((xx,6.9,1.62),(.15,.05,2.7),met,.018,(rnd.uniform(-.1,.02) if bent else 0,rnd.uniform(-.05,.05) if bent else 0,rnd.uniform(-.3,.3) if bent else 0))
        box((cx,6.86,.16),(W,.2,.32),wl,.01); box((cx,6.88,3.05),(W,.12,.14),met,.01)
    for cx in(-4.95,0,4.95): box((cx,6.7,1.75),(.62,.62,3.5),wl,.02); box((cx,6.385,.5),(.625,.012,1.0),mat('yb',(214,168,30),.6,var=.3),.002); [box((cx,6.377,.12+i*.25),(.64,.01,.09),BK,0,(0,.5,0)) for i in range(4)]
    EX=mat('exit',(10,120,60),.4,emit=(20,200,100),es=1.6); box((2.45,6.82,2.75),(.62,.05,.26),EX,.01); text('USCITA',(2.45,6.785,2.75),.13,mat('ew',(255,255,255),emit=(255,255,255),es=2.5))
    ambulance((-5.9,4.1,0),math.radians(-28),False)
    # banco attrezzi, bombole, estintore, gomme
    box((6.4,5.9,.88),(2.4,.7,.06),WOOD,.01); [box((6.4+a,5.9+b,.43),(.07,.07,.86),DK,.005) for a in(-1.1,1.1) for b in(-.28,.28)]; cabinet(6.9,5.9,0,1.0,.6,.84,RED,drawers=4)
    box((6.2,6.42,1.7),(2.4,.03,1.0),GR,.005)
    for i in range(12): box((5.15+i*.19,6.38,1.75+rnd.uniform(-.1,.1)),(.035,.02,rnd.uniform(.2,.42)),ST if i%3 else RED,.006,(0,rnd.uniform(-.8,.8) if DMG else 0,0))
    for i in range(4): cyl((8.4,5.3,.12+i*.23),.34,.22,mat('tyre2',(18,18,19),.85,bump=.4))
    for i in range(3): cyl((3.75+i*.27,6.35,.62),.115,1.2,mat('ox',(222,224,222),.35)); cyl((3.75+i*.27,6.35,1.28),.06,.14,ST)
    cyl((-.0,6.32,1.1),.085,.5,RED); cyl((1.1,6.4,.1),.0,.1,RED)
    for i in range(3): cyl((-3.3+i*.55,5.9,.35),.02,.0,RED)
    cn=mat('cone',(232,82,14),.5)
    for cx,cy in((3.6,4.6),(4.3,5.2)): cyl((cx,cy,.3),.15,.55,cn,r2=.02,rot=(math.pi/2,0,1) if DMG else (0,0,0)); box((cx,cy,.02),(.38,.38,.04),cn,.01)
    for x in(-6.6,-2.2,2.2,6.6):
        for y in(-2.5,2.6): panel((x,y,3.46),(1.2,.3),9,(236,242,255))
    world((90,100,120),.12); EXPO=.35
elif NAME=='piazzale':
    asp=mat('asph',(44,45,49),.42,bump=.5,bscale=120,var=.35,vscale=.7)
    if DMG: asp=tiles('aspd',(46,47,51),(40,41,45),(40,41,45),2,2,.42,.0,.3,0,False,True)
    box((0,8,-.05),(60,60,.1),asp,0)
    for i in range(6): box((-7.5+i*3,3.6,.004),(.12,3.4,.004),mat('line',(210,210,205),.7,var=.4,vscale=6),0)
    # pozzanghere
    for (px,py,r) in((-1.8,2.3,1.1),(3.1,1.7,.8),(-4.6,1.1,.7),(5.8,3.2,1.2)):
        n=30; me=bpy.data.meshes.new('pz'); me.from_pydata([(px+math.cos(i/n*math.tau)*r*(1+.25*math.sin(i*1.7)),py+math.sin(i/n*math.tau)*r*.6*(1+.2*math.cos(i*2.1)),.006) for i in range(n)],[],[list(range(n))]); add(me,'pz',mat('water',(8,9,12),.03,coat=1))
    fc=mat('fac',(196,190,178),.85,bump=.2,var=.12,vscale=.8); box((0,13,4.2),(44,1,8.4),fc,.02); box((0,12.3,.35),(44,.6,.7),CON,.02)
    LIT=mat('lit',(255,220,170),emit=(255,205,140),es=3.2); LIT2=mat('lit2',(210,225,255),emit=(200,222,255),es=2.4); OFF=mat('off',(16,20,28),.06,coat=1); FR=mat('frm',(210,212,214),.4)
    for i in range(14):
        for j in range(2):
            x=-16.2+i*2.5; z=2.3+j*3.1
            if abs(x-2)<3.6 and j==0: continue
            box((x,12.47,z),(1.6,.1,1.55),FR,.01); r=rnd.random(); pm=LIT if r<.28 else LIT2 if r<.5 else OFF; 
            for s in(-.38,.38):
                if DMG and rnd.random()<.6: box((x+s,12.41,z),(.7,.02,1.4),mat('buio',(5,5,7),.9),0); pane(x+s,12.38,z,.7,1.4,mat('vr',(120,140,155),.05,coat=1))
                else: box((x+s,12.41,z),(.7,.02,1.4),pm,0)
    # pensilina PS
    box((2,9.9,3.35),(7.4,5,.3),WH,.03); box((2,7.38,3.35),(7.4,.04,.62),mat('ins',(170,16,18),.35,emit=(230,20,20),es=1.1),.01); text('PRONTO SOCCORSO',(2,7.34,3.35),.42,mat('insw',(255,255,255),emit=(255,255,255),es=5)); 
    for cx in(-1.4,5.4): cyl((cx,7.8,1.6),.12,3.2,ST)
    for cx in(.2,2,3.8): box((cx,9.9,3.18),(1.1,.25,.03),mat('em9',(255,255,255),emit=(240,246,255),es=16),0)
    area((2,9.8,3.1),(6,3),260,(235,243,255))
    box((2,12.35,1.4),(3.4,.16,2.8),FR,.02); [(box((2+s,12.3,1.38),(1.5,.01,2.6),mat('buio2',(28,34,40),.9),0) if DMG else 0, pane(2+s,12.26,1.38,1.5,2.6,mat('door',(170,215,235),.05,emit=(200,228,240),es=1.3))) for s in(-.8,.8)]
    ambulance((-4.6,6.6,0),math.radians(-20),True)
    if not DMG or True: area((-4.0,6.3,3.6),(1.5,.5),60,(60,110,255))
    # lampioni, siepi, paletti, panchina
    for lx in(-11,8.2,14):
        cyl((lx,8.4,2.7),.06,5.4,GR); box((lx-.45,8.4,5.4),(1.1,.22,.09),GR,.02); area((lx-.6,8.4,5.32),(.7,.2),330,(255,196,120)); box((lx-.6,8.4,5.345),(.7,.18,.02),mat('sod',(255,210,140),emit=(255,200,120),es=26),0)
    hd=mat('hedge',(26,48,22),.9,bump=1,bscale=22,var=.6,vscale=9)
    import bmesh
    for i in range(420):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=rnd.uniform(.1,.2)); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); add(me,'l',hd,(7.2+rnd.random()*11,11.2+rnd.uniform(-.4,.4),rnd.uniform(.1,1.05)),(rnd.random()*6,rnd.random()*6,0))
    for i in range(5): cyl((5.9+i*1.0,7.3,.45),.05,.9,RED if i%2 else WH,rot=(rnd.uniform(-1,1),0,0) if DMG else (0,0,0))
    area((0,-3,7),(9,4),420,(200,214,255),(math.radians(15),0,0))
    world((20,28,52),.7); EXPO=.55
elif NAME=='centrale':
    fl=tiles('fl',(150,150,150),(140,141,142),(92,92,92),.6,.6,.28,.005,.18,0,crack=DMG); wl=PLA; room(9.4,6.6,3.0,fl,wl)
    MAP=imgmat('map',2.4); MAP2=imgmat('cam',1.6); LST=imgmat('lst',2.0)
    for i,(x,m) in enumerate(((-4.4,LST),(-2.2,MAP2),(0,MAP),(2.2,LST),(4.4,MAP2))): monitor(x,6.5,2.25,2.05,1.12,m,rz=0)
    area((0,5.9,2.2),(10,1),70,(120,190,255),(math.radians(-90),0,0))
    dt=mat('desk',(225,226,226),.35)
    for x in(-4.6,-1.55,1.55,4.6):
        box((x,5.3,.74),(2.7,.85,.04),dt,.01); [box((x+a,5.3,.36),(.05,.75,.72),GR,.01) for a in(-1.25,1.25)]; box((x,5.62,.45),(2.5,.02,.5),GR,.005)
        for a in(-.6,.1): monitor(x+a,5.45,1.13,.62,.38,LST if a<0 else MAP); cyl((x+a,5.47,.86),.02,.2,BK)
        box((x-.3,5.05,.775),(.44,.15,.02),BK,.006); box((x+.75,5.15,.8),(.2,.24,.07),BK,.02); cyl((x+1.0,5.0,.81),.04,.1,RED if x>0 else WH); box((x+.95,5.6,.45),(.42,.5,.6),WH,.01)
        chair(x-.1+rnd.uniform(-.2,.2),4.45,math.pi+rnd.uniform(-.5,.5),BK,True)
    cyl((-6.6,6.5,2.45),.2,.04,WH,(math.pi/2,0,0)); cyl((-6.6,6.47,2.45),.18,.01,mat('ck',(245,245,245),.4),(math.pi/2,0,0)); box((-6.6,6.45,2.51),(.012,.01,.13),BK,0); box((-6.56,6.45,2.45),(.09,.01,.012),BK,0)
    cabinet(7.4,6.2,0,1.8,.6,2.1,WH,3); cabinet(-7.7,6.2,0,1.6,.6,2.1,WH,2)
    for i in range(14): box((6.75+i*.1,5.95,2.25),(.07,.26,.32),[RED,BLU,YEL,GR][i%4],.004,(0,rnd.uniform(-.3,.3) if DMG else 0,0))
    pl=mat('leaf',(36,84,34),.5,var=.4); cyl((5.95,5.9,.2),.2,.4,WH,r2=.24); [box((5.95+math.cos(a)*.22,5.9+math.sin(a)*.22,.85+rnd.uniform(-.2,.4)),(.1,.02,.6),pl,.004,(rnd.uniform(-.6,.6),math.cos(a)*.6,a)) for a in[rnd.random()*6.28 for _ in range(26)]]
    lamps([(-6,3.4),(-2,.6),(2,3.4),(6,.6),(-2,-2.4)],2.99,(236,242,255),11)
    world((120,130,150),.1); EXPO=.0
elif NAME=='amb':
    fl=mat('lino',(128,146,158),.22,var=.1,vscale=2,coat=.4)
    if DMG: fl=tiles('fld',(128,146,158),(116,144,164),(110,138,158),3,3,.22,.002,.12,0,False,True)
    wb=mat('wb',(196,206,216),.6,bump=.1,var=.05); room(9.4,6.4,3.0,fl,wb)
    CB=mat('cb',(62,92,146),.35); CL=mat('cl',(196,208,224),.35)
    for i in range(8): cabinet(-4.55+i*1.3,6.05,.1,1.28,.6,.76,CB if i%2 else CL,2,drawers=4 if i in(1,5) else 0)
    box((0,6.02,.89),(10.5,.68,.04),WH,.01); box((0,6.3,.05),(10.4,.4,.1),DK,0)
    GL=mat('cgl',(210,226,236),.05,glass=True)
    for i in range(3): 
        x=-6.6+i*0; 
    for x in(-3.6,3.6): box((x,6.36,2.1),(2.1,.08,1.0),WH,.01); [box((x,6.28,1.68+j*.055),(1.95,.05,.012),WH,.002,(.5+(rnd.uniform(-.5,.5) if DMG else 0),rnd.uniform(-.06,.06) if DMG else 0,0)) for j in range(17)]
    for i in range(3): box((-1.0+i*1.0,6.2,2.05),(.96,.36,.75),CL,.006); pane(-1.0+i*1.0,6.0,2.05,.86,.66,mat('cgd',(150,175,195),.05,coat=1)) 
    for i in range(34): 
        x=rnd.uniform(-5,5); h=rnd.uniform(.08,.24); m=[WH,YEL,BLU,ORG,mat('grn',(40,130,80),.4),ST][i%6]
        (cyl((x,6.05+rnd.uniform(-.2,.15),.91+(h/2 if not DMG else .04)),.04,h,m,(math.pi/2,0,rnd.random()*3) if DMG else (0,0,0)) if i%2 else box((x,6.05+rnd.uniform(-.2,.1),.91+h/2),(.16,.12,h),m,.006))
    # barella a sinistra
    e=bpy.data.objects.new('bar',None); COL.objects.link(e); e.location=(-5.0,4.0,0); e.rotation_euler=(0,0,.35 if not DMG else .8)
    box((0,0,.72),(2.0,.72,.09),mat('mtr',(28,30,36),.5),.03,par=e); box((-.72,0,.86),(.62,.7,.09),mat('mtr2',(238,238,234),.8,bump=.3),.04,(0,.45,0),par=e); box((.25,0,.79),(1.35,.7,.03),mat('sheet',(240,241,238),.85,bump=.8,bscale=9),.015,par=e)
    for s in(-.4,.4): box((0,s,.95),(1.5,.025,.03),ORG,.01,par=e); [cyl((a,s,.84),.012,.24,ST,par=e) for a in(-.7,-.35,0,.35,.7)]
    for a in(-.8,.8): [ (cyl((a,s,.4),.02,.6,ST,par=e),cyl((a,s,.08),.08,.04,DK,(math.pi/2,0,0),par=e)) for s in(-.28,.28)]; 
    box((0,0,.3),(1.6,.5,.04),ST,.01,par=e)
    # monitor, flebo, lampada scialitica
    cyl((5.6,4.8,.9),.02,1.8,ST); [box((5.6+math.cos(a)*.18,4.8+math.sin(a)*.18,.07),(.36,.03,.03),BK,.008,(0,0,a)) for a in[i*math.tau/5 for i in range(5)]]; box((5.6,4.8,1.82),(.36,.02,.02),ST,.004); box((5.76,4.8,1.62),(.12,.05,.26),mat('bag',(220,230,235),.1,coat=1),.02)
    VT=imgmat('vit',2.6); cabinet(6.7,4.9,0,.62,.55,.9,WH,drawers=4); monitor(6.7,4.9,1.18,.55,.4,VT,rz=-.25); cyl((6.7,4.92,.95),.03,.12,BK)
    cyl((2.6,3.4,2.75),.03,.5,WH); box((2.2,3.4,2.5),(.9,.06,.06),WH,.02); cyl((1.75,3.4,2.36),.34,.12,WH); cyl((1.75,3.4,2.29),.29,.012,mat('sci',(255,255,255),emit=(255,250,240),es=6))
    cabinet(8.1,6.05,0,1.3,.6,2.1,CL,2); cabinet(-7.9,6.05,0,1.6,.6,2.1,CB,2)
    text('SALA EMERGENZA',(0,6.37,2.72),.15,BLU)
    lamps([(-6,.6),(-2,3.4),(2,.6),(6,3.4),(2,-2.4)],2.99,(246,250,255),11)
    world((130,140,155),.12); EXPO=.05
elif NAME=='relax':
    fl=tiles('fl',(128,126,120),(118,116,111),(78,76,72),.6,.6,.3,.006,.22,0,crack=DMG); wt=tiles('wt',(150,186,200),(142,179,194),(188,205,210),.20,.10,.25,.004,.1,.5,True)
    room(9.2,6.3,3.0,fl,PLA); box((0,6.24,.95),(18.4,.02,1.9),wt,0)
    CW=mat('cw',(236,236,232),.25,coat=.3)
    for i in range(6): cabinet(1.1+i*.9,5.95,.1,.88,.62,.78,CW,2 if i!=2 else 1,drawers=3 if i==4 else 0); 
    for i in range(6): cabinet(1.1+i*.9,6.1,1.75,.88,.36,.75,CW,2)
    box((3.35,5.93,.9),(5.5,.68,.045),mat('top',(52,50,50),.25,coat=.5),.008); box((3.35,6.26,1.33),(5.5,.02,.8),wt,0)
    cyl((2.1,5.9,.99),.14,.16,ST); cyl((2.45,5.95,.98),.1,.14,RED); box((4.6,5.95,1.05),(.5,.38,.28),BK,.03); box((5.5,5.95,1.08),(.32,.35,.34),mat('cof',(60,20,20),.2,coat=1),.03); cyl((1.3,6,1.2),.012,.5,ST); cyl((3.4,5.9,.93),.0,.0,ST)
    for i in range(5): cyl((5.0+i*.09,5.75,.97),.03,.08,WH)
    fr=cabinet(6.9,5.95,0,.75,.68,1.95,ST,1)
    # divano, tavolino, tv, distributore
    SF=mat('sofa',(52,70,98),.9,bump=.5,bscale=70); box((-3.2,5.5,.28),(2.5,.9,.36),SF,.09); box((-3.2,5.9,.68),(2.5,.24,.6),SF,.1,(-.12,0,0)); [box((-3.2+s*1.28,5.5,.42),(.22,.92,.5),SF,.08) for s in(-1,1)]; [box((-3.2+s*.55,5.42,.5),(1.05,.7,.16),SF,.07,(rnd.uniform(-.5,.5) if DMG else 0,0,0)) for s in(-1,1)]; box((-4.0,5.6,.72),(.4,.14,.4),ORG,.06,(-.3,0,.2))
    TV=imgmat('tv',2); monitor(-3.2,6.2,1.95,1.5,.86,TV)
    e=(-6.5,5.8); box((e[0],e[1],.95),(1.0,.8,1.9),mat('dist',(28,30,36),.3,coat=.6),.03); box((e[0]-.12,e[1]-.41,1.15),(.66,.02,1.2),mat('distl',(255,255,255),emit=(255,240,215),es=.9),0)
    for r in range(5):
        for c in range(5): box((e[0]-.36+c*.12,e[1]-.44,.68+r*.23),(.09,.03,.15),[RED,YEL,BLU,ORG,mat('grn',(40,130,80),.4)][(r*2+c)%5],.01,(0,rnd.uniform(-.6,.6) if DMG else 0,0))
    box((e[0]+.36,e[1]-.41,1.2),(.16,.02,.5),GR,.005)
    # tavolo spostato a lato
    box((-6.2,3.4,.74),(1.7,.85,.04),mat('tb',(176,194,212),.3),.01,(0,0,.2)); [cyl((-6.2+a,3.4+b,.36),.022,.72,ST) for a in(-.7,.7) for b in(-.3,.3)]; chair(-5.3,4.1,.5); chair(-7,4.2,-.2); chair(6.0,4.2,-1.1); chair(6.9,4.0,-2.2)
    box((-.35,6.2,1.72),(1.15,.014,.78),imgmat('cal',0),0)
    lamps([(-6,3.4),(-2,.6),(2,3.4),(6,.6),(2,-2.4)],2.99,(255,248,238),11); area((3.35,5.75,1.72),(5,.08),26,(255,226,190))
    world((140,138,132),.12); EXPO=.05
elif NAME=='magazzino':
    fl=mat('cemf',(126,128,130),.38,bump=.12,bscale=30,var=.2,vscale=1.6,coat=.2)
    if DMG: fl=tiles('fld',(126,128,130),(122,124,126),(120,122,124),4,4,.4,.001,.2,0,False,True)
    room(9.2,6.6,3.2,fl,PLA)
    UN=mat('uni',(196,30,24),.85,bump=.7,bscale=30,var=.15,vscale=10); UO=mat('uno',(236,96,20),.85,bump=.7,bscale=30); RF=mat('rf',(214,216,210),.3); BX=mat('bx',(168,128,84),.85,var=.12); BG=mat('bag2',(28,32,44),.8,bump=.5); SH=mat('sh',(170,174,180),.4,.6)
    for k,cx in enumerate((-6.9,-4.35,3.9,6.45)):
        w=2.45
        [box((cx+s*w/2,6.1+t*.28,1.35),(.05,.05,2.7),SH,.004) for s in(-1,1) for t in(-1,1)]
        for r in range(5):
            z=.14+r*.6; box((cx,6.1,z),(w,.62,.03),SH,.004)
            if r==4: 
                for i in range(3): box((cx-.8+i*.8,6.1,z+.2),(.66,.5,.36),BX,.01,(0,0,rnd.uniform(-.1,.1)))
                continue
            x=cx-w/2+.12
            while x<cx+w/2-.3:
                t=rnd.random()
                if DMG and rnd.random()<.45: x+=.3; continue
                if t<.6:
                    ww=.34
                    for j in range(rnd.randint(2,5)): box((x+ww/2,6.0,z+.05+j*.075),(ww,.42,.07),(UN if (k+r)%2 else UO),.028,(rnd.uniform(-.03,.03),0,rnd.uniform(-.06,.06))); box((x+ww/2,5.785,z+.05+j*.075),(ww*.9,.004,.018),RF,0)
                    x+=ww+.05
                elif t<.8: box((x+.2,6.05,z+.17),(.38,.42,.3),BX,.01); x+=.44
                else: box((x+.19,6.0,z+.18),(.36,.34,.32),RED if t<.9 else BG,.08); box((x+.19,5.82,z+.2),(.1,.012,.1),WH,.003); x+=.42
    box((-.15,6.56,1.1),(1.15,.06,2.2),mat('dr',(92,98,108),.4),.01); box((-.15,6.58,1.12),(1.35,.05,2.34),GR,.01); cyl((.28,6.49,1.05),.02,.12,ST,(0,math.pi/2,0)); box((-.15,6.5,2.5),(.5,.05,.2),mat('exit',(10,120,60),.4,emit=(20,200,100),es=1.6),.01); text('USCITA',(-.15,6.465,2.5),.1,mat('ew',(255,255,255),emit=(255,255,255),es=2.5))
    cyl((1.5,6.45,2.0),.012,1.6,ST,(0,math.pi/2,0)); [ (box((1.0+i*.26,6.38,1.5),(.2,.12,.85),UN if i%2 else UO,.05,(0,rnd.uniform(-.5,.5) if DMG else rnd.uniform(-.04,.04),0)), box((1.0+i*.26,6.315,1.42),(.19,.006,.05),RF,0)) for i in range(5)]
    for i in range(3): box((-2.2,5.9-i*.0,.2+i*.4),(.75-i*.08,.6,.39),BX if i!=1 else mat('bxb',(40,80,150),.5),.012,(0,0,rnd.uniform(-.2,.2) if not DMG else rnd.random()))
    box((1.5,6.0,.22),(.7,.45,.44),RED,.08); box((2.2,6.0,.2),(.6,.42,.4),BG,.09)
    for x in(-6,-2,2,6):
        for y in(-2.4,2.6): panel((x,y,3.16),(1.2,.3),9,(240,244,255))
    world((110,115,125),.15); EXPO=.15
if DMG:
    by={'garage':6.55,'piazzale':12.2,'centrale':6.5,'amb':6.3,'relax':6.15,'magazzino':6.5}[NAME]
    ms=[CON,PLA,BR]
    debris(420,-9,9,-2.5,by-.6,ms,.012,.09); debris(60,-9,9,3,by-.4,ms,.06,.2)
    wy={'garage':None,'piazzale':12.48,'centrale':6.59,'amb':6.39,'relax':6.22,'magazzino':6.59}[NAME]
    if wy:
        for x in range(-8,9,2): wallhole(x+rnd.uniform(-.5,.5),wy-.012,rnd.uniform(1.1,2.5),rnd.uniform(.3,.6))
# luce di chiave sul combattimento e camera
area((-3.5,-4,3.0 if NAME!='piazzale' else 5),(1.5,1.5),60,(255,240,220),(math.radians(40),math.radians(-20),0))
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); COL.objects.link(co); co.location=(0,-7,1.56); co.rotation_euler=(math.pi/2,0,0)
H=3.78; W=H*2.4; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36*7/W; cam.dof.use_dof=True; cam.dof.focus_distance=8.2; cam.dof.aperture_fstop=FSTOP; S.camera=co
S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=6; S.cycles.use_adaptive_sampling=True; S.cycles.sample_clamp_indirect=4; S.cycles.seed=3
S.render.resolution_x=1728; S.render.resolution_y=720; S.render.resolution_percentage=int(SCALE*100); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=EXPO
S.render.image_settings.file_format='PNG'; S.render.filepath=OUT; S.render.threads_mode='FIXED'; S.render.threads=4
bpy.ops.render.render(write_still=True)
