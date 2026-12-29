import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadImage} from '@napi-rs/canvas'

for(const mobile of [true,false]){
 const packs=mobile?['mobile-key','mobile-even']:['key','even-a','even-b','odd-a','odd-b']
 const seen=new Set()
 let total=0
 for(const name of packs){
  const buffer=readFileSync('dist/reel/'+name+'.bin')
  total+=buffer.length
  for(let off=0;off<buffer.length;){
   const id=buffer[off],size=buffer.readUInt32LE(off+1)
   off+=5
   assert(id<=96&&!seen.has(id)&&size>0&&off+size<=buffer.length)
   seen.add(id)
   assert.equal(id%2===1,name.startsWith('odd'))
   assert.equal(id%6===0,name.endsWith('key'))
   const bytes=buffer.subarray(off,off+size)
   if(!mobile&&!id)assert(bytes.equals(readFileSync('dist/reel/cover.webp')))
   const frame=await loadImage(bytes)
   assert.deepEqual([frame.width,frame.height],mobile?[560,448]:[800,640])
   off+=size
  }
 }
 assert.equal(seen.size,mobile?49:97)
 assert(total<(mobile?1400000:4000000))
 console.log('PASS: studio sequence', {mobile,frames:seen.size,total})
}

// Exercise the deployed frame selector with deterministic network and scrolling.
const {JSDOM}=await import('jsdom')
for(const mode of ['mobile','desktop','offline','reduced']){
 const {window:w}=new JSDOM(readFileSync('dist/index.html','utf8'),{runScripts:'outside-only',pretendToBeVisual:true})
 const doc=w.document,track=doc.querySelector('.wash-track'),film=doc.querySelector('.film')
 const motion=new w.EventTarget()
 motion.matches=mode==='reduced'
 const requests=[],frames=new Map()
 let top=0,time=0,observer
 Object.defineProperty(track,'offsetHeight',{value:960})
 track.getBoundingClientRect=()=>({top})
 w.getComputedStyle=()=>({top:'0px'})
 w.matchMedia=q=>q.includes('reduced')?motion:{matches:mode==='mobile'}
 w.ResizeObserver=class{observe(){}}
 w.IntersectionObserver=class{constructor(fn){observer=fn}observe(){}}
 w.requestAnimationFrame=fn=>{frames.set(++time,fn);return time}
 w.cancelAnimationFrame=id=>frames.delete(id)
 const canvas=new Proxy({},{get:(_,k)=>k==="createLinearGradient"?()=>({addColorStop(){}}):()=>{}})
 w.HTMLCanvasElement.prototype.getContext=kind=>kind==='2d'?canvas:null
 w.createImageBitmap=async()=>({close(){}})
 w.fetch=async url=>{
  requests.push(url)
  if(mode==='offline')throw Error('offline')
  const bytes=readFileSync('dist/'+url)
  return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}
 }
 w.eval(readFileSync('dist/cinema.js','utf8')+'\nwindow.inspectFilm=()=>[displayed,cache.size]')
 const flush=async()=>{
  await new Promise(resolve=>setImmediate(resolve))
  for(let i=0;i<100&&frames.size;i++){
   const [id,fn]=frames.entries().next().value
   frames.delete(id);fn(time*16)
   await new Promise(resolve=>setImmediate(resolve))
  }
  assert.equal(frames.size,0)
 }
 await flush()
 if(mode==='offline'||mode==='reduced'){
  assert.equal(requests.length,mode==='offline'?1:0)
  assert(film.hidden&&!track.classList.contains('cinematic'))
 }else{
  const mobile=mode==='mobile'
  assert.equal(requests.length,mobile?2:5)
  assert(requests.every(url=>url.includes('mobile-')===mobile))
  assert.equal(film.width,mobile?560:800)
  for(const id of [0,48,96,22,0]){
   top=-id*10;w.dispatchEvent(new w.Event('scroll'));await flush()
   const [shown,count]=w.inspectFilm()
   assert.equal(shown,id);assert(count<=(mobile?5:10))
  }
  observer([{isIntersecting:false}]);assert.equal(w.inspectFilm()[1],0)
  observer([{isIntersecting:true}]);await flush()
  motion.matches=true;motion.dispatchEvent(new w.Event('change'));await flush()
  assert(film.hidden&&!doc.querySelector('.copy').inert)
  motion.matches=false;motion.dispatchEvent(new w.Event('change'));await flush()
  assert(!film.hidden)
 }
 w.close()
 console.log('PASS: cinema (simulated DOM)',mode)
}
