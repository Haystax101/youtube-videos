"""The recurring robot cast for the dark 3D look, plus helpers every film shares. from bots import *"""
from kit import *
import random
rad=math.radians;ANIM=[];HERE=os.path.dirname(os.path.abspath(__file__))
def cl(x,a=0,b=1):return max(a,min(b,x))
def ez(t,a,b):x=cl((t-a)/(b-a));return x*x*(3-2*x)
def out3(t,a,b):x=cl((t-a)/(b-a));return 1-(1-x)**3
def back(t,a,b,k=1.6):x=cl((t-a)/(b-a))-1;return 1+(k+1)*x**3+k*x*x
def mix(a,b,x):return a+(b-a)*x if not isinstance(a,(tuple,list)) else tuple(p+(q-p)*x for p,q in zip(a,b))
def keys(t,ks):
    v=ks[0][1]
    for (a,x),(b,y) in zip(ks,ks[1:]):
        if t>=a:v=mix(x,y,ez(t,a,b))
    return v
def an(o):ANIM.append(o);return o
def grp(l=(0,0,0),rot=(0,0,0),parent=None):return an(empty(l,rot,parent))
def em(m,v,c=None):
    b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Strength'].default_value=v
    if c:b.inputs['Emission Color'].default_value=(*c[:3],1)
def hide(o,h):
    o.hide_render=h
    for c in o.children:hide(c,h)
def glow(c=LIME,e=0):return mat('glow',(0,0,0),.5,em=e,emc=(*c[:3],1))
def soft(s,l,m,p=.45,parent=None):      # smooth rounded box
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=l);o=bpy.context.object
    for v in o.data.vertices:
        for i in range(3):v.co[i]=math.copysign(abs(v.co[i])**p,v.co[i])
        q=1/max(1e-6,(sum(abs(x)**(2/p) for x in v.co))**(p/2));v.co=[x*q*t for x,t in zip(v.co,s)]
    return fin(o,m,parent)
def outline(pts,d,m,parent,bev=.015):
    import bmesh;me=bpy.data.meshes.new('o');bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,y,-d/2)) for x,y in pts]);e=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,d),verts=[x for x in e['geom'] if isinstance(x,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me)
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);return fin(o,m,parent,bev,False)
_font=[None]
def text(s,size,m,parent,l=(0,0,0),rot=(0,0,0),d=.006):
    if not _font[0]:_font[0]=bpy.data.fonts.load(HERE+'/InterDisplay-SemiBold.otf')
    c=bpy.data.curves.new('x','FONT');c.body=s;c.font=_font[0];c.size=size;c.extrude=d;c.align_x='CENTER';c.align_y='CENTER';o=bpy.data.objects.new('x',c);sc.collection.objects.link(o);o.location=l;o.rotation_euler=rot;c.materials.append(M[m] if isinstance(m,str) else m);o.parent=parent;return o
def line(pts,r,m,parent,closed=False,sharp=False):      # tube with a material object
    o=tube(pts,r,'steel',parent);o.data.materials[0]=M[m] if isinstance(m,str) else m;s=o.data.splines[0];s.use_cyclic_u=closed
    if sharp:
        for q in s.bezier_points:q.handle_left_type=q.handle_right_type='VECTOR'
    return o
