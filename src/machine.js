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
 return mesh(root,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
}
function disk(root,m,r,d,x,y,z,s=64){
 const g=new T.CylinderGeometry(r,r,d,s)
 g.rotateX(PI/2)
 return mesh(root,g,m,x,y,z)
}
function ring(root,m,r,t,y,z,x=0){
 return mesh(root,new T.TorusGeometry(r,t,10,80),m,x,y,z)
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
  g.fillStyle='#1357df';g.font='bold 57px sans-serif';g.fillText('Bilas.',39,92)
  g.fillStyle='#1a3151';g.font='bold 16px sans-serif';g.fillText('10 kg',235,89)
  g.font='16px sans-serif'
  for(let i=0;i<5;i++){
   g.fillText(['Cotton','Quick','Delicate','Bedding','Wool'][i],330,25+i*32)
   g.fillText(['Eco 40°','Rinse','Spin','Steam','Clean'][i],590,25+i*32)
  }
 })
 mesh(root,new T.PlaneGeometry(1.93,.346),new T.MeshBasicMaterial({map:label,transparent:true,depthWrite:false}),0,1.08,.938)
 const drawScreen=(g,step)=>{
  const grad=g.createLinearGradient(0,0,120,234)
  grad.addColorStop(0,'#213044');grad.addColorStop(.5,'#080f20');grad.addColorStop(1,'#17243a')
  g.fillStyle=grad;g.fillRect(0,0,512,234)
  g.fillStyle='#94dcff';g.font='bold 20px sans-serif';g.fillText(['WASH','RINSE','SPIN'][step],28,41)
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
 let previous=0
 return step=>{
  if(previous===step)return
  drawScreen(screen.image.getContext('2d'),step);screen.needsUpdate=true;previous=step
 }
}
function hardware(root){
 const white=paint(0xf5f8ff,.18,.25),silver=paint(0xc9d5ed,.91,.2),ink=paint(0x142437,.4,.26)
 const rubber=paint(0x17202b,.04,.58),line=paint(0x596978,.42,.38)
 box(root,white,2,2.63,1.43,0,-.05,-.176,.04)
 box(root,ink,1.98,.032,1.77,0,1.27,-.005)
 box(root,white,2.014,.106,1.825,0,1.33,0,.023)
 box(root,white,1.996,2.62,.38,0,-.05,.705,.024)
 // Recess the steel tub forward of the cabinet, inside a thick multi-part porthole.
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
 disk(root,ink,.854,.048,0,y,.912)
 ring(root,silver,.816,.042,y,.944)
 ring(root,ink,.744,.084,y,.966)
 ring(root,silver,.809,.012,y,1.015)
 ring(root,rubber,.657,.041,y,.984)
 ring(root,silver,.683,.009,y,1.03)
 ring(root,ink,.624,.022,y,1.004)
 box(root,ink,.07,.29,.06,.812,y,1.003)
 batch(root)
 return display
}
function tub(wash){
 const steel=texture(512,512,(g,w,h)=>{
  g.fillStyle='#425064';g.fillRect(0,0,w,h)
  for(let i=0;i<26;i++)for(let j=0;j<26;j++){
   const x=i*20+10*(j%2),y=j*20
   g.fillStyle='#a7bfd6';g.beginPath();g.arc(x,y+1,5,0,tau);g.fill()
   g.fillStyle='#0b1629';g.beginPath();g.arc(x,y,4.3,0,tau);g.fill()
  }
 })
 const rotor=new T.Group();wash.add(rotor)
 mesh(rotor,new T.CircleGeometry(.63,64),paint(0xffffff,.53,.33,{map:steel}))
 ring(rotor,paint(0x8293a6,.78,.3),.465,.017,0,.014)
 for(let i=0;i<3;i++){
  const a=i*tau/3
  box(rotor,paint(0x94aabe,.6,.32),.16,.048,.046,.52*cos(a),.52*sin(a),.035).rotation.z=a
 }
 return rotor
}
function garment(wash,color,i){
 // Draped, gathered fabric, with layered selvages and a fine woven grain.
 const g=new T.PlaneGeometry(1,1,32,16),pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j)*2,v=pos.getY(j)*2
  const fold=sin(9*u+2*v+i)+.38*sin(16*u-v*3)
  const x=.37*u*(1-.13*v*v)
  const y=.138*v+.066*sin(4*u+i)+.023*fold+.05*u*u
  pos.setXYZ(j,x,y,.022*fold+.018*cos(v*5+u)+.022*(1-v*v))
 }
 g.computeVertexNormals()
 const fabric=texture(128,128,g=>{
  g.fillStyle=color;g.fillRect(0,0,128,128)
  g.fillStyle='#ffffff66';g.fillRect(0,10,128,4);g.fillRect(0,18,128,2)
  for(let x=0;x<128;x+=3){
   g.fillStyle='#fff2';g.fillRect(x,0,1,128)
   g.fillStyle='#0001';g.fillRect(0,x,128,1)
  }
 })
 return mesh(wash,g,paint(0xffffff,0,.86,{map:fabric,side:T.DoubleSide}))
}
function liquid(wash,small){
 const plane=new T.PlaneGeometry(1,1,50,10)
 const pos=plane.attributes.position
 pos.setUsage(T.DynamicDrawUsage)
 const water=mesh(wash,plane,new T.MeshBasicMaterial({color:0x42b7fb,transparent:true,opacity:.49,depthWrite:false,side:T.DoubleSide}),0,0,.112)
 water.frustumCulled=false;water.renderOrder=2
 // A single instanced batch for clustered foam and airborne suds.
 const count=small?100:192
 const foam=new T.InstancedMesh(new T.SphereGeometry(1,7,5),paint(0xe9faff,.04,.23),count)
 foam.instanceMatrix.setUsage(T.DynamicDrawUsage);foam.frustumCulled=false
 wash.add(foam)
 const tmp=new T.Object3D()
 let seed=37
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const bubbles=Array.from({length:count},()=>[random(),random(),random(),random()])
 const wave=(x,t)=>.035*sin(8*x+t)+.016*sin(19*x-t*1.35)+.01*cos(28*x+t*.7)
 return (p,phase)=>{
  const level=-.235+.19*sin(p*PI)**2-.22*smooth(p,.78,.98)
  for(let x=0;x<=50;x++){
   const u=x/25-1
   const top=level+wave(u*.56,phase)
   const px=u*Math.sqrt(.59**2-top**2)
   const low=-Math.sqrt(.594**2-px**2)
   for(let y=0;y<=10;y++)pos.setXYZ(y*51+x,px,top+(low-top)*y/10,.007*sin(phase+px*7+y*.6))
  }
  pos.needsUpdate=true
  const power=sin(PI*p)**2
  for(let i=0;i<count;i++){
   const [a,b,c,d]=bubbles[i]
   const x=(a-.5)*1.14+.03*sin(phase+b*9)
   const spray=i%5===0
   const y=level+wave(x,phase)+b*b*.092-.014+(spray?power*.49*Math.abs(sin(c*9+phase*.48)):0)
   const r=(.005+.025*d*d)*(spray?.58:1)*(1-.66*smooth(p,.8,1))
   tmp.position.set(x,y,.122+.01*c)
   tmp.scale.setScalar(Math.max(0,Math.min(r,.595-Math.hypot(x,y))))
   tmp.updateMatrix();foam.setMatrixAt(i,tmp.matrix)
  }
  foam.instanceMatrix.needsUpdate=true
 }
}

