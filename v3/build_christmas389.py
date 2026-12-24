"""Build the seven Christmas button meshes and transparent catalogue renders."""
import bpy, math, os, random
from mathutils import Vector

BASE=os.path.join(os.path.dirname(__file__),'assets','christmas389')
os.makedirs(BASE,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)


def mat(name,color,metal=0,rough=.25,emit=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emit:p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emit
 return m
GOLD=mat('Champagne gold',(.65,.39,.11),.82,.18)
BRIGHT=mat('Bright gold',(.98,.72,.28),.72,.15)
WHITE=mat('Warm enamel',(.96,.91,.77),.15,.21)
GREEN=mat('Pine lacquer',(.018,.19,.12),.52,.23)
DARK=mat('Dark forest',(.008,.075,.05),.35,.27)
RED=mat('Ruby enamel',(.53,.012,.035),.52,.18)
ICY=mat('Ice enamel',(.26,.69,.79),.28,.19)
COLORS={
 'stretch':mat('Garnet',(.42,.025,.055),.62,.19),
 'relax':mat('Ivory champagne',(.62,.49,.30),.65,.18),
 'elements':mat('Teal',(.025,.31,.30),.62,.17),
 'dos':mat('Emerald',(.012,.22,.11),.62,.18),
 'breath':mat('Midnight blue',(.026,.09,.38),.64,.17),
 'strength':mat('Cranberry',(.40,.018,.11),.61,.18),
}
roots={}
def root(key):
 r=bpy.data.objects.new('ornament_'+key,None);bpy.context.collection.objects.link(r);roots[key]=r;return r

def parent(o,r,ma=None):
 o.parent=r
 if ma:o.data.materials.append(ma)
 if o.type=='MESH':
  for p in o.data.polygons:p.use_smooth=True
 return o

def ball(r,name,loc,scale,ma,seg=40):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=24,location=loc)
 o=bpy.context.object;o.name=name;o.scale=scale;return parent(o,r,ma)

def cyl(r,name,loc,radius,depth,ma,vertices=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=loc)
 o=bpy.context.object;o.name=name;bevel=o.modifiers.new('Soft rim','BEVEL');bevel.width=.008;bevel.segments=2;o.modifiers.new('Normals','WEIGHTED_NORMAL');return parent(o,r,ma)

def tube(r,name,pts,ma,width=.009,cyclic=False):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=16;cu.bevel_depth=width;cu.bevel_resolution=3
 sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 sp.use_cyclic_u=cyclic;o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o);return parent(o,r,ma)

def torus(r,name,loc,major,minor,ma,rotation=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=10,location=loc,rotation=rotation,major_radius=major,minor_radius=minor)
 o=bpy.context.object;o.name=name;return parent(o,r,ma)

def star(r,name,loc,outer,inner,ma):
 verts=[]
 for z in [-.014,.014]:
  for i in range(10):
   a=math.pi/2+i*math.pi/5;rad=outer if i%2==0 else inner
   verts.append((loc[0]+rad*math.cos(a),loc[1]+rad*math.sin(a),loc[2]+z))
 faces=[tuple(range(9,-1,-1)),tuple(range(10,20))]
 for i in range(10):faces.append((i,(i+1)%10,(i+1)%10+10,i+10))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);return parent(o,r,ma)

def lineicon(r,name,points,ma=WHITE,width=.014):
 tube(r,name,[(x,y,.405) for x,y in points],ma,width)

def ornament(key):
 r=root(key);ball(r,'Blown glass '+key,(0,.47,0),(.365,.365,.365),COLORS[key],64)
 # Reflective neck, ribbed cap and an actual hanging loop.
 cyl(r,'Neck', (0,.837,0),.082,.055,GOLD)
 for y in [.855,.885,.915]:torus(r,'Cap beading',(0,y,0),.073,.008,BRIGHT,rotation=(math.pi/2,0,0))
 cyl(r,'Crown',(0,.893,0),.078,.075,GOLD)
 torus(r,'Hanging loop',(0,1.008,0),.073,.012,BRIGHT,rotation=(0,math.pi/2,0))
 # A thin raised latitude line follows the spherical surface.
 torus(r,'Equator gold inlay',(0,.33,0),.333,.004,GOLD,rotation=(math.pi/2,0,0))
 # Discrete raised flakes for scale and glints.
 for a in [0.35,2.1,3.95,5.25]:
  x=.24*math.cos(a);y=.47+.24*math.sin(a)
  ball(r,'Gold glint',(x,y,.27),(.012,.012,.012),BRIGHT,12)
 return r

r=ornament('stretch')
lineicon(r,'Torso',[(0,.62),(0,.43)],BRIGHT,.013)
lineicon(r,'Outstretched arms',[(-.21,.57),(0,.54),(.21,.57)],WHITE,.015)
lineicon(r,'Wide legs',[(0,.43),(-.14,.28)],WHITE,.015);lineicon(r,'Wide legs',[(0,.43),(.14,.28)],WHITE,.015)
ball(r,'Head',(0,.68,.406),(.031,.031,.013),WHITE,24)

r=ornament('relax')
# A two-tone crescent, sculpted in front of the glass.
pts=[]
for i in range(32):
 a=-math.pi*.59+i*math.pi*1.52/31;pts.append((-.01+.13*math.cos(a),.51+.13*math.sin(a)))