def eye(parent,s=1,col=LIME):
    """camera lens with a moving iris, looking along +Z of its parent. Returns set(look, pupil, on, iris, colour)"""
    ring=glow(col,9);fine=glow(col,2.4);ir=mat('ir',tuple(.05*c for c in col[:3]),.2,.6,1)
    cyl(.60*s,.22*s,(0,0,.08*s),'body',parent,bev=.03*s);tor(.56*s,.035*s,(0,0,.2*s),'steel',parent);cyl(.50*s,.16*s,(0,0,.17*s),'black',parent,bev=.02*s);tor(.44*s,.02*s,(0,0,.262*s),ring,parent)
    for i in range(3):tor((.39-.055*i)*s,.014*s,(0,0,(.262-.006*i)*s),'body',parent)
    g=grp((0,0,.262*s),parent=parent);cyl(.25*s,.02*s,(0,0,0),ir,g,bev=0);tor(.24*s,.007*s,(0,0,.013*s),fine,g);p=grp((0,0,.008*s),parent=g);cyl(.13*s,.03*s,(0,0,0),'rubber',p,bev=0);ball(.43*s,(0,0,.24*s),'glass',parent,(1,1,.36))
    def st(look=(0,0),pupil=1,on=1,iris=1,c=None):
        g.location=(look[0]*.1*s,look[1]*.1*s,.262*s);g.scale=(iris,iris,1);p.scale=(pupil,pupil,1);em(ring,9*on,c);em(fine,2.4*on,c)
    return st
