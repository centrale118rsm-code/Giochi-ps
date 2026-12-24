# corpo realistico in divisa (a pezzi) per chi non ha un disegno suo: python fig.py COLORE
import bpy, sys, math, os
from mathutils import Vector
COL=sys.argv[1]; OUT=sys.argv[2]; W,H=360,520
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
S.render.engine='CYCLES'; S.cycles.samples=72; S.cycles.use_denoising=True; S.render.film_transparent=True
S.render.resolution_x=W; S.render.resolution_y=H; S.view_settings.view_transform='Standard'
rgb=lambda c:tuple((x/255)**2.2 for x in c)+(1,)
P=lambda x,y,z=0:Vector((x/100,z/100,-y/100))
CF={'arancio':((214,84,12),(30,36,48)),'blu':((22,62,140),(20,28,50)),'rosso':((168,22,24),(34,36,42))}[COL]
def mat(n,c,r=.8,bump=.0,sc=5,sheen=0,coat=0):
    if n in bpy.data.materials: return bpy.data.materials[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; b=T.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=coat; b.inputs['Sheen Weight'].default_value=sheen
    nz=T.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=sc*.6; nz.inputs['Detail'].default_value=3
    mx=T.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=rgb([x*.8 for x in c]); mx.inputs[7].default_value=rgb([min(255,x*1.08) for x in c])
    tc=T.nodes.new('ShaderNodeTexCoord'); T.links.new(tc.outputs['Object'],nz.inputs['Vector']); T.links.new(nz.outputs['Fac'],mx.inputs[0]); T.links.new(mx.outputs[2],b.inputs['Base Color'])
    if bump:
        mp=T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,2.3); mp.inputs['Rotation'].default_value=(0,.5,0)
        n2=T.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=sc; n2.inputs['Detail'].default_value=2; n2.inputs['Distortion'].default_value=1.1
        bp=T.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.12
        T.links.new(tc.outputs['Object'],mp.inputs['Vector']); T.links.new(mp.outputs['Vector'],n2.inputs['Vector']); T.links.new(n2.outputs['Fac'],bp.inputs['Height']); T.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
SH=mat('sh',CF[0],.85,.75,3.2,.3); PA=mat('pa',CF[1],.85,.75,3.4,.3); GL=mat('gl',(38,96,190),.38,.35,9); BO=mat('bo',(18,18,20),.42,.25,7,0,.2); SO=mat('so',(46,46,48),.8)
RE=mat('re',(205,208,210),.32); YE=mat('ye',(214,222,30),.6); SK=mat('sk',(214,160,128),.5); BE=mat('be',(16,17,20),.5); ZI=mat('zi',(150,152,156),.3); PT=mat('pt',[x*.62 for x in CF[1]],.7,.3,6)
cur=None
def loft(R,m,flat=.72,cap=True,sub=2,z=0):
    """R=[(x,y,r)] lungo l'arto; sezione ellittica perpendicolare all'asse nel piano dell'immagine"""
    n=16; V=[];F=[]; pts=[P(a[0],a[1],z) for a in R]
    for i,a in enumerate(R):
        t=(pts[min(i+1,len(R)-1)]-pts[max(i-1,0)]).normalized(); u=Vector((-t.z,0,t.x)); r=a[2]/100; f=a[3] if len(a)>3 else flat
        for k in range(n):
            q=2*math.pi*k/n; V.append(pts[i]+u*(math.cos(q)*r)+Vector((0,math.sin(q)*r*f,0)))
    for i in range(len(R)-1):
        for k in range(n): F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if cap: F+= [tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))]
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new('l',me); S.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub; cur.append(o); return o
def ball(x,y,r,m,fl=.8,z=0,sx=1,sy=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r/100,location=P(x,y,z),segments=32,ring_count=16); o=bpy.context.object; o.scale=(sx,fl,sy); bpy.ops.object.shade_smooth(); o.data.materials.append(m); cur.append(o); return o
def band(a,b,u,w,ra,rb,m,g=1.5,fl=.72):
    f=lambda t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ra+(rb-ra)*t+g,fl*1.02)
    L=math.dist(a,b); loft([f(u-w/L/2),f(u-w/L/2+.012),f(u+w/L/2-.012),f(u+w/L/2)],m,sub=1)
def seg(a,b,rs,m,ends=True,fl=.72):
    n=len(rs); R=[(a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1),r) for i,r in enumerate(rs)]
    if ends:
        d=math.dist(a,b); ux,uy=(b[0]-a[0])/d,(b[1]-a[1])/d; r0,r1=rs[0],rs[-1]
        R=[(a[0]-ux*r0*.85,a[1]-uy*r0*.85,r0*.5),(a[0]-ux*r0*.5,a[1]-uy*r0*.5,r0*.86)]+R+[(b[0]+ux*r1*.5,b[1]+uy*r1*.5,r1*.86),(b[0]+ux*r1*.85,b[1]+uy*r1*.85,r1*.5)]
    return loft(R,m,fl)
LM={'armF':((122,142),(94,216),(58,150)),'armB':((214,144),(228,226),(160,178)),'legF':((158,296),(110,388),(116,486)),'legB':((206,296),(246,388),(286,484))}
PARTS={}
def begin(n):
    global cur; cur=[]; PARTS[n]=cur
