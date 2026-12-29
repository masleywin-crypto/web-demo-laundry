# blender -b -t 8 -P studio/render.py -- /tmp/reel 0 97 800 6
import os,bpy as b,sys,numpy as np,json,math,random
from mathutils import Vector
from math import sin,cos,pi
path,start,stop,width,samples=sys.argv[sys.argv.index('--')+1:]
def load(n):
 with open(path+'/'+str(n)+'.json') as f:return json.load(f)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(samples)
s.cycles.max_bounces=3
s.cycles.use_fast_gi=True
s.cycles.ao_bounces_render=1
s.render.use_persistent_data=True
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_x=int(width)
s.render.resolution_y=int(width)*4//5
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Studio')
s.world.color=(.055,.095,.18)
def obj(name,data=None,parent=None):
 o=b.data.objects.new(name,data);s.collection.objects.link(o);o.parent=parent
 return o
root=obj('pivot')
parts={key:obj(key,None,root) for key in 'body knob back door cloth drawer tub lid rim water glass'.split()}
mats={}
exec(open(os.path.join(os.path.dirname(__file__),"surfaces.py")).read())
def material(key,col,metal=0,rough=.24,tex=None,kind=''):
 if key in mats:return mats[key]
 m=mats[key]=b.data.materials.new(str(key));m.use_nodes=True
 t=m.node_tree;bs=t.nodes.get('Principled BSDF');v=bs.inputs
 v['Base Color'].default_value=(*col,1)
 v['Metallic'].default_value=metal or 0
 v['Roughness'].default_value=rough or .22
 if kind=='glass':
  v['Alpha'].default_value=.36
  v['Coat Weight'].default_value=1
  v['Coat Roughness'].default_value=.05
 if kind=='water':v['Alpha'].default_value=.8
 if tex:
  node=t.nodes.new('ShaderNodeTexImage')
  node.image=b.data.images.load(path+'/'+tex,check_existing=True)
  t.links.new(node.outputs[0],v['Base Color'])
  if node.image.size[0]==1024:t.links.new(node.outputs[1],v['Alpha'])
  if node.image.size[1]==234:
   t.links.new(node.outputs[0],v['Emission Color']);v['Emission Strength'].default_value=1
  if kind in ['cloth','tub']:
   bump=t.nodes.new('ShaderNodeBump')
   bump.inputs['Distance'].default_value=.002
   t.links.new(node.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],v['Normal'])
 finish(m,bs,kind,key,tex)
 return m
def xyz(a):
 p=np.array(a,dtype=np.float32).reshape(-1,3)[:,[0,2,1]]
 p[:,1]*=-1
 return p
objects=[]
for i,g in enumerate(load('mesh')):
 k=g['kind'];me=b.data.meshes.new(k);o=obj(k,me,parts[k]);objects.append(o)
 p=xyz(g['pos']);idx=np.array(g['index'] or range(len(p))).reshape(-1,3)
 me.from_pydata(p.tolist(),[],idx.tolist())
 me.update()
 me.polygons.foreach_set('use_smooth',np.ones(len(idx),dtype=bool))
 if k not in ('water','cloth'):me.normals_split_custom_set_from_vertices(xyz(g['normal']).tolist())
 if g['tex']:
  uv=me.uv_layers.new()
  uv.data.foreach_set('uv',np.array(g['uv'],dtype=np.float32).reshape(-1,2)[idx.flatten()].flatten())
 me.materials.append(material(g['mat'],g['col'],g.get('metal'),g.get('rough'),g['tex'],k))
def torus(parent,r,t,z,m):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=96,minor_segments=10,rotation=(pi/2,0,0),location=(0,-z,-.115))
 o=b.context.object;o.parent=parts[parent];o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
steel=material('silver',(.63,.71,.87),.9,.18)
blue=material('blue',(.025,.26,.78),.5,.14)
for z in [.56,.61,.86,.9]:torus('tub',.64,.015,z,steel)
torus('rim',.783,.009,.96,blue)
torus('door',.625,.011,1.018,steel)
for z in [.97,1.002,1.031]:
 torus('door',.805,.004,z,steel)
