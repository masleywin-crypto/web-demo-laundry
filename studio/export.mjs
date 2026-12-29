// node studio/export.mjs /tmp/reel
import {build} from '../src/machine.js'
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync,mkdirSync} from 'node:fs'
import * as T from 'three'
globalThis.document={createElement:()=>createCanvas(1,1)}
const out=process.argv[2]
mkdirSync(out,{recursive:true})
const {machine,pose}=build(false,true)
const [body,wash]=machine.children
const objects=[],motion=[]
function write(name,data){writeFileSync(out+'/'+name,data)}
machine.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh)return
 const {material:m,geometry:g}=o
 let kind='body'
 if(o.parent===body){
  const {x,y,z}=o.position
  if(y>1.3)kind='lid'
  else if(y===-.115&&z>.93)kind=g.parameters?.radius===.816?'rim':'door'
  else if(y>0.91&&z>.91&&Math.abs(x+.04)<.16&&!m.map)kind='knob'
  else if(y>.93&&x<-.4&&z>.91)kind='drawer'
  else if(z<-.9)kind='back'
 }else if(o.parent===wash)kind=m.opacity===.26?'glass':m.transparent?'water':'cloth'
 else kind='tub'
 const tex=m.map?'tex'+m.id+'.png':null
 if(tex)write(tex,m.map.image.toBuffer('image/png'))
 const geo=g.clone()
 o.updateMatrix()
 geo.applyMatrix4(o.matrix)
 if(o.parent!==body)geo.translate(0,-.115,.55)
 const id=objects.length
 objects.push({kind,pos:Array.from(geo.attributes.position.array),normal:Array.from(geo.attributes.normal.array),uv:Array.from(geo.attributes.uv.array),index:geo.index?Array.from(geo.index.array):null,col:m.color.toArray(),metal:m.metalness,rough:m.roughness,tex,mat:m.id})
 if(['cloth','water'].includes(kind))motion.push([id,o])
})
write('mesh.json',JSON.stringify(objects))
const foam=wash.children.find(m=>m.isInstancedMesh),matrix=new T.Matrix4()
for(let i=0;i<=96;i++){
 const p=i/96
 const drain=T.MathUtils.smoothstep(p,.12,.31)*(1-T.MathUtils.smoothstep(p,.72,.88))
 pose(p*.9,1,0,drain)
 const anim={}
 for(const [id,o] of motion){
  const geo=o.geometry.clone().applyMatrix4(o.matrix).translate(0,-.115,.55)
  anim[id]=Array.from(geo.attributes.position.array)
 }
 const bubbles=[]
 for(let j=0;j<foam.count;j++){
  foam.getMatrixAt(j,matrix)
  const a=matrix.elements
  bubbles.push([a[12],a[13]-.115,a[14]+.55,a[0]])
 }
 write(i+'.json',JSON.stringify({anim,bubbles,drain}))
}
