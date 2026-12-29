import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,sin,cos}=Math, tau=PI*2
const smooth=(x,a,b)=>T.MathUtils.smootherstep(x,a,b)
function texture(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return map
}
function paint(color,metalness=.08,roughness=.35,options={}){
 return new T.MeshStandardMaterial({color,metalness,roughness,...options})
}
function mesh(root,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);root.add(m)
 return m
}
function box(root,m,w,h,d,x,y,z,r=.018){
 return mesh(root,Math.min(w,h,d)<.01?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,Math.min(w,h,d)<.08?1:2,r),m,x,y,z)
}
function disk(root,m,r,d,x,y,z,s=64){
 const g=new T.CylinderGeometry(r,r,d,s)
 g.rotateX(PI/2)
 return mesh(root,g,m,x,y,z)
}
function ring(root,m,r,t,y,z,x=0){
 return mesh(root,new T.TorusGeometry(r,t,t<.013?6:10,80),m,x,y,z)
}
// Batch fixed hardware by finish. Moving meshes keep their own local transforms.
function batch(root){
 const groups=new Map()
 for(const child of root.children){
  if(!groups.has(child.material))groups.set(child.material,[])
  groups.get(child.material).push(child)
 }
 for(const [material,list] of groups){
  if(list.length<2)continue
  const parts=list.map(o=>{
   o.updateMatrix()
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   o.removeFromParent();return g.applyMatrix4(o.matrix)
  })
  mesh(root,mergeGeometries(parts),material)
  parts.forEach(g=>g.dispose())
 }
}
function fascia(root,white,silver,ink,rubber){
 box(root,white,1.993,.39,.1,0,1.075,.861,.017)
 box(root,ink,.586,.294,.021,-.664,1.068,.911)
 box(root,white,.578,.285,.021,-.664,1.068,.917)
 box(root,rubber,.39,.038,.014,-.665,.972,.929)
 box(root,silver,.388,.012,.016,-.665,.957,.933)
 const label=texture(1024,184,g=>{
  g.fillStyle='#003481';g.font='bold 57px sans-serif';g.fillText('Bilas.',39,92)
  g.fillStyle='#1a3151';g.font='bold 16px sans-serif';g.fillText('10 kg',235,89)
  g.font='16px sans-serif'
  for(let i=0;i<5;i++){
   g.fillText(['Cotton','Quick','Delicate','Bedding','Wool'][i],330,25+i*32)
   g.fillText(['Eco 40°','Daily','Sport','Steam','Clean'][i],590,25+i*32)
  }
 })
 mesh(root,new T.PlaneGeometry(1.93,.346),new T.MeshBasicMaterial({map:label,transparent:true,depthWrite:false}),0,1.08,.938)
 const drawScreen=(g,step)=>{
  const grad=g.createLinearGradient(0,0,120,234)
  grad.addColorStop(0,'#213044');grad.addColorStop(.5,'#080f20');grad.addColorStop(1,'#17243a')
  g.fillStyle=grad;g.fillRect(0,0,512,234)
  g.fillStyle='#94dcff';g.font='bold 20px sans-serif';g.fillText('AUTO   •   10 kg',28,41)
  g.fillStyle='#e3f7ff';g.font='bold 84px monospace';g.fillText(['0:45','0:18','0:04'][step],26,138)
  g.font='23px sans-serif';g.fillText(['30°C     800 rpm','20°C     600 rpm','         1200 rpm'][step],272,119)
  g.fillStyle='#2c9fff';g.fillRect(28,158,[130,305,455][step],4)
  g.fillStyle='white';g.font='20px sans-serif';g.fillText('TEMP.      SPEED      TIMER      START  II',28,205)
 }
 const screen=texture(512,234,g=>drawScreen(g,0))
 box(root,ink,.635,.311,.024,.632,1.075,.918,.016)
 mesh(root,new T.PlaneGeometry(.608,.284),new T.MeshBasicMaterial({map:screen}),.632,1.075,.933)
 disk(root,rubber,.158,.026,-.04,1.072,.922)
 disk(root,silver,.148,.092,-.04,1.072,.969)
 disk(root,white,.13,.01,-.04,1.072,1.017)
 ring(root,silver,.126,.004,1.072,1.023,-.04)
 box(root,ink,.009,.042,.008,-.04,1.173,1.025)
 // Raised index marks and a machined edge on the selector.
 for(let i=0;i<48;i++){
  const a=i*tau/48
  box(root,silver,.0035,.007,.068,-.04+.147*cos(a),1.072+.147*sin(a),.967,.001).rotation.z=a
 }
 for(let i=0;i<11;i++){
  const a=-.6+i*.42
  box(root,rubber,.017,.004,.002,-.04+.173*cos(a),1.072+.173*sin(a),.916,.001).rotation.z=a
 }
 let previous=0
 return step=>{
  if(previous===step)return
  drawScreen(screen.image.getContext('2d'),step);screen.needsUpdate=true;previous=step
 }
}
function hardware(root,split){
 const white=paint(0xa5b5c9,.64,.29),silver=paint(0xd3dced,.93,.16),ink=paint(0x101c2b,.5,.17)
 const rubber=paint(0x17202b,.04,.58),line=paint(0x596978,.42,.38)
 box(root,white,2,2.63,1.43,0,-.05,-.176,.04)
 box(root,ink,1.98,.032,1.77,0,1.27,-.005)
 box(root,white,2.014,.106,1.825,0,1.33,0,.023)
 cabinet(root,white,ink)

 box(root,line,1.97,.007,.01,0,.875,.896)
 box(root,line,1.97,.006,.01,0,-1.015,.896)
 disk(root,line,.15,.01,.701,-1.18,.896)
 disk(root,white,.145,.015,.701,-1.18,.899)
 box(root,line,.06,.009,.006,.7,-1.06,.908)
 for(const side of [-1,1]){
  for(const z of [-.675,.675])box(root,rubber,.218,.093,.224,side*.797,-1.385,z)
  // Stamped side wall ribs, recessed seam, fasteners and feet.
  for(let i=-2;i<=2;i++){
   box(root,white,.034,1.64,.135,side*1.001,-.04,i*.277,.016)
   box(root,white,.033,1.5,.07,side*1.014,-.04,i*.277,.016)
  }
  box(root,line,.006,2.43,.009,side*1.001,-.04,.495)
  for(const y of [1.17,-1.24])for(const z of [-.79,.42]){
   disk(root,silver,.024,.01,side*1.002,y,z,10).rotation.y=PI/2
  }
 }
 // Backplate, vent, service bolts, twin hose connectors and drain hose.
 box(root,silver,1.83,2.39,.035,0,-.045,-.903,.02)
 box(root,line,1.55,1.61,.04,0,-.135,-.934,.02)
 box(root,white,1.5,1.56,.031,0,-.135,-.948)
 for(let i=0;i<9;i++)box(root,ink,.61,.021,.012,.35,.78+i*.038,-.931)
 for(const x of [-.68,.68])for(const y of [-.81,.54]){
  disk(root,rubber,.067,.045,x,y,-.978,24)
  disk(root,silver,.039,.052,x,y,-.99,6)
 }
 for(const x of [-.64,-.39]){
  disk(root,ink,.092,.09,x,.96,-.963,24)
  disk(root,silver,.065,.124,x,.96,-.993,24)
  disk(root,rubber,.046,.008,x,.96,-1.057,24)
 }
 const hose=new T.CatmullRomCurve3([[-.55,-1.13,-.93],[-.55,-1,-1.05],[-.35,-.68,-1.06],[.37,-.42,-1.06],[.45,.18,-1.06],[.3,.31,-1.06],[.18,.14,-1.06]].map(v=>new T.Vector3(...v)))
 mesh(root,new T.TubeGeometry(hose,34,.04,8),rubber)
 const display=fascia(root,white,silver,ink,rubber)
 const y=-.115

 ring(root,silver,.816,.042,y,.944)
 ring(root,ink,.744,.084,y,.966)
 ring(root,silver,.809,.012,y,1.015)
 ring(root,rubber,.657,.041,y,.984)
 ring(root,silver,.683,.009,y,1.03)
 ring(root,ink,.624,.022,y,1.004)
 box(root,ink,.082,.33,.066,.805,y,1.002,.032)
 box(root,silver,.011,.21,.016,.835,y,1.036)
 box(root,rubber,1.85,.033,.017,0,-1.337,.89)
 for(let i=0;i<13;i++)box(root,line,.014,.074,.006,-.832+.031*i,-1.187,.896,.003)
 if(!split)batch(root)
 return display
}
function profile(root,material,section,x,y,z,segments=80){
 const geo=new T.LatheGeometry(section.map(([r,h])=>new T.Vector2(r,h)),segments)
 geo.rotateX(PI/2)
 return mesh(root,geo,material,x,y,z)
}
function cabinet(root,white,ink){
 const panel=new T.Shape()
 panel.moveTo(-.968,-1.36).lineTo(.968,-1.36).quadraticCurveTo(.99,-1.36,.99,-1.34)
 panel.lineTo(.99,1.24).lineTo(-.99,1.24).lineTo(-.99,-1.34).quadraticCurveTo(-.99,-1.36,-.968,-1.36)
 const bore=new T.Path()
 bore.absarc(0,-.115,.698,0,tau,true)
 panel.holes.push(bore)
 mesh(root,new T.ExtrudeGeometry(panel,{depth:.35,curveSegments:40,bevelThickness:.009,bevelSize:.009,bevelSegments:2}),white,0,0,.536)
 profile(root,ink,[[.854,0],[.856,.02],[.832,.07],[.66,.073],[.65,0]],0,-.115,.89)
 // Stepped bellows seal connecting the inner wall to the door.
 profile(root,paint(0x26323f,.16,.47),[[.647,-.05],[.592,.006],[.587,.034],[.608,.047],[.599,.065],[.604,.093],[.631,.118],[.68,.112]],0,-.115,.86)
}
function randomStream(seed){
 return ()=>((seed=seed*16807%2147483647)/2147483647)
}
function tub(wash){
 const steel=texture(512,512,g=>{
  const grad=g.createLinearGradient(0,0,510,135)
  for(const [x,c] of [[0,'#202e3d'],[.24,'#8998ae'],[.53,'#4f5e73'],[.77,'#99a6ac'],[1,'#273344']])grad.addColorStop(x,c)
  g.fillStyle=grad;g.fillRect(0,0,512,512)
  for(let i=-1;i<24;i++)for(let j=0;j<24;j++){
   const x=(i+.5*(j%2))*512/24,y=j*512/24
   for(const [r,dy,c] of [[8,1,'#cad7e6'],[7,-1,'#293745'],[5,0,'#0c1622']]){
    g.fillStyle=c;g.beginPath();g.arc(x,y+dy,r,0,tau);g.fill()
   }
  }
 })
 const rotor=new T.Group();wash.add(rotor)
 const wall=paint(0xc0d2ea,.57,.36,{map:steel,side:T.DoubleSide}),metal=paint(0x97adc4,.75,.31)
 mesh(rotor,new T.CircleGeometry(.65,64),wall)
 const barrel=new T.CylinderGeometry(.646,.646,.351,72,1,true)
 barrel.rotateX(PI/2)
 const uv=barrel.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*3,uv.getY(j)*.25)
 steel.wrapS=T.RepeatWrapping
 mesh(rotor,barrel,wall,0,0,.171)
 for(const r of [.18,.47,.61])ring(rotor,metal,r,.013,0,.012)
 disk(rotor,metal,.125,.033,0,0,.014,32)
 for(let i=0;i<3;i++){
  const a=i*tau/3
  box(rotor,metal,.091,.092,.32,.593*cos(a),.593*sin(a),.17,.04).rotation.z=a
 }
 batch(rotor)
 return rotor
}