for z in [.63,.84]:
 torus('tub',.648,.008,z,steel)
glow=material('light',(.01,.35,1),.12,.22)
v=glow.node_tree.nodes.get('Principled BSDF').inputs
v['Emission Color'].default_value=(.03,.6,1,1);v['Emission Strength'].default_value=2
torus('door',.686,.005,1.029,glow)
torus('tub',.645,.006,.876,glow)
torus('glass',.603,.012,1.029,steel)
b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1)
seed=b.context.object
seed.data.materials.append(material('foam',(.78,.94,1),.12,.17))
for f in seed.data.polygons:f.use_smooth=True
seed.hide_render=True
foam=[obj('foam',seed.data,parts['water']) for _ in range(330)]
exec(open(os.path.join(os.path.dirname(__file__),'liquid.py')).read())
def aim(o,at=(0,0,0)):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,w,h,color,power):
 d=b.data.lights.new('strip','AREA');o=obj('strip',d);o.location=loc;aim(o)
 d.energy=power;d.color=color;d.shape='RECTANGLE';d.size=w;d.size_y=h
 return o
key=light((-3,-4,5),3,3.5,(1,.94,.86),595)
light((3.1,2,2.7),.85,5,(.18,.55,1),390)
light((-2,2,3),3,.54,(.49,.81,1),465)
light((2,-4,.6),.35,3.2,(.82,.95,1),180)
light((0,-1,-3),4,1,(.14,.36,1),55)
cam=s.camera=obj('camera',b.data.cameras.new('camera'))
cam.data.lens=57
def smooth(p,a,c):
 t=max(0,min(1,(p-a)/(c-a)));return t*t*(3-2*t)
for i in ([0,16,48,84] if start=='test' else range(int(start),int(stop))):
 s.cycles.samples=32 if start!="test" and i%48==0 else int(samples)
 data=load(i)
 for id,a in data['anim'].items():
  me=objects[int(id)].data
  me.vertices.foreach_set('co',xyz(a).flatten());me.update()
 for j,o in enumerate(foam):
  o.hide_render=j>=len(data['bubbles']) or data['drain']>.865
  if not o.hide_render:
   x,y,z,r=data['bubbles'][j];o.location=(x,-z,y);r*=1-.78*data['drain'];o.scale=(r,r,r)
 p=i/96
 def lift(delay):return smooth(p,.16+delay,.46+delay)*(1-smooth(p,.55-delay*.4,.84-delay*.4))
 e=lift(0)
 root.rotation_euler.z=-.49+1.46*smooth(p,0,.5)-1.27*smooth(p,.51,1)
 root.location=(-1.15*e,0,-.14*e)
 parts['back'].location.y=.32*lift(.07)
 parts['lid'].location.z=.58*lift(.06)
 parts['drawer'].location.y=0
 parts['knob'].location.y=-.33*e
 for k in ['tub','water','cloth']:parts[k].location.y=-.83*lift(.08)
 parts['rim'].location.y=-1.4*lift(.055)
 parts['door'].location.y=-2.0*lift(.025)
 parts['glass'].location.y=-2.61*e
 slosh(i,data['drain'])
 parts['tub'].rotation_euler.y=p*pi*3
 # Keep the spinning basket centred on its axle.
 a=parts['tub'].rotation_euler.y
 parts['tub'].location.x=.115*sin(a)
 parts['tub'].location.z=.115*(cos(a)-1)
 cam.location=(0,-(7.82+2.65*e-.26*sin(p*pi)),1.26+1.93*e-.87*sin(p*pi*1.4))
 aim(cam,(0,0,-.105))
 key.location.x=-3.7+2.5*sin(p*pi);aim(key)
 s.render.filepath=path+'/f%03d.png'%i
 b.ops.render.render(write_still=True)
