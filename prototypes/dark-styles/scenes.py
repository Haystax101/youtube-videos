"""Blender (Cycles, CPU) stills for the dark 3D looks: python scenes.py laptop|robot OUT.png APP.png [samples] [percent]"""
import bpy,sys,math,time
from mathutils import Vector
which,out,app=sys.argv[1:4];spp=int(sys.argv[4]) if len(sys.argv)>4 else 96;pc=int(sys.argv[5]) if len(sys.argv)>5 else 100
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
LIME=(.55,1,.045,1)
def mat(n,col,rough=.4,metal=0,coat=0,em=0,emc=None,trans=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col[:3],1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06;b.inputs['Transmission Weight'].default_value=trans
    if em:b.inputs['Emission Color'].default_value=emc or LIME;b.inputs['Emission Strength'].default_value=em
    return m
M=dict(body=mat('body',(.018,.02,.022),.32,.9),black=mat('black',(.004,.004,.005),.12,0,1),satin=mat('satin',(.05,.055,.06),.38,.15,.5),steel=mat('steel',(.22,.23,.24),.22,1),rubber=mat('rubber',(.008,.008,.009),.55),lime=mat('lime',(0,0,0),.5,em=9),limes=mat('limes',(0,0,0),.5,em=2.4),glass=mat('glass',(1,1,1),.02,trans=1),floor=mat('floor',(.006,.007,.008),.24,0,.3),iris=mat('iris',(.02,.05,.03),.2,.6,1))
M['glass'].node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.45
def fin(o,m,parent=None,bev=0,smooth=True):
    if m:o.data.materials.append(M[m] if isinstance(m,str) else m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=6;b.limit_method='ANGLE'
    if smooth:
        for p in getattr(o.data,'polygons',[]):p.use_smooth=True
    if parent:o.parent=parent
    return o
def box(s,l,m,bev=.03,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,parent,bev)
def slab(w,h,d,r,l,m,parent=None,rot=(0,0,0),bev=.02):      # rounded rectangle in XY, d thick
    import bmesh;me=bpy.data.meshes.new('s');bm=bmesh.new();v=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(13):a=math.radians(a0+i*7.5);v.append(bm.verts.new((cx+r*math.cos(a),cy+r*math.sin(a),-d/2)))
    f=bm.faces.new(v);e=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,d),verts=[x for x in e['geom'] if isinstance(x,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me)
    o=bpy.data.objects.new('s',me);sc.collection.objects.link(o);o.location=l;o.rotation_euler=rot;fin(o,m,parent,bev,False)
    if bev:
        for p in me.polygons:p.use_smooth=True
        o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def cyl(r,d,l,m,parent=None,rot=(0,0,0),bev=.01,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=l,rotation=rot,vertices=96)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d,location=l,rotation=rot,vertices=96)
    return fin(bpy.context.object,m,parent,bev)
def tor(R,r,l,m,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=128,minor_segments=24);return fin(bpy.context.object,m,parent)
def ball(r,l,m,parent=None,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=96,ring_count=48);o=bpy.context.object;o.scale=s;return fin(o,m,parent)
def tube(pts,r,m,parent=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    c.resolution_u=32;o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);c.materials.append(M[m]);o.parent=parent;return o
def empty(l,rot=(0,0,0),parent=None):
    o=bpy.data.objects.new('e',None);sc.collection.objects.link(o);o.location=l;o.rotation_euler=rot;o.parent=parent;return o
def area(l,at,sx,sy,p,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA');d.shape='RECTANGLE';d.size=sx;d.size_y=sy;d.energy=p;d.color=col;o=bpy.data.objects.new('a',d);sc.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(at)-Vector(l)).to_track_quat('-Z','Y').to_euler();return o
def lens(parent,s=1,look=(0,0)):
    """camera lens looking along +Z of its parent"""
    cyl(.60*s,.22*s,(0,0,.08*s),'body',parent,bev=.03*s);tor(.56*s,.035*s,(0,0,.2*s),'steel',parent)
    cyl(.50*s,.16*s,(0,0,.17*s),'black',parent,bev=.02*s);tor(.44*s,.02*s,(0,0,.262*s),'lime',parent)
    for i in range(3):tor((.39-.055*i)*s,.014*s,(0,0,(.262-.006*i)*s),'body',parent)
    cyl(.25*s,.02*s,(look[0]*.05*s,look[1]*.05*s,.262*s),'iris',parent,bev=0);cyl(.12*s,.03*s,(look[0]*.07*s,look[1]*.07*s,.27*s),'rubber',parent,bev=0);tor(.24*s,.007*s,(look[0]*.05*s,look[1]*.05*s,.275*s),'limes',parent)
    ball(.43*s,(0,0,.24*s),'glass',parent,(1,1,.36))
def screen(w,h,l,parent,rot=(0,0,0),e=1.0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=l,rotation=rot);o=bpy.context.object;o.scale=(w,h,1);m=bpy.data.materials.new('scr');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(app)
    b.inputs['Base Color'].default_value=(.003,.003,.003,1);b.inputs['Roughness'].default_value=.12 if which=='laptop' else .7;n.links.new(t.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=e;o.data.materials.append(m);o.parent=parent;return o
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.01,.012,.014,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam
def look(l,at,mm,f=None,fd=None):
    cam.location=l;cam.rotation_euler=(Vector(at)-Vector(l)).to_track_quat('-Z','Y').to_euler();cd.lens=mm;cd.sensor_fit='VERTICAL';cd.sensor_height=36
    if f:cd.dof.use_dof=True;cd.dof.aperture_fstop=f;cd.dof.focus_distance=(Vector(fd or at)-Vector(l)).length
bpy.ops.mesh.primitive_plane_add(size=60);fin(bpy.context.object,'floor')
if which=='laptop':
    R=empty((0,0,0),(0,0,math.radians(-24)))
    slab(3.3,2.25,.13,.16,(0,0,.08),'body',R,bev=.03);slab(2.9,1.02,.012,.05,(0,.35,.146),'black',R,bev=0);slab(1.05,.68,.008,.05,(0,-.68,.148),'satin',R,bev=.003)
    k=(2.9-.08)/14
    for r in range(5):
        x=-1.41
        for c in range(14):
            wd=k
            if r==4 and 4<=c<=8:
                if c>4:continue
                wd=k*5
            cx=-1.41+c*k+wd/2;slab(wd-.028,.165,.03,.022,(cx,.35+(2-r)*.195,.166),'rubber',R,bev=.006)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,.35,.1535));o=bpy.context.object;o.scale=(2.84,.97,1);fin(o,'limes',R);M['limes2']=mat('l2',(0,0,0),em=.55);o.data.materials[0]=M['limes2']
    L=empty((0,1.1,.13),(math.radians(90-14),0,0),R)      # lid: local XY is the screen, +Z faces the user
    slab(3.3,2.2,.07,.15,(0,1.12,-.04),'body',L,bev=.02);slab(3.22,2.12,.012,.12,(0,1.12,-.002),'black',L,bev=0);screen(3.06,1.92,(0,1.13,.0065),L,e=1.5)
    N=empty((.16,1.1,.0),(math.radians(5),math.radians(-7),0),L);lens(N,1.12,(-.6,-.7))
    # the glass has cracked round the lens
    import random;random.seed(4)
    for i in range(15):
        a=i/15*6.283+random.uniform(-.15,.15);p=[(.16+.66*math.cos(a),1.1+.66*math.sin(a),.009)];r=.66
        for j in range(random.randint(2,4)):r+=random.uniform(.07,.2);a+=random.uniform(-.16,.16);p.append((.16+r*math.cos(a),1.1+min(.95,max(-.93,r*math.sin(a))),.009))
        c=tube(p,.0034,'steel',L)
        for q in c.data.splines[0].bezier_points:q.handle_left_type=q.handle_right_type='VECTOR'
    area((-3.6,1.2,3.4),(0,.4,.9),.5,4,260,(.86,.94,1));area((3.4,2.6,2.6),(0,.6,1),.4,3.6,210);area((0,-1.2,5),(0,0,0),3.4,.7,95);area((-.4,3.4,.7),(0,1,1.4),4,.25,90,(.75,1,.3))
    look((-1.0,-7.4,3.15),(.12,.3,.72),58,1.6,(.2,.7,1.35))
else:
    # app window behind, with the hatch he came through
    W=empty((.25,1.5,2.05),(math.radians(90),0,math.radians(-13)));slab(4.4,3.5,.09,.2,(0,0,-.05),'rubber',W,bev=.02);screen(4.2,3.3*.8,(0,.2,.0),W,e=.75)
    R=empty((-.2,-.35,0),(0,0,math.radians(-14)))
    for s in(-1,1):
        cyl(.13,.36,(s*.25,0,.27),'rubber',R,bev=.02)
        for z in(.2,.28,.36):tor(.132,.016,(s*.25,0,z),'steel',R)
        f=ball(.24,(s*.27,-.08,.1),'satin',R,(.92,1.28,.52))
    # torso and head: smooth superellipsoid bodies
    def soft(s,l,m,lvl=3,p=.45,parent=R):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,location=l);o=bpy.context.object
        for v in o.data.vertices:
            for i in range(3):v.co[i]=math.copysign(abs(v.co[i])**p,v.co[i])
            q=1/max(1e-6,(sum(abs(x)**(2/p) for x in v.co))**(p/2));v.co=[x*q*t for x,t in zip(v.co,s)]
        return fin(o,m,parent)
    soft((.5,.4,.44),(0,0,.84),'satin',p=.62);tor(.405,.012,(0,0,.62),'rubber',R).scale=(1.13,.93,1)
    slab(.34,.2,.02,.05,(0,-.395,.86),'black',R,(math.radians(90),0,0),.004)
    for i in range(3):cyl(.024,.02,(-.09+i*.09,-.408,.86),'lime' if i==0 else 'steel',R,(math.radians(90),0,0),0)
    cyl(.17,.2,(0,0,1.31),'rubber',R);
    for z in(1.29,1.34):tor(.175,.014,(0,0,z),'steel',R)
    H=empty((0,0,1.86),(math.radians(4),math.radians(-7),math.radians(-9)),R)
    soft((.74,.6,.55),(0,0,0),'satin',p=.55,parent=H)
    E=empty((0,-.52,.0),(math.radians(90),0,0),H);lens(E,.78,(.5,-.35))
    for s in(-1,1):cyl(.19,.13,(s*.74,0,0),'body',H,(0,math.radians(90),0),.03);tor(.13,.014,(s*.81,0,0),'limes',H,(0,math.radians(90),0))
    # arms; the right one holds a torch
    def arm(a,b,c):
        tube([a,b,c],.085,'rubber',R);ball(.13,a,'satin',R)
        ball(.14,c,'satin',R,(1,1,.9))
    arm((-.5,-.02,1.02),(-.8,-.12,.72),(-.7,-.42,.58));arm((.5,-.02,1.02),(.86,-.28,.84),(.72,-.72,1.02))
    T=empty((.72,-.74,1.06),(math.radians(104),0,math.radians(52)),R)
    cyl(.075,.5,(0,0,-.02),'body',T,bev=.015);cyl(.085,.16,(0,0,.3),'body',T,bev=.015,r2=.13);cyl(.11,.012,(0,0,.385),mat('tl',(1,1,1),em=7,emc=(.95,1,.85,1)),T,bev=0)
    for z in(-.16,-.1,-.04):tor(.076,.008,(0,0,z),'steel',T)
    d=bpy.data.lights.new('sp','SPOT');d.energy=160;d.spot_size=.62;d.spot_blend=.7;d.shadow_soft_size=.05;d.color=(.95,1,.85);s=bpy.data.objects.new('sp',d);sc.collection.objects.link(s);s.parent=T;s.location=(0,0,.45);s.rotation_euler=(math.pi,0,0)
    # beam: a cone that fades with distance
    bm=mat('beam',(0,0,0));n=bm.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');mx=n.nodes.new('ShaderNodeMixShader');tr=n.nodes.new('ShaderNodeBsdfTransparent');em=n.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(.85,1,.7,1);em.inputs[1].default_value=.55
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=1;mr.inputs['To Min'].default_value=.34;mr.inputs['To Max'].default_value=0
    lw=n.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;iv=n.nodes.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;mu=n.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY'
    for a,b in((tc.outputs['Generated'],sp.inputs[0]),(sp.outputs[2],mr.inputs['Value']),(lw.outputs['Facing'],iv.inputs[1]),(iv.outputs[0],mu.inputs[0]),(mr.outputs[0],mu.inputs[1]),(mu.outputs[0],mx.inputs[0]),(tr.outputs[0],mx.inputs[1]),(em.outputs[0],mx.inputs[2]),(mx.outputs[0],o.inputs[0])):n.links.new(a,b)
    c=cyl(.12,3.2,(0,0,2.0),bm,T,bev=0,r2=1.0);c.visible_shadow=False
    area((-3.2,-.6,3.6),(0,0,1.3),.5,3.4,210,(.86,.94,1));area((3.2,1.2,3.2),(0,0,1.4),.4,3.4,260);area((-1.2,-4.6,3.8),(0,0,1.2),2.4,1.2,70);area((-2.4,2.2,1.4),(0,0,1.3),.3,3,120,(.7,1,.25))
    look((-.75,-8.2,2.0),(.05,0,1.02),58,2.8,(-.2,-.9,1.8))
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.adaptive_threshold=.03;cy.max_bounces=8;cy.transparent_max_bounces=8;cy.sample_clamp_indirect=4;cy.caustics_reflective=cy.caustics_refractive=False
import os
def gpu():      # GPU=1 on a Mac: Metal
    pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.get_devices()
    for d in pr.devices:d.use=d.type=='METAL'
    cy.device='GPU';cy.denoising_use_gpu=True;print('DEVICES',[(d.name,d.type,d.use) for d in pr.devices])
if os.environ.get('GPU'):gpu()
if os.environ.get('EEVEE'):
    sc.render.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in sc.render.bl_rna.properties['engine'].enum_items else 'BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=spp;sc.eevee.use_raytracing=True;sc.eevee.use_shadows=True
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=pc;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.filepath=out
t=time.time();bpy.ops.render.render(write_still=True);print('SECONDS',round(time.time()-t,1))
