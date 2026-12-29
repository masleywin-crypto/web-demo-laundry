# A water surface shares the front mesh's first row. Deeper rows carry a
# reflected wave towards the back of the drum. Beads stay on the rotating lens.
rng=random.Random(318)
water=next(o for o in parts['water'].children if o.name!='foam' and len(o.data.vertices)>200)
columns=len(water.data.vertices)//11
rows=14
surface=b.data.meshes.new('Free surface')
faces=[(j,j+1,j+columns+1,j+columns) for j in range(columns*(rows-1)) if j%columns<columns-1]
surface.from_pydata([(0,0,0)]*(columns*rows),[],faces)
surface.materials.append(material('wave',(.032,.32,.54),.05,.09,kind='water'))
top=obj('Sloshing water',surface,parts['water'])
for f in surface.polygons:f.use_smooth=True
aerosol=[obj('suds',seed.data,parts['water']) for _ in range(225)]
seeds=[(rng.random(),rng.random(),rng.random(),rng.random()) for _ in aerosol]
bead=seed.data.copy()
bead.materials.clear();bead.materials.append(material('dew',(.035,.115,.23),.61,.09))
for _ in range(105):
 a=rng.uniform(0,pi*2)
 r=.588*rng.random()**.36
 radius=.002+.012*rng.random()**3
 o=obj('Condensation',bead,parts['glass'])
 o.location=(r*cos(a),-1.027-.0968*math.sqrt(1-(r/.605)**2),r*sin(a)-.115)
 o.scale=(radius,.59*radius,radius*(1+.55*rng.random()))
def slosh(i,drain):
 water.hide_render=top.hide_render=drain>.865
 if top.hide_render:
  for o in aerosol:o.hide_render=True
  return
 phase=i*.255
 profile=np.array([water.data.vertices[j].co[:] for j in range(columns)])
 waves=np.tile(profile,(rows,1,1))
 for k in range(1,rows):
  depth=k/(rows-1)
  waves[k,:,1]+=.32*depth
  waves[k,:,2]+=np.sin(pi*depth)*(.036*np.sin(11*profile[:,0]+depth*4+phase)+.013*np.cos(depth*14+phase*3+7*profile[:,0]))
 surface.vertices.foreach_set('co',waves.astype(np.float32).flatten());surface.update()
 for o,(a,c,d,r) in zip(aerosol,seeds):
  x=max(0,min(columns-1,(a+.046*sin(phase+c))*(columns-1)))
  col=int(x);delta=x-col
  pos=waves[int(c*c*9),col]*(1-delta)+waves[int(c*c*9),min(columns-1,col+1)]*delta
  radius=(.004+.021*r*r)*(1-.82*drain)
  pos[2]+=radius*.54+.025*d*d
  o.location=pos;o.scale=(radius,radius,.92*radius)
  o.hide_render=bool(pos[0]**2+(pos[2]+.115)**2>(.59-radius)**2)
