"""Ten-second animated versions of the dark 3D looks (Cycles).
python anim.py laptop|robot OUT_DIR FRAMES [samples] [percent]      FRAMES: 0-239, 0-239:8 (every 8th), or 3,17,40
GPU=1 uses Metal on a Mac. Each frame is worked out from its time alone, so any machine can render any frame."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import random
which,out,fr=sys.argv[1:4];spp=int(sys.argv[4]) if len(sys.argv)>4 else 24;pc=int(sys.argv[5]) if len(sys.argv)>5 else 100
FPS=24;N=240;CUT=[0,3.09,5.72,7.23,10.01];ANIM=[];rad=math.radians
def fl(s):
    r=[]
    for p in s.split(','):
        q,_,st=p.partition(':')
        if '-' in q:a,b=map(int,q.split('-'));r+=range(a,b+1,int(st or 1))
        else:r.append(int(q))
    return r
def cl(x,a=0,b=1):return max(a,min(b,x))
def ez(t,a,b):x=cl((t-a)/(b-a));return x*x*(3-2*x)
def out3(t,a,b):x=cl((t-a)/(b-a));return 1-(1-x)**3
def back(t,a,b,k=1.6):x=cl((t-a)/(b-a))-1;return 1+(k+1)*x**3+k*x*x
def mix(a,b,x):return a+(b-a)*x if not isinstance(a,(tuple,list)) else tuple(p+(q-p)*x for p,q in zip(a,b))
def keys(t,ks):      # [(time,value)...] with eased steps
    v=ks[0][1]
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t>=a:v=mix(x,y,ez(t,a,b))
    return v
def an(o):ANIM.append(o);return o
def grp(l=(0,0,0),rot=(0,0,0),parent=None):return an(empty(l,rot,parent))
def em(m,v,c=None):
    b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Strength'].default_value=v
    if c:b.inputs['Emission Color'].default_value=(*c,1)
def hide(o,h):
    o.hide_render=h
    for c in o.children:hide(c,h)
def eye(parent,s=1):
    """camera lens with a moving iris, looking along +Z of its parent"""
    ring=mat('ring',(0,0,0),.5,em=9);fine=mat('fine',(0,0,0),.5,em=2.4)
    cyl(.60*s,.22*s,(0,0,.08*s),'body',parent,bev=.03*s);tor(.56*s,.035*s,(0,0,.2*s),'steel',parent)
    cyl(.50*s,.16*s,(0,0,.17*s),'black',parent,bev=.02*s);tor(.44*s,.02*s,(0,0,.262*s),ring,parent)
    for i in range(3):tor((.39-.055*i)*s,.014*s,(0,0,(.262-.006*i)*s),'body',parent)
    g=grp((0,0,.262*s),parent=parent);cyl(.25*s,.02*s,(0,0,0),'iris',g,bev=0);tor(.24*s,.007*s,(0,0,.013*s),fine,g)
    p=grp((0,0,.008*s),parent=g);cyl(.13*s,.03*s,(0,0,0),'rubber',p,bev=0)
    ball(.43*s,(0,0,.24*s),'glass',parent,(1,1,.36))
    def st(look,pupil=1,on=1,ir=1):
        g.location=(look[0]*.1*s,look[1]*.1*s,.262*s);g.scale=(ir,ir,1);p.scale=(pupil,pupil,1);em(ring,9*on);em(fine,2.4*on)
    return st
def outline(pts,d,m,parent,bev=.015):      # flat shape in XY, d thick
    import bmesh;me=bpy.data.meshes.new('o');bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,y,-d/2)) for x,y in pts]);e=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,d),verts=[x for x in e['geom'] if isinstance(x,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me)
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);return fin(o,m,parent,bev,False)
def shield(parent,s=1):
    m=mat('shl',(0,0,0),.5,em=0);h=[(0,.62)]+[(.24*i/6+.0,.62-.10*(i/6)**1.5) for i in range(1,7)]+[(.5,.44),(.5,.1),(.46,-.14),(.36,-.36),(.2,-.54),(0,-.68)]
    pts=[(x*s,y*s) for x,y in h]+[(-x*s,y*s) for x,y in h[-2:0:-1]];outline(pts,.16*s,'body',parent,.03*s);outline([(x*.8,y*.8) for x,y in pts],.2*s,'satin',parent,.03*s)
    c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=.022*s;c.bevel_resolution=6;q=c.splines.new('POLY');q.points.add(len(pts)-1);q.use_cyclic_u=True
    for a,(x,y) in zip(q.points,pts):a.co=(x*.9,y*.9,.085*s,1)
    o=bpy.data.objects.new('r',c);sc.collection.objects.link(o);c.materials.append(m);o.parent=parent
    k=tube([(-.2*s,-.02*s,.12*s),(-.05*s,-.18*s,.12*s),(.24*s,.18*s,.12*s)],.036*s,'steel',parent);k.data.materials[0]=m
    for b in k.data.splines[0].bezier_points:b.handle_left_type=b.handle_right_type='VECTOR'
    return m
def router(parent,s=1):
    m=mat('rtl',(0,0,0),.5,em=0);slab(1.15*s,.62*s,.2*s,.1*s,(0,0,0),'satin',parent,(rad(90),0,0),.03*s);slab(.9*s,.05*s,.02*s,.024*s,(0,-.318*s,-.02*s),m,parent,(rad(90),0,0),0)
    for x in(-.42,.42):cyl(.035*s,.7*s,(x*s,.12*s,.42*s),'body',parent,(0,rad(x*22),0),.01*s)
    o=[]
    for i in range(3):
        r=(.17+.15*i)*s;w=mat('wv',(0,0,0),.5,em=0);k=tube([(r*math.sin(a),0,.3*s+r*math.cos(a)) for a in[rad(x) for x in(-48,-24,0,24,48)]],.026*s,'steel',parent);k.data.materials[0]=w;o.append(w)
    return m,o
def label(n,c):return mat(n,c)
W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;bg=W.node_tree.nodes['Background'];bg.inputs[0].default_value=(.01,.012,.014,1);bg.inputs[1].default_value=.7
cd=bpy.data.cameras.new('c');cam=an(bpy.data.objects.new('c',cd));sc.collection.objects.link(cam);sc.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.dof.use_dof=True;cam.rotation_mode='XYZ'
def look(l,at,mm,f,fd):
    cam.location=l;cam.rotation_euler=(Vector(at)-Vector(l)).to_track_quat('-Z','Y').to_euler('XYZ',cam.rotation_euler);cd.lens=mm;cd.dof.aperture_fstop=f;cd.dof.focus_distance=(Vector(fd)-Vector(l)).length
def orbit(at,r,az,h):a=rad(az);return(at[0]+r*math.sin(a),at[1]-r*math.cos(a),h)
bpy.ops.mesh.primitive_plane_add(size=60);fin(bpy.context.object,'floor')
def shot(t):return sum(t>=c-1e-6 for c in CUT[1:-1])

if which=='laptop':
    R=empty((0,0,0),(0,0,rad(-24)));slab(3.3,2.25,.13,.16,(0,0,.08),'body',R,bev=.03);slab(2.9,1.02,.012,.05,(0,.35,.146),'black',R,bev=0);slab(1.05,.68,.008,.05,(0,-.68,.148),'satin',R,bev=.003)
    k=(2.9-.08)/14;KEY={}
    for r in range(5):
        for c in range(14):
            wd=k
            if r==4 and 4<=c<=8:
                if c>4:continue
                wd=k*5
            KEY[r,c]=an(slab(wd-.028,.165,.03,.022,(-1.41+c*k+wd/2,.35+(2-r)*.195,.166),'rubber',R,bev=.006))
    glow=mat('glow',(0,0,0),em=.55);bpy.ops.mesh.primitive_plane_add(size=1,location=(0,.35,.1535));o=bpy.context.object;o.scale=(2.84,.97,1);fin(o,glow,R)
    PRESS=[(2,3),(1,8),(3,6),(2,10),(1,4),(3,9),(2,6),(1,10),(3,4),(2,8)];PT=[5.78+.145*i for i in range(10)];PM=[]
    for i,q in enumerate(PRESS):m=mat('pk',(.008,.008,.009),.4,em=0);KEY[q].data.materials[0]=m;PM.append(m)
    L=empty((0,1.1,.13),(rad(90-14),0,0),R)
    slab(3.3,2.2,.07,.15,(0,1.12,-.04),'body',L,bev=.02)
    # insides, only seen when it is cracked open
    IN=empty((0,0,0),parent=L);slab(3.1,2.0,.02,.1,(0,1.12,.0),'satin',IN,bev=.004)
    B=grp((0,1.12,.02),parent=L);slab(2.2,1.4,.03,.06,(0,0,0),mat('pcb',(.004,.03,.014),.35,0,.6),B,bev=.004);random.seed(2)
    for i in range(26):
        x,y=random.uniform(-.98,.98),random.uniform(-.6,.6);a,b=random.choice([(.2,.2),(.12,.07),(.3,.12),(.08,.08),(.16,.3)]);slab(a,b,.05,.012,(x,y,.04),random.choice(['black','steel','satin','rubber']),B,bev=.004)
    tr=mat('trace',(0,0,0),em=1.6)
    for i in range(11):
        y=-.62+i*.124;x=random.uniform(-.7,.2);tube([(x,y,.018),(x+.35,y,.018),(x+.42,y+.05,.018),(x+random.uniform(.6,.9),y+.05,.018)],.004,'steel',B).data.materials[0]=tr
    G=grp((0,1.12,-.002),parent=L);slab(3.22,2.12,.012,.12,(0,0,0),'black',G,bev=0);scr=screen(3.06,1.92,(0,.01,.0085),G,e=1.5);SM=scr.data.materials[0]
    C=grp((.16,-.02,.011),parent=G)
    random.seed(4)
    for i in range(15):
        a=i/15*6.283+random.uniform(-.15,.15);r=.6;p=[(r*math.cos(a),r*math.sin(a),0)]
        for j in range(random.randint(2,4)):r+=random.uniform(.07,.2);a+=random.uniform(-.16,.16);p.append((r*math.cos(a),min(.93,max(-.95,r*math.sin(a))),0))
        c=tube(p,.0036,'steel',C)
        for q in c.data.splines[0].bezier_points:q.handle_left_type=q.handle_right_type='VECTOR'
    SH=[]      # glass splinters
    for i in range(22):
        a=random.uniform(0,6.283);z=random.uniform(.05,.15);o=an(outline([(z*math.cos(b),z*math.sin(b)*random.uniform(.5,1)) for b in(0,2.0+random.uniform(-.4,.4),4.2)],.012,'black' if i%3 else 'steel',L,0));SH.append((o,a,random.uniform(.8,2.2),random.uniform(1.4,3.4),random.uniform(-9,9),random.uniform(-9,9)))
    K=grp((.16,1.1,0),parent=L);NK=grp(parent=K)      # ribbed neck, stretches with the lens
    cyl(.4,1,(0,0,-.5),'rubber',NK,bev=0)
    for i in range(8):tor(.41,.022,(0,0,-.06-i*.12),'steel',NK)
    E=grp(parent=K);st=eye(E,1.12)
    SC=[]
    for sx in(-1,1):
        for sy in(-1,1):o=grp((sx*1.5,1.12+sy*.98,0),parent=L);cyl(.05,.03,(0,0,.05),'steel',o,bev=.008);cyl(.022,.14,(0,0,-.03),'steel',o,bev=0);SC.append((o,sx,sy))
    S=grp((0,0,0),parent=R);sm=shield(S,.62);Q=grp((0,0,0),parent=R);rm,rw=router(Q,.62)
    sd=bpy.data.lights.new('sp','SPOT');sd.spot_size=.6;sd.spot_blend=.5;sd.shadow_soft_size=.03;sd.color=(.75,1,.35);SP=an(bpy.data.objects.new('sp',sd));sc.collection.objects.link(SP);SP.parent=E;SP.location=(0,0,.5);SP.rotation_euler=(math.pi,0,0)
    A1=area((-3.6,1.2,3.4),(0,.4,.9),.5,4,300,(.86,.94,1));A2=area((3.4,2.6,2.6),(0,.6,1),.4,3.6,230);A3=area((0,-1.2,5),(0,0,0),3.4,.7,120);A4=area((-.4,3.4,.7),(0,1,1.4),4,.25,90,(.75,1,.3))
    FI=area((-1.5,-5,3),(0,.6,1.1),2,1,0)
    def pose(t):
        s=shot(t);op=out3(t,7.28,8.75) if s==3 else 0;br=back(t,-.12,.5,2.2)
        z=mix(-.42,.10,br) if s==0 else .1;z+=.035*math.sin(t*3.1)*(t>1)
        # where it looks: x right, y up on the lid
        lk=keys(t,[(0,(0,0)),(.9,(0,0)),(1.15,(.9,.1)),(1.5,(.9,.1)),(1.75,(-1,-.1)),(2.3,(-1,-.1)),(2.6,(-.35,-.5)),(3.08,(-.35,-.5))]) if s==0 else keys(t,[(3.1,(-.5,-.3)),(3.6,(-.5,-.3)),(3.9,(-1.15,-.55)),(4.7,(-1.1,-.6)),(5.0,(1.15,-.55)),(5.72,(1.1,-.5))]) if s==1 else (.5*math.sin(t*9),-1.3) if s==2 else keys(t,[(7.2,(-.8,-.2)),(7.5,(-.8,-.2)),(7.7,(.8,.3)),(8.1,(-.9,.2)),(8.5,(-.7,-.3)),(9.6,(-.8,-.3))])
        big=1.75*op;EXP=s==3
        K.location=(.16,1.1,0);E.location=(0,0,z+big);E.rotation_euler=(rad(5)-lk[1]*.24,lk[0]*.27,0)
        NK.location=(0,0,z+.02+big);NK.scale=(1,1,1 if s<3 else max(.05,.5+op*.25));NK.rotation_euler=(-lk[1]*.08,lk[0]*.09,0)
        off=ez(t,9.05,9.35);fk=1 if t<8.9 or s<3 else (1-off)*(1 if int(t*24)%3 else .35);boot=1 if s else cl(ez(t,.02,.2)*(.35 if .3<t<.4 else 1))
        pu=keys(t,[(0,.5),(1.0,.6),(1.3,1.25),(1.8,1.25),(2.0,.8)]) if s==0 else 1+.12*math.sin(t*5) if s<3 else keys(t,[(7.2,1),(7.5,1.7),(9.0,1.6),(9.35,.45)])
        st((lk[0],lk[1]),pu,boot*fk if s==3 or s==0 else 1)
        cr=out3(t,-.08,.3) if s==0 else 1;C.scale=(cr,cr,1);hide(C,cr<.02)
        G.location=(0,1.12,-.002+op*1.0);B.location=(0,1.12,min(.02+op*.48,op-.085));hide(IN,op<.05);hide(B,op==0);em(tr,1.6+3*op*(1-off))
        # the screen glass has no hole, so the lens leaves it first
        for o,sx,sy in SC:q=max(0,t-7.24)/1.1 if s==3 else 0;hide(o,q==0 or q>1.6);o.location=(sx*(1.5+.35*q),1.12+sy*(.98+.2*q),3.4*q-1.5*q*q);o.rotation_euler=(sy*q*1.1,sx*q*.9,q*14)
        for o,a,v,vz,r1,r2 in SH:
            q=t+.03;hide(o,not(s==0 and q<1.6));q=max(0,q);d=.42+v*q*.8;o.location=(.16+d*math.cos(a),1.1+d*math.sin(a)-2.2*q*q,.03+vz*q*.9);o.rotation_euler=(r1*q,r2*q,a)
        a=back(t,3.75,4.15) if s==1 else 0;b=back(t,4.7,5.1) if s==1 else 0;hide(S,a<=0);hide(Q,b<=0)
        S.location=(-.66,-.32,mix(-.2,.72,a)+.02*math.sin(t*4));S.rotation_euler=(rad(80),0,rad(mix(-70,24,a)+4*math.sin(t*2)));S.scale=(max(a,.01),)*3
        Q.location=(.86,-.3,mix(-.2,.52,b)+.02*math.sin(t*4+1));Q.rotation_euler=(0,0,rad(mix(70,2,b)+4*math.sin(t*2)));Q.scale=(max(b,.01),)*3
        em(sm,7*ez(t,4.1,4.3)*(1 if t<4.95 else .5));em(rm,6*ez(t,5.0,5.15))
        for i,w in enumerate(rw):em(w,7*cl(ez(t,5.05+i*.12,5.15+i*.12)))
        n=0
        for q,p,m in zip(PRESS,PT,PM):
            d=0 if s!=2 else cl((t-p)/.05)*(1-cl((t-p-.09)/.12));KEY[q].location.z=.166-.024*d;em(m,0 if s!=2 or t<p else .5+4.5*math.exp(-(t-p)*5))
        em(glow,.55 if s!=2 else .3);sd.energy=0 if s in(0,3) else 45 if s==1 else 60
        SM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.7
        FI.data.energy=0;L.rotation_euler=(rad(3) if s==3 else rad(76),0,0);L.location=(0,1.12,.16) if s==3 else (0,1.1,.13)
        if s==0:u=t/3.09;look(orbit((.05,.5,0),mix(7.0,6.3,u),mix(-22,-6,u),mix(3.1,2.6,u)),(.12,.4,mix(1.05,1.12,u)),58,2.2,(.2,.6,1.4))
        elif s==1:u=(t-3.09)/2.63;look(orbit((.05,.4,0),5.9,mix(-26,-4,ez(u,0,1)),mix(2.5,2.2,u)),(mix(-.12,.16,ez(t,4.4,5.2)),.2,.98),58,3.2,(.0,.1,1.0))
        elif s==2:u=(t-5.72)/1.51;look((mix(-1.25,-.35,u),mix(-2.5,-2.3,u),mix(1.75,1.5,u)),(mix(-.05,.2,u),.45,.5),46,2.4,(.05,.25,.2))
        else:u=(t-7.23)/2.77;look(orbit((.9,2.0,0),mix(6.4,7.6,out3(t,7.23,8.8)),mix(-34,-2,u),mix(4.1,4.6,u)),(.86,1.85,mix(.35,.95,op)),56,4,(.9,1.7,1.5))
else:
    WL=mat('wall',(.011,.0125,.014),.5,.2,.1);strip=mat('strip',(0,0,0),em=3)
    # the app window is a door; the inspector is in the cupboard behind it
    CB=empty((0,.1,0));
    for x in(-1.36,1.36):box((.16,1.9,3.5),(x,.55,1.75),'body',.03,CB)
    box((2.88,1.9,.16),(0,.55,3.45),'body',.03,CB);box((2.88,.1,3.5),(0,1.5,1.75),WL,.01,CB)
    for x in(-1.255,1.255):box((.02,.03,3.1),(x,1.3,1.7),strip,.004,CB)
    box((2.5,.03,.02),(0,1.3,3.33),strip,.004,CB)
    D=grp((-1.3,-.5,1.72),(rad(90),0,0));slab(2.72,3.3,.09,.12,(1.31,0,-.05),'satin',D,bev=.02);DS=screen(2.6,3.07,(1.31,0,.0),D,e=1.35,img='app-tall.png',rough=.5)
    # robot
    R=grp()
    LG=[]
    for s in(-1,1):
        g=grp(parent=R);cyl(.13,.36,(s*.25,0,.27),'rubber',g,bev=.02)
        for z in(.2,.28,.36):tor(.132,.016,(s*.25,0,z),'steel',g)
        ball(.24,(s*.27,-.08,.12),'satin',g,(.92,1.28,.52));LG.append(g)
    U=grp((0,0,.5),parent=R);UB=empty((0,0,-.5),parent=U)
    def soft(s,l,m,p=.45,parent=None):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=l);o=bpy.context.object
        for v in o.data.vertices:
            for i in range(3):v.co[i]=math.copysign(abs(v.co[i])**p,v.co[i])
            q=1/max(1e-6,(sum(abs(x)**(2/p) for x in v.co))**(p/2));v.co=[x*q*t for x,t in zip(v.co,s)]
        return fin(o,m,parent)
    soft((.5,.4,.44),(0,0,.84),'satin',.62,UB);slab(.34,.2,.02,.05,(0,-.395,.86),'black',UB,(rad(90),0,0),.004)
    for i in range(3):cyl(.024,.02,(-.09+i*.09,-.408,.86),'lime' if i==0 else 'steel',UB,(rad(90),0,0),0)
    cyl(.17,.2,(0,0,1.31),'rubber',UB)
    for z in(1.29,1.34):tor(.175,.014,(0,0,z),'steel',UB)
    H=grp((0,0,1.86),parent=UB);soft((.74,.6,.55),(0,0,0),'satin',.55,H);EY=empty((0,-.52,0),(rad(90),0,0),H);st=eye(EY,.78)
    for s in(-1,1):cyl(.19,.13,(s*.74,0,0),'body',H,(0,rad(90),0),.03);tor(.13,.014,(s*.81,0,0),'limes',H,(0,rad(90),0))
    AR=[]
    for s in(-1,1):
        c=tube([(s*.5,0,1.02),(s*.8,-.1,.75),(s*.7,-.4,.6)],.085,'rubber',UB);ball(.13,(s*.5,-.02,1.02),'satin',UB);h=an(ball(.14,(0,0,0),'satin',UB,(1,1,.9)));AR.append((c,h,s))
    def arm(i,hand,el):
        c,h,s=AR[i];p=c.data.splines[0].bezier_points
        for a,b in zip(p,((s*.5,-.02,1.02),el,hand)):a.co=b
        h.location=hand
    T=grp(parent=UB);T.rotation_mode='QUATERNION';tl=mat('tl',(1,1,1),em=7,emc=(.95,1,.85,1));cyl(.075,.5,(0,0,-.02),'body',T,bev=.015);cyl(.085,.16,(0,0,.3),'body',T,bev=.015,r2=.13);cyl(.11,.012,(0,0,.385),tl,T,bev=0)
    for z in(-.16,-.1,-.04):tor(.076,.008,(0,0,z),'steel',T)
    sd=bpy.data.lights.new('sp','SPOT');sd.spot_size=.6;sd.spot_blend=.6;sd.shadow_soft_size=.05;sd.color=(.95,1,.85);s=bpy.data.objects.new('sp',sd);sc.collection.objects.link(s);s.parent=T;s.location=(0,0,.45);s.rotation_euler=(math.pi,0,0)
    bm=mat('beam',(0,0,0));n=bm.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');mx=n.nodes.new('ShaderNodeMixShader');tr=n.nodes.new('ShaderNodeBsdfTransparent');be=n.nodes.new('ShaderNodeEmission');be.inputs[0].default_value=(.85,1,.7,1)
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.3;mr.inputs['To Max'].default_value=0
    lw=n.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;iv=n.nodes.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;mu=n.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY'
    for a,b in((tc.outputs['Generated'],sp.inputs[0]),(sp.outputs[2],mr.inputs['Value']),(lw.outputs['Facing'],iv.inputs[1]),(iv.outputs[0],mu.inputs[0]),(mr.outputs[0],mu.inputs[1]),(mu.outputs[0],mx.inputs[0]),(tr.outputs[0],mx.inputs[1]),(be.outputs[0],mx.inputs[2]),(mx.outputs[0],o.inputs[0])):n.links.new(a,b)
    BE=cyl(.12,3.2,(0,0,2.0),bm,T,bev=0,r2=1.0);BE.visible_shadow=False;BE.visible_glossy=False
    # what he checks
    P=empty((0,0,0));pl=[]
    for x,y in((-.6,-1.35),(2.45,-1.25)):cyl(.62,.5,(x,y,.25),'body',P,bev=.03);tor(.6,.012,(x,y,.505),'limes',P)
    S=grp((-.6,-1.35,1.12),parent=P);sm=shield(S,.85);Q=grp((2.45,-1.25,.68),parent=P);rm,rw=router(Q,.95)
    KB=empty((0,0,0));KM=[];KO=[]
    PRESS=[3,1,5,2,0,4,6,3,5,1];PT=[5.78+.145*i for i in range(10)]
    slab(4.3,1.9,.12,.1,(0,-1.75,.05),'body',KB,bev=.03);kg=mat('kg',(0,0,0),em=.28);slab(4.1,1.7,.01,.06,(0,-1.75,.115),kg,KB,bev=0)
    for r in range(2):
        for c in range(7):
            m=mat('bk',(.03,.032,.035),.4,em=0);o=an(slab(.52,.72,.22,.08,(-1.74+c*.58,-1.36-r*.8,.25),m,KB,bev=.035));KM.append(m);KO.append(o)
    # back wall that is cracked open
    WA=empty((0,0,0));w1=grp((0,1.5,0),parent=WA);w2=grp((0,1.5,0),parent=WA);zz=[(0,-.1),(.16,.5),(-.12,1.0),(.2,1.6),(-.08,2.2),(.14,2.9),(-.1,3.5),(.05,4.4),(0,7)]
    for g,s in((w1,-1),(w2,1)):o=outline([(x,z) for x,z in zz]+[(s*7,7),(s*7,-.1)],.25,WL,g,.012);o.rotation_euler=(rad(90),0,0)
    sun=mat('sun',(0,0,0),em=14,emc=(1,.98,.92,1));bpy.ops.mesh.primitive_plane_add(size=1,location=(0,3.6,3),rotation=(rad(90),0,0));o=bpy.context.object;o.scale=(9,8,1);fin(o,sun,WA)
    BL=area((0,2.6,2.6),(0,-2,.8),2.6,4,0,(1,.98,.92));BL.parent=WA
    A1=area((-3.4,-2.2,3.6),(0,0,1.3),.6,3.4,260,(.86,.94,1));A2=area((3.4,-1.6,3.2),(0,0,1.4),.4,3.4,240);A3=area((-1.2,-4.6,3.8),(0,0,1.2),2.4,1.2,100);A5=area((0,.9,3.2),(0,0,1),2,.3,60,(.7,1,.25));RIM=area((-2.4,2.2,1.4),(0,0,1.3),.3,3,150,(.7,1,.25))
    def aim(at,hand,base):      # point the torch from the hand at a world point (torch lives in the body's space)
        m=(R.matrix_basis@U.matrix_basis);m.translation=m@Vector((0,0,-.5));v=m.inverted()@Vector(at)-Vector(hand);T.location=hand;q=v.to_track_quat('Z','Y');T.rotation_quaternion=q
    def pose(t):
        s=shot(t);hide(CB,s!=0);hide(D,s!=0);hide(P,s!=1);hide(KB,s!=2);hide(WA,s!=3);A5.hide_render=s!=0;RIM.hide_render=s in(0,3)
        U.rotation_euler=(0,0,0);U.scale=(1,1,1);on=1;pu=1;be1=.55;ir=1
        bob=.018*math.sin(t*5.2);U.location=(0,0,.5+bob)
        for g in LG:g.location=(0,0,0)
        if s==0:
            o=back(t,-.3,.75,.9);D.rotation_euler=(rad(90),0,rad(-112*o));R.location=(.02,.35,0);R.rotation_euler=(0,0,rad(keys(t,[(0,0),(1.2,0),(1.6,10),(2.2,-10),(3.1,-6)])))
            l=ez(t,.7,1.35);U.rotation_euler=(rad(10*l),rad(4*math.sin(t*2.6)*l),0)
            H.rotation_euler=(rad(keys(t,[(0,12),(.5,12),(.8,-2),(3.1,-8)])),rad(keys(t,[(0,0),(1.0,0),(1.3,-9),(1.9,-9),(2.2,8),(3.1,6)])),rad(keys(t,[(0,0),(.9,0),(1.2,22),(1.7,22),(2.05,-20),(2.5,-20),(2.8,-3),(3.1,-3)])))
            lk=keys(t,[(0,(0,-.4)),(.8,(0,0)),(1.1,(.9,0)),(1.7,(.9,0)),(1.95,(-.9,0)),(2.5,(-.9,0)),(2.75,(0,.1)),(3.1,(0,.1))]);on=cl(ez(t,-.05,.12)*(.3 if .2<t<.29 else 1));pu=keys(t,[(0,.4),(.9,.6),(1.2,1.2),(3,1.0)])
            up=ez(t,1.2,1.5);hd=mix((.72,-.35,.6),(.74,-.66,1.12),up);arm(1,hd,mix((.84,-.1,.76),(.88,-.24,.88),up));arm(0,(-.72,-.38,.62+.05*math.sin(t*5)),(-.82,-.1,.76))
            aim(mix((1.1,-3,-.6),keys(t,[(1.2,(2.4,-4,1.2)),(1.75,(2.2,-4,1.5)),(2.2,(-1.6,-4,.7)),(3.1,(-1.9,-4,.9))]),up),hd,None);be1=.38*(t>1.42)
            u=t/3.09;look(orbit((0,0,0),mix(8.8,6.9,u),mix(-9,7,u),mix(1.9,1.75,u)),(.0,0,mix(1.36,1.42,u)),58,3.2,(0,-.6,1.8))
        elif s==1:
            sw=ez(t,4.55,5.0);R.location=(mix(.85,1.0,sw),.1,0);R.rotation_euler=(0,0,rad(mix(-40,36,sw)))
            st1=math.sin(sw*math.pi*3)*(0<sw<1);LG[0].location=(0,-.12*st1,.09*max(0,st1));LG[1].location=(0,.12*st1,.09*max(0,-st1))
            U.rotation_euler=(rad(9+3*math.sin(t*3)),rad(3*math.sin(t*4)),0);H.rotation_euler=(rad(keys(t,[(3.1,0),(3.6,10),(4.5,10),(5.0,14)])),rad(keys(t,[(3.1,0),(3.6,9),(4.5,9),(4.9,-9)])),rad(4*math.sin(t*2)))
            lk=(.5*math.sin(t*6),-.35);hd=mix((.46,-.84,.98),(.72,-.7,1.02),sw);arm(1,hd,mix((.8,-.42,.82),(.88,-.28,.86),sw));arm(0,(-.62,-.55,.95+.08*math.sin(t*6)),(-.86,-.2,.8));aim(mix((-.6+.18*math.sin(t*5),-1.35,1.1+.12*math.cos(t*5)),(2.45+.15*math.sin(t*5),-1.25,.85),sw),hd,None)
            S.rotation_euler=(rad(90),0,rad(-8+10*math.sin(t*1.6)));S.location.z=1.15+.03*math.sin(t*3);Q.location.z=.68;em(sm,7*ez(t,3.9,4.1));em(rm,6*ez(t,4.95,5.1))
            for i,w in enumerate(rw):em(w,7*cl(ez(t,5.0+i*.12,5.1+i*.12)))
            u=ez(t,4.35,5.25);x=mix(.08,1.62,u)+.05*(t-3.09);look((x+mix(.9,-.5,(t-3.09)/2.63),-8.3,2.0),(x,-.3,1.24),56,4,(x,-.8,1.4))
        elif s==2:
            R.location=(0,-.35,0);R.rotation_euler=(0,0,0);tap=0;ix=3
            for q,p in zip(PRESS,PT):
                if t>=p-.07:ix=q;tap=1-min(1,abs(t-p-.03)/.07)
            tx=keys(t,[(PT[0]-.1,(-1.74+PRESS[0]*.58,))]+[(p-.02,(-1.74+q*.58,)) for q,p in zip(PRESS,PT)])[0]
            U.rotation_euler=(rad(16),rad(tx*3),rad(-tx*6));H.rotation_euler=(rad(4),rad(5*math.sin(t*8)),rad(tx*13));lk=(tx*.5,-1.0);pu=1.15
            L0=(-.7,-.62,.78);hd=(.68,-.6,.95);arm(0,L0,(-.86,-.2,.8));arm(1,hd,(.88,-.25,.85));aim((tx,-1.6,.2),hd,None)
            for i,(o,m) in enumerate(zip(KO,KM)):
                d=g=0
                for q,p in zip(PRESS,PT):
                    if q==i and t>=p:d=max(d,cl((t-p)/.05)*(1-cl((t-p-.08)/.12)));g=max(g,.1+2.6*math.exp(-(t-p)*5))
                o.location.z=.25-.1*d;em(m,g)
            u=(t-5.72)/1.51;look((mix(-1.5,.1,u),-7.4,mix(3.3,2.9,u)),(mix(-.05,.05,u),-.95,1.05),54,4,(0,-1.0,1.4))
        else:
            o=back(t,7.62,8.35,.7);sh=.03*math.sin(t*70)*(7.3<t<7.62);gap=.62*o+.05*ez(t,7.3,7.4)
            w1.location=(-gap+sh,1.5,0);w2.location=(gap+sh,1.5,0);w1.rotation_euler=(0,rad(-3*o),0);w2.rotation_euler=(0,rad(3*o),0)
            tn=ez(t,7.75,8.15);bk=ez(t,8.75,9.15);R.location=(0,-.35,.0+.16*max(0,math.sin(cl((t-7.62)/.28)*math.pi)));R.rotation_euler=(0,0,rad(mix(0,28,tn)-18*bk))
            H.rotation_euler=(rad(mix(8,-10,tn)+14*bk),rad(8*math.sin(t*3)*(1-tn)-5*tn),rad(mix(0,75,tn)-75*bk));lk=mix((0,0),(.8,.4),tn) if bk==0 else mix((.8,.4),(0,-.1),bk);pu=mix(1,.6,ez(t,7.62,7.8));ir=mix(1,.72,ez(t,7.62,7.8))
            hu=ez(t,8.8,9.15);hd=mix((.72,-.7,1.05),(.78,-.4,.62),hu);arm(1,hd,mix((.88,-.28,.86),(.86,-.12,.78),hu));l=ez(t,7.8,8.1)*(1-hu);arm(0,mix((-.7,-.42,.6),(-.78,-.3,1.5),l),mix((-.82,-.12,.74),(-.95,-.1,1.1),l));aim(mix((.8,-4,.9),(1.0,-1.7,-.3),hu),hd,None);be1=.45*(1-ez(t,8.9,8.95))
            em(sun,2.6,(.93,1,.8));BL.data.energy=420*cl(o);u=(t-7.23)/2.77;look(orbit((0,0,0),mix(7.6,8.8,out3(t,7.4,9)),mix(-14,6,u),mix(1.5,1.35,u)),(0,0,mix(1.45,1.5,u)),56,3.5,(0,-.8,1.8))
        st(lk,pu,on,ir);be.inputs[1].default_value=be1;sd.energy=170*(be1>.01)*(.35 if s==0 else 1);em(tl,7*(be1>.01),(.95,1,.85))
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.05;cy.max_bounces=6;cy.glossy_bounces=4;cy.diffuse_bounces=2;cy.transparent_max_bounces=6;cy.sample_clamp_indirect=4;cy.caustics_reflective=cy.caustics_refractive=False
if os.environ.get('GPU'):
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
    for d in pr.devices:d.use=d.type=='METAL'
    cy.device='GPU';cy.denoising_use_gpu=True
sc.render.use_persistent_data=True;sc.render.use_motion_blur=not os.environ.get('NOBLUR');sc.render.motion_blur_shutter=.5
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=pc;sc.render.fps=FPS;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
os.makedirs(out,exist_ok=True)
for f in fl(fr):
    p=f'{out}/{which}-{f:04d}.png'
    if os.path.exists(p):continue
    t=f/FPS;s=shot(t);t0=time.time();sc.frame_set(f)
    for o in ANIM:o.animation_data_clear()
    for d in(-1,1,0):      # neighbours inside the same shot give the motion blur
        pose(cl(t+d/FPS,CUT[s],CUT[s+1]-1e-3))
        for o in ANIM:
            for c in('location','scale','rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler'):o.keyframe_insert(c,frame=f+d)
    sc.frame_set(f);sc.render.filepath=p+'.part.png';bpy.ops.render.render(write_still=True);os.replace(p+'.part.png',p);print('FRAME',f,round(time.time()-t0,1),flush=True)