function knit(color,i){
 const rand=randomStream(i+941)
 const map=texture(256,256,(g,w,h)=>{
  g.fillStyle=color;g.fillRect(0,0,w,h)
  if(i===1||i===3){
   g.fillStyle=i===1?'#194d94':'#dceaff'
   for(let j=0;j<256;j+=32)g.fillRect(0,j,256,i===1?5:10)
  }
  g.fillStyle='#fff6';g.fillRect(0,21,256,3);g.fillRect(0,230,256,3)
  g.setLineDash([4,2]);g.strokeStyle='#13274c88'
  g.strokeRect(2,18,252,220)
  const image=g.getImageData(0,0,w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const thread=sin(x*PI*.5+1.4*cos(y*PI*.5))
   const seam=Math.min(Math.abs(y-21),Math.abs(y-230))
   const gain=(.91+.15*rand()+.14*thread+.06*cos(y*PI))*(seam<2?1.24:seam<5?.66:1)
   for(let c=0;c<3;c++)image.data[4*(y*w+x)+c]*=gain
  }
  g.putImageData(image,0,0)
 })
 map.wrapS=T.RepeatWrapping
 return map
}
function garment(wash,color,i,small){
 // A compressed bundle with continuous front/back surfaces. Its UVs follow
 // the folds, so the ribbed seams turn with the load rather than the camera.
 const g=new T.SphereGeometry(1,small?32:48,small?19:28)
 const pos=g.attributes.position,uv=g.attributes.uv
 const base=new Float32Array(pos.array.length)
 const colors=[]
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j),v=pos.getY(j),w=pos.getZ(j)
  const pleat=sin(24*u+4*sin(v*3+i)+i*2)
  const ridge=sin(9*u+2.7*v+i)+.43*sin(16*u-5*v+2*i)+.23*pleat
  const roll=sin(8*v+3*u+i)
  const x=.334*u+.038*roll+.027*sin(4*v+i)
  const y=.171*v+.065*sin(5*u+i)+.04*ridge+.013*roll
  const z=.075*w+.026*ridge+.018*roll+.018*cos(14*v+u)+.009*pleat*w
  const occlusion=.84+.095*ridge+.048*roll
  colors.push(occlusion,occlusion,occlusion)
  pos.setXYZ(j,x,y,z)
  uv.setX(j,uv.getX(j)*2)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 base.set(pos.array);g.computeVertexNormals()
 const map=knit(color,i)
 const cloth=mesh(wash,g,paint(0xffffff,0,.66,{map,vertexColors:true,bumpMap:map,bumpScale:.002}))
 const bias=[.01,.04,.13,.21,.34][i]
 return (phase,spin,wet)=>{
  const a=phase*(.59+.045*i)+i*1.257
  // Drag up the drum wall, then fall down the chord under gravity.
  const t=(a/tau)%1
  const lift=smooth(t,0,.64)-smooth(t,.64,1)
  const angle=2.27*lift
  const orbit=phase+i*tau/5
  const r=.323+.024*cos(i*2)
  const x=sin(angle)*r*(1-smooth(t,.64,.91))-.12*sin(i*2+phase*.41)
  const y=-.32+bias+(.30-.026*i)*lift
  const radius=.345+.022*cos(i*2)
  cloth.position.set(T.MathUtils.lerp(x,radius*sin(orbit),spin),
   T.MathUtils.lerp(y,-radius*cos(orbit),spin),.121+i*.046)
  cloth.rotation.z=T.MathUtils.lerp((i-2)*.34+.66*sin(a)+.45*lift,orbit-tau*(i<3?4:5),spin)
  cloth.scale.set(1-.12*spin,1-.22*spin,.88)
  cloth.material.roughness=.76-.32*wet
  // Flex the knitted mesh and keep the hem inside the rotating basket.
  const c=cos(cloth.rotation.z),s=sin(cloth.rotation.z)
  const ox=cloth.position.x*c+cloth.position.y*s,oy=cloth.position.y*c-cloth.position.x*s
  const bend=.035*sin(a*2)*(1-spin)
  for(let j=0;j<pos.count;j++){
   const k=j*3
   const tx=base[k]*cloth.scale.x+ox,ty=(base[k+1]+bend*base[k]*3)*cloth.scale.y+oy
   const length=Math.sqrt(tx*tx+ty*ty)
   const scale=length>.535?(.535+.064*Math.tanh((length-.535)/.064))/length:1
   pos.setXYZ(j,(tx*scale-ox)/cloth.scale.x,(ty*scale-oy)/cloth.scale.y,base[k+2]+bend*base[k+1])
  }
  pos.needsUpdate=true
  g.computeVertexNormals()
 }
}