lineicon(r,'Moon arc',pts,WHITE,.027)
for x,y,s in [(.15,.64,.04),(.2,.48,.025),(-.17,.37,.025)]:star(r,'Star',(x,y,.404),s,s*.45,BRIGHT)

r=ornament('elements')
for x,y,ma in [(-.095,.59,ICY),(.095,.59,RED),(-.095,.40,GREEN),(.095,.40,WHITE)]:
 ball(r,'Element jewel',(x,y,.405),(.057,.071,.025),ma,24)
lineicon(r,'Compass axis',[(0,.70),(0,.30)],BRIGHT,.008)
lineicon(r,'Compass axis',[(-.20,.50),(.20,.50)],BRIGHT,.008)

r=ornament('dos')
lineicon(r,'Spinal line',[(0,.71),(-.025,.61),(.025,.51),(-.02,.41),(0,.31)],WHITE,.012)
for i,(x,y) in enumerate([(0,.68),(-.02,.60),(.015,.52),(-.012,.44),(0,.36)]):
 ball(r,'Vertebra '+str(i),(x,y,.41),(.045,.018,.018),BRIGHT,24)

r=ornament('breath')
for j in range(3):
 y=.39+j*.10
 pts=[(-.19+i*.012,y+.026*math.sin(i*math.pi*2/16+j*.4)) for i in range(33)]
 lineicon(r,'Breath wave '+str(j),pts,WHITE,.013)

r=ornament('strength')
lineicon(r,'Barbell shaft',[(-.19,.49),(.19,.49)],WHITE,.018)
for x in [-.15,.15]:
 cyl(r,'Dumbbell weight',(x,.49,.407),.055,.052,BRIGHT,16).rotation_euler[0]=math.pi/2

r=root('discover')
cyl(r,'Heavy gold foot',(0,.055,0),.23,.07,GOLD).rotation_euler[0]=-math.pi/2
cyl(r,'Foot inset',(0,.098,0),.20,.012,DARK).rotation_euler[0]=-math.pi/2
cyl(r,'Trunk',(0,.29,0),.052,.32,GOLD).rotation_euler[0]=-math.pi/2
for i,(y,rad,height) in enumerate([(.30,.30,.40),(.48,.255,.37),(.65,.205,.33)]):
 bpy.ops.mesh.primitive_cone_add(vertices=56,radius1=rad,radius2=.035,depth=height,location=(0,y,0));o=bpy.context.object;o.name='Layered pine '+str(i);o.rotation_euler[0]=-math.pi/2;parent(o,r,GREEN if i%2==0 else DARK)
 # Double gold spiral subtly follows the cone, in front and around it.
 pts=[]
 for j in range(42):
  t=j/41;a=2*math.pi*(1.15*t+i*.14);rr=rad*(1-.82*t)+.006
  pts.append((rr*math.cos(a),y-height*.45+t*height*.88,rr*math.sin(a)))
 tube(r,'Fine gold garland',pts,GOLD,.006)
random.seed(389)
for i in range(24):
 y=random.uniform(.25,.79);rad=.30-(y-.25)*.35;a=random.uniform(0,2*math.pi)
 ball(r,'Glass ornament',(rad*math.cos(a),y,rad*math.sin(a)),(.021,.021,.021),RED if i%3==0 else BRIGHT if i%3==1 else ICY,16)
star(r,'Tree topper',(0,.88,.025),.10,.044,BRIGHT)

# Convert raised curve details to meshes so they survive glTF export.
for obj in list(bpy.context.scene.objects):
 if obj.type=='CURVE':
  bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target='MESH')
# One shared GLB keeps the seven solid 3D objects together.
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
 if obj.type in {'MESH','CURVE','EMPTY'}:obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(BASE,'christmas-buttons.glb'),export_format='GLB',use_selection=True,export_apply=True,export_materials='EXPORT')
bpy.ops.object.select_all(action='DESELECT')

# Studio render with transparent background and broad specular reflections.
for obj in bpy.context.scene.objects:
 if obj.type in {'MESH','CURVE','EMPTY'}:obj.hide_render=True
bpy.ops.object.camera_add(location=(0,.52,3.2));cam=bpy.context.object;cam.rotation_euler=(Vector((0,.50,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.rotation_euler.rotate_axis('Z',math.pi);cam.data.type='ORTHO';cam.data.ortho_scale=1.28;bpy.context.scene.camera=cam
for name,loc,power,size in [('Large softbox',(-1.6,2.5,2.2),240,2.2),('Warm edge',(2.0,1.5,.4),310,1.4),('Top fill',(0,3,-1),180,2.0)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.name=name;light.data.energy=power;light.data.shape='DISK';light.data.size=size;light.rotation_euler=(Vector((0,.52,0))-light.location).to_track_quat('-Z','Y').to_euler()
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=72;sc.cycles.use_denoising=False;bpy.context.view_layer.cycles.use_denoising=False;sc.render.resolution_x=512;sc.render.resolution_y=512;sc.render.resolution_percentage=100;sc.render.film_transparent=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
for key,r in roots.items():
 for obj in bpy.context.scene.objects:
  if obj.type in {'MESH','CURVE','EMPTY'}:obj.hide_render=True
 for obj in [r]+list(r.children_recursive):obj.hide_render=False
 sc.render.filepath=os.path.join(BASE,key+'.png');bpy.ops.render.render(write_still=True)
 print('Rendered',key,flush=True)
