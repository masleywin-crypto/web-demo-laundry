import {WebGLRenderer,ACESFilmicToneMapping} from 'three'
import {build} from './machine.js'

const track=document.querySelector('.wash-track')
const hero=track.querySelector('.hero')
const stage=track.querySelector('.appliance')
const buttons=Array.from(track.querySelectorAll('[data-phase]'))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const compact=matchMedia('(max-width: 760px), (pointer: coarse)').matches
const clamp=n=>Math.min(1,Math.max(0,n))
function start(){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)return
 const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.toneMapping=ACESFilmicToneMapping
 renderer.toneMappingExposure=1.14
 const {scene,camera,pose}=build(compact)
 let frame=0,last=0,visible=true,progress=0,target=0,yaw=0,drag,ratio,oldIndex=-1
 const events=new AbortController()
 const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal,passive:true})
 function request(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)
 }
 function render(time){
  frame=0
  if(!visible||document.hidden)return
  const dt=Math.max(0,time-last)
  if(compact&&dt<31){request();return}
  last=time
  progress=reduce.matches||Math.abs(progress-target)<.001?target:target+(progress-target)*Math.exp(-Math.min(dt,64)/72)
  pose(progress,ratio,yaw)
  renderer.render(scene,camera)
  const index=progress<.26?0:progress<.7?1:2
  if(index!==oldIndex){
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
   oldIndex=index
  }
  track.style.setProperty('--cycle',progress)
  if(progress!==target)request()
 }
 function rect(){
  const start=parseFloat(getComputedStyle(hero).top)||0
  return [start-track.getBoundingClientRect().top,Math.max(1,track.offsetHeight-hero.offsetHeight)]
 }
 function scroll(){
  if(!reduce.matches){
   const [distance,span]=rect()
   target=clamp(distance/span)
  }
  request()
 }
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  ratio=w/h
  renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1.45:1.8,(compact?660:1140)/Math.max(w,h)))
  renderer.setSize(w,h,false)
  const sticky=Math.min(document.querySelector('header').offsetHeight,document.documentElement.clientHeight-hero.offsetHeight)
  track.style.setProperty('--pin',sticky+'px')
  scroll()
 }
 function jump(t){
  yaw=0
  if(reduce.matches){target=t;request();return}
  const [distance,span]=rect()
  window.scrollTo({top:window.scrollY-distance+t*span,behavior:'smooth'})
 }
 buttons.forEach(b=>on(b,'click',()=>jump(Number(b.dataset.phase))))
 on(stage,'pointerdown',e=>{
  if(!e.isPrimary)return
  drag=[e.clientX,yaw,e.pointerId];stage.setPointerCapture(e.pointerId)
 })
 on(stage,'pointermove',e=>{
  if(drag&&drag[2]===e.pointerId){yaw=drag[1]+(e.clientX-drag[0])*5/stage.clientWidth;request()}
 })
 on(stage,'lostpointercapture',()=>drag=null)
 on(stage,'keydown',e=>{
  if(e.key==='Home')yaw=0
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=(e.key==='ArrowLeft'?-1:1)*Math.PI/8
  else return
  request()
 })
 on(window,'scroll',scroll);on(document,'visibilitychange',scroll)
 on(reduce,'change',()=>{target=progress=0;yaw=0;resize()})
 const size=new ResizeObserver(resize)
 const view=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible)scroll()
 })
 function fallback(){
  renderer.dispose()
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.bumpMap?.dispose();o.material.dispose()}})
  scene.environment.dispose()
  events.abort();size.disconnect();view.disconnect();cancelAnimationFrame(frame)
  track.classList.remove('ready');stage.tabIndex=-1;canvas.remove()
  track.dispatchEvent(new window.Event('reelresume'))
 }
 on(canvas,'webglcontextlost',fallback)
 on(track,'reelstop',fallback)
 try{
  stage.append(canvas);track.classList.add('ready');stage.tabIndex=0
  resize();progress=target
  size.observe(stage);size.observe(hero);view.observe(hero)
 }catch(err){fallback();throw err}
}
track.addEventListener('reelstart',start)
try{start()}catch(error){console.warn('Bilas • menggunakan foto',error.message)}
