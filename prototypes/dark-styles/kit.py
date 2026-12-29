"""Shared Blender pieces for the dark 3D looks: materials, rounded slabs, tubes, lights, screens."""
import bpy,sys,math,time,os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
LIME=(.55,1,.045,1)
def mat(n,col,rough=.4,metal=0,coat=0,em=0,emc=None,trans=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col[:3],1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06;b.inputs['Transmission Weight'].default_value=trans
    b.inputs['Emission Color'].default_value=emc or LIME;b.inputs['Emission Strength'].default_value=0
    if em:b.inputs['Emission Strength'].default_value=em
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
def screen(w,h,l,parent,rot=(0,0,0),e=1.0,img='app.png',rough=.12):
    bpy.ops.mesh.primitive_plane_add(size=1,location=l,rotation=rot);o=bpy.context.object;o.scale=(w,h,1);m=bpy.data.materials.new('scr');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),img))
    b.inputs['Base Color'].default_value=(.003,.003,.003,1);b.inputs['Roughness'].default_value=rough;n.links.new(t.outputs['Color'],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=e;o.data.materials.append(m);o.parent=parent;return o