for L,(a,j,e) in LM.items():
    back=L.endswith('B')
    if L[0]=='a':
        begin(L+'_u'); seg(a,j,[22,23,21.5,18.5,17],SH); band(a,j,.62,13,20.5,19,YE,1.2); band(a,j,.62,8,20.5,19,RE,2)
        begin(L+'_l'); f=lambda t:(j[0]+(e[0]-j[0])*t,j[1]+(e[1]-j[1])*t); seg(j,f(.72),[17,18,17,14],SH); band(j,e,.42,10,17,16.5,YE,1.2); band(j,e,.42,6,17,16.5,RE,2); band(j,e,.7,7,15,14.6,SH,2.4)
        w=f(.8); loft([(f(.7)[0],f(.7)[1],12.5),(w[0],w[1],12),(f(.86)[0],f(.86)[1],14.5),(e[0],e[1],19),(f(1.12)[0],f(1.12)[1],17),(f(1.2)[0],f(1.2)[1],9)],GL,.8)
        d=math.dist(j,e); ux,uy=(e[0]-j[0])/d,(e[1]-j[1])/d
        for q in range(4):   # nocche e dita chiuse
            o=(q-1.5)*8.2; x=e[0]+ux*13-uy*o; y=e[1]+uy*13+ux*o; ball(x,y,6.6,GL,1,-13+abs(q-1.5)*2); ball(x-ux*8,y-uy*8,6.2,GL,1,-17+abs(q-1.5)*2)
        ball(e[0]-uy*-13-ux*3,e[1]+ux*-13-uy*3,6.6,GL,1,-14,1.3,.9)
    else:
        begin(L+'_u'); seg(a,j,[34,36,33,28.5,25.5],PA)
        begin(L+'_l'); an=(j[0]+(e[0]-j[0])*.86,j[1]+(e[1]-j[1])*.86); seg(j,an,[25.5,27,26,22,18.5],PA)
        band(j,e,.5,17,27,25,YE,1.3); band(j,e,.5,11,27,25,RE,2.1)
        ball(j[0]-6,j[1]+3,21,PT,.6,-9,.85,1.05)
        x,y=e; by=509 if not back else 508
        loft([(x+1,y-24,18),(x+1,y-10,19),(x,y+3,20),(x-1,y+14,20)],BO,.8)     # gambale dello scarpone
        loft([(x+20,by-14,9),(x+14,by-14,14),(x-2,by-15,16),(x-20,by-12,13.5),(x-36,by-10,11),(x-47,by-8,8)],BO,1.0)
        loft([(x+22,by-3,4),(x+18,by-3,5),(x-10,by-3,5),(x-40,by-3,5),(x-50,by-3,4)],SO,3.4)
        for q in range(4): band((x-3,y-22+q*8),(x-13,y-21+q*8),.5,2.2,11,11,ZI if q%2 else SO,1)
begin('base')
loft([(152,104,17),(156,118,19),(160,130,24)],SK,.9)
T=[(158,117,27),(161,123,43),(165,132,57),(169,148,63),(172,172,61),(175,196,55),(178,222,49),(180,246,47),(181,268,49),(182,288,51)]
loft(T,SH,.56)
loft([(157,112,26),(158,117,31),(160,124,37)],SH,.75,cap=False)
def tb(y,w,m,g):
    def at(yy):
        for p,q in zip(T,T[1:]):
            if p[1]<=yy<=q[1]:
                k=(yy-p[1])/(q[1]-p[1]); return (p[0]+(q[0]-p[0])*k,yy,p[2]+(q[2]-p[2])*k+g)
        return T[-1]
    loft([at(y-w/2),at(y-w/2+1),at(y),at(y+w/2-1),at(y+w/2)],m,.57,sub=1)
for y in(186,222): tb(y,17,YE,.9); tb(y,10.5,RE,1.7)
for x0,x1 in((130,133),(196,200)): # bretelle riflettenti
    loft([(x0,128,5),(x0+1,150,5),(x1,178,5)],RE,.4,z=-36,sub=1)
loft([(151,126,1.6),(158,180,1.6),(164,276,1.6)],ZI,1,z=-37.5,sub=1)
loft([(181,262,50),(182,270,53),(182,284,56),(183,300,57),(183,314,48),(183,322,30)],PA,.66)
loft([(181,266,51.5),(181,268,53.5),(182,277,55.5),(182,279,54)],BE,.67,sub=1)
o=bpy.ops.mesh.primitive_cube_add(size=1,location=P(168,276,-42)); b=bpy.context.object; b.scale=(.19,.05,.13); b.data.materials.append(ZI); cur.append(b)
# luce
def area(loc,sz,e,c):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((1.8,0,-2.6))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-1.5,-5,3),2.5,330,(1,.96,.9)); area((6,-4,0),3,110,(.85,.92,1)); area((4.6,3,2.5),1.5,230,(.9,.95,1)); area((-1.2,3,1.5),1.5,170,(1,.95,.9))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.55,.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=5.2; co=bpy.data.objects.new('c',c); S.collection.objects.link(co); co.location=(1.8,-12,-2.6); co.rotation_euler=(math.pi/2,0,0); S.camera=co
os.makedirs(OUT,exist_ok=True)
for n in PARTS:
    for k,l in PARTS.items():
        for o in l: o.hide_render=(k!=n)
    S.render.filepath=f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
import json; json.dump({k:{'sh':v[0],'jt':v[1],'end':v[2]} for k,v in LM.items()},open(OUT+'/limbs.json','w'))