export function build(small=false){
 const scene=new T.Scene(),machine=new T.Group(),frame=new T.Group()
 const camera=new T.PerspectiveCamera(28,1,.08,30)
 scene.add(machine);machine.add(frame)
 const display=hardware(frame)
 const wash=new T.Group();wash.position.set(0,-.115,.939);machine.add(wash)
 const rotor=tub(wash)
 const shirts=['#1b55cc','#d7f7ff','#ffc32c','#297fe6','#f6fbff'].map((c,i)=>garment(wash,c,i))
 const fill=liquid(wash,small)
 const glass=new T.SphereGeometry(.612,52,16,0,tau,0,PI/2)
 glass.rotateX(PI/2);glass.scale(1,1,.18)
 const lens=mesh(wash,glass,paint(0x31588c,.38,.12,{transparent:true,opacity:.23,depthWrite:false}),0,0,.125)
 lens.renderOrder=4
 const streak=texture(512,512,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h)
  for(const [x,v] of [[0,.64],[.19,.07],[.21,.42],[.42,.02],[.75,0],[.9,.22],[1,.01]])grad.addColorStop(x,'rgba(213,242,255,'+v+')')
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let i=0;i<88;i++){
   const x=(i*317)%512,y=(i*i*71)%512,r=1+i%4
   g.beginPath();g.arc(x,y,r,PI,PI*1.62);g.lineWidth=1.8;g.strokeStyle='#ffffffaf';g.stroke()
  }
 })
 const glint=mesh(wash,new T.CircleGeometry(.586,64),new T.MeshBasicMaterial({map:streak,transparent:true,depthWrite:false,opacity:.63}),0,0,.187)
 glint.renderOrder=5
 const shadow=texture(256,256,g=>{
  const grad=g.createRadialGradient(128,128,0,128,128,128)
  for(const [at,v] of [[0,.78],[.44,.51],[.7,.12],[1,0]])grad.addColorStop(at,'rgba(20,60,107,'+v+')')
  g.fillStyle=grad;g.fillRect(0,0,256,256)
 })
 mesh(scene,new T.PlaneGeometry(4.6,3.7),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),.1,-1.435,0).rotation.x=-PI/2
 scene.add(new T.HemisphereLight(0xf4fbff,0xb3ccef,1.25))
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
 scene.environment=env;scene.environmentIntensity=.68
 function pose(progress,aspect=1,offset=0){
  const p=T.MathUtils.clamp(progress,0,1)
  const orbit=smooth(p,.12,.76),phase=p*tau*4.5
  display(p<.26?0:p<.7?1:2)
  machine.rotation.y=-.49+.49*smooth(p,0,.2)+tau*orbit+.37*smooth(p,.78,1)+offset
  rotor.rotation.z=phase
  shirts.forEach((shirt,i)=>{
   // Lift along the wall, then tumble toward the centre instead of orbiting rigidly.
   const t=phase*(.65+.055*i)+i*1.37
   const lift=(1-cos(t))*.5
   const a=.34*sin(t)+(.62*t+i*.35)*smooth(p,0,.14)
   const y=-.26+i*.072+lift*(.08+.20*sin(p*PI)**2)
   shirt.position.set(-y*sin(a),y*cos(a),.023+i*.012)
   shirt.rotation.z=a+.13*sin(phase+i)
   shirt.scale.set(.91,.83+.12*cos(t),.48)
  })
  fill(p,phase)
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