function liquid(wash,small){
 const ocean=texture(256,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h)
  for(const [at,col] of [[0,'#d4faff'],[.09,'#77dafa'],[.42,'#359bc4'],[1,'#104880']])grad.addColorStop(at,col)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let i=0;i<60;i++){
   g.strokeStyle='rgba(230,255,255,'+(.13*(1-i/60))+')'
   g.beginPath()
   for(let x=0;x<=w;x+=4)g.lineTo(x,i*4+8*cos(.04*x+i*.24)+4*sin(.126*x-i*.3))
   g.stroke()
  }
 })
 const nx=small?40:60,ny=10
 const plane=new T.PlaneGeometry(1,1,nx,ny)
 const pos=plane.attributes.position
 pos.setUsage(T.DynamicDrawUsage)
 const water=mesh(wash,plane,paint(0xffffff,.18,.18,{map:ocean,transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide}))
 water.material.forceSinglePass=true
 water.frustumCulled=false;water.renderOrder=2
 // Instanced suds and larger bubbles on the meniscus, with separate spray.
 const count=small?194:330
 const foam=new T.InstancedMesh(new T.SphereGeometry(1,6,4),paint(0xe5f6ff,.08,.25),count)
 foam.instanceMatrix.setUsage(T.DynamicDrawUsage);foam.frustumCulled=false
 wash.add(foam)
 const tmp=new T.Object3D(),random=randomStream(128)
 const bubbles=Array.from({length:count},()=>[random(),random(),random(),random()])
 const wave=(x,t)=>.033*sin(x*6.8+t)+.013*sin(x*16-t*1.27)+.007*cos(x*29+t*.55)
 return (p,t,spin)=>{
  const level=-.175+.087*sin(p*PI)-.54*spin
  const waveHeight=1.05+.52*sin(t*.34)-.74*spin
  const height=x=>level+waveHeight*wave(x,t)+x*.05*cos(t)
  water.visible=level>-.599
  water.material.opacity=.55+.09*sin(t)
  const extent=Math.sqrt(Math.max(.001,.591**2-level**2))
  for(let i=0;i<=nx;i++){
   const x=(2*i/nx-1)*extent
   const bottom=-Math.sqrt(.596**2-x*x)
   const top=Math.max(bottom,height(x))
   for(let j=0;j<=ny;j++){
    const v=j/ny
    const ripple=.005*sin(22*x+t+v*4)+.004*cos(x*39-t*1.2+v*12)
    pos.setXYZ(j*(nx+1)+i,x,top+(bottom-top)*v,.435+ripple-.034*v)
   }
  }
  pos.needsUpdate=true;plane.computeVertexNormals()
  let used=0
  for(let i=0;i<count;i++){
   const [a,b,c,d]=bubbles[i]
   const x=(a-.5)*1.17+.05*sin(t*.59+c*5)
   const splash=i%7===0
   const flight=(b+t*.18)%1
   const crest=(.104+.066*sin(t+x*6))*(1-spin)
   const y=height(x)+(splash?4*flight*(1-flight)*d*.35:b*b*crest)-.024
   const r=(.005+.029*c*c*c)*(splash?.5:1)
   if(Math.abs(y)>.59||x*x+y*y>(.594-r)**2)continue
   tmp.position.set(x,y,.44+.025*d)
   tmp.scale.set(r,r*(splash?1.32:.9),r)
   tmp.updateMatrix();foam.setMatrixAt(used++,tmp.matrix)
  }
  foam.count=used;foam.instanceMatrix.needsUpdate=true
 }
}
function door(wash){
 // A spun, shallow convex window with an inset edge and stationary beads.
 const glass=new T.SphereGeometry(.605,56,18,0,tau,0,PI/2)
 glass.rotateX(PI/2);glass.scale(1,1,.16)
 const p=glass.attributes.position,uv=glass.attributes.uv
 for(let j=0;j<p.count;j++)uv.setXY(j,.5+p.getX(j)/1.21,.5+p.getY(j)/1.21)
 const droplets=texture(512,512,g=>{
  g.fillStyle='#777';g.fillRect(0,0,512,512)
  const rand=randomStream(34)
  for(let i=0;i<250;i++){
   const x=512*rand(),y=512*rand(),r=1+5*rand()**4
   const grad=g.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#fff');grad.addColorStop(.78,'#aaa');grad.addColorStop(1,'#777')
   g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
  }
 })
 const lens=mesh(wash,glass,paint(0x45607a,.65,.09,{
  bumpMap:droplets,bumpScale:.003,transparent:true,opacity:.26,depthWrite:false,envMapIntensity:1.45
 }),0,0,.478)
 lens.renderOrder=4
 // Fresnel and long softbox reflections follow the curved surface and viewing angle.
 lens.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    { vec3 V=normalize(vViewPosition);
    vec3 R=reflect(-V,normal);
    float edge=pow(1.-clamp(dot(normal,V),0.,1.),3.);
    float u=R.x+.32*R.y;
    float pane=smoothstep(-.66,-.61,u)*(1.-smoothstep(-.33,-.23,u));
    pane+=.65*smoothstep(-.78,-.764,u)*(1.-smoothstep(-.72,-.69,u));
    pane*=smoothstep(-.36,.74,R.y);
    float strip=R.x-.29*R.y;
    pane+=.48*smoothstep(.38,.415,strip)*(1.-smoothstep(.50,.53,strip))*smoothstep(-.46,.61,R.y);
    diffuseColor.a=clamp(.16+.48*edge+pane*.24,.16,.7);
    outgoingLight+=vec3(.7,.86,1.)*(pane*.96+edge*.6); }
    #include <opaque_fragment>
  `)
 }
}

export function build(small=false,split=false){
 const scene=new T.Scene(),machine=new T.Group(),frame=new T.Group()
 const camera=new T.PerspectiveCamera(28,1,.08,30)
 scene.add(machine);machine.add(frame)
 const display=hardware(frame,split)
 const wash=new T.Group();wash.position.set(0,-.115,.55);machine.add(wash)
 const rotor=tub(wash)
 const shirts=['#1b55cc','#d7f7ff','#ffc32c','#297fe6','#f6fbff'].map((c,i)=>garment(wash,c,i,small))
 const fill=liquid(wash,small)
 door(wash)
 const shadow=texture(256,256,g=>{
  const grad=g.createRadialGradient(128,128,0,128,128,128)
  for(const [at,v] of [[0,.78],[.44,.51],[.7,.12],[1,0]])grad.addColorStop(at,'rgba(20,60,107,'+v+')')
  g.fillStyle=grad;g.fillRect(0,0,256,256)
 })
 mesh(scene,new T.PlaneGeometry(4.6,3.7),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),.1,-1.435,0).rotation.x=-PI/2
 scene.add(new T.HemisphereLight(0xf4fbff,0xb3ccef,1.0))
 const sun=new T.DirectionalLight(0xfffafa,1.68);sun.position.set(-4,6,4);scene.add(sun)
 const rim=new T.DirectionalLight(0xb4dcff,1.5);rim.position.set(4,3,-5);scene.add(rim)
 // Broad studio panels for curved steel and glass. PMREM generated once per context.
 const env=texture(small?512:1024,small?256:512,(g,w,h)=>{
  g.scale(w/1024,h/512)
  g.fillStyle='#53657e';g.fillRect(0,0,1024,512)
  g.fillStyle='#c1d7eb';g.fillRect(0,0,1024,180)
  g.fillStyle='#f8fcff'
  for(const a of [[0,81,280,185],[321,117,39,207],[452,57,261,95],[713,80,85,217],[813,80,28,214],[0,350,1024,42]])g.fillRect(...a)
 })
 env.mapping=T.EquirectangularReflectionMapping
 scene.environment=env;scene.environmentIntensity=.57
 function pose(progress,aspect=1,offset=0,drain){
  const p=T.MathUtils.clamp(progress,0,1)
  const orbit=smooth(p,.20,.67),phase=p*tau*4.5
  display(p<.26?0:p<.7?1:2)
  machine.rotation.y=-.49+.49*smooth(p,0,.2)+tau*orbit+.37*smooth(p,.78,1)+offset
  const spin=smooth(p,.73,.965)
  const rotation=phase+.5*sin(phase)+spin*tau*1.4
  rotor.rotation.z=rotation
  shirts.forEach(update=>update(rotation,spin,1-spin))
  fill(p,phase,drain??spin)
  const zoom=sin(PI*smooth(p,.64,1))**2
  camera.aspect=aspect;camera.updateProjectionMatrix()
  const distance=Math.max(7.9,7.7/aspect)-zoom*.84
  camera.position.set(0,1.68+.75*sin(orbit*PI)-zoom*1.26,distance)
  camera.lookAt(0,-.08-.05*zoom,0)
  camera.updateMatrixWorld();scene.updateMatrixWorld()
 }
 pose(0)
 return {scene,camera,pose,machine}
}
