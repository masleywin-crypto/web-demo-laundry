import {build} from './src/machine.js'
import {createCanvas} from '@napi-rs/canvas'
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
globalThis.document={createElement:()=>createCanvas(1,1)}
for(const compact of [true,false]){
 const {scene,camera,pose,machine}=build(compact)
 let count=0,triangles=0
 scene.traverse(o=>{if(o.isMesh){count++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)*(o.isInstancedMesh?o.instanceMatrix.count:1)/3}})
 console.log({compact,count,triangles,compressedBytes:gzipSync(readFileSync('dist/washer.js')).length})
 assert(triangles<(compact?55000:85000)&&count<60)
 const visible=new T.Vector3()
 let mx=0,my=0,turn=0,last
 for(const aspect of (compact?[1.04,.82]:[.8,1,1.36])){
 for(let step=0;step<=40;step++){
  const p=step/40;pose(p,aspect)
  assert(Number.isFinite(machine.rotation.y))
  if(!step)last=machine.rotation.y
  if(step===40)turn=machine.rotation.y-last
  machine.traverse(o=>{
    if(!o.isMesh)return
    if(o.isInstancedMesh){assert(o.instanceMatrix.array.every(Number.isFinite));return}
    const attr=o.geometry.attributes.position
    for(let i=0;i<attr.count;i+=7){
     visible.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).project(camera)
     mx=Math.max(mx,Math.abs(visible.x));my=Math.max(my,Math.abs(visible.y))
     assert(visible.z>0&&visible.z<1)
    }
  })
 }
 }
 console.log('projected bounds',mx,my,'rotation',turn)
 assert(turn>6.28&&mx<1&&my<1)
 pose(.4);const a=machine.matrixWorld.clone();pose(.9);pose(.4);assert(a.equals(machine.matrixWorld))
}
await (await import('./tests-booking.cjs')).default

// DOM integration with a renderer spy. No GPU or physical device required.
const {JSDOM}=await import('jsdom')
const dom=new JSDOM(readFileSync('dist/index.html','utf8'))
const doc=dom.window.document
const track=doc.querySelector('.wash-track'),stage=track.querySelector('.appliance')
Object.defineProperty(doc,'hidden',{value:false})
for(const [item,key,value] of [[track,'offsetHeight',1800],[doc.querySelector('.hero'),'offsetHeight',700],[stage,'clientWidth',346],[stage,'clientHeight',335],[doc.documentElement,'clientHeight',844]]){
 Object.defineProperty(item,key,{value})
}
let top=0,callbacks=[],renderCount=0,ratio=0
track.getBoundingClientRect=()=>({top})
const motion=new dom.window.EventTarget()
motion.matches=false
const mock=readFileSync('src/main.js','utf8').replace(/^import .*$/gm,'')
class Renderer{
 setPixelRatio(n){ratio=n}
 setSize(){}
 dispose(){}
 render(){renderCount++}
}
class Observer{observe(){} disconnect(){}}
const make=new Function('document','window','getComputedStyle','WebGLRenderer','ACESFilmicToneMapping','build','matchMedia','devicePixelRatio','ResizeObserver','IntersectionObserver','requestAnimationFrame','cancelAnimationFrame','AbortController',mock)
dom.window.HTMLCanvasElement.prototype.getContext=()=>({})
make(doc,dom.window,()=>({top:'0px'}),Renderer,1,build,q=>q.includes('reduced')?motion:{matches:true},3,Observer,Observer,f=>callbacks.push(f),()=>{},dom.window.AbortController)
let time=100
const flush=()=>{for(let i=0;i<100&&callbacks.length;i++)callbacks.shift()(time+=16);assert(!callbacks.length)}
flush()
assert(track.classList.contains('ready'));assert(ratio<=1.45)
for(const p of [.32,.79,1,.18,0]){
 top=-1100*p
 dom.window.dispatchEvent(new dom.window.Event('scroll'));flush()
 assert(Math.abs(Number(track.style.getPropertyValue('--cycle'))-p)<.002)
}
motion.matches=true;motion.dispatchEvent(new dom.window.Event('change'))
doc.querySelector('[data-phase=".97"]').click();flush()
assert.equal(doc.querySelector('[data-phase][aria-pressed=true]').getAttribute('aria-label'),'Tampak akhir')
assert.equal(doc.querySelector('.phases').textContent.trim(),'')
stage.querySelector('canvas').dispatchEvent(new dom.window.Event('webglcontextlost'))
assert(!track.classList.contains('ready'))
assert(renderCount>5)
dom.window.close()
console.log('PASS: scroll, reverse, stop, reduced motion, mobile pixel ratio, WebGL fallback (simulated DOM)')
await import('./tests-reel.mjs')