def beam_mat(col=(.85,1,.7)):
    bm=mat('beam',(0,0,0));n=bm.node_tree;n.nodes.clear();N=n.nodes.new;o=N('ShaderNodeOutputMaterial');mx=N('ShaderNodeMixShader');tr=N('ShaderNodeBsdfTransparent');be=N('ShaderNodeEmission');be.inputs[0].default_value=(*col,1)
    tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');mr=N('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.3;mr.inputs['To Max'].default_value=0;lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;iv=N('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;mu=N('ShaderNodeMath');mu.operation='MULTIPLY'
    for a,b in((tc.outputs['Generated'],sp.inputs[0]),(sp.outputs[2],mr.inputs['Value']),(lw.outputs['Facing'],iv.inputs[1]),(iv.outputs[0],mu.inputs[0]),(mr.outputs[0],mu.inputs[1]),(mu.outputs[0],mx.inputs[0]),(tr.outputs[0],mx.inputs[1]),(be.outputs[0],mx.inputs[2]),(mx.outputs[0],o.inputs[0])):n.links.new(a,b)
    return bm,be
class Bot:
    """robot facing -Y, feet on z=0, 2.4 tall. at(), body(), head(), arm(), torch(), eye()"""
    def __init__(s,shell='satin',col=LIME,torch=False,phones=False,speaker=False):
        R=s.R=grp();s.legs=[];lit=glow(col,2.4)
        for k in(-1,1):
            g=grp(parent=R);cyl(.13,.36,(k*.25,0,.27),'rubber',g,bev=.02)
            for z in(.2,.28,.36):tor(.132,.016,(k*.25,0,z),'steel',g)
            ball(.24,(k*.27,-.08,.12),shell,g,(.92,1.28,.52));s.legs.append(g)
        s.U=grp((0,0,.5),parent=R);B=s.B=empty((0,0,-.5),parent=s.U);soft((.5,.4,.44),(0,0,.84),shell,.62,B);s.bars=[]
        if speaker:
            slab(.52,.26,.02,.06,(0,-.395,.86),'black',B,(rad(90),0,0),.004);m=glow(col,5)
            for i in range(7):g=grp((-.18+i*.06,-.41,.86),parent=B);slab(.032,.16,.012,.014,(0,0,0),m,g,(rad(90),0,0),0);s.bars.append(g)
        else:
            slab(.34,.2,.02,.05,(0,-.395,.86),'black',B,(rad(90),0,0),.004)
            for i in range(3):cyl(.024,.02,(-.09+i*.09,-.408,.86),glow(col,9) if i==0 else 'steel',B,(rad(90),0,0),0)
        cyl(.17,.2,(0,0,1.31),'rubber',B)
        for z in(1.29,1.34):tor(.175,.014,(0,0,z),'steel',B)
        H=s.H=grp((0,0,1.86),parent=B);soft((.74,.6,.55),(0,0,0),shell,.55,H);s.eye=eye(empty((0,-.52,0),(rad(90),0,0),H),.78,col)
        for k in(-1,1):
            if phones:cyl(.3,.16,(k*.77,0,0),'black',H,(0,rad(90),0),.05);tor(.2,.016,(k*.856,0,0),lit,H,(0,rad(90),0))
            else:cyl(.19,.13,(k*.74,0,0),'body',H,(0,rad(90),0),.03);tor(.13,.014,(k*.81,0,0),lit,H,(0,rad(90),0))
        if phones:line([(.8*math.sin(a),0,.12+.62*math.cos(a)) for a in[rad(x) for x in(-88,-60,-30,0,30,60,88)]],.055,'black',H)
        s.A=[]
        for k in(-1,1):
            c=tube([(k*.5,0,1.02),(k*.8,-.1,.75),(k*.7,-.4,.6)],.085,'rubber',B);ball(.13,(k*.5,-.02,1.02),shell,B);s.A.append((c,an(ball(.14,(0,0,0),shell,B,(1,1,.9))),k))
        s.arm(0);s.arm(1);s.T=None
        if torch:
            T=s.T=grp(parent=B);T.rotation_mode='QUATERNION';s.tl=glow((.95,1,.85),7);cyl(.075,.5,(0,0,-.02),'body',T,bev=.015);cyl(.085,.16,(0,0,.3),'body',T,bev=.015,r2=.13);cyl(.11,.012,(0,0,.385),s.tl,T,bev=0)
            for z in(-.16,-.1,-.04):tor(.076,.008,(0,0,z),'steel',T)
            d=s.sd=bpy.data.lights.new('sp','SPOT');d.spot_size=.6;d.spot_blend=.6;d.shadow_soft_size=.05;d.color=(.95,1,.85);o=bpy.data.objects.new('sp',d);sc.collection.objects.link(o);o.parent=T;o.location=(0,0,.45);o.rotation_euler=(math.pi,0,0)
            bm,s.be=beam_mat();b=cyl(.12,3.2,(0,0,2.0),bm,T,bev=0,r2=1.0);b.visible_shadow=False;b.visible_glossy=False
    def at(s,x,y,yaw=0,t=0,z=0,step=0):
        s.R.location=(x,y,z);s.R.rotation_euler=(0,0,rad(yaw));s.U.location=(0,0,.5+.018*math.sin(t*5.2+x));w=math.sin(t*14)*step
        s.legs[0].location=(0,-.12*w,.09*max(0,w));s.legs[1].location=(0,.12*w,.09*max(0,-w))
    def body(s,p=0,r=0,y=0):s.U.rotation_euler=(rad(p),rad(r),rad(y))
    def head(s,p=0,r=0,y=0):s.H.rotation_euler=(rad(p),rad(r),rad(y))
    def arm(s,i,hand=None,el=None):
        c,h,k=s.A[i];hand=hand or(k*.72,-.38,.62);el=el or(k*.83,-.1,.77);p=c.data.splines[0].bezier_points
        for a,b in zip(p,((k*.5,-.02,1.02),el,hand)):a.co=b
        h.location=hand
    def torch(s,at,hand,on=1,beam=.45,watts=150):
        m=s.R.matrix_basis@s.U.matrix_basis;m.translation=m@Vector((0,0,-.5));v=m.inverted()@Vector(at)-Vector(hand);s.T.location=hand;s.T.rotation_quaternion=v.to_track_quat('Z','Y');s.be.inputs[1].default_value=beam*on;s.sd.energy=watts*on;em(s.tl,7*on)
    def talk(s,a,t):
        for i,g in enumerate(s.bars):g.scale=(1,1,.14+1.1*a*(.55+.45*math.sin(t*31+i*2.1))*(1-.12*abs(i-3)))
def fingerprint(parent,s,m,seed=1):      # standing, facing -Y
    random.seed(seed);o=[]
    for i in range(7):
        r=.05+.065*i
        for a0,a1 in(((-150,150),) if i<2 else ((-128+8*i,random.uniform(-30,20)),(random.uniform(35,50),140-6*i))):
            n=max(4,int((a1-a0)/22));o.append(line([(s*r*math.sin(rad(a)),0,s*(r*1.25*math.cos(rad(a))-(0 if abs(a)<100 else .03*i))) for a in[a0+(a1-a0)*k/n for k in range(n+1)]],.0135*s,m,parent))
    return o
def mini_laptop(parent,m,s=1):      # m = screen material; faces -Y
    slab(1.5*s,1.0*s,.06*s,.08*s,(0,0,.04*s),'body',parent,bev=.012*s);slab(1.3*s,.44*s,.008*s,.03*s,(0,.16*s,.073*s),'black',parent,bev=0);L=empty((0,.5*s,.07*s),(rad(74),0,0),parent);slab(1.5*s,1.0*s,.035*s,.07*s,(0,.5*s,-.02*s),'body',L,bev=.01*s)
    if m:slab(1.4*s,.9*s,.004*s,.04*s,(0,.5*s,.001*s),m,L,bev=0)
    else:screen(1.4*s,.88*s,(0,.5*s,.003*s),L,e=1.6,rough=.3)
    return L
sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;bg=sc.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.01,.012,.014,1);bg.inputs[1].default_value=.7
cd=bpy.data.cameras.new('c');cam=an(bpy.data.objects.new('c',cd));sc.collection.objects.link(cam);sc.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.dof.use_dof=True
def look(l,at,mm,f,fd):
    cam.location=l;cam.rotation_euler=(Vector(at)-Vector(l)).to_track_quat('-Z','Y').to_euler('XYZ',cam.rotation_euler);cd.lens=mm;cd.dof.aperture_fstop=f;cd.dof.focus_distance=(Vector(fd)-Vector(l)).length
