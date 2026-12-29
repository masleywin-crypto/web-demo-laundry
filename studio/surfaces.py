"""Studio reflection cards, transparent dielectric and appliance finishes."""
def light_probe():
 # Equirectangular reflection stage, in scene-linear colour. Black flags between
 # the tall diffusion panels are important for reading the curvature of chrome.
 h,w=512,1024
 y,x=np.mgrid[0:h,0:w]
 lat=(y/h-.5)*pi;az=(.5-x/w)*pi*2
 X,Y,Z=np.cos(lat)*np.cos(az),np.cos(lat)*np.sin(az),np.sin(lat)
 rgb=np.zeros((h,w,4),dtype=np.float32)
 rgb[:,:,3]=1
 def paint(mask,color):
  rgb[:,:,:3]+=mask[:,:,None]*np.array(color)
 paint(.12+.56*np.clip(Z,0,1),(.28,.48,.78))
 paint(np.exp(-((Z+.43)/.15)**2),(.4,.64,.95))
 def panel(a,e,width,height,power,col,tilt=0):
  u,v=X*cos(a)+Y*sin(a),Y*cos(a)-X*sin(a)
  z=Z*cos(e)-u*sin(e)
  d=u*cos(e)+Z*sin(e)
  q=np.abs(v+z*tilt)/width
  r=np.abs(z-v*tilt)/height
  mask=np.clip((1-q)*18,0,1)*np.clip((1-r)*12,0,1)*np.clip(d*2,0,1)
  paint(mask*power*(.95-.52*r),col)
 panel(-2.45,.36,.235,.52,5,(1,.97,.93),.32)
 panel(-2.12,.38,.033,.54,6,(.64,.88,1),.32)
 panel(-.77,.46,.17,.65,4,(.7,.94,1),-.28)
 panel(-.51,.45,.022,.63,6,(.69,.94,1),-.28)
 panel(-1.35,1.14,.94,.17,5,(.9,.96,1))
 panel(.34,.24,.24,.62,6,(.42,.77,1))
 panel(1.35,.54,.69,.19,3.3,(.94,.97,1))
 panel(2.7,.15,.16,.89,4,(.62,.85,1))
 panel(-1.55,-.68,.91,.04,1.1,(.4,.78,1))
 image=b.data.images.new('Cyclorama',width=w,height=h,float_buffer=True)
 image.pixels.foreach_set(rgb.ravel());image.update()
 return image
probe=light_probe()
def finish(m,bs,kind,key,tex):
 t=m.node_tree;v=bs.inputs
 def node(k):return t.nodes.new('ShaderNode'+k)
 def link(a,b):t.links.new(a,b)
 def val(k,value):v[k].default_value=value
 def reflect(gain):
  env=node('TexEnvironment');env.image=probe
  link(node('TexCoord').outputs['Reflection'],env.inputs[0])
  link(env.outputs[0],v['Emission Color']);val('Emission Strength',gain)
 if kind=='glass':
  # Add reflected radiance to the transmitted image. A Fresnel mix at the
  # perimeter avoids a hard circular edge in the exploded view.
  env=node('TexEnvironment');env.image=probe
  link(node('TexCoord').outputs['Reflection'],env.inputs[0])
  fr=node('Fresnel');fr.inputs['IOR'].default_value=1.51
  gain=node('Math');gain.operation='MULTIPLY_ADD'
  link(fr.outputs[0],gain.inputs[0]);gain.inputs[1].default_value=.55;gain.inputs[2].default_value=.035
  emission=node('Emission');link(env.outputs[0],emission.inputs[0]);link(gain.outputs[0],emission.inputs[1])
  tr=node('BsdfTransparent')
  ramp=node('ValToRGB');link(fr.outputs[0],ramp.inputs[0])
  ramp.color_ramp.elements[0].color=(.68,.82,.9,1)
  ramp.color_ramp.elements[1].color=(.11,.21,.32,1)
  link(ramp.outputs[0],tr.inputs[0])
  add=node('AddShader');link(tr.outputs[0],add.inputs[0]);link(emission.outputs[0],add.inputs[1])
  link(add.outputs[0],t.nodes.get('Material Output').inputs['Surface'])
 elif kind=='cloth':
  val('Sheen Weight',.31);val('Sheen Roughness',.56);val('Roughness',.54)
  val('Coat Weight',.14);val('Coat Roughness',.38)
  uv=node('TexCoord').outputs['UV']
  weave=node('TexWave');weave.wave_type='BANDS';weave.bands_direction='Y'
  link(uv,weave.inputs[0]);weave.inputs['Scale'].default_value=39
  weave.inputs['Distortion'].default_value=1.1
  bump=node('Bump');bump.inputs['Distance'].default_value=.0015;bump.inputs['Strength'].default_value=.25
  link(weave.outputs[0],bump.inputs['Height']);link(bump.outputs[0],v['Normal'])
 elif kind=='water':
  val('Roughness',.095);val('Coat Weight',.8);val('Metallic',.08)
  val('IOR',1.333);val('Alpha',.72);reflect(.065)
 elif key=='foam':
  val('Roughness',.17);val('Coat Weight',.95);val('Coat Roughness',.055)
  reflect(.24)
 elif key=='dew':
  val('Alpha',.55);val('Roughness',.08);val('Coat Weight',1)
  reflect(.52)
 elif key==2:
  # Satin titanium clear coat over the folded shell.
  val('Base Color',(.29,.353,.44,1));val('Roughness',.35);val('Metallic',.56)
  val('Coat Weight',.38);val('Coat Roughness',.18)
  val('Anisotropic',.47)
  texcoord=node('TexCoord')
  grad=node('SeparateXYZ');link(texcoord.outputs['Object'],grad.inputs[0])
  ramp=node('ValToRGB');cr=ramp.color_ramp
  cr.elements[0].color=(.115,.15,.215,1);cr.elements[1].color=(.33,.4,.49,1)
  cr.elements.new(.64).color=(.51,.56,.63,1)
  norm=node('MapRange');norm.inputs[1].default_value=-1.42;norm.inputs[2].default_value=1.4
  link(grad.outputs['Z'],norm.inputs[0]);link(norm.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],v['Base Color'])
 elif key in (3,'silver',11,4):
  if key==4:
   val('Roughness',.18);val('Coat Weight',.8);reflect(.055)
  else:
   val('Roughness',.17);val('Metallic',.96);reflect(.26)
 elif kind=='tub':
  val('Roughness',.27);val('Coat Weight',.22)
 elif key==9:val('Coat Weight',.4)