def orbit(at,r,az,h):a=rad(az);return(at[0]+r*math.sin(a),at[1]-r*math.cos(a),h)
def render(out,frames,pose,cuts,spp,pc,fps=24):
    sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.05;cy.max_bounces=6;cy.glossy_bounces=4;cy.diffuse_bounces=2;cy.transparent_max_bounces=8;cy.sample_clamp_indirect=4;cy.caustics_reflective=cy.caustics_refractive=False
    if os.environ.get('GPU'):
        pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
        for d in pr.devices:d.use=d.type=='METAL'
        cy.device='GPU';cy.denoising_use_gpu=True
    r=sc.render;r.use_persistent_data=True;r.use_motion_blur=True;r.motion_blur_shutter=.5;r.resolution_x=1080;r.resolution_y=1920;r.resolution_percentage=pc;r.fps=fps;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';r.image_settings.file_format='PNG';r.image_settings.color_mode='RGB';os.makedirs(out,exist_ok=True)
    for f in frames:
        p=f'{out}/f-{f:04d}.png'
        if os.path.exists(p):continue
        t=f/fps;t0=time.time();sc.frame_set(f);s=max(i for i,c in enumerate(cuts) if t>=c-1e-6);b=cuts[s+1]-1e-3 if s+1<len(cuts) else 1e9
        for o in ANIM:o.animation_data_clear()
        for d in(-1,1,0):
            pose(s,cl(t+d/fps,cuts[s],b))
            for o in ANIM:
                for c in('location','scale','rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler'):o.keyframe_insert(c,frame=f+d)
        sc.frame_set(f);r.filepath=p+'.part.png';bpy.ops.render.render(write_still=True);os.replace(p+'.part.png',p);print('FRAME',f,round(time.time()-t0,1),flush=True)
def frames(s):
    r=[]
    for p in s.split(','):
        q,_,st=p.partition(':')
        if '-' in q:a,b=map(int,q.split('-'));r+=range(a,b+1,int(st or 1))
        else:r.append(int(q))
    return r
